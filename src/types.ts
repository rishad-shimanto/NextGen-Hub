import type { Timestamp } from 'firebase/firestore';

export const BD_PHONE_REGEX = /^(\+?880|0)1[3-9][0-9]{8}$/;
export const REF_CODE_REGEX = /^[A-Z0-9-]+$/;

export const OCCUPATIONS = ['শিক্ষার্থী', 'চাকরিজীবী', 'ব্যবসায়ী', 'অন্যান্য'] as const;
export type Occupation = (typeof OCCUPATIONS)[number];

export const CLASS_MODES = ['অফলাইন (সরাসরি)', 'অনলাইন (লাইভ)'] as const;
export type ClassMode = (typeof CLASS_MODES)[number];

export const GOALS = [
  'ফ্রিল্যান্সিং করা',
  'চাকরি পাওয়া',
  'নিজের ব্যবসার প্রমোশন',
  'স্কিল ডেভেলপমেন্ট',
] as const;
export type LearningGoal = (typeof GOALS)[number];

export const GATEWAY_TYPES = ['mobile_banking', 'sslcommerz', 'bank', 'card'] as const;
export type GatewayType = (typeof GATEWAY_TYPES)[number];

export const PAYMENT_STATUSES = [
  'unpaid',
  'pending_verification',
  'verified',
  'failed',
  'refunded',
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const ADMISSION_STATUSES = ['pending', 'contacted', 'enrolled', 'cancelled'] as const;
export type AdmissionStatus = (typeof ADMISSION_STATUSES)[number];

export const USER_ROLES = ['student', 'staff', 'admin'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export interface SiteMainContent {
  brandName: string;
  heroBadge: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroDuration: string;
  heroClasses: string;
  heroModeNote: string;
  dashboardTitle: string;
  dashboardSubtitle: string;
  dashboardReach: string;
  dashboardReachLabel: string;
  dashboardRoas: string;
  dashboardRoasLabel: string;
  dashboardStudents: string;
  dashboardStudentsLabel: string;
  dashboardChart: number[];
  dashboardHighlight: string;
  pricingTitle: string;
  pricingSubtitle: string;
  batchName: string;
  nextStartDate: string;
  seatsLeft: number;
  regularFee: number;
  offerFee: number;
  bookingFee: number;
  discountLabel: string;
  installmentNote: string;
  pricingFeatures: string[];
  contactPhone: string;
  contactEmail: string;
  contactAddress: string;
  facebookUrl: string;
  youtubeUrl: string;
  linkedinUrl: string;
  footerCopyright: string;
  updatedAt?: Timestamp;
}

export interface CourseModule {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  duration: string;
  lessons: string[];
  outcome: string;
}

export interface AudienceItem {
  id: string;
  icon: 'graduation' | 'briefcase' | 'store' | 'laptop';
  title: string;
  description: string;
}

export interface BenefitItem {
  id: string;
  icon: 'rocket' | 'headphones' | 'video' | 'award';
  title: string;
  description: string;
}

export interface SiteCurriculum {
  modulesTitle: string;
  modulesSubtitle: string;
  modules: CourseModule[];
  audienceTitle: string;
  audience: AudienceItem[];
  benefitsTitle: string;
  benefitsSubtitle: string;
  benefits: BenefitItem[];
  updatedAt?: Timestamp;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  result: string;
  quote: string;
  avatarUrl: string;
  rating: number;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface SiteSocialProof {
  testimonialsTitle: string;
  testimonialsSubtitle: string;
  testimonials: TestimonialItem[];
  faqTitle: string;
  faqs: FaqItem[];
  updatedAt?: Timestamp;
}

export interface PaymentGateway {
  id: string;
  name: string;
  type: GatewayType;
  enabled: boolean;
  accountNumber: string;
  accountType: string;
  instructions: string;
  chargePercent: number;
  sortOrder: number;
  updatedAt?: Timestamp;
}

export interface AdmissionRecord {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  occupation: Occupation;
  classMode: ClassMode;
  goal: LearningGoal;
  question: string;
  referenceCode: string;
  gatewayId: string;
  gatewayName: string;
  amountDue: number;
  paidAmount: number;
  transactionId: string;
  senderNumber: string;
  paymentStatus: PaymentStatus;
  status: AdmissionStatus;
  adminNotes: string;
  ownerId: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface PaymentRecord {
  id: string;
  admissionId: string;
  referenceCode: string;
  studentName: string;
  gatewayId: string;
  gatewayName: string;
  amount: number;
  transactionId: string;
  senderNumber: string;
  status: Exclude<PaymentStatus, 'unpaid'>;
  note: string;
  ownerId: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface UserProfile {
  id: string;
  displayName: string;
  email: string;
  phone: string;
  role: UserRole;
  isActive: boolean;
  notes: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface AdminRoleRecord {
  id: string;
  email: string;
  displayName: string;
  role: 'admin' | 'staff';
  assignedBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface AdmissionFormInput {
  fullName: string;
  phone: string;
  email: string;
  occupation: Occupation;
  classMode: ClassMode;
  goal: LearningGoal;
  question: string;
  payNow: boolean;
  gatewayId: string;
  gatewayName: string;
  paymentAmount: number;
  transactionId: string;
  senderNumber: string;
}

export const ADMISSION_STATUS_LABELS: Record<AdmissionStatus, string> = {
  pending: 'অপেক্ষমাণ',
  contacted: 'যোগাযোগ হয়েছে',
  enrolled: 'ভর্তি সম্পন্ন',
  cancelled: 'বাতিল',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  unpaid: 'অপরিশোধিত',
  pending_verification: 'যাচাই চলছে',
  verified: 'যাচাইকৃত',
  failed: 'ব্যর্থ',
  refunded: 'রিফান্ড',
};

export const GATEWAY_TYPE_LABELS: Record<GatewayType, string> = {
  mobile_banking: 'মোবাইল ব্যাংকিং (bKash/Nagad/Rocket)',
  sslcommerz: 'অনলাইন গেটওয়ে (SSLCommerz)',
  bank: 'ব্যাংক ট্রান্সফার',
  card: 'ডেবিট / ক্রেডিট কার্ড',
};

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'সুপার অ্যাডমিন',
  staff: 'স্টাফ / ম্যানেজার',
  student: 'শিক্ষার্থী',
};

export const PAYMENT_METHOD_CATEGORIES = [
  'bkash',
  'nagad',
  'rocket',
  'bank',
  'card',
  'custom',
] as const;
export type PaymentMethodCategory = (typeof PAYMENT_METHOD_CATEGORIES)[number];

export const PAYMENT_METHOD_MODES = [
  'Personal',
  'Merchant',
  'Send Money',
  'Payment',
  'Gateway',
] as const;
export type PaymentMethodMode = (typeof PAYMENT_METHOD_MODES)[number];

export interface PaymentSetting {
  id: string;
  methodKey: string;
  nameEn: string;
  nameBn: string;
  category: PaymentMethodCategory;
  enabled: boolean;
  mode: PaymentMethodMode;
  accountNumber: string;
  accountHolder: string;
  bankName: string;
  branchName: string;
  routingNumber: string;
  cardLabel: string;
  last4: string;
  instructionsEn: string;
  instructionsBn: string;
  extraFeePercent: number;
  minAmount: number;
  maxAmount: number;
  sortOrder: number;
  updatedBy: string;
  updatedByEmail: string;
  updatedAt?: Timestamp;
}

export const PAYMENT_AUDIT_ACTIONS = [
  'created',
  'updated',
  'enabled',
  'disabled',
  'reordered',
  'deleted',
  'seeded',
  'reset',
] as const;
export type PaymentAuditAction = (typeof PAYMENT_AUDIT_ACTIONS)[number];

export interface PaymentSettingAuditLog {
  id: string;
  methodId: string;
  methodName: string;
  action: PaymentAuditAction;
  summary: string;
  updatedBy: string;
  updatedByEmail: string;
  createdAt?: Timestamp;
}

export const PAYMENT_CATEGORY_LABELS: Record<PaymentMethodCategory, string> = {
  bkash: 'bKash (বিকাশ)',
  nagad: 'Nagad (নগদ)',
  rocket: 'Rocket (রকেট)',
  bank: 'Bank Transfer (ব্যাংক)',
  card: 'Card / Gateway (কার্ড)',
  custom: 'Custom Method (অন্যান্য)',
};

export const PAYMENT_MODE_LABELS: Record<PaymentMethodMode, { en: string; bn: string }> = {
  Personal: { en: 'Personal', bn: 'পার্সোনাল (Personal)' },
  Merchant: { en: 'Merchant', bn: 'মার্চেন্ট (Merchant)' },
  'Send Money': { en: 'Send Money', bn: 'সেন্ড মানি (Send Money)' },
  Payment: { en: 'Payment', bn: 'পেমেন্ট (Payment)' },
  Gateway: { en: 'Gateway', bn: 'অনলাইন গেটওয়ে (Gateway)' },
};

export const PAYMENT_AUDIT_ACTION_LABELS: Record<PaymentAuditAction, string> = {
  created: 'নতুন যোগ',
  updated: 'আপডেট',
  enabled: 'চালু করা হয়েছে',
  disabled: 'বন্ধ করা হয়েছে',
  reordered: 'ক্রম পরিবর্তন',
  deleted: 'মুছে ফেলা',
  seeded: 'ডিফল্ট লোড',
  reset: 'রিসেট',
};

function passesLuhnCheck(digits: string): boolean {
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

/**
 * Blocks accidental entry of raw card PANs, CVV/CVC, PINs, or secret API keys
 * inside client-readable Firestore paymentSettings documents.
 */
export function detectSensitivePaymentData(value: string): string | null {
  if (!value) return null;
  if (/(sk_live_|sk_test_|rk_live_|whsec_|AIza[0-9A-Za-z\-_]{10,}|store_passwd|app_secret|api_secret)/i.test(value)) {
    return 'Secret API key বা gateway password এখানে রাখা যাবে না। সার্ভার Environment Variables ব্যবহার করুন।';
  }
  if (/\b(cvv|cvc|pin|passcode)\s*[:=\-]?\s*\d{3,6}\b/i.test(value)) {
    return 'CVV, CVC বা PIN নম্বর এখানে সংরক্ষণ করা যাবে না।';
  }
  const candidates = value.match(/(?:\d[\s\-]?){13,19}/g);
  if (candidates) {
    for (const raw of candidates) {
      const digits = raw.replace(/\D/g, '');
      if (digits.length >= 13 && digits.length <= 19 && passesLuhnCheck(digits)) {
        return 'সম্পূর্ণ কার্ড নম্বর (PAN) এখানে সংরক্ষণ করা যাবে না। শুধুমাত্র শেষ ৪ ডিজিট (Last 4) অথবা গেটওয়ে লেবেল দিন।';
      }
    }
  }
  return null;
}

export function sanitizeUrl(url: string | undefined): string {
  if (!url) return '#';
  const trimmed = url.trim();
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }
  return '#';
}
