# NextGen Freelance Hub Firestore Security Specification

## 1. Data Invariants
1. **Public CMS Content (`/siteContent/{docId}`):** Only `main`, `curriculum`, and `socialProof` documents are writable, and only by verified Super Admins (`isAdmin()`). Visitors have read-only access to render the landing page.
2. **Payment Gateways (`/paymentGateways/{gatewayId}`):** Publicly readable so prospective students see enabled payment methods, account numbers, and Bengali instructions. Strictly NO API secrets or private keys are stored in this collection. Writable only by `isAdmin()`.
3. **Admissions PII Isolation (`/admissions/{admissionId}`):** Phone numbers, emails, and transaction IDs are strictly private. Prospective students (guest or signed-in) may create a new application ONLY with `status == 'pending'`, `paidAmount == 0`, and `paymentStatus` in `['unpaid', 'pending_verification']`. Only `isStaffOrAdmin()` (or the verified `ownerId` who created it) can read/update. Only `isAdmin()` can delete.
4. **Payment Ledger Integrity (`/payments/{paymentId}`):** Every payment record MUST reference an existing `/admissions/{admissionId}` document (`exists(...)`). Non-admin submissions are forced to `status == 'pending_verification'`. Only `isAdmin()` may transition payment statuses to `verified` or `refunded`, or delete records.
5. **Privilege Escalation Prevention (`/users/{userId}` & `/admins/{adminId}`):** On registration, a user may only create their own `/users/{uid}` document with `role == 'student'` and `isActive == true`. Users cannot modify `role`, `isActive`, `email`, or `createdAt`. Only `isAdmin()` may manage `/admins/{uid}` role grants.
6. **Temporal Integrity:** All `createdAt` fields must equal `request.time` on creation and remain immutable on update. All `updatedAt` fields must equal `request.time` on create and update.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unverified Admin Email Spoof:** Auth token `{ email: "mdrishadsimanto@gmail.com", email_verified: false }` attempts to write `/siteContent/main` -> `PERMISSION_DENIED`.
2. **Self-Assigned Admin Role:** New user creates `/users/u1` with `{ role: "admin", isActive: true }` -> `PERMISSION_DENIED`.
3. **Role Escalation Update:** Student updates `/users/u1` with `{ role: "staff" }` -> `PERMISSION_DENIED`.
4. **Fake Verified Admission:** Guest submits `/admissions/a1` with `{ status: "enrolled", paymentStatus: "verified", paidAmount: 6500 }` -> `PERMISSION_DENIED`.
5. **Invalid Bangladesh Phone Number:** Guest submits `/admissions/a2` with `{ phone: "12345" }` -> `PERMISSION_DENIED`.
6. **Shadow Field Injection on Admission:** Guest submits `/admissions/a3` with extra ghost field `{ isVerified: true }` -> `PERMISSION_DENIED`.
7. **Orphan Payment Record:** Attacker creates `/payments/p1` with `{ admissionId: "non_existent_id" }` -> `PERMISSION_DENIED`.
8. **Fake Verified Payment:** Guest creates `/payments/p2` with `{ status: "verified", amount: 6500 }` -> `PERMISSION_DENIED`.
9. **Blanket Admission List Scraping:** Unauthenticated or student user executes `list` query on `/admissions` -> `PERMISSION_DENIED`.
10. **Blanket User PII Scraping:** Non-admin executes `list` query on `/users` -> `PERMISSION_DENIED`.
11. **Oversized ID Poisoning:** Attacker writes `/paymentGateways/<200-char-invalid-id>` -> `PERMISSION_DENIED`.
12. **Client-Forged Timestamp:** Attacker writes `/admissions/a4` with `{ createdAt: "2020-01-01T00:00:00Z" }` -> `PERMISSION_DENIED`.
