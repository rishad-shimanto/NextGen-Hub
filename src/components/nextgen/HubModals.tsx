import React, { useState } from 'react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Heart,
  Landmark,
  Loader2,
  LogOut,
  Shield,
  Smartphone,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { COURSES, formatCurrency, type CourseItem } from '../../i18n/translations';
import { auth, formatAuthError, googleProvider } from '../../lib/firebase';
import {
  normalizeBdPhone,
  submitAdmissionApplication,
  type AdmissionSubmissionResult,
} from '../../services/firestoreService';
import {
  BD_PHONE_REGEX,
  CLASS_MODES,
  GOALS,
  OCCUPATIONS,
  PAYMENT_MODE_LABELS,
  type ClassMode,
  type LearningGoal,
  type Occupation,
  type PaymentMethodCategory,
  type PaymentSetting,
  type UserRole,
} from '../../types';

function renderMethodIcon(category: PaymentMethodCategory) {
  switch (category) {
    case 'bkash':
    case 'nagad':
    case 'rocket':
      return <Smartphone className="w-4 h-4 shrink-0" />;
    case 'bank':
      return <Landmark className="w-4 h-4 shrink-0" />;
    case 'card':
      return <CreditCard className="w-4 h-4 shrink-0" />;
    default:
      return <Wallet className="w-4 h-4 shrink-0" />;
  }
}

