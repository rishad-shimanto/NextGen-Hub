import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  CreditCard,
  History,
  Landmark,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  ShieldAlert,
  Smartphone,
  Trash2,
  Wallet,
  XCircle,
} from 'lucide-react';
import { DEFAULT_PAYMENT_SETTINGS, formatBDT } from '../../data/defaultContent';
import {
  deletePayment,
  deletePaymentSetting,
  reorderPaymentSettings,
  savePaymentSetting,
  seedDefaultPaymentSettingsIfEmpty,
  updatePaymentStatus,
} from '../../services/firestoreService';
import {
  PAYMENT_AUDIT_ACTION_LABELS,
  PAYMENT_CATEGORY_LABELS,
  PAYMENT_METHOD_CATEGORIES,
  PAYMENT_METHOD_MODES,
  PAYMENT_MODE_LABELS,
  PAYMENT_STATUS_LABELS,
  type AdmissionRecord,
  type PaymentMethodCategory,
  type PaymentMethodMode,
  type PaymentRecord,
  type PaymentSetting,
  type PaymentSettingAuditLog,
} from '../../types';

interface PaymentsTabProps {
  payments: PaymentRecord[];
  admissions: AdmissionRecord[];
  paymentSettings: PaymentSetting[];
  hasSavedPaymentSettings: boolean;
  auditLogs: PaymentSettingAuditLog[];
  isFullAdmin: boolean;
  onRefresh: () => Promise<void>;
}

