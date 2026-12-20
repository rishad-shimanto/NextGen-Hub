import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_CURRICULUM,
  DEFAULT_PAYMENT_GATEWAYS,
  DEFAULT_PAYMENT_SETTINGS,
  DEFAULT_SITE_MAIN,
  DEFAULT_SOCIAL_PROOF,
} from '../data/defaultContent';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  BD_PHONE_REGEX,
  detectSensitivePaymentData,
  type AdminRoleRecord,
  type AdmissionFormInput,
  type AdmissionRecord,
  type AdmissionStatus,
  type PaymentAuditAction,
  type PaymentGateway,
  type PaymentRecord,
  type PaymentSetting,
  type PaymentSettingAuditLog,
  type PaymentStatus,
  type SiteCurriculum,
  type SiteMainContent,
  type SiteSocialProof,
  type UserProfile,
  type UserRole,
} from '../types';

const utf8Encoder = new TextEncoder();

function clampString(val: string | undefined, maxBytes: number): string {
  const str = (val ?? '').trim();
  if (utf8Encoder.encode(str).length <= maxBytes) return str;
  let result = '';
  let byteCount = 0;
  for (const ch of str) {
    const chBytes = utf8Encoder.encode(ch).length;
    if (byteCount + chBytes > maxBytes) break;
    result += ch;
    byteCount += chBytes;
  }
  return result.trim();
}

function clampNumber(val: number, min: number, max: number): number {
  const num = Number.isFinite(val) ? val : min;
  return Math.min(max, Math.max(min, num));
}

function generateReferenceCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const buf = new Uint8Array(6);
  crypto.getRandomValues(buf);
  let suffix = '';
  for (let i = 0; i < buf.length; i++) {
    suffix += chars[buf[i] % chars.length];
  }
  return `DIT-${new Date().getFullYear()}-${suffix}`;
}

export function normalizeBdPhone(raw: string): string {
  return raw.replace(/[\s\-()]/g, '').trim();
}

export interface LoadedSiteBundle {
  main: SiteMainContent;
  curriculum: SiteCurriculum;
  socialProof: SiteSocialProof;
  enabledGateways: PaymentGateway[];
  enabledPaymentSettings: PaymentSetting[];
}

function sanitizeSiteMain(raw: Partial<SiteMainContent> | undefined): SiteMainContent {
  const data = raw ?? {};
  const strOr = (val: unknown, fallback: string) =>
    typeof val === 'string' ? val : fallback;
  const numOr = (val: unknown, fallback: number) => {
    const n = Number(val);
    return Number.isFinite(n) ? n : fallback;
  };
  return {
    ...DEFAULT_SITE_MAIN,
    brandName: strOr(data.brandName, DEFAULT_SITE_MAIN.brandName),
    heroBadge: strOr(data.heroBadge, DEFAULT_SITE_MAIN.heroBadge),
    heroHeadline: strOr(data.heroHeadline, DEFAULT_SITE_MAIN.heroHeadline),
    heroSubheadline: strOr(data.heroSubheadline, DEFAULT_SITE_MAIN.heroSubheadline),
    heroPrimaryCta: strOr(data.heroPrimaryCta, DEFAULT_SITE_MAIN.heroPrimaryCta),
    heroSecondaryCta: strOr(data.heroSecondaryCta, DEFAULT_SITE_MAIN.heroSecondaryCta),
    heroDuration: strOr(data.heroDuration, DEFAULT_SITE_MAIN.heroDuration),
    heroClasses: strOr(data.heroClasses, DEFAULT_SITE_MAIN.heroClasses),
    heroModeNote: strOr(data.heroModeNote, DEFAULT_SITE_MAIN.heroModeNote),
    dashboardTitle: strOr(data.dashboardTitle, DEFAULT_SITE_MAIN.dashboardTitle),
    dashboardSubtitle: strOr(data.dashboardSubtitle, DEFAULT_SITE_MAIN.dashboardSubtitle),
    dashboardReach: strOr(data.dashboardReach, DEFAULT_SITE_MAIN.dashboardReach),
    dashboardReachLabel: strOr(data.dashboardReachLabel, DEFAULT_SITE_MAIN.dashboardReachLabel),
    dashboardRoas: strOr(data.dashboardRoas, DEFAULT_SITE_MAIN.dashboardRoas),
    dashboardRoasLabel: strOr(data.dashboardRoasLabel, DEFAULT_SITE_MAIN.dashboardRoasLabel),
    dashboardStudents: strOr(data.dashboardStudents, DEFAULT_SITE_MAIN.dashboardStudents),
    dashboardStudentsLabel: strOr(
      data.dashboardStudentsLabel,
      DEFAULT_SITE_MAIN.dashboardStudentsLabel,
    ),
    dashboardChart: Array.isArray(data.dashboardChart)
      ? data.dashboardChart.map((n) => clampNumber(Number(n), 0, 100))
      : DEFAULT_SITE_MAIN.dashboardChart,
    dashboardHighlight: strOr(data.dashboardHighlight, DEFAULT_SITE_MAIN.dashboardHighlight),
    pricingTitle: strOr(data.pricingTitle, DEFAULT_SITE_MAIN.pricingTitle),
    pricingSubtitle: strOr(data.pricingSubtitle, DEFAULT_SITE_MAIN.pricingSubtitle),
    batchName: strOr(data.batchName, DEFAULT_SITE_MAIN.batchName),
    nextStartDate: strOr(data.nextStartDate, DEFAULT_SITE_MAIN.nextStartDate),
    seatsLeft: numOr(data.seatsLeft, DEFAULT_SITE_MAIN.seatsLeft),
    regularFee: numOr(data.regularFee, DEFAULT_SITE_MAIN.regularFee),
    offerFee: numOr(data.offerFee, DEFAULT_SITE_MAIN.offerFee),
    bookingFee: numOr(data.bookingFee, DEFAULT_SITE_MAIN.bookingFee),
    discountLabel: strOr(data.discountLabel, DEFAULT_SITE_MAIN.discountLabel),
    installmentNote: strOr(data.installmentNote, DEFAULT_SITE_MAIN.installmentNote),
    pricingFeatures: Array.isArray(data.pricingFeatures)
      ? data.pricingFeatures.filter((s): s is string => typeof s === 'string')
      : DEFAULT_SITE_MAIN.pricingFeatures,
    contactPhone: strOr(data.contactPhone, DEFAULT_SITE_MAIN.contactPhone),
    contactEmail: strOr(data.contactEmail, DEFAULT_SITE_MAIN.contactEmail),
    contactAddress: strOr(data.contactAddress, DEFAULT_SITE_MAIN.contactAddress),
    facebookUrl: strOr(data.facebookUrl, DEFAULT_SITE_MAIN.facebookUrl),
    youtubeUrl: strOr(data.youtubeUrl, DEFAULT_SITE_MAIN.youtubeUrl),
    linkedinUrl: strOr(data.linkedinUrl, DEFAULT_SITE_MAIN.linkedinUrl),
    footerCopyright: strOr(data.footerCopyright, DEFAULT_SITE_MAIN.footerCopyright),
    updatedAt: data.updatedAt,
  };
}

