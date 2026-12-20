import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  setPersistence,
} from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Persist session across page refreshes
void setPersistence(auth, browserLocalPersistence).catch((err) => {
  console.warn('Could not set local auth persistence:', err);
});

export const BOOTSTRAP_ADMIN_EMAIL = 'mdrishadsimanto@gmail.com';

export function formatAuthError(err: unknown, lang: 'en' | 'bn'): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';
  const rawMessage = err instanceof Error ? err.message : String(err ?? '');

  if (code === 'auth/popup-blocked' || /popup-blocked/i.test(rawMessage)) {
    return lang === 'bn'
      ? 'ব্রাউজার পপ-আপ ব্লক করেছে। অ্যাড্রেস বার থেকে পপ-আপ অনুমোদন (Allow) করে আবার চেষ্টা করুন।'
      : 'Your browser blocked the sign-in popup. Please allow popups for this site and try again.';
  }
  if (code === 'auth/popup-closed-by-user' || /popup-closed-by-user/i.test(rawMessage)) {
    return lang === 'bn'
      ? 'লগইন সম্পন্ন করার আগেই Google পপ-আপ বন্ধ করা হয়েছে।'
      : 'The Google sign-in popup was closed before finishing.';
  }
  if (code === 'auth/cancelled-popup-request' || /cancelled-popup-request/i.test(rawMessage)) {
    return lang === 'bn'
      ? 'আরেকটি লগইন পপ-আপ চালু থাকায় আগের অনুরোধটি বাতিল হয়েছে। আবার চেষ্টা করুন।'
      : 'Sign-in request was cancelled because another popup was already open. Please try again.';
  }
  if (code === 'auth/unauthorized-domain' || /unauthorized-domain/i.test(rawMessage)) {
    const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
    return lang === 'bn'
      ? `এই ডোমেইনটি (${host}) Firebase Authorized Domains-এ যুক্ত নেই। Firebase Console → Authentication → Settings → Authorized domains-এ যুক্ত করুন।`
      : `This domain (${host}) is not listed in Firebase Authorized Domains. Add it under Firebase Console → Authentication → Settings → Authorized domains.`;
  }
  if (
    code === 'auth/network-request-failed' ||
    /network-request-failed|Failed to fetch|CORS/i.test(rawMessage)
  ) {
    return lang === 'bn'
      ? 'নেটওয়ার্ক বা সংযোগ সমস্যা হয়েছে। ইন্টারনেট সংযোগ ও সার্ভার চালু আছে কি না দেখে আবার চেষ্টা করুন।'
      : 'Network or connection error occurred. Check your connection and try again.';
  }
  if (code === 'auth/user-disabled' || /user-disabled/i.test(rawMessage)) {
    return lang === 'bn'
      ? 'এই Google অ্যাকাউন্টটি নিষ্ক্রিয় করা হয়েছে।'
      : 'This Google account has been disabled.';
  }
  if (code === 'auth/operation-not-allowed' || /operation-not-allowed/i.test(rawMessage)) {
    return lang === 'bn'
      ? 'Firebase Console-এ Google Sign-In প্রোভাইডার চালু করা নেই।'
      : 'Google Sign-In is not enabled in the Firebase Console.';
  }
  if (code === 'auth/too-many-requests' || /too-many-requests/i.test(rawMessage)) {
    return lang === 'bn'
      ? 'অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ অপেক্ষা করে আবার চেষ্টা করুন।'
      : 'Too many sign-in attempts. Please wait a moment and try again.';
  }
  if (code === 'auth/id-token-expired' || /TOKEN_EXPIRED/i.test(rawMessage)) {
    return lang === 'bn'
      ? 'আপনার সেশনের মেয়াদ শেষ হয়ে গেছে। অনুগ্রহ করে আবার Google দিয়ে লগইন করুন।'
      : 'Your session has expired. Please sign in with Google again.';
  }

  return lang === 'bn'
    ? rawMessage || 'Google লগইন সম্পন্ন হয়নি। আবার চেষ্টা করুন।'
    : rawMessage || 'Google sign-in failed. Please try again.';
}

export interface BackendSessionResult {
  status:
    | 'verified_admin'
    | 'verified_non_whitelist'
    | 'token_expired'
    | 'email_not_verified'
    | 'unauthenticated'
    | 'network_error';
  email?: string;
  uid?: string;
  expiresAt?: number;
}

export async function verifyAdminSessionWithBackend(
  forceRefresh = false,
): Promise<BackendSessionResult> {
  const currentUser = auth.currentUser;
  if (!currentUser) return { status: 'unauthenticated' };

  try {
    const idToken = await currentUser.getIdToken(forceRefresh);
    const res = await fetch('/api/admin/session', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
      credentials: 'same-origin',
    });

    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      code?: string;
      email?: string;
      uid?: string;
      isWhitelistedAdmin?: boolean;
      expiresAt?: number;
    };

    if (res.ok && data.ok) {
      return {
        status: data.isWhitelistedAdmin ? 'verified_admin' : 'verified_non_whitelist',
        email: data.email,
        uid: data.uid,
        expiresAt: data.expiresAt,
      };
    }

    if (data.code === 'TOKEN_EXPIRED' || data.code === 'INVALID_TOKEN' || res.status === 401) {
      return { status: 'token_expired' };
    }
    if (data.code === 'EMAIL_NOT_VERIFIED') {
      return { status: 'email_not_verified' };
    }
    return { status: 'unauthenticated' };
  } catch {
    // Allow Firestore rules to remain authoritative if API endpoint is temporarily unreachable
    return { status: 'network_error' };
  }
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  code?: string | null;
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const firebaseCode =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : null;

  const errInfo: FirestoreErrorInfo = {
    code: firebaseCode,
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', errInfo, error);
  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;

export async function testConnection(): Promise<void> {
  if (connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
