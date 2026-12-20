import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Download,
  Edit3,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Menu,
  Phone,
  RefreshCw,
  Search,
  Shield,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import {
  DEFAULT_PAYMENT_GATEWAYS,
  DEFAULT_PAYMENT_SETTINGS,
  formatBDT,
} from '../../data/defaultContent';
import {
  auth,
  formatAuthError,
  googleProvider,
  verifyAdminSessionWithBackend,
} from '../../lib/firebase';
import {
  deleteAdmission,
  listAdmissions,
  listAdminRoles,
  listAllGateways,
  listAllPaymentSettings,
  listPayments,
  listPaymentSettingsAudit,
  listUsers,
  recordManualPayment,
  updateAdmissionAdmin,
} from '../../services/firestoreService';
import {
  ADMISSION_STATUSES,
  ADMISSION_STATUS_LABELS,
  PAYMENT_STATUSES,
  PAYMENT_STATUS_LABELS,
  ROLE_LABELS,
  type AdminRoleRecord,
  type AdmissionRecord,
  type AdmissionStatus,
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
} from '../../types';
import { ContentEditorTab } from './ContentEditorTab';
import { PaymentsTab } from './PaymentsTab';
import { UsersTab } from './UsersTab';

type AdminTab = 'overview' | 'admissions' | 'payments' | 'editor' | 'users';

interface AdminPanelProps {
  user: User | null;
  authReady: boolean;
  userRole: UserRole;
  siteMain: SiteMainContent;
  curriculum: SiteCurriculum;
  socialProof: SiteSocialProof;
  onSiteContentUpdated: (bundle: {
    main?: SiteMainContent;
    curriculum?: SiteCurriculum;
    socialProof?: SiteSocialProof;
  }) => void;
  onGatewaysUpdated: (gateways: PaymentGateway[]) => void;
  onPaymentSettingsUpdated: (settings: PaymentSetting[]) => void;
  sessionExpiredNotice?: boolean;
  onClearSessionExpired?: () => void;
  onBackToSite: () => void;
}

const ADMIN_COPY = {
  bn: {
    navOverview: 'ওভারভিউ',
    navAdmissions: 'ভর্তি আবেদন',
    navPayments: 'পেমেন্ট ও গেটওয়ে',
    navEditor: 'পেজ এডিটর',
    navUsers: 'ইউজার ম্যানেজমেন্ট',
    refresh: 'রিফ্রেশ',
    sitePreview: 'সাইট প্রিভিউ',
    backToSite: 'ল্যান্ডিং পেজ দেখুন',
    logout: 'লগআউট',
    searchPlaceholder: 'নাম, মোবাইল, রেফারেন্স বা TrxID খুঁজুন...',
    allStatuses: 'সব অবস্থা',
    exportCsv: 'CSV এক্সপোর্ট',
    noAdmissions: 'কোনো আবেদন পাওয়া যায়নি।',
    colStudent: 'শিক্ষার্থী',
    colPhone: 'মোবাইল',
    colModeGoal: 'মাধ্যম ও উদ্দেশ্য',
    colPayment: 'পেমেন্ট',
    colStatus: 'অবস্থা',
    colDetails: 'বিস্তারিত',
    viewEdit: 'দেখুন / এডিট',
    phoneLabel: 'মোবাইল',
    emailLabel: 'ইমেইল',
    gatewayTrxLabel: 'গেটওয়ে / TrxID',
    feeSummaryLabel: 'পরিশোধিত / মোট ফি',
    studentQuestion: 'শিক্ষার্থীর প্রশ্ন / কোর্স',
    admissionStatus: 'ভর্তির অবস্থা',
    paymentStatus: 'পেমেন্ট অবস্থা',
    adminNote: 'অ্যাডমিন / ফলো-আপ নোট',
    adminNotePlaceholder: 'কলের সারাংশ বা ব্যাচ সংক্রান্ত নোট...',
    manualPayTitle: 'ম্যানুয়াল পেমেন্ট যুক্ত করুন',
    amountPlaceholder: 'টাকা (৳)',
    trxPlaceholder: 'TrxID / রশিদ নং',
    verifyManualPay: 'যাচাইকৃত পেমেন্ট হিসেবে যুক্ত করুন',
    deleteBtn: 'মুছুন',
    closeBtn: 'বন্ধ করুন',
    updateBtn: 'আপডেট করুন',
    savingBtn: 'সেভ হচ্ছে...',
    statTotal: 'মোট ভর্তি আবেদন',
    statEnrolled: 'নিশ্চিত ভর্তি',
    statPendingPay: 'যাচাইযোগ্য পেমেন্ট',
    statRevenue: 'মোট যাচাইকৃত আয়',
    statusChartTitle: 'আবেদনের অবস্থা',
    recentAdmissions: 'সাম্প্রতিক আবেদন',
    viewAll: 'সবগুলো দেখুন',
    emptyRecent: 'এখনো কোনো ভর্তি আবেদন জমা পড়েনি।',
  },
  en: {
    navOverview: 'Overview',
    navAdmissions: 'Admissions',
    navPayments: 'Payments & Methods',
    navEditor: 'Page Editor',
    navUsers: 'User Management',
    refresh: 'Refresh',
    sitePreview: 'Site Preview',
    backToSite: 'View Live Site',
    logout: 'Sign Out',
    searchPlaceholder: 'Search name, phone, reference, or TrxID...',
    allStatuses: 'All Statuses',
    exportCsv: 'CSV Export',
    noAdmissions: 'No admissions matched your filter.',
    colStudent: 'Student',
    colPhone: 'Mobile',
    colModeGoal: 'Mode & Goal',
    colPayment: 'Payment',
    colStatus: 'Status',
    colDetails: 'Actions',
    viewEdit: 'View / Edit',
    phoneLabel: 'Mobile',
    emailLabel: 'Email',
    gatewayTrxLabel: 'Gateway / TrxID',
    feeSummaryLabel: 'Paid / Total Fee',
    studentQuestion: 'Student Note / Program',
    admissionStatus: 'Admission Status',
    paymentStatus: 'Payment Status',
    adminNote: 'Admin / Follow-up Note',
    adminNotePlaceholder: 'Call summary, follow-up date, or batch note...',
    manualPayTitle: 'Record Manual Payment',
    amountPlaceholder: 'Amount (৳)',
    trxPlaceholder: 'TrxID / Receipt No.',
    verifyManualPay: 'Add as Verified Payment',
    deleteBtn: 'Delete',
    closeBtn: 'Close',
    updateBtn: 'Update',
    savingBtn: 'Saving...',
    statTotal: 'Total Admissions',
    statEnrolled: 'Enrolled Students',
    statPendingPay: 'Pending Verification',
    statRevenue: 'Verified Revenue',
    statusChartTitle: 'Application Pipeline',
    recentAdmissions: 'Recent Admissions',
    viewAll: 'View All',
    emptyRecent: 'No admission applications received yet.',
  },
} as const;