export async function fetchPublicSiteBundle(): Promise<LoadedSiteBundle> {
  let main = DEFAULT_SITE_MAIN;
  let curriculum = DEFAULT_CURRICULUM;
  let socialProof = DEFAULT_SOCIAL_PROOF;
  let enabledGateways = DEFAULT_PAYMENT_GATEWAYS.filter((g) => g.enabled);
  let enabledPaymentSettings = DEFAULT_PAYMENT_SETTINGS.filter((m) => m.enabled);

  try {
    const [mainSnap, currSnap, spSnap, gwSnap, psSnap] = await Promise.all([
      getDoc(doc(db, 'siteContent', 'main')),
      getDoc(doc(db, 'siteContent', 'curriculum')),
      getDoc(doc(db, 'siteContent', 'socialProof')),
      getDocs(
        query(collection(db, 'paymentGateways'), where('enabled', '==', true), limit(20)),
      ),
      getDocs(
        query(collection(db, 'paymentSettings'), where('enabled', '==', true), limit(30)),
      ),
    ]);

    if (mainSnap.exists()) {
      main = sanitizeSiteMain(mainSnap.data() as Partial<SiteMainContent>);
    }
    if (currSnap.exists()) {
      curriculum = { ...DEFAULT_CURRICULUM, ...(currSnap.data() as Partial<SiteCurriculum>) };
    }
    if (spSnap.exists()) {
      socialProof = { ...DEFAULT_SOCIAL_PROOF, ...(spSnap.data() as Partial<SiteSocialProof>) };
    }
    if (!gwSnap.empty) {
      enabledGateways = gwSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<PaymentGateway, 'id'>) }))
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    }
    if (!psSnap.empty) {
      enabledPaymentSettings = psSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<PaymentSetting, 'id'>) }))
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    }
  } catch (error) {
    // Public landing keeps polished defaults if rules/network transiently fail
    console.warn('Using bundled default content:', error);
  }

  return { main, curriculum, socialProof, enabledGateways, enabledPaymentSettings };
}

export interface AdmissionSubmissionResult {
  admissionId: string;
  referenceCode: string;
  paymentSubmitted: boolean;
  amountSubmitted: number;
  gatewayName: string;
  transactionId: string;
}

/**
 * Cleanly separated admission form submission handler.
 * Saves the admission record (and optional payment ledger record atomically) to Firestore.
 */
