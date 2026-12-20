/**
 * Security Rules Verification Spec for NextGen Freelance Hub Firestore
 * Run against Firebase Local Emulator Suite when available:
 *   firebase emulators:exec --only firestore "npx vitest run firestore.rules.test.ts"
 *
 * All 12 "Dirty Dozen" adversarial payloads must resolve to PERMISSION_DENIED.
 */

export const DIRTY_DOZEN_CASES = [
  {
    id: 1,
    name: 'Unverified Admin Email Spoof on /siteContent/main',
    auth: { uid: 'spoof1', token: { email: 'mdrishadsimanto@gmail.com', email_verified: false } },
    operation: 'update',
    path: '/siteContent/main',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Self-Assigned Admin Role on /users/u1 create',
    auth: { uid: 'u1', token: { email: 'student@example.com', email_verified: true } },
    operation: 'create',
    path: '/users/u1',
    payload: { displayName: 'Student', email: 'student@example.com', role: 'admin', isActive: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Role Escalation on /users/u1 update',
    auth: { uid: 'u1', token: { email: 'student@example.com', email_verified: true } },
    operation: 'update',
    path: '/users/u1',
    payload: { role: 'staff' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Fake Verified Admission on /admissions/a1 create',
    auth: null,
    operation: 'create',
    path: '/admissions/a1',
    payload: { status: 'enrolled', paymentStatus: 'verified', paidAmount: 6500 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Invalid Phone Regex on /admissions/a2 create',
    auth: null,
    operation: 'create',
    path: '/admissions/a2',
    payload: { phone: '12345' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Shadow Field Injection on /admissions/a3 create',
    auth: null,
    operation: 'create',
    path: '/admissions/a3',
    payload: { isVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Orphan Payment Record on /payments/p1 create',
    auth: null,
    operation: 'create',
    path: '/payments/p1',
    payload: { admissionId: 'non_existent_id', status: 'pending_verification', amount: 1000 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Fake Verified Payment on /payments/p2 create',
    auth: null,
    operation: 'create',
    path: '/payments/p2',
    payload: { admissionId: 'existing_id', status: 'verified', amount: 6500 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Blanket Admission List Scraping',
    auth: { uid: 'u2', token: { email: 'other@example.com', email_verified: true } },
    operation: 'list',
    path: '/admissions',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Blanket User PII Scraping',
    auth: { uid: 'u2', token: { email: 'other@example.com', email_verified: true } },
    operation: 'list',
    path: '/users',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Oversized / Invalid Path ID Poisoning',
    auth: { uid: 'admin1', token: { email: 'mdrishadsimanto@gmail.com', email_verified: true } },
    operation: 'create',
    path: `/paymentGateways/${'a'.repeat(160)}`,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Client-Forged createdAt Timestamp',
    auth: null,
    operation: 'create',
    path: '/admissions/a4',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
] as const;