function formatTimestamp(ts: { toDate?: () => Date } | undefined): string {
  if (!ts || typeof ts.toDate !== 'function') return '—';
  try {
    return ts.toDate().toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

function getCategoryIcon(category: PaymentMethodCategory) {
  switch (category) {
    case 'bkash':
    case 'nagad':
    case 'rocket':
      return <Smartphone className="w-5 h-5" />;
    case 'bank':
      return <Landmark className="w-5 h-5" />;
    case 'card':
      return <CreditCard className="w-5 h-5" />;
    default:
      return <Wallet className="w-5 h-5" />;
  }
}

function getCategoryAccent(category: PaymentMethodCategory): string {
  switch (category) {
    case 'bkash':
      return 'bg-pink-500/15 text-pink-300 border-pink-500/30';
    case 'nagad':
      return 'bg-orange-500/15 text-orange-300 border-orange-500/30';
    case 'rocket':
      return 'bg-purple-500/15 text-purple-300 border-purple-500/30';
    case 'bank':
      return 'bg-sky-500/15 text-sky-300 border-sky-500/30';
    case 'card':
      return 'bg-[#38f2e8]/15 text-[#38f2e8] border-[#38f2e8]/30';
    default:
      return 'bg-[#13293a] text-[#dcebf5] border-[#1f3d52]';
  }
}

export const PaymentsTab: React.FC<PaymentsTabProps> = ({
  payments,
  admissions,
  paymentSettings,
  hasSavedPaymentSettings,
  auditLogs,
  isFullAdmin,
  onRefresh,
}) => {
  const [subTab, setSubTab] = useState<'methods' | 'ledger'>('methods');
  const [filter, setFilter] = useState<'all' | 'pending_verification' | 'verified' | 'failed'>(
    'all',
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Method editor state
  const [editingMethod, setEditingMethod] = useState<PaymentSetting | null>(null);
  const [originalSnapshot, setOriginalSnapshot] = useState<PaymentSetting | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [savingMethod, setSavingMethod] = useState(false);

  const filteredPayments =
    filter === 'all' ? payments : payments.filter((p) => p.status === filter);

  const clearFeedback = () => {
    setNotice('');
    setErrorMsg('');
  };

  const handleStatusChange = async (
    pay: PaymentRecord,
    nextStatus: 'verified' | 'failed' | 'refunded',
  ) => {
    setBusyId(pay.id);
    clearFeedback();
    try {
      const parent = admissions.find((a) => a.id === pay.admissionId);
      await updatePaymentStatus(pay, nextStatus, parent);
      await onRefresh();
      setNotice(`পেমেন্ট (${pay.transactionId}) আপডেট হয়েছে: ${PAYMENT_STATUS_LABELS[nextStatus]}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'পেমেন্ট আপডেট করা যায়নি।');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeletePayment = async (payId: string) => {
    setBusyId(payId);
    clearFeedback();
    try {
      await deletePayment(payId);
      await onRefresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'লেনদেন মুছে ফেলা যায়নি।');
    } finally {
      setBusyId(null);
    }
  };

  const handleSeedDefaults = async () => {
    setSavingMethod(true);
    clearFeedback();
    try {
      await seedDefaultPaymentSettingsIfEmpty();
      await onRefresh();
      setNotice(
        'ডিফল্ট ৫টি পেমেন্ট মেথড (bKash, Nagad, Rocket, Bank Transfer, Card) ডাটাবেসে সংরক্ষণ হয়েছে।',
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'ডিফল্ট মেথড লোড করা যায়নি।');
    } finally {
      setSavingMethod(false);
    }
  };

  const openNewMethod = () => {
    clearFeedback();
    const blank: PaymentSetting = {
      id: `method-${Date.now()}`,
      methodKey: `custom-${Date.now().toString().slice(-4)}`,
      nameEn: '',
      nameBn: '',
      category: 'custom',
      enabled: true,
      mode: 'Merchant',
      accountNumber: '',
      accountHolder: 'NextGen Freelance Hub',
      bankName: '',
      branchName: '',
      routingNumber: '',
      cardLabel: '',
      last4: '',
      instructionsEn: '',
      instructionsBn: '',
      extraFeePercent: 0,
      minAmount: 100,
      maxAmount: 100000,
      sortOrder: paymentSettings.length + 1,
      updatedBy: '',
      updatedByEmail: '',
    };
    setIsCreatingNew(true);
    setEditingMethod(blank);
    setOriginalSnapshot(blank);
  };

  const openEditMethod = (method: PaymentSetting) => {
    clearFeedback();
    setIsCreatingNew(false);
    setEditingMethod({ ...method });
    setOriginalSnapshot({ ...method });
  };

  const handleResetEditor = () => {
    if (!originalSnapshot) return;
    setEditingMethod({ ...originalSnapshot });
    clearFeedback();
  };

  const handleResetToTemplate = () => {
    if (!editingMethod) return;
    const template = DEFAULT_PAYMENT_SETTINGS.find((d) => d.id === editingMethod.id);
    if (!template) return;
    setEditingMethod({
      ...template,
      sortOrder: editingMethod.sortOrder,
    });
    setNotice('ডিফল্ট টেমপ্লেট লোড করা হয়েছে — সংরক্ষণ করতে "সেভ করুন" বাটনে ক্লিক করুন।');
  };

  const handleToggleMethod = async (method: PaymentSetting) => {
    setBusyId(method.id);
    clearFeedback();
    try {
      const nextEnabled = !method.enabled;
      await savePaymentSetting(
        { ...method, enabled: nextEnabled },
        nextEnabled ? 'enabled' : 'disabled',
        `${method.nameEn} ${nextEnabled ? 'চালু করা হয়েছে' : 'বন্ধ করা হয়েছে'}`,
      );
      await onRefresh();
      setNotice(`${method.nameEn} ${nextEnabled ? 'চালু' : 'বন্ধ'} করা হয়েছে।`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'স্ট্যাটাস পরিবর্তন করা যায়নি।');
    } finally {
      setBusyId(null);
    }
  };

  const handleMoveMethod = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= paymentSettings.length) return;
    setBusyId(paymentSettings[index].id);
    clearFeedback();
    try {
      const nextOrder = [...paymentSettings];
      const [moved] = nextOrder.splice(index, 1);
      nextOrder.splice(targetIndex, 0, moved);
      await reorderPaymentSettings(nextOrder);
      await onRefresh();
      setNotice('পেমেন্ট মেথডের প্রদর্শন ক্রম আপডেট হয়েছে।');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'ক্রম পরিবর্তন করা যায়নি।');
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveMethod = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMethod) return;
    clearFeedback();

    if (!editingMethod.nameEn.trim() || !editingMethod.nameBn.trim()) {
      setErrorMsg('ইংরেজি এবং বাংলা—উভয় নামই আবশ্যক।');
      return;
    }
    if (editingMethod.minAmount > editingMethod.maxAmount) {
      setErrorMsg('Minimum অর্ডার লিমিট Maximum লিমিটের চেয়ে বেশি হতে পারবে না।');
      return;
    }

    setSavingMethod(true);
    try {
      const action = isCreatingNew ? 'created' : 'updated';
      await savePaymentSetting(
        editingMethod,
        action,
        `${isCreatingNew ? 'Added' : 'Updated'} ${editingMethod.nameEn} (${editingMethod.mode}, Fee ${editingMethod.extraFeePercent}%)`,
      );
      setEditingMethod(null);
      setOriginalSnapshot(null);
      setIsCreatingNew(false);
      await onRefresh();
      setNotice(`"${editingMethod.nameEn}" সফলভাবে সংরক্ষণ করা হয়েছে এবং চেকআউটে আপডেট হয়েছে।`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'সংরক্ষণ করা যায়নি।');
    } finally {
      setSavingMethod(false);
    }
  };

  const handleDeleteMethod = async (method: PaymentSetting) => {
    setBusyId(method.id);
    clearFeedback();
    try {
      await deletePaymentSetting(method);
      if (editingMethod?.id === method.id) {
        setEditingMethod(null);
        setOriginalSnapshot(null);
      }
      await onRefresh();
      setNotice(`"${method.nameEn}" মুছে ফেলা হয়েছে।`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'মুছে ফেলা যায়নি।');
    } finally {
      setBusyId(null);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2 rounded-lg border border-[#1f3d52] text-sm text-[#eaf3fa] placeholder:text-[#68879e] bg-[#091520] focus:outline-none focus:border-[#38f2e8] focus:ring-2 focus:ring-[#38f2e8]/25 [color-scheme:dark]';
  const secondaryBtn =
    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1f3d52] bg-[#13293a] hover:bg-[#1a374d] text-xs font-semibold text-[#dcebf5] transition-colors cursor-pointer';

  const hasTemplateForEditing =
    editingMethod && DEFAULT_PAYMENT_SETTINGS.some((d) => d.id === editingMethod.id);

  return (
    <div className="space-y-6">
      {/* Header & Sub-tab switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">পেমেন্ট ও মেথড ম্যানেজমেন্ট</h2>
          <p className="text-sm text-[#9bb2c4]">
            bKash, Nagad, Rocket, ব্যাংক ও কার্ড পেমেন্টের নম্বর, নির্দেশনা (EN/বাং), ফি ও লিমিট সরাসরি নিয়ন্ত্রণ করুন।
          </p>
        </div>
        <div className="inline-flex p-1 bg-[#0b1924] border border-[#183244] rounded-xl self-start">
          <button
            type="button"
            onClick={() => setSubTab('methods')}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
              subTab === 'methods'
                ? 'bg-[#38f2e8] text-[#06131c]'
                : 'text-[#9bb2c4] hover:text-white'
            }`}
          >
            পেমেন্ট মেথড ({paymentSettings.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('ledger')}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
              subTab === 'ledger'
                ? 'bg-[#38f2e8] text-[#06131c]'
                : 'text-[#9bb2c4] hover:text-white'
            }`}
          >
            লেনদেন ({payments.length})
          </button>
        </div>
      </div>

      {notice && (
        <div className="rounded-xl bg-emerald-500/12 border border-emerald-500/30 px-4 py-3 text-sm text-emerald-200">
          {notice}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl bg-red-950/60 border border-red-500/40 px-4 py-3 text-sm text-red-200">
          {errorMsg}
        </div>
      )}

      {subTab === 'methods' ? (
        <div className="space-y-6">
          {/* Security Notice */}
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-4 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-amber-100/90 leading-relaxed space-y-1">
              <p className="font-semibold text-amber-200">নিরাপত্তা নির্দেশনা (PCI & Secret Safety)</p>
              <p>
                এখানে শুধুমাত্র পাবলিক ডিসপ্লে তথ্য (মার্চেন্ট/ব্যাংক নম্বর, কার্ড লেবেল, Last 4 ডিজিট এবং বাংলা/ইংরেজি নির্দেশনা) সংরক্ষণ করুন। কখনোই সম্পূর্ণ কার্ড নম্বর (PAN), CVV/CVC, PIN অথবা গোপন API Secret Key এখানে লিখবেন না—গেটওয়ে কী অবশ্যই সার্ভার Environment Variables-এ রাখতে হবে।
              </p>
            </div>
          </div>

          {/* Action Toolbar */}
          {isFullAdmin && (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={openNewMethod}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#38f2e8] hover:bg-[#4ef7ee] hover:shadow-[0_0_20px_rgba(56,242,232,0.3)] text-[#06131c] text-sm font-bold transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                নতুন মেথড যোগ করুন
              </button>

              {!hasSavedPaymentSettings && (
                <button
                  type="button"
                  disabled={savingMethod}
                  onClick={handleSeedDefaults}
                  className={`${secondaryBtn} px-4 py-2 text-sm`}
                >
                  {savingMethod && <Loader2 className="w-4 h-4 animate-spin text-[#38f2e8]" />}
                  ডিফল্ট ৫টি মেথড Firestore-এ সেভ করুন
                </button>
              )}
            </div>
          )}

          {/* Inline Editor Form */}
          {editingMethod && isFullAdmin && (
            <form
              onSubmit={handleSaveMethod}
              className="bg-[#0e202e] border border-[#38f2e8]/45 rounded-2xl p-6 space-y-5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.7)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#183244]">
                <div>
                  <h3 className="text-base font-bold text-white">
                    {isCreatingNew
                      ? 'নতুন পেমেন্ট মেথড যোগ করুন'
                      : `এডিট করুন: ${editingMethod.nameEn}`}
                  </h3>
                  <p className="text-xs text-[#7f9cb2] mt-0.5">
                    Firestore পাথ:{' '}
                    <span className="font-mono text-[#38f2e8]">
                      paymentSettings/{editingMethod.id}
                    </span>
                  </p>
                </div>

                <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#dcebf5] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={editingMethod.enabled}
                    onChange={(e) =>
                      setEditingMethod({ ...editingMethod, enabled: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#38f2e8]"
                  />
                  {editingMethod.enabled ? 'সক্রিয় (Enabled)' : 'নিষ্ক্রিয় (Disabled)'}
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                    ক্যাটাগরি
                  </label>
                  <select
                    className={inputClass}
                    value={editingMethod.category}
                    onChange={(e) => {
                      const cat = e.target.value as PaymentMethodCategory;
                      setEditingMethod({
                        ...editingMethod,
                        category: cat,
                        methodKey: isCreatingNew
                          ? `${cat}-${Date.now().toString().slice(-3)}`
                          : editingMethod.methodKey,
                      });
                    }}
                  >
                    {PAYMENT_METHOD_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} className="bg-[#0e202e] text-[#eaf3fa]">
                        {PAYMENT_CATEGORY_LABELS[cat]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                    মোড (Mode)
                  </label>
                  <select
                    className={inputClass}
                    value={editingMethod.mode}
                    onChange={(e) =>
                      setEditingMethod({
                        ...editingMethod,
                        mode: e.target.value as PaymentMethodMode,
                      })
                    }
                  >
                    {PAYMENT_METHOD_MODES.map((m) => (
                      <option key={m} value={m} className="bg-[#0e202e] text-[#eaf3fa]">
                        {PAYMENT_MODE_LABELS[m].bn}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                    নাম (English) *
                  </label>
                  <input
                    required
                    className={inputClass}
                    placeholder="e.g. bKash"
                    value={editingMethod.nameEn}
                    onChange={(e) => setEditingMethod({ ...editingMethod, nameEn: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                    নাম (বাংলা) *
                  </label>
                  <input
                    required
                    className={inputClass}
                    placeholder="যেমন: বিকাশ (bKash)"
                    value={editingMethod.nameBn}
                    onChange={(e) => setEditingMethod({ ...editingMethod, nameBn: e.target.value })}
                  />
                </div>
              </div>

              {/* Account / Wallet / Bank / Card Display Fields */}
              <div className="bg-[#0b1924] border border-[#183244] rounded-xl p-4 space-y-4">
                <p className="text-xs font-bold text-[#38f2e8]">
                  ডিসপ্লে অ্যাকাউন্ট তথ্য (পাবলিক — কোনো গোপন কী নয়)
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {editingMethod.category !== 'card' && (
                    <div>
                      <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                        {editingMethod.category === 'bank'
                          ? 'ব্যাংক অ্যাকাউন্ট নম্বর'
                          : 'মোবাইল / ওয়ালেট নম্বর'}
                      </label>
                      <input
                        className={`${inputClass} font-mono tabular-nums`}
                        placeholder={
                          editingMethod.category === 'bank' ? '1234-5678-9012' : '01700-000000'
                        }
                        value={editingMethod.accountNumber}
                        onChange={(e) =>
                          setEditingMethod({ ...editingMethod, accountNumber: e.target.value })
                        }
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                      অ্যাকাউন্ট হোল্ডার / প্রাপকের নাম
                    </label>
                    <input
                      className={inputClass}
                      placeholder="NextGen Freelance Hub"
                      value={editingMethod.accountHolder}
                      onChange={(e) =>
                        setEditingMethod({ ...editingMethod, accountHolder: e.target.value })
                      }
                    />
                  </div>

                  {editingMethod.category === 'bank' && (
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                          ব্যাংকের নাম
                        </label>
                        <input
                          className={inputClass}
                          placeholder="The City Bank PLC"
                          value={editingMethod.bankName}
                          onChange={(e) =>
                            setEditingMethod({ ...editingMethod, bankName: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                          শাখা (Branch)
                        </label>
                        <input
                          className={inputClass}
                          placeholder="Mirpur Branch, Dhaka"
                          value={editingMethod.branchName}
                          onChange={(e) =>
                            setEditingMethod({ ...editingMethod, branchName: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                          Routing / IBAN / SWIFT
                        </label>
                        <input
                          className={`${inputClass} font-mono tabular-nums`}
                          placeholder="225263001"
                          value={editingMethod.routingNumber}
                          onChange={(e) =>
                            setEditingMethod({ ...editingMethod, routingNumber: e.target.value })
                          }
                        />
                      </div>
                    </>
                  )}

                  {editingMethod.category === 'card' && (
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                          কার্ড / গেটওয়ে লেবেল
                        </label>
                        <input
                          className={inputClass}
                          placeholder="Visa · Mastercard · AMEX (SSLCommerz)"
                          value={editingMethod.cardLabel}
                          onChange={(e) =>
                            setEditingMethod({ ...editingMethod, cardLabel: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                          শেষ ৪ ডিজিট (ঐচ্ছিক, Last 4)
                        </label>
                        <input
                          maxLength={4}
                          className={`${inputClass} font-mono tabular-nums`}
                          placeholder="4242"
                          value={editingMethod.last4}
                          onChange={(e) =>
                            setEditingMethod({
                              ...editingMethod,
                              last4: e.target.value.replace(/\D/g, '').slice(0, 4),
                            })
                          }
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Fee & Order Limits */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                    অতিরিক্ত ফি (%)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="25"
                    className={`${inputClass} font-mono tabular-nums`}
                    value={editingMethod.extraFeePercent}
                    onChange={(e) =>
                      setEditingMethod({
                        ...editingMethod,
                        extraFeePercent: Math.max(0, Math.min(25, Number(e.target.value) || 0)),
                      })
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                    সর্বনিম্ন অর্ডার (৳)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="500000"
                    className={`${inputClass} font-mono tabular-nums`}
                    value={editingMethod.minAmount}
                    onChange={(e) =>
                      setEditingMethod({
                        ...editingMethod,
                        minAmount: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                    সর্বোচ্চ অর্ডার (৳)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="500000"
                    className={`${inputClass} font-mono tabular-nums`}
                    value={editingMethod.maxAmount}
                    onChange={(e) =>
                      setEditingMethod({
                        ...editingMethod,
                        maxAmount: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                    ক্রম (Order)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    className={`${inputClass} font-mono tabular-nums`}
                    value={editingMethod.sortOrder}
                    onChange={(e) =>
                      setEditingMethod({
                        ...editingMethod,
                        sortOrder: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                      })
                    }
                  />
                </div>
              </div>

              {/* Bilingual Payment Instructions */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                    পেমেন্ট নির্দেশনা — English (EN)
                  </label>
                  <textarea
                    rows={3}
                    className={inputClass}
                    placeholder="Step-by-step instructions shown when EN is selected..."
                    value={editingMethod.instructionsEn}
                    onChange={(e) =>
                      setEditingMethod({ ...editingMethod, instructionsEn: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                    পেমেন্ট নির্দেশনা — বাংলা (বাং)
                  </label>
                  <textarea
                    rows={3}
                    className={inputClass}
                    placeholder="বাংলা নির্বাচিত থাকলে যে নির্দেশনা দেখাবে..."
                    value={editingMethod.instructionsBn}
                    onChange={(e) =>
                      setEditingMethod({ ...editingMethod, instructionsBn: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#183244]">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="submit"
                    disabled={savingMethod}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#38f2e8] hover:bg-[#4ef7ee] hover:shadow-[0_0_24px_rgba(56,242,232,0.35)] disabled:opacity-60 text-[#06131c] text-sm font-bold transition-all cursor-pointer"
                  >
                    {savingMethod ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    সেভ করুন
                  </button>
                  <button
                    type="button"
                    onClick={handleResetEditor}
                    className={`${secondaryBtn} px-4 py-2.5 text-sm`}
                  >
                    <RotateCcw className="w-4 h-4" />
                    রিসেট
                  </button>
                  {hasTemplateForEditing && (
                    <button
                      type="button"
                      onClick={handleResetToTemplate}
                      className={`${secondaryBtn} px-3.5 py-2.5`}
                    >
                      ডিফল্ট টেমপ্লেট
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingMethod(null);
                    setOriginalSnapshot(null);
                  }}
                  className="px-4 py-2 text-sm font-medium text-[#9bb2c4] hover:text-white cursor-pointer"
                >
                  বাতিল
                </button>
              </div>
            </form>
          )}

          {/* Method Cards List */}
          <div className="space-y-3">
            {paymentSettings.map((method, index) => (
              <div
                key={method.id}
                className={`bg-[#0e202e] border rounded-xl p-5 transition-colors ${
                  method.enabled ? 'border-[#1f3d52]' : 'border-[#183244] opacity-75'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${getCategoryAccent(
                        method.category,
                      )}`}
                    >
                      {getCategoryIcon(method.category)}
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-white">
                          {method.nameEn}
                          <span className="text-[#9bb2c4] font-medium text-sm ml-2">
                            {method.nameBn}
                          </span>
                        </h3>
                        <span
                          className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${
                            method.enabled
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                              : 'bg-[#13293a] text-[#7f9cb2] border-[#1f3d52]'
                          }`}
                        >
                          {method.enabled ? 'চালু' : 'বন্ধ'}
                        </span>
                        <span className="text-xs font-medium text-[#38f2e8] bg-[#38f2e8]/10 border border-[#38f2e8]/25 px-2 py-0.5 rounded-full">
                          {method.mode}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#9bb2c4]">
                        {method.category === 'card' ? (
                          <span className="font-medium text-[#dcebf5]">
                            {method.cardLabel || 'Card Gateway'}
                            {method.last4 ? ` · •••• ${method.last4}` : ''}
                          </span>
                        ) : (
                          <span className="font-mono tabular-nums font-semibold text-white">
                            {method.accountNumber || '—'}
                          </span>
                        )}
                        {method.bankName && (
                          <span>
                            {method.bankName}
                            {method.branchName ? `, ${method.branchName}` : ''}
                          </span>
                        )}
                        <span className="font-mono tabular-nums">
                          ফি: {method.extraFeePercent}%
                        </span>
                        <span className="font-mono tabular-nums">
                          লিমিট: {formatBDT(method.minAmount)}–{formatBDT(method.maxAmount)}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1 text-xs text-[#7f9cb2]">
                        <p className="line-clamp-2">
                          <span className="font-semibold text-[#dcebf5]">EN:</span>{' '}
                          {method.instructionsEn || '—'}
                        </p>
                        <p className="line-clamp-2">
                          <span className="font-semibold text-[#dcebf5]">বাং:</span>{' '}
                          {method.instructionsBn || '—'}
                        </p>
                      </div>

                      <p className="text-[11px] text-[#68879e] pt-0.5">
                        সর্বশেষ আপডেট: {method.updatedByEmail || 'Default'} ·{' '}
                        {formatTimestamp(method.updatedAt)}
                      </p>
                    </div>
                  </div>

                  {isFullAdmin && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0 lg:justify-end">
                      <div className="inline-flex rounded-lg border border-[#1f3d52] overflow-hidden bg-[#13293a]">
                        <button
                          type="button"
                          disabled={index === 0 || busyId === method.id}
                          onClick={() => handleMoveMethod(index, -1)}
                          aria-label="উপরে নিন"
                          className="p-2 text-[#dcebf5] hover:bg-[#1a374d] disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={index === paymentSettings.length - 1 || busyId === method.id}
                          onClick={() => handleMoveMethod(index, 1)}
                          aria-label="নিচে নিন"
                          className="p-2 text-[#dcebf5] hover:bg-[#1a374d] disabled:opacity-30 border-l border-[#1f3d52] cursor-pointer"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                      </div>

                      <button
                        type="button"
                        disabled={busyId === method.id}
                        onClick={() => handleToggleMethod(method)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                          method.enabled
                            ? 'border-[#1f3d52] bg-[#13293a] text-[#dcebf5] hover:bg-[#1a374d]'
                            : 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                        }`}
                      >
                        {method.enabled ? 'বন্ধ করুন' : 'চালু করুন'}
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditMethod(method)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#38f2e8]/30 bg-[#38f2e8]/10 text-xs font-semibold text-[#38f2e8] hover:bg-[#38f2e8]/20 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        এডিট
                      </button>

                      <button
                        type="button"
                        disabled={busyId === method.id}
                        onClick={() => handleDeleteMethod(method)}
                        aria-label="মুছে ফেলুন"
                        className="p-1.5 rounded-lg text-[#ef4444]/80 hover:bg-[#ef4444]/10 hover:text-[#ef4444] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Persistent Audit Log */}
          <div className="bg-[#0e202e] border border-[#1f3d52] rounded-2xl overflow-hidden">
            <div className="px-5 py-3.5 bg-[#0b1924] border-b border-[#183244] flex items-center gap-2">
              <History className="w-4 h-4 text-[#38f2e8]" />
              <h3 className="text-sm font-bold text-white">
                পরিবর্তনের অডিট লগ ({auditLogs.length})
              </h3>
            </div>
            {auditLogs.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#7f9cb2]">
                এখনো কোনো পেমেন্ট সেটিংস পরিবর্তনের রেকর্ড নেই।
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#0b1924]/70 border-b border-[#183244] text-[#88a5ba]">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">সময়</th>
                      <th className="px-4 py-2.5 font-semibold">মেথড</th>
                      <th className="px-4 py-2.5 font-semibold">অ্যাকশন</th>
                      <th className="px-4 py-2.5 font-semibold">বিবরণ</th>
                      <th className="px-4 py-2.5 font-semibold">অ্যাডমিন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#183244]">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-[#13293a]/50">
                        <td className="px-4 py-2.5 font-mono tabular-nums text-[#7f9cb2] whitespace-nowrap">
                          {formatTimestamp(log.createdAt)}
                        </td>
                        <td className="px-4 py-2.5 font-semibold text-white">
                          {log.methodName}
                        </td>
                        <td className="px-4 py-2.5 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded bg-[#13293a] border border-[#1f3d52] text-[#38f2e8] font-medium">
                            {PAYMENT_AUDIT_ACTION_LABELS[log.action] || log.action}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-[#dcebf5]">{log.summary}</td>
                        <td className="px-4 py-2.5 font-mono text-[#7f9cb2] whitespace-nowrap">
                          {log.updatedByEmail || log.updatedBy}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Transactions Ledger Sub-Tab */
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['all', 'সবগুলো'],
                ['pending_verification', 'যাচাই চলছে'],
                ['verified', 'যাচাইকৃত'],
                ['failed', 'ব্যর্থ'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  filter === key
                    ? 'bg-[#38f2e8] text-[#06131c] border-[#38f2e8]'
                    : 'bg-[#13293a] text-[#dcebf5] border-[#1f3d52] hover:bg-[#1a374d]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="bg-[#0e202e] border border-[#1f3d52] rounded-2xl overflow-hidden">
            {filteredPayments.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#7f9cb2]">
                এই ক্যাটাগরিতে এখনো কোনো পেমেন্ট লেনদেন পাওয়া যায়নি।
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#0b1924] border-b border-[#183244] text-xs uppercase tracking-wider text-[#88a5ba]">
                    <tr>
                      <th className="px-4 py-3 font-semibold">শিক্ষার্থী ও রেফারেন্স</th>
                      <th className="px-4 py-3 font-semibold">পেমেন্ট মাধ্যম</th>
                      <th className="px-4 py-3 font-semibold">TrxID / প্রেরক</th>
                      <th className="px-4 py-3 font-semibold">পরিমাণ</th>
                      <th className="px-4 py-3 font-semibold">অবস্থা</th>
                      <th className="px-4 py-3 font-semibold text-right">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#183244]">
                    {filteredPayments.map((pay) => (
                      <tr key={pay.id} className="hover:bg-[#13293a]/55">
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-white">{pay.studentName}</p>
                          <p className="text-xs font-mono tabular-nums text-[#38f2e8]/85">
                            {pay.referenceCode}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-[#dcebf5]">{pay.gatewayName}</td>
                        <td className="px-4 py-3.5">
                          <p className="font-mono tabular-nums text-xs font-semibold text-white">
                            {pay.transactionId}
                          </p>
                          {pay.senderNumber && (
                            <p className="font-mono tabular-nums text-xs text-[#7f9cb2]">
                              {pay.senderNumber}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3.5 font-mono tabular-nums font-bold text-[#38f2e8]">
                          {formatBDT(pay.amount)}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`text-xs font-semibold ${
                              pay.status === 'verified'
                                ? 'text-emerald-400'
                                : pay.status === 'pending_verification'
                                  ? 'text-amber-300'
                                  : 'text-[#ef4444]'
                            }`}
                          >
                            {PAYMENT_STATUS_LABELS[pay.status]}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          {isFullAdmin && (
                            <div className="inline-flex items-center gap-1.5">
                              {pay.status !== 'verified' && (
                                <button
                                  type="button"
                                  disabled={busyId === pay.id}
                                  onClick={() => handleStatusChange(pay, 'verified')}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#10b981] hover:bg-[#14b8a6] text-[#052019] text-xs font-bold cursor-pointer"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  যাচাই
                                </button>
                              )}
                              {pay.status === 'pending_verification' && (
                                <button
                                  type="button"
                                  disabled={busyId === pay.id}
                                  onClick={() => handleStatusChange(pay, 'failed')}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#13293a] hover:bg-red-500/15 text-[#ef4444] text-xs font-semibold cursor-pointer"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                  বাতিল
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={busyId === pay.id}
                                onClick={() => handleDeletePayment(pay.id)}
                                aria-label="মুছুন"
                                className="p-1.5 text-[#ef4444]/80 hover:text-[#ef4444] hover:bg-[#ef4444]/10 rounded-lg cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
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
    </div>
  );
};