export async function submitAdmissionApplication(
  form: AdmissionFormInput,
  offerFee: number,
): Promise<AdmissionSubmissionResult> {
  const cleanPhone = normalizeBdPhone(form.phone);
  if (!BD_PHONE_REGEX.test(cleanPhone)) {
    throw new Error('সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 01712345678 বা +8801712345678)।');
  }

  const fullName = clampString(form.fullName, 400);
  if (fullName.length < 2) {
    throw new Error('আপনার পূর্ণ নাম সঠিকভাবে লিখুন।');
  }

  const hasPayment =
    form.payNow &&
    Boolean(form.gatewayId) &&
    clampString(form.transactionId, 120).length >= 3;

  const trxId = hasPayment ? clampString(form.transactionId, 120) : '';
  const senderNo = hasPayment ? clampString(normalizeBdPhone(form.senderNumber), 32) : '';
  const payAmount = hasPayment ? clampNumber(form.paymentAmount, 1, 500000) : 0;

  const referenceCode = generateReferenceCode();
  const admissionRef = doc(collection(db, 'admissions'));
  const uid = auth.currentUser?.uid ?? '';

  const admissionPayload = {
    fullName,
    phone: cleanPhone,
    email: clampString(form.email, 200),
    occupation: form.occupation,
    classMode: form.classMode,
    goal: form.goal,
    question: clampString(form.question, 2500),
    referenceCode,
    gatewayId: hasPayment ? clampString(form.gatewayId, 120) : '',
    gatewayName: hasPayment ? clampString(form.gatewayName, 240) : '',
    amountDue: clampNumber(offerFee, 0, 500000),
    paidAmount: 0,
    transactionId: trxId,
    senderNumber: senderNo,
    paymentStatus: hasPayment ? 'pending_verification' : 'unpaid',
    status: 'pending',
    adminNotes: '',
    ownerId: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(admissionRef, admissionPayload);

    if (hasPayment) {
      const paymentRef = doc(collection(db, 'payments'));
      batch.set(paymentRef, {
        admissionId: admissionRef.id,
        referenceCode,
        studentName: fullName,
        gatewayId: clampString(form.gatewayId, 120),
        gatewayName: clampString(form.gatewayName, 240),
        amount: payAmount,
        transactionId: trxId,
        senderNumber: senderNo,
        status: 'pending_verification',
        note: 'ভর্তির আবেদনের সময় জমা দেওয়া হয়েছে',
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'admissions');
  }

  return {
    admissionId: admissionRef.id,
    referenceCode,
    paymentSubmitted: hasPayment,
    amountSubmitted: payAmount,
    gatewayName: hasPayment ? form.gatewayName : '',
    transactionId: trxId,
  };
}

// ─── User Auth Profile & Role Resolution ────────────────────────────────────

export async function syncUserProfile(user: User): Promise<UserRole> {
  const userRef = doc(db, 'users', user.uid);
  const isBootstrap =
    Boolean(user.emailVerified) &&
    (user.email ?? '').toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();

  let role: UserRole = isBootstrap ? 'admin' : 'student';

  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    if (adminSnap.exists()) {
      const adminData = adminSnap.data() as Partial<AdminRoleRecord>;
      if (adminData.role === 'admin' || adminData.role === 'staff') {
        role = isBootstrap ? 'admin' : adminData.role;
      }
    }
  } catch {
    // Non-admin users without role record simply remain student unless bootstrapped
  }

  try {
    const existingSnap = await getDoc(userRef);
    if (!existingSnap.exists()) {
      await setDoc(userRef, {
        displayName: clampString(user.displayName || user.email?.split('@')[0] || 'User', 120),
        email: clampString(user.email || 'unknown@user', 160),
        phone: '',
        role: isBootstrap ? 'admin' : 'student',
        isActive: true,
        notes: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else if (role === 'student') {
      const data = existingSnap.data() as Partial<UserProfile>;
      if (data.role === 'admin' || data.role === 'staff') {
        // Keep role authoritative to /admins unless bootstrap
        role = 'student';
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
  }

  return role;
}

// ─── Admin CMS Save Methods ──────────────────────────────────────────────────

const SITE_MAIN_STRING_LIMITS: Partial<Record<keyof SiteMainContent, number>> = {
  brandName: 180,
  heroBadge: 500,
  heroHeadline: 800,
  heroSubheadline: 1600,
  heroPrimaryCta: 240,
  heroSecondaryCta: 240,
  heroDuration: 240,
  heroClasses: 240,
  heroModeNote: 300,
  dashboardTitle: 400,
  dashboardSubtitle: 500,
  dashboardReach: 120,
  dashboardReachLabel: 240,
  dashboardRoas: 120,
  dashboardRoasLabel: 240,
  dashboardStudents: 120,
  dashboardStudentsLabel: 240,
  dashboardHighlight: 800,
  pricingTitle: 450,
  pricingSubtitle: 1000,
  batchName: 300,
  nextStartDate: 240,
  discountLabel: 240,
  installmentNote: 900,
  contactPhone: 100,
  contactEmail: 200,
  contactAddress: 800,
  facebookUrl: 400,
  youtubeUrl: 400,
  linkedinUrl: 400,
  footerCopyright: 600,
};

export async function saveSiteMainPartial(
  partial: Partial<SiteMainContent>,
  fallbackFull: SiteMainContent = DEFAULT_SITE_MAIN,
): Promise<SiteMainContent> {
  if (!auth.currentUser) {
    throw new Error('AUTH_REQUIRED: অনুগ্রহ করে আবার অ্যাডমিন অ্যাকাউন্টে লগইন করুন।');
  }

  const sanitizedPatch: Record<string, unknown> = {};

  for (const [rawKey, rawVal] of Object.entries(partial)) {
    const key = rawKey as keyof SiteMainContent;
    if (key === 'updatedAt' || rawVal === undefined) continue;

    if (key in SITE_MAIN_STRING_LIMITS) {
      const limitBytes = SITE_MAIN_STRING_LIMITS[key]!;
      const cleaned = clampString(typeof rawVal === 'string' ? rawVal : String(rawVal ?? ''), limitBytes);
      if (key === 'brandName' && !cleaned) {
        throw new Error('VALIDATION_ERROR: ব্র্যান্ড নাম খালি রাখা যাবে না।');
      }
      if (key === 'heroHeadline' && !cleaned) {
        throw new Error(
          'VALIDATION_ERROR: "হিরো ও ব্র্যান্ড" ট্যাবের প্রধান শিরোনাম (Hero Headline) খালি রাখা যাবে না।',
        );
      }
      if (key === 'heroSubheadline' && !cleaned) {
        throw new Error(
          'VALIDATION_ERROR: "হিরো ও ব্র্যান্ড" ট্যাবের সাব-হেডলাইন (Hero Subheadline) খালি রাখা যাবে না।',
        );
      }
      sanitizedPatch[key] = cleaned;
    } else if (key === 'seatsLeft') {
      sanitizedPatch[key] = clampNumber(Number(rawVal), 0, 1000);
    } else if (key === 'regularFee' || key === 'offerFee' || key === 'bookingFee') {
      sanitizedPatch[key] = clampNumber(Number(rawVal), 0, 500000);
    } else if (key === 'dashboardChart') {
      sanitizedPatch[key] = Array.isArray(rawVal)
        ? rawVal.slice(0, 12).map((n) => clampNumber(Number(n), 0, 100))
        : [];
    } else if (key === 'pricingFeatures') {
      sanitizedPatch[key] = Array.isArray(rawVal)
        ? rawVal
            .filter((s): s is string => typeof s === 'string')
            .map((s) => clampString(s, 500))
            .filter(Boolean)
            .slice(0, 12)
        : [];
    }
  }

  const mainRef = doc(db, 'siteContent', 'main');

  try {
    const existingSnap = await getDoc(mainRef);
    if (existingSnap.exists()) {
      await updateDoc(mainRef, {
        ...sanitizedPatch,
        updatedAt: serverTimestamp(),
      });
    } else {
      const mergedForCreate = sanitizeSiteMain({
        ...DEFAULT_SITE_MAIN,
        ...fallbackFull,
        ...(sanitizedPatch as Partial<SiteMainContent>),
      });
      await saveSiteMain(mergedForCreate);
      return mergedForCreate;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'siteContent/main');
  }

  return sanitizeSiteMain({
    ...fallbackFull,
    ...(sanitizedPatch as Partial<SiteMainContent>),
  });
}

export async function saveSiteMain(content: SiteMainContent): Promise<SiteMainContent> {
  if (!auth.currentUser) {
    throw new Error('AUTH_REQUIRED: অনুগ্রহ করে আবার অ্যাডমিন অ্যাকাউন্টে লগইন করুন।');
  }

  const brandName = clampString(content.brandName, 180) || DEFAULT_SITE_MAIN.brandName;
  const heroHeadline = clampString(content.heroHeadline, 800);
  const heroSubheadline = clampString(content.heroSubheadline, 1600);

  if (!heroHeadline) {
    throw new Error(
      'VALIDATION_ERROR: "হিরো ও ব্র্যান্ড" ট্যাবের প্রধান শিরোনাম (Hero Headline) খালি রাখা যাবে না।',
    );
  }
  if (!heroSubheadline) {
    throw new Error(
      'VALIDATION_ERROR: "হিরো ও ব্র্যান্ড" ট্যাবের সাব-হেডলাইন (Hero Subheadline) খালি রাখা যাবে না।',
    );
  }

  const sanitizedFields = {
    brandName,
    heroBadge: clampString(content.heroBadge, 500),
    heroHeadline,
    heroSubheadline,
    heroPrimaryCta: clampString(content.heroPrimaryCta, 240),
    heroSecondaryCta: clampString(content.heroSecondaryCta, 240),
    heroDuration: clampString(content.heroDuration, 240),
    heroClasses: clampString(content.heroClasses, 240),
    heroModeNote: clampString(content.heroModeNote, 300),
    dashboardTitle: clampString(content.dashboardTitle, 400),
    dashboardSubtitle: clampString(content.dashboardSubtitle, 500),
    dashboardReach: clampString(content.dashboardReach, 120),
    dashboardReachLabel: clampString(content.dashboardReachLabel, 240),
    dashboardRoas: clampString(content.dashboardRoas, 120),
    dashboardRoasLabel: clampString(content.dashboardRoasLabel, 240),
    dashboardStudents: clampString(content.dashboardStudents, 120),
    dashboardStudentsLabel: clampString(content.dashboardStudentsLabel, 240),
    dashboardChart: Array.isArray(content.dashboardChart)
      ? content.dashboardChart.slice(0, 12).map((n) => clampNumber(Number(n), 0, 100))
      : [],
    dashboardHighlight: clampString(content.dashboardHighlight, 800),
    pricingTitle: clampString(content.pricingTitle, 450),
    pricingSubtitle: clampString(content.pricingSubtitle, 1000),
    batchName: clampString(content.batchName, 300),
    nextStartDate: clampString(content.nextStartDate, 240),
    seatsLeft: clampNumber(Number(content.seatsLeft), 0, 1000),
    regularFee: clampNumber(Number(content.regularFee), 0, 500000),
    offerFee: clampNumber(Number(content.offerFee), 0, 500000),
    bookingFee: clampNumber(Number(content.bookingFee), 0, 500000),
    discountLabel: clampString(content.discountLabel, 240),
    installmentNote: clampString(content.installmentNote, 900),
    pricingFeatures: Array.isArray(content.pricingFeatures)
      ? content.pricingFeatures
          .filter((s): s is string => typeof s === 'string')
          .map((s) => clampString(s, 500))
          .filter(Boolean)
          .slice(0, 12)
      : [],
    contactPhone: clampString(content.contactPhone, 100),
    contactEmail: clampString(content.contactEmail, 200),
    contactAddress: clampString(content.contactAddress, 800),
    facebookUrl: clampString(content.facebookUrl, 400),
    youtubeUrl: clampString(content.youtubeUrl, 400),
    linkedinUrl: clampString(content.linkedinUrl, 400),
    footerCopyright: clampString(content.footerCopyright, 600),
  };

  try {
    await setDoc(doc(db, 'siteContent', 'main'), {
      ...sanitizedFields,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteContent/main');
  }

  return {
    ...sanitizedFields,
    updatedAt: content.updatedAt,
  };
}

export async function saveSiteCurriculum(content: SiteCurriculum): Promise<void> {
  const payload = {
    modulesTitle: clampString(content.modulesTitle, 500),
    modulesSubtitle: clampString(content.modulesSubtitle, 1000),
    modules: content.modules.slice(0, 12).map((m, idx) => ({
      id: clampString(m.id || `mod-${idx + 1}`, 60),
      number: clampString(m.number || String(idx + 1).padStart(2, '0'), 20),
      title: clampString(m.title, 400),
      subtitle: clampString(m.subtitle, 600),
      duration: clampString(m.duration, 240),
      lessons: (m.lessons || []).map((l) => clampString(l, 600)).filter(Boolean).slice(0, 12),
      outcome: clampString(m.outcome, 700),
    })),
    audienceTitle: clampString(content.audienceTitle, 500),
    audience: content.audience.slice(0, 8).map((a, idx) => ({
      id: clampString(a.id || `aud-${idx + 1}`, 60),
      icon: a.icon || 'graduation',
      title: clampString(a.title, 300),
      description: clampString(a.description, 800),
    })),
    benefitsTitle: clampString(content.benefitsTitle, 500),
    benefitsSubtitle: clampString(content.benefitsSubtitle, 1000),
    benefits: content.benefits.slice(0, 8).map((b, idx) => ({
      id: clampString(b.id || `ben-${idx + 1}`, 60),
      icon: b.icon || 'rocket',
      title: clampString(b.title, 400),
      description: clampString(b.description, 900),
    })),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'siteContent', 'curriculum'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteContent/curriculum');
  }
}

export async function saveSiteSocialProof(content: SiteSocialProof): Promise<void> {
  const payload = {
    testimonialsTitle: clampString(content.testimonialsTitle, 500),
    testimonialsSubtitle: clampString(content.testimonialsSubtitle, 1000),
    testimonials: content.testimonials.slice(0, 12).map((t, idx) => ({
      id: clampString(t.id || `test-${idx + 1}`, 60),
      name: clampString(t.name, 240),
      role: clampString(t.role, 360),
      result: clampString(t.result, 360),
      quote: clampString(t.quote, 1200),
      avatarUrl: clampString(t.avatarUrl, 400),
      rating: clampNumber(Number(t.rating || 5), 1, 5),
    })),
    faqTitle: clampString(content.faqTitle, 500),
    faqs: content.faqs.slice(0, 16).map((f, idx) => ({
      id: clampString(f.id || `faq-${idx + 1}`, 60),
      question: clampString(f.question, 600),
      answer: clampString(f.answer, 2000),
    })),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'siteContent', 'socialProof'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteContent/socialProof');
  }
}

export async function seedDefaultGatewaysIfEmpty(): Promise<PaymentGateway[]> {
  try {
    const existing = await getDocs(query(collection(db, 'paymentGateways'), limit(30)));
    if (!existing.empty) {
      return existing.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<PaymentGateway, 'id'>) }))
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    }

    const batch = writeBatch(db);
    for (const gw of DEFAULT_PAYMENT_GATEWAYS) {
      batch.set(doc(db, 'paymentGateways', gw.id), {
        name: gw.name,
        type: gw.type,
        enabled: gw.enabled,
        accountNumber: gw.accountNumber,
        accountType: gw.accountType,
        instructions: gw.instructions,
        chargePercent: gw.chargePercent,
        sortOrder: gw.sortOrder,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return DEFAULT_PAYMENT_GATEWAYS;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'paymentGateways');
  }
}

// ─── Admin Payment Gateways CRUD ─────────────────────────────────────────────

export async function listAllGateways(): Promise<PaymentGateway[]> {
  try {
    const snap = await getDocs(query(collection(db, 'paymentGateways'), limit(50)));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<PaymentGateway, 'id'>) }))
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'paymentGateways');
  }
}

export async function savePaymentGateway(gateway: PaymentGateway): Promise<void> {
  const safeId = gateway.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80) || `gw-${Date.now()}`;
  const payload = {
    name: clampString(gateway.name, 240),
    type: gateway.type,
    enabled: Boolean(gateway.enabled),
    accountNumber: clampString(gateway.accountNumber, 400),
    accountType: clampString(gateway.accountType, 200),
    instructions: clampString(gateway.instructions, 2000),
    chargePercent: clampNumber(Number(gateway.chargePercent || 0), 0, 25),
    sortOrder: clampNumber(Number(gateway.sortOrder || 0), 0, 100),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'paymentGateways', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `paymentGateways/${safeId}`);
  }
}

