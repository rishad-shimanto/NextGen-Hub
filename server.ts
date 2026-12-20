import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface FirebaseConfigFile {
  projectId?: string;
}

function loadFirebaseProjectId(): string {
  const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
  try {
    const raw = fs.readFileSync(configPath, 'utf8');
    const parsed = JSON.parse(raw) as FirebaseConfigFile;
    if (parsed.projectId && parsed.projectId !== 'remixed-project-id') {
      return parsed.projectId;
    }
  } catch {
    // Fallback to environment variable if config file is missing
  }
  return process.env.FIREBASE_PROJECT_ID || '';
}

const projectId = loadFirebaseProjectId();
const adminApp =
  getApps().length > 0
    ? getApp()
    : initializeApp(projectId ? { projectId } : undefined);
const adminAuth = getAuth(adminApp);

const DEFAULT_ADMIN_EMAILS = ['mdrishadsimanto@gmail.com'];

function getAdminWhitelist(): Set<string> {
  const fromEnv = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return new Set([...DEFAULT_ADMIN_EMAILS, ...fromEnv]);
}

function isWhitelistedAdminEmail(email: string | undefined): boolean {
  if (!email) return false;
  return getAdminWhitelist().has(email.trim().toLowerCase());
}

interface AuthenticatedRequest extends Request {
  decodedToken?: DecodedIdToken;
}

function getAllowedOrigins(): Set<string> {
  const origins = new Set<string>([
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ]);
  const appUrl = (process.env.APP_URL || '').trim();
  if (appUrl && appUrl !== 'MY_APP_URL') {
    try {
      origins.add(new URL(appUrl).origin);
    } catch {
      // Ignore invalid APP_URL
    }
  }
  return origins;
}

function corsMiddleware(req: Request, res: Response, next: NextFunction): void {
  const origin = req.headers.origin;
  const allowed = getAllowedOrigins();
  if (origin && (allowed.has(origin) || origin.endsWith('.run.app'))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  }
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
}

/**
 * Verifies a Firebase ID token using verifyIdToken(token) — requires no IAM roles
 * and validates signature, audience, issuer, and expiration server-side.
 */
async function requireAuthToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    res.status(401).json({
      ok: false,
      code: 'MISSING_TOKEN',
      error: 'Missing Authorization Bearer token.',
    });
    return;
  }

  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({
      ok: false,
      code: 'MISSING_TOKEN',
      error: 'Empty Authorization Bearer token.',
    });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    if (!decoded.email_verified) {
      res.status(403).json({
        ok: false,
        code: 'EMAIL_NOT_VERIFIED',
        error: 'Google email must be verified to access admin resources.',
      });
      return;
    }
    req.decodedToken = decoded;
    next();
  } catch (err) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    if (code === 'auth/id-token-expired') {
      res.status(401).json({
        ok: false,
        code: 'TOKEN_EXPIRED',
        error: 'Session token has expired. Please sign in again.',
      });
      return;
    }
    res.status(401).json({
      ok: false,
      code: 'INVALID_TOKEN',
      error: 'Invalid authentication token.',
    });
  }
}

function requireWhitelistedAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  const decoded = req.decodedToken;
  if (!decoded || !isWhitelistedAdminEmail(decoded.email)) {
    res.status(403).json({
      ok: false,
      code: 'NOT_ADMIN',
      error: 'Access denied. Administrator privileges required.',
    });
    return;
  }
  next();
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.use('/api', corsMiddleware);

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Verifies ID token + email verification; reports whether email is on server whitelist.
  // Non-whitelisted admins granted via /admins/{uid} are still authoritatively enforced by firestore.rules.
  app.get(
    '/api/admin/session',
    requireAuthToken,
    (req: AuthenticatedRequest, res: Response) => {
      const decoded = req.decodedToken!;
      const whitelisted = isWhitelistedAdminEmail(decoded.email);
      res.json({
        ok: true,
        uid: decoded.uid,
        email: decoded.email || '',
        emailVerified: Boolean(decoded.email_verified),
        isWhitelistedAdmin: whitelisted,
        role: whitelisted ? 'admin' : 'verify_in_firestore',
        expiresAt: decoded.exp * 1000,
      });
    },
  );

  // Strict admin-only protected route verified purely on the server.
  app.get(
    '/api/admin/verify',
    requireAuthToken,
    requireWhitelistedAdmin,
    (req: AuthenticatedRequest, res: Response) => {
      const decoded = req.decodedToken!;
      res.json({
        ok: true,
        role: 'admin',
        uid: decoded.uid,
        email: decoded.email || '',
        expiresAt: decoded.exp * 1000,
      });
    },
  );

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get(/.*/, (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`NextGen Freelance Hub server running on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