const ADMISSION_STATUS_EN: Record<AdmissionStatus, string> = {
  pending: 'Pending',
  contacted: 'Contacted',
  enrolled: 'Enrolled',
  cancelled: 'Cancelled',
};

const PAYMENT_STATUS_EN: Record<PaymentStatus, string> = {
  unpaid: 'Unpaid',
  pending_verification: 'Pending Verification',
  verified: 'Verified',
  failed: 'Failed',
  refunded: 'Refunded',
};

function getAdmissionBadgeClass(status: AdmissionStatus): string {
  switch (status) {
    case 'enrolled':
      return 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30';
    case 'contacted':
      return 'bg-[#38f2e8]/12 text-[#38f2e8] border border-[#38f2e8]/30';
    case 'cancelled':
      return 'bg-red-500/12 text-red-300 border border-red-500/25';
    default:
      return 'bg-amber-500/15 text-amber-300 border border-amber-500/30';
  }
}

function getPaymentStatusTextClass(status: PaymentStatus): string {
  switch (status) {
    case 'verified':
      return 'text-emerald-400';
    case 'pending_verification':
      return 'text-amber-300';
    case 'failed':
    case 'refunded':
      return 'text-red-400';
    default:
      return 'text-[#7f9cb2]';
  }
}

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  user,
  authReady,
  userRole,
  siteMain,
  curriculum,
  socialProof,
  onSiteContentUpdated,
  onGatewaysUpdated,
  onPaymentSettingsUpdated,
  sessionExpiredNotice = false,
  onClearSessionExpired,
  onBackToSite,
}) => {
  const { lang, setLang } = useLanguage();
  const copy = ADMIN_COPY[lang];

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [authError, setAuthError] = useState('');

  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [admissions, setAdmissions] = useState<AdmissionRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [, setGateways] = useState<PaymentGateway[]>(DEFAULT_PAYMENT_GATEWAYS);
  const [paymentSettings, setPaymentSettings] = useState<PaymentSetting[]>(
    DEFAULT_PAYMENT_SETTINGS,
  );
  const [hasSavedPaymentSettings, setHasSavedPaymentSettings] = useState(false);
  const [paymentAuditLogs, setPaymentAuditLogs] = useState<PaymentSettingAuditLog[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [adminRoles, setAdminRoles] = useState<AdminRoleRecord[]>([]);

  // Admissions filtering & detail modal
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | AdmissionStatus>('all');
  const [selectedAdmission, setSelectedAdmission] = useState<AdmissionRecord | null>(null);
  const [editNote, setEditNote] = useState('');
  const [editStatus, setEditStatus] = useState<AdmissionStatus>('pending');
  const [editPayStatus, setEditPayStatus] = useState<PaymentStatus>('unpaid');
  const [manualPayAmount, setManualPayAmount] = useState('');
  const [manualPayTrx, setManualPayTrx] = useState('');
  const [manualPayGw, setManualPayGw] = useState('');
  const [savingDetail, setSavingDetail] = useState(false);

  const isFullAdmin = userRole === 'admin';
  const canAccessPanel = userRole === 'admin';

  const statusLabel = (st: AdmissionStatus) =>
    lang === 'bn' ? ADMISSION_STATUS_LABELS[st] : ADMISSION_STATUS_EN[st];
  const payStatusLabel = (st: PaymentStatus) =>
    lang === 'bn' ? PAYMENT_STATUS_LABELS[st] : PAYMENT_STATUS_EN[st];

  const refreshData = useCallback(async () => {
    if (!user || !canAccessPanel) return;
    setLoading(true);
    setLoadError('');
    try {
      const [admList, payList, gwList, psList] = await Promise.all([
        listAdmissions(),
        listPayments(),
        listAllGateways(),
        listAllPaymentSettings(),
      ]);
      setAdmissions(admList);
      setPayments(payList);
      const effectiveGateways = gwList.length > 0 ? gwList : DEFAULT_PAYMENT_GATEWAYS;
      setGateways(effectiveGateways);
      onGatewaysUpdated(effectiveGateways.filter((g) => g.enabled));

      setHasSavedPaymentSettings(psList.length > 0);
      const effectiveSettings = psList.length > 0 ? psList : DEFAULT_PAYMENT_SETTINGS;
      setPaymentSettings(effectiveSettings);
      onPaymentSettingsUpdated(effectiveSettings.filter((m) => m.enabled));

      if (isFullAdmin) {
        const [uList, aList, auditList] = await Promise.all([
          listUsers(),
          listAdminRoles(),
          listPaymentSettingsAudit(40),
        ]);
        setUsers(uList);
        setAdminRoles(aList);
        setPaymentAuditLogs(auditList);
      }
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'ড্যাশবোর্ড ডাটা লোড করতে সমস্যা হয়েছে।',
      );
    } finally {
      setLoading(false);
    }
  }, [user, canAccessPanel, isFullAdmin, onGatewaysUpdated, onPaymentSettingsUpdated]);

  useEffect(() => {
    if (authReady && user && canAccessPanel) {
      refreshData();
    }
  }, [authReady, user, canAccessPanel, refreshData]);

  const clearAdminSessionState = useCallback(() => {
    setAdmissions([]);
    setPayments([]);
    setUsers([]);
    setAdminRoles([]);
    setPaymentAuditLogs([]);
    setSelectedAdmission(null);
    setLoadError('');
    setAuthError('');
    setActiveTab('overview');
    setSidebarOpen(false);
  }, []);

  // Periodically check ID token validity when admin returns to the tab
  useEffect(() => {
    if (!user || !canAccessPanel) return;
    const handleVisibility = async () => {
      if (document.visibilityState !== 'visible') return;
      const result = await verifyAdminSessionWithBackend(false);
      if (result.status === 'token_expired') {
        clearAdminSessionState();
        setAuthError(
          lang === 'bn'
            ? 'আপনার সেশনের মেয়াদ শেষ হয়ে গেছে। আবার Google দিয়ে লগইন করুন।'
            : 'Your session has expired. Please sign in with Google again.',
        );
        await signOut(auth).catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [user, canAccessPanel, lang, clearAdminSessionState]);

  const handleLogin = async () => {
    setAuthError('');
    onClearSessionExpired?.();
    setLoggingIn(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const check = await verifyAdminSessionWithBackend(true);
      if (check.status === 'token_expired') {
        await signOut(auth).catch(() => {});
        setAuthError(formatAuthError({ code: 'auth/id-token-expired' }, lang));
        return;
      }
      if (check.status === 'email_not_verified') {
        setAuthError(
          lang === 'bn'
            ? 'আপনার Google ইমেইলটি ভেরিফায়েড নয়।'
            : 'Your Google email address is not verified.',
        );
        return;
      }
      if (cred.user) {
        // Auto-redirect to Admin Overview dashboard upon successful sign-in
        setActiveTab('overview');
      }
    } catch (err) {
      setAuthError(formatAuthError(err, lang));
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    clearAdminSessionState();
    onClearSessionExpired?.();
    await signOut(auth);
  };

  const openAdmissionModal = (adm: AdmissionRecord) => {
    setSelectedAdmission(adm);
    setEditStatus(adm.status);
    setEditPayStatus(adm.paymentStatus);
    setEditNote(adm.adminNotes || '');
    setManualPayAmount(String(adm.amountDue > 0 ? adm.amountDue : siteMain.bookingFee));
    setManualPayTrx('');
    setManualPayGw(paymentSettings[0]?.id || DEFAULT_PAYMENT_SETTINGS[0].id);
  };

  const handleSaveAdmissionDetail = async () => {
    if (!selectedAdmission) return;
    setSavingDetail(true);
    try {
      await updateAdmissionAdmin(
        selectedAdmission.id,
        {
          status: editStatus,
          paymentStatus: editPayStatus,
          adminNotes: editNote,
        },
        isFullAdmin,
      );
      await refreshData();
      setSelectedAdmission(null);
    } finally {
      setSavingDetail(false);
    }
  };

  const handleRecordManualPay = async () => {
    if (!selectedAdmission || !isFullAdmin) return;
    const amt = Number(manualPayAmount);
    if (!Number.isFinite(amt) || amt <= 0 || manualPayTrx.trim().length < 3) return;
    const method = paymentSettings.find((m) => m.id === manualPayGw) || paymentSettings[0];
    setSavingDetail(true);
    try {
      await recordManualPayment({
        admission: selectedAdmission,
        gatewayId: method?.id || 'manual',
        gatewayName: method ? `${method.nameEn} (${method.mode})` : 'Manual',
        amount: amt,
        transactionId: manualPayTrx.trim(),
        senderNumber: selectedAdmission.phone,
        note: 'অ্যাডমিন প্যানেল থেকে এন্ট্রি করা হয়েছে',
        markVerified: true,
      });
      await refreshData();
      setSelectedAdmission(null);
    } finally {
      setSavingDetail(false);
    }
  };

  const handleDeleteAdmission = async (admId: string) => {
    if (!isFullAdmin) return;
    await deleteAdmission(admId);
    if (selectedAdmission?.id === admId) setSelectedAdmission(null);
    await refreshData();
  };

  const handleExportCsv = () => {
    const header = [
      'Reference',
      'Full Name',
      'Phone',
      'Email',
      'Occupation',
      'Class Mode',
      'Goal',
      'Status',
      'Payment Status',
      'Paid Amount',
      'TrxID',
    ];
    const rows = admissions.map((a) =>
      [
        a.referenceCode,
        a.fullName,
        a.phone,
        a.email,
        a.occupation,
        a.classMode,
        a.goal,
        ADMISSION_STATUS_LABELS[a.status],
        PAYMENT_STATUS_LABELS[a.paymentStatus],
        a.paidAmount,
        a.transactionId,
      ]
        .map(escapeCsvCell)
        .join(','),
    );
    const csv = '\uFEFF' + [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nextgen-admissions-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const filteredAdmissions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return admissions.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (!q) return true;
      return (
        a.fullName.toLowerCase().includes(q) ||
        a.phone.toLowerCase().includes(q) ||
        a.referenceCode.toLowerCase().includes(q) ||
        (a.transactionId || '').toLowerCase().includes(q)
      );
    });
  }, [admissions, searchTerm, statusFilter]);

  const metrics = useMemo(() => {
    const total = admissions.length;
    const enrolled = admissions.filter((a) => a.status === 'enrolled').length;
    const pendingPay = payments.filter((p) => p.status === 'pending_verification').length;
    const revenue = payments
      .filter((p) => p.status === 'verified')
      .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    const pending = admissions.filter((a) => a.status === 'pending').length;
    const contacted = admissions.filter((a) => a.status === 'contacted').length;
    const cancelled = admissions.filter((a) => a.status === 'cancelled').length;
    return { total, enrolled, pendingPay, revenue, pending, contacted, cancelled };
  }, [admissions, payments]);

  // ─── Reusable Dark Input & Select Classes ──────────────────────────────────
  const darkInputCls =
    'w-full min-h-[42px] px-3.5 py-2 rounded-lg bg-[#091520] border border-[#1f3d52] text-[#eaf3fa] placeholder:text-[#68879e] text-sm transition-colors focus:outline-none focus:border-[#38f2e8] focus:ring-2 focus:ring-[#38f2e8]/25 [color-scheme:dark]';
  const darkSelectCls =
    'w-full min-h-[42px] px-3.5 py-2 rounded-lg bg-[#091520] border border-[#1f3d52] text-[#eaf3fa] text-sm font-medium transition-colors focus:outline-none focus:border-[#38f2e8] focus:ring-2 focus:ring-[#38f2e8]/25 [color-scheme:dark] cursor-pointer';
  const secondaryBtnCls =
    'inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#13293a] hover:bg-[#1a374d] border border-[#1f3d52] text-[#dcebf5] text-xs sm:text-sm font-semibold transition-colors cursor-pointer';

  // ─── Auth Loading State ────────────────────────────────────────────────────
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#07111a] flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-[#38f2e8]" />
      </div>
    );
  }

  // ─── Reusable Bilingual Toggle for Auth Screens ────────────────────────────
  const authLangToggle = (
    <div
      className="inline-flex items-center p-0.5 rounded-full bg-[#07111a] border border-[#183244]"
      role="group"
      aria-label="Switch language"
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
          lang === 'en' ? 'bg-[#38f2e8] text-[#06131c]' : 'text-[#9bb2c4] hover:text-white'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('bn')}
        className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
          lang === 'bn' ? 'bg-[#38f2e8] text-[#06131c]' : 'text-[#9bb2c4] hover:text-white'
        }`}
      >
        বাং
      </button>
    </div>
  );

  // ─── Login Screen ──────────────────────────────────────────────────────────
  if (!user) {
    const displayedAuthError =
      authError ||
      (sessionExpiredNotice
        ? lang === 'bn'
          ? 'আপনার সেশনের মেয়াদ শেষ হয়ে গেছে। অনুগ্রহ করে আবার Google দিয়ে লগইন করুন।'
          : 'Your session has expired. Please sign in with Google again.'
        : '');

    return (
      <div className="min-h-screen bg-[#07111a] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#0e202e] rounded-2xl border border-[#1f3d52] shadow-[0_24px_64px_-16px_rgba(0,0,0,0.7)] p-8">
          <div className="flex items-start justify-between gap-3 mb-5">
            <div className="w-12 h-12 rounded-xl bg-[#38f2e8]/12 border border-[#38f2e8]/30 text-[#38f2e8] flex items-center justify-center shrink-0">
              <Shield className="w-6 h-6" />
            </div>
            {authLangToggle}
          </div>

          <h1 className="text-2xl font-bold text-white mb-2">
            {lang === 'bn'
              ? 'NextGen Freelance Hub অ্যাডমিন প্যানেল'
              : 'NextGen Freelance Hub Admin CMS'}
          </h1>
          <p className="text-sm text-[#9bb2c4] leading-relaxed mb-6">
            {lang === 'bn'
              ? 'ভর্তি আবেদন, পেমেন্ট গেটওয়ে, ইউজার রোল এবং ল্যান্ডিং পেজ পরিচালনা করতে আপনার অনুমোদিত অ্যাডমিন Google অ্যাকাউন্ট দিয়ে লগইন করুন।'
              : 'Sign in with your authorized administrator Google account to manage admissions, payment methods, users, and site content.'}
          </p>

          {displayedAuthError && (
            <div
              role="alert"
              className="rounded-lg bg-red-950/60 border border-red-500/40 px-3.5 py-2.5 text-xs text-red-200 leading-relaxed mb-4"
            >
              {displayedAuthError}
            </div>
          )}

          <button
            type="button"
            disabled={loggingIn}
            onClick={handleLogin}
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 rounded-lg bg-[#38f2e8] hover:bg-[#4ef7ee] disabled:opacity-65 hover:shadow-[0_0_24px_rgba(56,242,232,0.35)] text-[#06131c] font-bold text-sm transition-all cursor-pointer"
          >
            {loggingIn ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.18v2.73h5.51c-.24 1.38-1.03 2.55-2.18 3.33v2.76h3.52c2.06-1.9 3.25-4.7 3.25-8.01 0-.28-.03-.55-.08-.81Z"
                />
                <path
                  fill="currentColor"
                  d="M12.17 22c2.95 0 5.42-.98 7.23-2.64l-3.52-2.76c-.98.66-2.23 1.05-3.71 1.05-2.85 0-5.27-1.92-6.13-4.5H2.4v2.84C4.2 19.57 7.89 22 12.17 22Z"
                />
                <path
                  fill="currentColor"
                  d="M6.04 13.15a6.03 6.03 0 0 1 0-3.83V6.48H2.4a9.99 9.99 0 0 0 0 9.51l3.64-2.84Z"
                />
                <path
                  fill="currentColor"
                  d="M12.17 4.82c1.6 0 3.04.55 4.18 1.63l3.13-3.13C17.58 1.54 15.11.5 12.17.5 7.89.5 4.2 2.93 2.4 6.48l3.64 2.84c.86-2.58 3.28-4.5 6.13-4.5Z"
                />
              </svg>
            )}
            {loggingIn
              ? lang === 'bn'
                ? 'লগইন যাচাই হচ্ছে...'
                : 'Verifying sign-in...'
              : lang === 'bn'
                ? 'Google দিয়ে লগইন করুন'
                : 'Sign in with Google'}
          </button>

          <button
            type="button"
            onClick={onBackToSite}
            className={`${secondaryBtnCls} w-full mt-3 min-h-[42px]`}
          >
            <ArrowLeft className="w-4 h-4" />
            {lang === 'bn' ? 'ল্যান্ডিং পেজে ফিরে যান' : 'Back to Website'}
          </button>
        </div>
      </div>
    );
  }

  // ─── Unauthorized Role Screen (Strict Admin-Only Gate) ─────────────────────
  if (!canAccessPanel) {
    return (
      <div className="min-h-screen bg-[#07111a] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#0e202e] rounded-2xl border border-[#1f3d52] shadow-[0_24px_64px_-16px_rgba(0,0,0,0.7)] p-8 text-center">
          <div className="flex justify-end mb-2">{authLangToggle}</div>
          <div className="w-12 h-12 rounded-full bg-red-500/15 border border-red-500/35 text-red-300 flex items-center justify-center mx-auto mb-4">
            <Shield className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-white mb-2">
            {lang === 'bn'
              ? 'অ্যাক্সেস ডিনাইড — আপনি অ্যাডমিন নন'
              : 'Access Denied — Not an Admin'}
          </h1>
          <p className="text-sm text-[#9bb2c4] leading-relaxed mb-4">
            {lang === 'bn' ? (
              <>
                আপনি <span className="font-mono text-[#38f2e8]">{user.email}</span> দিয়ে লগইন করেছেন
                (রোল: {ROLE_LABELS[userRole]})। শুধুমাত্র অ্যাডমিন (Admin) অ্যাকাউন্ট এই প্যানেলে প্রবেশ করতে পারবে।
              </>
            ) : (
              <>
                Signed in as <span className="font-mono text-[#38f2e8]">{user.email}</span> (Role:{' '}
                {userRole}). Only administrator accounts are allowed into the Admin CMS Panel.
              </>
            )}
          </p>
          <p className="text-xs font-mono text-[#9bb2c4] bg-[#091520] border border-[#183244] rounded-lg px-3 py-2 mb-6 break-all">
            UID: {user.uid}
          </p>
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#38f2e8] hover:bg-[#4ef7ee] text-[#06131c] text-sm font-bold cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              {lang === 'bn'
                ? 'লগআউট করে অন্য Google অ্যাকাউন্টে ঢুকুন'
                : 'Sign Out & Switch Account'}
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className={`${secondaryBtnCls} w-full min-h-[42px]`}
            >
              <ArrowLeft className="w-4 h-4" />
              {lang === 'bn' ? 'ল্যান্ডিং পেজে ফিরে যান' : 'Back to Website'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: copy.navOverview, icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'admissions',
      label: copy.navAdmissions,
      icon: <UserCheck className="w-4 h-4" />,
      badge: metrics.pending > 0 ? metrics.pending : undefined,
    },
    { id: 'payments', label: copy.navPayments, icon: <CreditCard className="w-4 h-4" /> },
    { id: 'editor', label: copy.navEditor, icon: <Edit3 className="w-4 h-4" /> },
    { id: 'users', label: copy.navUsers, icon: <Users className="w-4 h-4" /> },
  ];

  const statusChartData = [
    { label: statusLabel('pending'), count: metrics.pending, color: '#f59e0b' },
    { label: statusLabel('contacted'), count: metrics.contacted, color: '#38f2e8' },
    { label: statusLabel('enrolled'), count: metrics.enrolled, color: '#10b981' },
    { label: statusLabel('cancelled'), count: metrics.cancelled, color: '#64748b' },
  ];
  const maxChart = Math.max(...statusChartData.map((d) => d.count), 1);

  return (
    <div className="min-h-screen bg-[#07111a] text-[#dcebf5] flex">
      {/* Desktop Dark Navy Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-[#0b1924] border-r border-[#183244] shrink-0">
        <div className="h-16 px-5 flex items-center justify-between border-b border-[#183244]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#38f2e8]/15 border border-[#38f2e8]/30 flex items-center justify-center text-[#38f2e8] shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="text-base font-bold text-white tracking-tight truncate">
              NextGen Hub
            </span>
          </div>
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#38f2e8] bg-[#38f2e8]/10 border border-[#38f2e8]/25 px-1.5 py-0.5 rounded">
            Admin
          </span>
        </div>

        <nav className="flex-1 p-3.5 space-y-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#38f2e8] text-[#06131c] font-bold shadow-[0_0_20px_rgba(56,242,232,0.22)]'
                    : 'text-[#9bb2c4] hover:bg-[#13293a] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`font-mono tabular-nums text-[11px] font-bold px-1.5 py-0.5 rounded-md ${
                      isActive
                        ? 'bg-[#06131c]/15 text-[#06131c]'
                        : 'bg-[#38f2e8]/12 text-[#38f2e8]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#183244] space-y-2.5">
          <div className="px-2 pb-1">
            <p className="text-xs font-semibold text-white truncate">
              {user.displayName || user.email}
            </p>
            <p className="text-[11px] text-[#7f9cb2]">{ROLE_LABELS[userRole]}</p>
          </div>
          <button
            type="button"
            onClick={onBackToSite}
            className={`${secondaryBtnCls} w-full px-3 py-2 text-xs`}
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#38f2e8]" />
            {copy.backToSite}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-[#ef4444] hover:bg-[#ef4444]/10 hover:text-[#f87171] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            {copy.logout}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 bg-[#0b1924] border-r border-[#183244] flex flex-col h-full">
            <div className="h-16 px-5 flex items-center justify-between border-b border-[#183244]">
              <span className="text-base font-bold text-white">NextGen Hub</span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-lg text-[#9bb2c4] hover:bg-[#13293a] hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3.5 space-y-1">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium cursor-pointer ${
                      isActive
                        ? 'bg-[#38f2e8] text-[#06131c] font-bold'
                        : 'text-[#9bb2c4] hover:bg-[#13293a] hover:text-white'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-[#183244] space-y-2">
              <button
                type="button"
                onClick={onBackToSite}
                className={`${secondaryBtnCls} w-full px-3 py-2 text-xs`}
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#38f2e8]" />
                {copy.backToSite}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-[#ef4444] hover:bg-[#ef4444]/10 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                {copy.logout}
              </button>
            </div>
          </div>
          <div
            className="flex-1 bg-[#040a10]/65 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-[#0b1924]/95 backdrop-blur-md border-b border-[#183244] px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#9bb2c4] hover:bg-[#13293a] hover:text-white cursor-pointer"
              aria-label="মেনু"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base sm:text-lg font-bold text-white truncate">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Compact Bilingual Toggle (EN | বাং) */}
            <div
              className="inline-flex items-center p-0.5 rounded-full bg-[#07111a] border border-[#183244]"
              role="group"
              aria-label="Switch language"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                  lang === 'en'
                    ? 'bg-[#38f2e8] text-[#06131c]'
                    : 'text-[#9bb2c4] hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('bn')}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                  lang === 'bn'
                    ? 'bg-[#38f2e8] text-[#06131c]'
                    : 'text-[#9bb2c4] hover:text-white'
                }`}
              >
                বাং
              </button>
            </div>

            <button
              type="button"
              onClick={refreshData}
              disabled={loading}
              className={`${secondaryBtnCls} px-3 py-2 text-xs disabled:opacity-60`}
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#38f2e8] ${loading ? 'animate-spin' : ''}`}
              />
              <span className="hidden sm:inline">{copy.refresh}</span>
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#38f2e8]/12 hover:bg-[#38f2e8]/20 border border-[#38f2e8]/30 text-[#38f2e8] text-xs font-bold transition-colors cursor-pointer"
            >
              {copy.sitePreview}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {loadError && (
            <div className="mb-5 rounded-xl bg-red-950/50 border border-red-500/35 px-4 py-3 text-sm text-red-200">
              {loadError}
            </div>
          )}

          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-[#0e202e] border border-[#1f3d52] rounded-xl p-5">
                  <p className="text-xs font-medium text-[#9bb2c4]">{copy.statTotal}</p>
                  <p className="font-mono tabular-nums text-3xl font-bold text-white mt-1.5">
                    {metrics.total}
                  </p>
                </div>
                <div className="bg-[#0e202e] border border-[#1f3d52] rounded-xl p-5">
                  <p className="text-xs font-medium text-[#9bb2c4]">{copy.statEnrolled}</p>
                  <p className="font-mono tabular-nums text-3xl font-bold text-emerald-400 mt-1.5">
                    {metrics.enrolled}
                  </p>
                </div>
                <div className="bg-[#0e202e] border border-[#1f3d52] rounded-xl p-5">
                  <p className="text-xs font-medium text-[#9bb2c4]">{copy.statPendingPay}</p>
                  <p className="font-mono tabular-nums text-3xl font-bold text-amber-300 mt-1.5">
                    {metrics.pendingPay}
                  </p>
                </div>
                <div className="bg-[#0e202e] border border-[#1f3d52] rounded-xl p-5">
                  <p className="text-xs font-medium text-[#9bb2c4]">{copy.statRevenue}</p>
                  <p className="font-mono tabular-nums text-3xl font-bold text-[#38f2e8] mt-1.5">
                    {formatBDT(metrics.revenue)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Status Distribution Chart */}
                <div className="lg:col-span-5 bg-[#0e202e] border border-[#1f3d52] rounded-xl p-6">
                  <h2 className="text-base font-bold text-white mb-5">{copy.statusChartTitle}</h2>
                  <div className="space-y-4">
                    {statusChartData.map((item) => (
                      <div key={item.label}>
                        <div className="flex justify-between text-xs font-medium text-[#dcebf5] mb-1.5">
                          <span>{item.label}</span>
                          <span className="font-mono tabular-nums text-[#9bb2c4]">
                            {item.count}
                          </span>
                        </div>
                        <div className="h-2.5 bg-[#091520] border border-[#183244] rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${Math.round((item.count / maxChart) * 100)}%`,
                              backgroundColor: item.color,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Admissions */}
                <div className="lg:col-span-7 bg-[#0e202e] border border-[#1f3d52] rounded-xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-[#183244] flex items-center justify-between">
                    <h2 className="text-base font-bold text-white">{copy.recentAdmissions}</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('admissions')}
                      className="text-xs font-semibold text-[#38f2e8] hover:underline cursor-pointer"
                    >
                      {copy.viewAll}
                    </button>
                  </div>
                  {admissions.length === 0 ? (
                    <div className="p-8 text-center text-sm text-[#7f9cb2]">
                      {copy.emptyRecent}
                    </div>
                  ) : (
                    <div className="divide-y divide-[#183244]">
                      {admissions.slice(0, 5).map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => openAdmissionModal(a)}
                          className="w-full px-6 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-[#13293a]/70 transition-colors cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-white truncate">
                              {a.fullName}
                            </p>
                            <p className="text-xs text-[#9bb2c4] font-mono tabular-nums mt-0.5">
                              {a.phone} · <span className="font-sans">{a.classMode}</span>
                            </p>
                          </div>
                          <span
                            className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${getAdmissionBadgeClass(
                              a.status,
                            )}`}
                          >
                            {statusLabel(a.status)}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ADMISSIONS TABLE */}
          {activeTab === 'admissions' && (
            <div className="space-y-5">
              {/* Filter Toolbar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-[#68879e] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder={copy.searchPlaceholder}
                    className={`${darkInputCls} pl-10`}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as 'all' | AdmissionStatus)}
                    className="min-h-[42px] px-3.5 py-2 rounded-lg bg-[#091520] border border-[#1f3d52] text-[#eaf3fa] text-sm font-medium focus:outline-none focus:border-[#38f2e8] focus:ring-2 focus:ring-[#38f2e8]/25 [color-scheme:dark] cursor-pointer"
                  >
                    <option value="all" className="bg-[#0e202e] text-[#eaf3fa]">
                      {copy.allStatuses}
                    </option>
                    {ADMISSION_STATUSES.map((st) => (
                      <option key={st} value={st} className="bg-[#0e202e] text-[#eaf3fa]">
                        {statusLabel(st)}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className={`${secondaryBtnCls} min-h-[42px] px-4 py-2`}
                  >
                    <Download className="w-4 h-4 text-[#38f2e8]" />
                    {copy.exportCsv}
                  </button>
                </div>
              </div>

              {/* Elevated Dark Table Card */}
              <div className="bg-[#0e202e] border border-[#1f3d52] rounded-2xl overflow-hidden shadow-[0_16px_40px_-20px_rgba(0,0,0,0.6)]">
                {filteredAdmissions.length === 0 ? (
                  <div className="p-12 text-center text-sm text-[#7f9cb2]">
                    {copy.noAdmissions}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-[#0b1924] border-b border-[#183244] text-xs uppercase tracking-wider text-[#88a5ba]">
                        <tr>
                          <th className="px-5 py-3.5 font-semibold">{copy.colStudent}</th>
                          <th className="px-4 py-3.5 font-semibold">{copy.colPhone}</th>
                          <th className="px-4 py-3.5 font-semibold">{copy.colModeGoal}</th>
                          <th className="px-4 py-3.5 font-semibold">{copy.colPayment}</th>
                          <th className="px-4 py-3.5 font-semibold">{copy.colStatus}</th>
                          <th className="px-5 py-3.5 font-semibold text-right">
                            {copy.colDetails}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#183244]">
                        {filteredAdmissions.map((a) => (
                          <tr
                            key={a.id}
                            className="hover:bg-[#13293a]/65 transition-colors group"
                          >
                            <td className="px-5 py-4">
                              <p className="font-bold text-white group-hover:text-[#38f2e8] transition-colors">
                                {a.fullName}
                              </p>
                              <p className="text-xs font-mono tabular-nums text-[#38f2e8]/85 mt-0.5">
                                {a.referenceCode}
                              </p>
                            </td>
                            <td className="px-4 py-4 font-mono tabular-nums text-xs text-[#dcebf5] whitespace-nowrap">
                              {a.phone}
                            </td>
                            <td className="px-4 py-4 text-xs">
                              <p className="text-[#dcebf5] font-medium">{a.classMode}</p>
                              <p className="text-[#7f9cb2] mt-0.5">{a.goal}</p>
                            </td>
                            <td className="px-4 py-4 text-xs whitespace-nowrap">
                              <p className="font-mono tabular-nums font-bold text-white">
                                {formatBDT(a.paidAmount)} / {formatBDT(a.amountDue)}
                              </p>
                              <p
                                className={`font-medium mt-0.5 ${getPaymentStatusTextClass(
                                  a.paymentStatus,
                                )}`}
                              >
                                {payStatusLabel(a.paymentStatus)}
                              </p>
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${getAdmissionBadgeClass(
                                  a.status,
                                )}`}
                              >
                                {statusLabel(a.status)}
                              </span>
                            </td>
                            <td className="px-5 py-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => openAdmissionModal(a)}
                                className={`${secondaryBtnCls} px-3.5 py-1.5 text-xs hover:border-[#38f2e8]/45 hover:text-[#38f2e8]`}
                              >
                                {copy.viewEdit}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* PAYMENTS & GATEWAYS */}
          {activeTab === 'payments' && (
            <PaymentsTab
              payments={payments}
              admissions={admissions}
              paymentSettings={paymentSettings}
              hasSavedPaymentSettings={hasSavedPaymentSettings}
              auditLogs={paymentAuditLogs}
              isFullAdmin={isFullAdmin}
              onRefresh={refreshData}
            />
          )}

          {/* FULL CONTENT EDITOR */}
          {activeTab === 'editor' && (
            <ContentEditorTab
              siteMain={siteMain}
              curriculum={curriculum}
              socialProof={socialProof}
              isFullAdmin={isFullAdmin}
              onUpdated={onSiteContentUpdated}
              onPreview={onBackToSite}
            />
          )}

          {/* USER MANAGEMENT */}
          {activeTab === 'users' && (
            <UsersTab
              users={users}
              adminRoles={adminRoles}
              currentUserId={user.uid}
              isFullAdmin={isFullAdmin}
              onRefresh={refreshData}
            />
          )}
        </main>
      </div>

      {/* Student Details / Update Modal (NextGen Branded Dark Surface) */}
      {selectedAdmission && (
        <div
          className="fixed inset-0 z-50 bg-[#040a10]/65 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedAdmission(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#0e202e] rounded-2xl border border-[#1f3d52] shadow-[0_28px_72px_-16px_rgba(0,0,0,0.85)] max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 space-y-5 animate-hub-rise"
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#183244]">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono tabular-nums text-xs font-bold text-[#38f2e8] bg-[#38f2e8]/12 border border-[#38f2e8]/30 px-2 py-0.5 rounded-md">
                    {selectedAdmission.referenceCode}
                  </span>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${getAdmissionBadgeClass(
                      selectedAdmission.status,
                    )}`}
                  >
                    {statusLabel(selectedAdmission.status)}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-white leading-tight pt-0.5">
                  {selectedAdmission.fullName}
                </h3>
                <p className="text-xs sm:text-sm text-[#9bb2c4]">
                  {selectedAdmission.occupation} · {selectedAdmission.classMode} ·{' '}
                  {selectedAdmission.goal}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAdmission(null)}
                aria-label={copy.closeBtn}
                className="w-9 h-9 rounded-full bg-[#13293a] border border-[#1f3d52] flex items-center justify-center text-[#9bb2c4] hover:text-white hover:border-[#38f2e8]/45 transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Contact & Fee Summary Card */}
            <div className="bg-[#091520] border border-[#183244] rounded-xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="space-y-1">
                <span className="text-xs text-[#7f9cb2] flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#38f2e8]" />
                  {copy.phoneLabel}
                </span>
                <span className="font-mono tabular-nums font-semibold text-white block">
                  {selectedAdmission.phone}
                </span>
              </div>
              <div className="space-y-1 min-w-0">
                <span className="text-xs text-[#7f9cb2] flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#38f2e8]" />
                  {copy.emailLabel}
                </span>
                <span className="text-[#dcebf5] block truncate">
                  {selectedAdmission.email || '—'}
                </span>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-[#7f9cb2] flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-[#38f2e8]" />
                  {copy.gatewayTrxLabel}
                </span>
                <span className="font-mono tabular-nums text-xs text-[#dcebf5] block break-all">
                  {selectedAdmission.gatewayName || '—'}
                  {selectedAdmission.transactionId
                    ? ` (${selectedAdmission.transactionId})`
                    : ''}
                </span>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-[#7f9cb2] flex items-center gap-1.5">
                  <Wallet className="w-3.5 h-3.5 text-[#38f2e8]" />
                  {copy.feeSummaryLabel}
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-mono tabular-nums text-base font-bold text-[#38f2e8]">
                    {formatBDT(selectedAdmission.paidAmount)} /{' '}
                    {formatBDT(selectedAdmission.amountDue)}
                  </span>
                </div>
              </div>
              {selectedAdmission.question && (
                <div className="sm:col-span-2 pt-3 border-t border-[#183244]">
                  <span className="text-xs text-[#7f9cb2] block mb-1">
                    {copy.studentQuestion}
                  </span>
                  <p className="text-sm text-[#dcebf5] leading-relaxed">
                    {selectedAdmission.question}
                  </p>
                </div>
              )}
            </div>

            {/* Status Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#b8cede] mb-1.5">
                  {copy.admissionStatus}
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as AdmissionStatus)}
                  className={darkSelectCls}
                >
                  {ADMISSION_STATUSES.map((st) => (
                    <option key={st} value={st} className="bg-[#0e202e] text-[#eaf3fa]">
                      {statusLabel(st)}
                    </option>
                  ))}
                </select>
              </div>
              {isFullAdmin && (
                <div>
                  <label className="block text-xs font-semibold text-[#b8cede] mb-1.5">
                    {copy.paymentStatus}
                  </label>
                  <select
                    value={editPayStatus}
                    onChange={(e) => setEditPayStatus(e.target.value as PaymentStatus)}
                    className={darkSelectCls}
                  >
                    {PAYMENT_STATUSES.map((st) => (
                      <option key={st} value={st} className="bg-[#0e202e] text-[#eaf3fa]">
                        {payStatusLabel(st)}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Follow-up Note */}
            <div>
              <label className="block text-xs font-semibold text-[#b8cede] mb-1.5">
                {copy.adminNote}
              </label>
              <textarea
                rows={3}
                value={editNote}
                onChange={(e) => setEditNote(e.target.value)}
                placeholder={copy.adminNotePlaceholder}
                className={`${darkInputCls} resize-y`}
              />
            </div>

            {/* Manual Payment Verification Block */}
            {isFullAdmin && (
              <div className="bg-[#0b1924] border border-[#183244] rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#38f2e8] flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    {copy.manualPayTitle}
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <select
                    value={manualPayGw}
                    onChange={(e) => setManualPayGw(e.target.value)}
                    className="min-h-[40px] px-3 py-2 rounded-lg bg-[#091520] border border-[#1f3d52] text-[#eaf3fa] text-xs font-medium focus:outline-none focus:border-[#38f2e8] focus:ring-2 focus:ring-[#38f2e8]/25 [color-scheme:dark] cursor-pointer"
                  >
                    {paymentSettings.map((m) => (
                      <option key={m.id} value={m.id} className="bg-[#0e202e] text-[#eaf3fa]">
                        {lang === 'bn' ? `${m.nameEn} (${m.nameBn})` : `${m.nameEn} (${m.mode})`}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    placeholder={copy.amountPlaceholder}
                    value={manualPayAmount}
                    onChange={(e) => setManualPayAmount(e.target.value)}
                    className="min-h-[40px] px-3 py-2 rounded-lg bg-[#091520] border border-[#1f3d52] text-[#eaf3fa] placeholder:text-[#68879e] text-xs font-mono tabular-nums focus:outline-none focus:border-[#38f2e8] focus:ring-2 focus:ring-[#38f2e8]/25 [color-scheme:dark]"
                  />
                  <input
                    type="text"
                    placeholder={copy.trxPlaceholder}
                    value={manualPayTrx}
                    onChange={(e) => setManualPayTrx(e.target.value)}
                    className="min-h-[40px] px-3 py-2 rounded-lg bg-[#091520] border border-[#1f3d52] text-[#eaf3fa] placeholder:text-[#68879e] placeholder:font-sans text-xs font-mono tabular-nums focus:outline-none focus:border-[#38f2e8] focus:ring-2 focus:ring-[#38f2e8]/25"
                  />
                </div>
                <button
                  type="button"
                  disabled={savingDetail || manualPayTrx.trim().length < 3}
                  onClick={handleRecordManualPay}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#10b981] hover:bg-[#14b8a6] disabled:opacity-45 disabled:hover:bg-[#10b981] text-[#052019] text-xs font-bold transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {copy.verifyManualPay}
                </button>
              </div>
            )}

            {/* Modal Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#183244]">
              {isFullAdmin ? (
                <button
                  type="button"
                  onClick={() => handleDeleteAdmission(selectedAdmission.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#ef4444] hover:bg-[#ef4444]/10 hover:text-[#f87171] transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  {copy.deleteBtn}
                </button>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedAdmission(null)}
                  className={`${secondaryBtnCls} px-4 py-2.5 text-sm`}
                >
                  {copy.closeBtn}
                </button>
                <button
                  type="button"
                  disabled={savingDetail}
                  onClick={handleSaveAdmissionDetail}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#38f2e8] hover:bg-[#4ef7ee] hover:shadow-[0_0_24px_rgba(56,242,232,0.35)] disabled:opacity-60 text-[#06131c] text-sm font-bold transition-all cursor-pointer"
                >
                  {savingDetail ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {copy.savingBtn}
                    </>
                  ) : (
                    copy.updateBtn
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