export async function deletePaymentGateway(gatewayId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'paymentGateways', gatewayId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `paymentGateways/${gatewayId}`);
  }
}

// ─── Admin Admissions Management ─────────────────────────────────────────────

export async function listAdmissions(): Promise<AdmissionRecord[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'admissions'), orderBy('createdAt', 'desc'), limit(200)),
    );
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdmissionRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admissions');
  }
}

export async function updateAdmissionAdmin(
  admissionId: string,
  updates: {
    status?: AdmissionStatus;
    paymentStatus?: PaymentStatus;
    paidAmount?: number;
    amountDue?: number;
    adminNotes?: string;
  },
  isFullAdmin: boolean,
): Promise<void> {
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (updates.status !== undefined) payload.status = updates.status;
  if (updates.adminNotes !== undefined) payload.adminNotes = clampString(updates.adminNotes, 600);
  if (isFullAdmin) {
    if (updates.paymentStatus !== undefined) payload.paymentStatus = updates.paymentStatus;
    if (updates.paidAmount !== undefined) {
      payload.paidAmount = clampNumber(updates.paidAmount, 0, 500000);
    }
    if (updates.amountDue !== undefined) {
      payload.amountDue = clampNumber(updates.amountDue, 0, 500000);
    }
  }

  try {
    await updateDoc(doc(db, 'admissions', admissionId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `admissions/${admissionId}`);
  }
}

export async function deleteAdmission(admissionId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'admissions', admissionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admissions/${admissionId}`);
  }
}

// ─── Admin Payment Ledger ────────────────────────────────────────────────────

export async function listPayments(): Promise<PaymentRecord[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'payments'), orderBy('createdAt', 'desc'), limit(200)),
    );
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PaymentRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'payments');
  }
}

export async function recordManualPayment(params: {
  admission: AdmissionRecord;
  gatewayId: string;
  gatewayName: string;
  amount: number;
  transactionId: string;
  senderNumber: string;
  note: string;
  markVerified: boolean;
}): Promise<void> {
  const payRef = doc(collection(db, 'payments'));
  const admRef = doc(db, 'admissions', params.admission.id);
  const amount = clampNumber(params.amount, 1, 500000);

  try {
    const batch = writeBatch(db);
    batch.set(payRef, {
      admissionId: params.admission.id,
      referenceCode: params.admission.referenceCode,
      studentName: params.admission.fullName,
      gatewayId: clampString(params.gatewayId, 80),
      gatewayName: clampString(params.gatewayName, 80),
      amount,
      transactionId: clampString(params.transactionId, 80),
      senderNumber: clampString(params.senderNumber, 24),
      status: params.markVerified ? 'verified' : 'pending_verification',
      note: clampString(params.note, 400),
      ownerId: params.admission.ownerId || '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (params.markVerified) {
      const nextPaid = clampNumber((params.admission.paidAmount || 0) + amount, 0, 500000);
      batch.update(admRef, {
        paidAmount: nextPaid,
        paymentStatus: 'verified',
        status: params.admission.status === 'pending' ? 'enrolled' : params.admission.status,
        gatewayId: clampString(params.gatewayId, 80),
        gatewayName: clampString(params.gatewayName, 80),
        transactionId: clampString(params.transactionId, 80),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.update(admRef, {
        paymentStatus: 'pending_verification',
        gatewayId: clampString(params.gatewayId, 80),
        gatewayName: clampString(params.gatewayName, 80),
        transactionId: clampString(params.transactionId, 80),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'payments');
  }
}

export async function updatePaymentStatus(
  payment: PaymentRecord,
  newStatus: Exclude<PaymentStatus, 'unpaid'>,
  relatedAdmission?: AdmissionRecord,
): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'payments', payment.id), {
      status: newStatus,
      updatedAt: serverTimestamp(),
    });

    if (relatedAdmission) {
      let nextPaid = relatedAdmission.paidAmount || 0;
      if (newStatus === 'verified' && payment.status !== 'verified') {
        nextPaid = clampNumber(nextPaid + payment.amount, 0, 500000);
      } else if (newStatus === 'refunded' && payment.status === 'verified') {
        nextPaid = clampNumber(nextPaid - payment.amount, 0, 500000);
      }

      batch.update(doc(db, 'admissions', relatedAdmission.id), {
        paidAmount: nextPaid,
        paymentStatus: newStatus,
        status:
          newStatus === 'verified' && relatedAdmission.status === 'pending'
            ? 'enrolled'
            : relatedAdmission.status,
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `payments/${payment.id}`);
  }
}

export async function deletePayment(paymentId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'payments', paymentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `payments/${paymentId}`);
  }
}

// ─── Admin User & Role Management ────────────────────────────────────────────

export async function listUsers(): Promise<UserProfile[]> {
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(200)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<UserProfile, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function listAdminRoles(): Promise<AdminRoleRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'admins'), limit(100)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdminRoleRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admins');
  }
}

export async function assignUserRole(params: {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  isActive: boolean;
  userDocExists: boolean;
}): Promise<void> {
  const actorUid = auth.currentUser?.uid;
  if (!actorUid) throw new Error('অ্যাডমিন লগইন প্রয়োজন।');

  const safeUid = params.uid.replace(/[^a-zA-Z0-9_-]/g, '');
  if (!safeUid) throw new Error('সঠিক User UID দিন।');

  try {
    const batch = writeBatch(db);
    if (params.userDocExists) {
      batch.update(doc(db, 'users', safeUid), {
        role: params.role,
        isActive: params.isActive,
        updatedAt: serverTimestamp(),
      });
    }

    const adminRef = doc(db, 'admins', safeUid);
    if (params.role === 'admin' || params.role === 'staff') {
      const existingAdmin = await getDoc(adminRef);
      if (existingAdmin.exists()) {
        batch.update(adminRef, {
          displayName: clampString(params.displayName, 120),
          role: params.role,
          assignedBy: actorUid,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(adminRef, {
          email: clampString(params.email, 160),
          displayName: clampString(params.displayName, 120),
          role: params.role,
          assignedBy: actorUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } else {
      batch.delete(adminRef);
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `admins/${safeUid}`);
  }
}

export async function removeAdminRecord(uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admins/${uid}`);
  }
}