// ─── Wishlist Drawer ─────────────────────────────────────────────────────────
export const WishlistDrawer: React.FC<{
  open: boolean;
  wishlistIds: string[];
  onClose: () => void;
  onRemove: (courseId: string) => void;
  onEnroll: (course: CourseItem) => void;
}> = ({ open, wishlistIds, onClose, onRemove, onEnroll }) => {
  const { lang, t } = useLanguage();
  if (!open) return null;

  const savedCourses = COURSES.filter((c) => wishlistIds.includes(c.id));

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
      <div className="flex-1 bg-black/60 backdrop-blur-xs" onClick={onClose} />
      <div className="w-full max-w-md bg-[#0e202e] border-l border-[#1e3a4d] h-full flex flex-col">
        <div className="px-6 py-5 border-b border-[#1e3a4d] flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">{t('wishlist.title')}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('nav.menuClose')}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#9bb2c4] hover:bg-[#152a3b] hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {savedCourses.length === 0 ? (
            <div className="py-16 text-center">
              <div className="w-12 h-12 rounded-full bg-[#112230] border border-[#1e3a4d] text-[#9bb2c4] flex items-center justify-center mx-auto mb-3">
                <Heart className="w-5 h-5" />
              </div>
              <p className="text-base font-semibold text-white mb-1">{t('wishlist.emptyTitle')}</p>
              <p className="text-sm text-[#9bb2c4]">{t('wishlist.emptyDesc')}</p>
            </div>
          ) : (
            savedCourses.map((course) => (
              <div
                key={course.id}
                className="bg-[#112230] border border-[#1e3a4d] rounded-xl p-4 flex gap-3.5"
              >
                <img
                  src={course.image}
                  alt={t(course.titleKey)}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 rounded-lg object-cover shrink-0 bg-[#152a3b]"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-white leading-snug line-clamp-2">
                    {t(course.titleKey)}
                  </h3>
                  <p className="font-mono tabular-nums text-sm font-bold text-[#38f2e8] mt-1">
                    {formatCurrency(course.priceBdt, lang)}
                  </p>
                  <div className="flex items-center gap-3 mt-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onEnroll(course);
                      }}
                      className="px-3 py-1.5 rounded-md bg-[#38f2e8] hover:bg-[#24dfd5] text-[#0b1924] text-xs font-bold cursor-pointer"
                    >
                      {t('wishlist.enroll')}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemove(course.id)}
                      className="inline-flex items-center gap-1 text-xs text-[#9bb2c4] hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      {t('wishlist.remove')}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Enrollment & Dynamic Bilingual Checkout Modal ───────────────────────────
export const EnrollModal: React.FC<{
  open: boolean;
  course: CourseItem | null;
  paymentSettings: PaymentSetting[];
  onClose: () => void;
}> = ({ open, course, paymentSettings, onClose }) => {
  const { lang, t } = useLanguage();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [occupation, setOccupation] = useState<Occupation>('শিক্ষার্থী');
  const [classMode, setClassMode] = useState<ClassMode>('অনলাইন (লাইভ)');
  const [goal, setGoal] = useState<LearningGoal>('ফ্রিল্যান্সিং করা');
  const [note, setNote] = useState('');

  // Dynamic checkout state
  const [payNow, setPayNow] = useState(false);
  const [selectedMethodId, setSelectedMethodId] = useState<string>('');
  const [senderNumber, setSenderNumber] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [copiedKey, setCopiedKey] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState<AdmissionSubmissionResult | null>(null);

  if (!open) return null;

  const activeMethods = paymentSettings.filter((m) => m.enabled);
  const selectedMethod =
    activeMethods.find((m) => m.id === selectedMethodId) || activeMethods[0] || null;

  const selectedLabel = course ? t(course.titleKey) : t('enroll.counselingLabel');
  const feeAmount = course ? course.priceBdt : 0;

  const extraFeeAmount =
    selectedMethod && feeAmount > 0
      ? Math.round((feeAmount * (selectedMethod.extraFeePercent || 0)) / 100)
      : 0;
  const totalPayable = feeAmount + extraFeeAmount;

  const belowMin =
    Boolean(selectedMethod) && feeAmount > 0 && feeAmount < (selectedMethod?.minAmount || 0);
  const aboveMax =
    Boolean(selectedMethod) &&
    feeAmount > 0 &&
    (selectedMethod?.maxAmount || 0) > 0 &&
    feeAmount > (selectedMethod?.maxAmount || 0);
  const outOfRange = belowMin || aboveMax;

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const resetAndClose = () => {
    setResult(null);
    setErrorMsg('');
    setFullName('');
    setPhone('');
    setEmail('');
    setNote('');
    setPayNow(false);
    setSenderNumber('');
    setTransactionId('');
    setCopiedKey('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (fullName.trim().length < 2) {
      setErrorMsg(t('enroll.errName'));
      return;
    }
    const cleanPhone = normalizeBdPhone(phone);
    if (!BD_PHONE_REGEX.test(cleanPhone)) {
      setErrorMsg(t('enroll.errPhone'));
      return;
    }

    const willPay = payNow && feeAmount > 0 && Boolean(selectedMethod);
    if (willPay) {
      if (outOfRange) {
        setErrorMsg(t('pay.errRange'));
        return;
      }
      if (transactionId.trim().length < 3) {
        setErrorMsg(t('pay.errTrx'));
        return;
      }
    }

    setSubmitting(true);
    try {
      const combinedNote = `[${selectedLabel}] ${note}`.trim();
      const methodName = selectedMethod
        ? `${selectedMethod.nameEn} (${selectedMethod.mode})`
        : '';

      const res = await submitAdmissionApplication(
        {
          fullName,
          phone: cleanPhone,
          email,
          occupation,
          classMode,
          goal,
          question: combinedNote,
          payNow: willPay,
          gatewayId: willPay && selectedMethod ? selectedMethod.id : '',
          gatewayName: willPay ? methodName : '',
          paymentAmount: willPay ? totalPayable : 0,
          transactionId: willPay ? transactionId.trim() : '',
          senderNumber: willPay ? senderNumber.trim() : '',
        },
        feeAmount,
      );
      setResult(res);
    } catch {
      setErrorMsg(t('enroll.errGeneric'));
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    'w-full min-h-[42px] px-3.5 py-2 rounded-lg bg-[#0b1924] border border-[#1e3a4d] text-white placeholder:text-[#647d91] text-sm focus:outline-none focus:border-[#38f2e8] focus:ring-1 focus:ring-[#38f2e8]';

  const activeInstructions = selectedMethod
    ? lang === 'bn'
      ? selectedMethod.instructionsBn || selectedMethod.instructionsEn
      : selectedMethod.instructionsEn || selectedMethod.instructionsBn
    : '';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-[#112230] border border-[#1e3a4d] rounded-2xl max-w-xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-7 relative">
        <button
          type="button"
          onClick={resetAndClose}
          aria-label={t('nav.menuClose')}
          className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center text-[#9bb2c4] hover:bg-[#152a3b] hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {result ? (
          <div className="text-center py-4 space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#38f2e8]/15 text-[#38f2e8] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-white">{t('enroll.successTitle')}</h3>
            <p className="text-sm text-[#9bb2c4] leading-relaxed">{t('enroll.successBody')}</p>
            <div className="bg-[#0b1924] border border-[#1e3a4d] rounded-xl p-4 space-y-2.5 text-sm text-left">
              <div className="flex items-center justify-between">
                <span className="text-[#9bb2c4]">{t('enroll.refLabel')}</span>
                <span className="font-mono font-bold text-[#38f2e8]">{result.referenceCode}</span>
              </div>
              {result.paymentSubmitted && (
                <>
                  <div className="flex items-center justify-between pt-2 border-t border-[#1e3a4d]">
                    <span className="text-[#9bb2c4]">{t('pay.submittedMethod')}</span>
                    <span className="font-semibold text-white">{result.gatewayName}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#9bb2c4]">{t('pay.submittedTrx')}</span>
                    <span className="font-mono text-white">{result.transactionId}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#9bb2c4]">{t('pay.submittedAmount')}</span>
                    <span className="font-mono tabular-nums font-bold text-[#38f2e8]">
                      {formatCurrency(result.amountSubmitted, lang)}
                    </span>
                  </div>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={resetAndClose}
              className="w-full min-h-[44px] rounded-lg bg-[#38f2e8] hover:bg-[#24dfd5] text-[#0b1924] font-bold text-sm cursor-pointer"
            >
              {t('enroll.done')}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="pr-8">
              <h2 className="text-xl font-bold text-white">{t('enroll.title')}</h2>
              <p className="text-xs sm:text-sm text-[#9bb2c4] mt-1">{t('enroll.subtitle')}</p>
            </div>

            <div className="bg-[#0b1924] border border-[#1e3a4d] rounded-xl px-4 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] text-[#9bb2c4]">{t('enroll.programLabel')}</p>
                <p className="text-sm font-bold text-white truncate">{selectedLabel}</p>
              </div>
              {feeAmount > 0 && (
                <span className="font-mono tabular-nums text-sm font-bold text-[#38f2e8] shrink-0">
                  {formatCurrency(feeAmount, lang)}
                </span>
              )}
            </div>

            {errorMsg && (
              <div className="rounded-lg bg-red-950/60 border border-red-800 px-3.5 py-2.5 text-xs text-red-200">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
                  {t('enroll.nameLabel')} *
                </label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t('enroll.namePlaceholder')}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
                  {t('enroll.phoneLabel')} *
                </label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t('enroll.phonePlaceholder')}
                  className={`${inputCls} font-mono placeholder:font-sans`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
                  {t('enroll.emailLabel')}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('enroll.emailPlaceholder')}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
                  {t('enroll.occLabel')}
                </label>
                <select
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value as Occupation)}
                  className={inputCls}
                >
                  {OCCUPATIONS.map((occ) => (
                    <option key={occ} value={occ}>
                      {occ}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
                  {t('enroll.modeLabel')}
                </label>
                <select
                  value={classMode}
                  onChange={(e) => setClassMode(e.target.value as ClassMode)}
                  className={inputCls}
                >
                  {CLASS_MODES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
                  {t('enroll.goalLabel')}
                </label>
                <select
                  value={goal}
                  onChange={(e) => setGoal(e.target.value as LearningGoal)}
                  className={inputCls}
                >
                  {GOALS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Dynamic Bilingual Payment Checkout Section */}
            {feeAmount > 0 && (
              <div className="pt-2 border-t border-[#1e3a4d] space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#38f2e8]">
                    {t('pay.sectionTitle')}
                  </span>
                  <div className="inline-flex p-0.5 rounded-lg bg-[#0b1924] border border-[#1e3a4d]">
                    <button
                      type="button"
                      onClick={() => setPayNow(false)}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                        !payNow ? 'bg-[#38f2e8] text-[#0b1924]' : 'text-[#9bb2c4] hover:text-white'
                      }`}
                    >
                      {t('pay.payLater')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPayNow(true)}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                        payNow ? 'bg-[#38f2e8] text-[#0b1924]' : 'text-[#9bb2c4] hover:text-white'
                      }`}
                    >
                      {t('pay.payNow')}
                    </button>
                  </div>
                </div>

                {payNow && (
                  <div className="space-y-3 bg-[#0b1924] border border-[#1e3a4d] rounded-xl p-4">
                    {activeMethods.length === 0 ? (
                      <p className="text-xs text-[#9bb2c4]">{t('pay.noMethods')}</p>
                    ) : (
                      <>
                        <div>
                          <p className="text-xs font-semibold text-slate-300 mb-2">
                            {t('pay.selectMethod')}
                          </p>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {activeMethods.map((method) => {
                              const isSelected = selectedMethod?.id === method.id;
                              return (
                                <button
                                  key={method.id}
                                  type="button"
                                  onClick={() => {
                                    setSelectedMethodId(method.id);
                                    setErrorMsg('');
                                  }}
                                  className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-left text-xs font-semibold transition-colors cursor-pointer ${
                                    isSelected
                                      ? 'border-[#38f2e8] bg-[#38f2e8]/12 text-white'
                                      : 'border-[#1e3a4d] bg-[#112230] text-[#9bb2c4] hover:border-[#38f2e8]/50 hover:text-white'
                                  }`}
                                >
                                  <span className={isSelected ? 'text-[#38f2e8]' : 'text-[#9bb2c4]'}>
                                    {renderMethodIcon(method.category)}
                                  </span>
                                  <span className="truncate">
                                    {lang === 'bn' ? method.nameBn : method.nameEn}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {selectedMethod && (
                          <div className="space-y-3 pt-2 border-t border-[#1e3a4d]">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className="font-bold text-white">
                                {lang === 'bn' ? selectedMethod.nameBn : selectedMethod.nameEn}
                              </span>
                              <span className="px-2 py-0.5 rounded bg-[#152a3b] text-[#38f2e8] font-medium">
                                {PAYMENT_MODE_LABELS[selectedMethod.mode][lang]}
                              </span>
                            </div>

                            {/* Account / Bank / Card Display Box */}
                            <div className="bg-[#112230] border border-[#1e3a4d] rounded-lg p-3 space-y-1.5 text-xs">
                              {selectedMethod.category === 'card' ? (
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[#9bb2c4]">{t('pay.gatewayLabel')}</span>
                                  <span className="font-semibold text-white">
                                    {selectedMethod.cardLabel || selectedMethod.nameEn}
                                    {selectedMethod.last4 ? ` •••• ${selectedMethod.last4}` : ''}
                                  </span>
                                </div>
                              ) : (
                                selectedMethod.accountNumber && (
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[#9bb2c4]">{t('pay.accountLabel')}</span>
                                    <div className="flex items-center gap-2">
                                      <span className="font-mono font-bold text-[#38f2e8] text-sm">
                                        {selectedMethod.accountNumber}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleCopy(selectedMethod.accountNumber, 'account')
                                        }
                                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#152a3b] hover:bg-[#1e3a4d] text-[11px] text-white cursor-pointer"
                                      >
                                        {copiedKey === 'account' ? (
                                          <>
                                            <Check className="w-3 h-3 text-[#38f2e8]" />
                                            {t('pay.copied')}
                                          </>
                                        ) : (
                                          <>
                                            <Copy className="w-3 h-3" />
                                            {t('pay.copy')}
                                          </>
                                        )}
                                      </button>
                                    </div>
                                  </div>
                                )
                              )}

                              {selectedMethod.accountHolder && (
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[#9bb2c4]">{t('pay.holderLabel')}</span>
                                  <span className="text-slate-100 font-medium">
                                    {selectedMethod.accountHolder}
                                  </span>
                                </div>
                              )}
                              {selectedMethod.bankName && (
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[#9bb2c4]">{t('pay.bankLabel')}</span>
                                  <span className="text-slate-100">{selectedMethod.bankName}</span>
                                </div>
                              )}
                              {selectedMethod.branchName && (
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[#9bb2c4]">{t('pay.branchLabel')}</span>
                                  <span className="text-slate-100">{selectedMethod.branchName}</span>
                                </div>
                              )}
                              {selectedMethod.routingNumber && (
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[#9bb2c4]">{t('pay.routingLabel')}</span>
                                  <span className="font-mono text-slate-100">
                                    {selectedMethod.routingNumber}
                                  </span>
                                </div>
                              )}
                            </div>

                            {/* Bilingual Instructions */}
                            {activeInstructions && (
                              <div className="text-xs text-[#b7cade] leading-relaxed">
                                <span className="font-semibold text-white block mb-0.5">
                                  {t('pay.instructionsLabel')}:
                                </span>
                                {activeInstructions}
                              </div>
                            )}

                            {/* Fee Breakdown */}
                            <div className="bg-[#112230]/70 border border-[#1e3a4d] rounded-lg px-3 py-2.5 space-y-1 text-xs">
                              <div className="flex justify-between text-[#9bb2c4]">
                                <span>{t('pay.baseFee')}</span>
                                <span className="font-mono tabular-nums">
                                  {formatCurrency(feeAmount, lang)}
                                </span>
                              </div>
                              {extraFeeAmount > 0 && (
                                <div className="flex justify-between text-[#9bb2c4]">
                                  <span>
                                    {t('pay.extraFee')} ({selectedMethod.extraFeePercent}%)
                                  </span>
                                  <span className="font-mono tabular-nums">
                                    {formatCurrency(extraFeeAmount, lang)}
                                  </span>
                                </div>
                              )}
                              <div className="flex justify-between pt-1.5 border-t border-[#1e3a4d] text-white font-bold">
                                <span>{t('pay.totalPayable')}</span>
                                <span className="font-mono tabular-nums text-[#38f2e8]">
                                  {formatCurrency(totalPayable, lang)}
                                </span>
                              </div>
                              <p className="text-[11px] text-[#7c97ac] pt-0.5">
                                {t('pay.limitsLabel')} {formatCurrency(selectedMethod.minAmount, lang)}{' '}
                                – {formatCurrency(selectedMethod.maxAmount, lang)}
                              </p>
                            </div>

                            {outOfRange && (
                              <div className="rounded-lg bg-amber-950/60 border border-amber-700/70 px-3 py-2 text-xs text-amber-200">
                                {belowMin
                                  ? `${t('pay.outOfRangeMin')} ${formatCurrency(selectedMethod.minAmount, lang)}`
                                  : `${t('pay.outOfRangeMax')} ${formatCurrency(selectedMethod.maxAmount, lang)}`}
                              </div>
                            )}

                            {/* Sender & TrxID */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs font-semibold text-slate-200 mb-1">
                                  {t('pay.senderLabel')}
                                </label>
                                <input
                                  type="tel"
                                  value={senderNumber}
                                  onChange={(e) => setSenderNumber(e.target.value)}
                                  placeholder={t('pay.senderPlaceholder')}
                                  className={`${inputCls} font-mono placeholder:font-sans`}
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-slate-200 mb-1">
                                  {t('pay.trxLabel')} *
                                </label>
                                <input
                                  required={payNow}
                                  value={transactionId}
                                  onChange={(e) => setTransactionId(e.target.value)}
                                  placeholder={t('pay.trxPlaceholder')}
                                  className={`${inputCls} font-mono placeholder:font-sans`}
                                />
                              </div>
                            </div>

                            <p className="text-[11px] text-[#7c97ac] flex items-center gap-1.5">
                              <Shield className="w-3.5 h-3.5 text-[#38f2e8] shrink-0" />
                              {t('pay.securityNote')}
                            </p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                {t('enroll.noteLabel')}
              </label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={t('enroll.notePlaceholder')}
                className={inputCls}
              />
            </div>

            <button
              type="submit"
              disabled={submitting || (payNow && feeAmount > 0 && outOfRange)}
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#38f2e8] hover:bg-[#24dfd5] disabled:opacity-60 text-[#0b1924] font-bold text-sm transition-colors cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {t('enroll.submitting')}
                </>
              ) : (
                t('enroll.submit')
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

// ─── Account Modal ───────────────────────────────────────────────────────────
export const AccountModal: React.FC<{
  open: boolean;
  user: User | null;
  userRole: UserRole;
  wishlistCount: number;
  onClose: () => void;
  onOpenAdmin: () => void;
}> = ({ open, user, userRole, wishlistCount, onClose, onOpenAdmin }) => {
  const { lang, t } = useLanguage();
  const [signingIn, setSigningIn] = useState(false);
  const [signInError, setSignInError] = useState('');

  if (!open) return null;

  const roleLabel =
    userRole === 'admin'
      ? t('account.roleAdmin')
      : userRole === 'staff'
        ? t('account.roleStaff')
        : t('account.roleStudent');

  const handleSignIn = async () => {
    setSignInError('');
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setSignInError(formatAuthError(err, lang));
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    setSignInError('');
    await signOut(auth);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-[#112230] border border-[#1e3a4d] rounded-2xl max-w-sm w-full p-6 relative space-y-5">
        <button
          type="button"
          onClick={onClose}
          aria-label={t('nav.menuClose')}
          className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center text-[#9bb2c4] hover:bg-[#152a3b] hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="pr-6">
          <h2 className="text-xl font-bold text-white">{t('account.title')}</h2>
          <p className="text-sm text-[#9bb2c4] mt-1">
            {user ? `${t('account.signedInAs')} ${user.email}` : t('account.subtitle')}
          </p>
        </div>

        <div className="bg-[#0b1924] border border-[#1e3a4d] rounded-xl p-4 space-y-2.5 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-[#9bb2c4]">{t('account.savedCount')}</span>
            <span className="font-mono tabular-nums font-bold text-[#38f2e8]">
              {wishlistCount}
            </span>
          </div>
          {user && (
            <div className="flex items-center justify-between pt-2 border-t border-[#1e3a4d]">
              <span className="text-[#9bb2c4]">{t('account.roleLabel')}</span>
              <span className="font-semibold text-white">{roleLabel}</span>
            </div>
          )}
        </div>

        {user ? (
          <div className="space-y-2.5">
            {userRole === 'admin' && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAdmin();
                }}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#38f2e8] hover:bg-[#24dfd5] text-[#0b1924] font-bold text-sm cursor-pointer"
              >
                <Shield className="w-4 h-4" />
                {t('account.adminCta')}
              </button>
            )}
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 rounded-lg border border-[#1e3a4d] text-slate-200 hover:bg-[#152a3b] font-semibold text-sm cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              {t('account.signOut')}
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {signInError && (
              <div
                role="alert"
                className="rounded-lg bg-red-950/60 border border-red-500/40 px-3 py-2 text-xs text-red-200 leading-relaxed"
              >
                {signInError}
              </div>
            )}
            <button
              type="button"
              disabled={signingIn}
              onClick={handleSignIn}
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#38f2e8] hover:bg-[#24dfd5] disabled:opacity-65 text-[#0b1924] font-bold text-sm cursor-pointer"
            >
              {signingIn && <Loader2 className="w-4 h-4 animate-spin" />}
              {t('account.signIn')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