// ─── Dynamic Payment Settings CRUD & Immutable Audit Log ─────────────────────

function validatePaymentSettingSecurity(setting: PaymentSetting): void {
  const fieldsToScan = [
    setting.accountNumber,
    setting.accountHolder,
    setting.bankName,
    setting.branchName,
    setting.routingNumber,
    setting.cardLabel,
    setting.instructionsEn,
    setting.instructionsBn,
  ];
  for (const val of fieldsToScan) {
    const issue = detectSensitivePaymentData(val);
    if (issue) throw new Error(issue);
  }
  const cleanLast4 = (setting.last4 || '').trim();
  if (cleanLast4 && !/^\d{1,4}$/.test(cleanLast4)) {
    throw new Error('Last 4 ফিল্ডে শুধুমাত্র সর্বোচ্চ ৪টি সংখ্যা (0–9) দিন।');
  }
}

function buildPaymentSettingPayload(setting: PaymentSetting, actorUid: string, actorEmail: string) {
  const minAmount = clampNumber(Number(setting.minAmount || 0), 0, 500000);
  const maxAmount = clampNumber(Number(setting.maxAmount || minAmount), minAmount, 500000);
  const safeKey =
    (setting.methodKey || setting.category || 'custom')
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '-')
      .slice(0, 64) || 'custom';

  return {
    methodKey: safeKey,
    nameEn: clampString(setting.nameEn, 180) || 'Payment Method',
    nameBn: clampString(setting.nameBn, 240) || clampString(setting.nameEn, 180) || 'পেমেন্ট মাধ্যম',
    category: setting.category,
    enabled: Boolean(setting.enabled),
    mode: setting.mode,
    accountNumber: clampString(setting.accountNumber, 200),
    accountHolder: clampString(setting.accountHolder, 240),
    bankName: clampString(setting.bankName, 240),
    branchName: clampString(setting.branchName, 240),
    routingNumber: clampString(setting.routingNumber, 120),
    cardLabel: clampString(setting.cardLabel, 240),
    last4: (setting.last4 || '').replace(/\D/g, '').slice(0, 4),
    instructionsEn: clampString(setting.instructionsEn, 1800),
    instructionsBn: clampString(setting.instructionsBn, 3000),
    extraFeePercent: clampNumber(Number(setting.extraFeePercent || 0), 0, 25),
    minAmount,
    maxAmount,
    sortOrder: clampNumber(Number(setting.sortOrder || 0), 0, 100),
    updatedBy: actorUid,
    updatedByEmail: clampString(actorEmail, 200),
    updatedAt: serverTimestamp(),
  };
}

export async function fetchEnabledPaymentSettings(): Promise<PaymentSetting[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'paymentSettings'), where('enabled', '==', true), limit(30)),
    );
    if (snap.empty) {
      return DEFAULT_PAYMENT_SETTINGS.filter((m) => m.enabled);
    }
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<PaymentSetting, 'id'>) }))
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch (error) {
    console.warn('Using default payment settings:', error);
    return DEFAULT_PAYMENT_SETTINGS.filter((m) => m.enabled);
  }
}

export async function listAllPaymentSettings(): Promise<PaymentSetting[]> {
  try {
    const snap = await getDocs(query(collection(db, 'paymentSettings'), limit(50)));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<PaymentSetting, 'id'>) }))
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'paymentSettings');
  }
}

export async function listPaymentSettingsAudit(maxRows = 30): Promise<PaymentSettingAuditLog[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'paymentSettingsAudit'), orderBy('createdAt', 'desc'), limit(maxRows)),
    );
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<PaymentSettingAuditLog, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'paymentSettingsAudit');
  }
}

export async function savePaymentSetting(
  setting: PaymentSetting,
  action: PaymentAuditAction = 'updated',
  summary?: string,
): Promise<PaymentSetting> {
  const actor = auth.currentUser;
  if (!actor) throw new Error('অ্যাডমিন লগইন প্রয়োজন।');

  validatePaymentSettingSecurity(setting);

  const safeId =
    setting.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80) ||
    `${setting.category || 'method'}-${Date.now()}`;
  const payload = buildPaymentSettingPayload(setting, actor.uid, actor.email || '');
  const auditRef = doc(collection(db, 'paymentSettingsAudit'));

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'paymentSettings', safeId), payload);
    batch.set(auditRef, {
      methodId: safeId,
      methodName: clampString(`${payload.nameEn} (${payload.nameBn})`, 240),
      action,
      summary: clampString(
        summary ||
          `${payload.nameEn} — ${payload.enabled ? 'Enabled' : 'Disabled'}, Mode: ${payload.mode}, Fee: ${payload.extraFeePercent}%`,
        600,
      ),
      updatedBy: actor.uid,
      updatedByEmail: clampString(actor.email || '', 200),
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `paymentSettings/${safeId}`);
  }

  return {
    ...setting,
    ...payload,
    id: safeId,
    updatedAt: undefined,
  };
}

export async function reorderPaymentSettings(orderedList: PaymentSetting[]): Promise<void> {
  const actor = auth.currentUser;
  if (!actor) throw new Error('অ্যাডমিন লগইন প্রয়োজন।');

  const actorEmail = clampString(actor.email || '', 200);
  try {
    const batch = writeBatch(db);
    orderedList.forEach((item, index) => {
      const safeId = item.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
      if (!safeId) return;
      batch.set(
        doc(db, 'paymentSettings', safeId),
        buildPaymentSettingPayload(
          { ...item, sortOrder: index + 1 },
          actor.uid,
          actorEmail,
        ),
      );
    });
    batch.set(doc(collection(db, 'paymentSettingsAudit')), {
      methodId: 'all',
      methodName: 'Display Order',
      action: 'reordered',
      summary: clampString(
        `ক্রম আপডেট: ${orderedList.map((m) => m.nameEn).join(' → ')}`,
        600,
      ),
      updatedBy: actor.uid,
      updatedByEmail: actorEmail,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'paymentSettings');
  }
}

export async function seedDefaultPaymentSettingsIfEmpty(): Promise<PaymentSetting[]> {
  const actor = auth.currentUser;
  if (!actor) throw new Error('অ্যাডমিন লগইন প্রয়োজন।');

  try {
    const existing = await getDocs(query(collection(db, 'paymentSettings'), limit(30)));
    if (!existing.empty) {
      return existing.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<PaymentSetting, 'id'>) }))
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    }

    const actorEmail = clampString(actor.email || '', 200);
    const batch = writeBatch(db);
    for (const item of DEFAULT_PAYMENT_SETTINGS) {
      batch.set(
        doc(db, 'paymentSettings', item.id),
        buildPaymentSettingPayload(item, actor.uid, actorEmail),
      );
    }
    batch.set(doc(collection(db, 'paymentSettingsAudit')), {
      methodId: 'defaults',
      methodName: 'Default 5 Methods',
      action: 'seeded',
      summary: 'Loaded default bKash, Nagad, Rocket, Bank Transfer, and Card settings',
      updatedBy: actor.uid,
      updatedByEmail: actorEmail,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
    return DEFAULT_PAYMENT_SETTINGS;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'paymentSettings');
  }
}

export async function deletePaymentSetting(method: PaymentSetting): Promise<void> {
  const actor = auth.currentUser;
  if (!actor) throw new Error('অ্যাডমিন লগইন প্রয়োজন।');

  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'paymentSettings', method.id));
    batch.set(doc(collection(db, 'paymentSettingsAudit')), {
      methodId: method.id,
      methodName: clampString(`${method.nameEn} (${method.nameBn})`, 240),
      action: 'deleted',
      summary: `Deleted payment method ${method.nameEn}`,
      updatedBy: actor.uid,
      updatedByEmail: clampString(actor.email || '', 200),
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `paymentSettings/${method.id}`);
  }
}
