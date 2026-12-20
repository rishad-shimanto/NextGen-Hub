import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Loader2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { formatBDT } from '../data/defaultContent';
import {
  normalizeBdPhone,
  submitAdmissionApplication,
  type AdmissionSubmissionResult,
} from '../services/firestoreService';
import {
  BD_PHONE_REGEX,
  CLASS_MODES,
  GOALS,
  OCCUPATIONS,
  type ClassMode,
  type LearningGoal,
  type Occupation,
  type PaymentGateway,
  type SiteMainContent,
} from '../types';

interface AdmissionFormProps {
  siteMain: SiteMainContent;
  gateways: PaymentGateway[];
}

export const AdmissionForm: React.FC<AdmissionFormProps> = ({ siteMain, gateways }) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [occupation, setOccupation] = useState<Occupation>('শিক্ষার্থী');
  const [classMode, setClassMode] = useState<ClassMode>('অনলাইন (লাইভ)');
  const [goal, setGoal] = useState<LearningGoal>('ফ্রিল্যান্সিং করা');
  const [question, setQuestion] = useState('');

  const [payNow, setPayNow] = useState(false);
  const [selectedGatewayId, setSelectedGatewayId] = useState(gateways[0]?.id || '');
  const [payOption, setPayOption] = useState<'booking' | 'full'>('booking');
  const [senderNumber, setSenderNumber] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successData, setSuccessData] = useState<AdmissionSubmissionResult | null>(null);

  useEffect(() => {
    if (gateways.length > 0 && !gateways.some((g) => g.id === selectedGatewayId)) {
      setSelectedGatewayId(gateways[0].id);
    }
  }, [gateways, selectedGatewayId]);

  const activeGateway = gateways.find((g) => g.id === selectedGatewayId) || gateways[0];
  const basePayAmount = payOption === 'full' ? siteMain.offerFee : siteMain.bookingFee;
  const gatewayCharge =
    activeGateway && activeGateway.chargePercent > 0
      ? Math.round((basePayAmount * activeGateway.chargePercent) / 100)
      : 0;
  const totalPayAmount = basePayAmount + gatewayCharge;

  const handleCopyAccount = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  const resetForm = () => {
    setFullName('');
    setPhone('');
    setEmail('');
    setOccupation('শিক্ষার্থী');
    setClassMode('অনলাইন (লাইভ)');
    setGoal('ফ্রিল্যান্সিং করা');
    setQuestion('');
    setPayNow(false);
    setSenderNumber('');
    setTransactionId('');
    setErrorMsg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (fullName.trim().length < 2) {
      setErrorMsg('অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।');
      return;
    }

    const cleanedPhone = normalizeBdPhone(phone);
    if (!BD_PHONE_REGEX.test(cleanedPhone)) {
      setErrorMsg('সঠিক বাংলাদেশি মোবাইল নম্বর দিন (+8801XXXXXXXXX অথবা 01XXXXXXXXX)।');
      return;
    }

    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা লিখুন।');
      return;
    }

    if (payNow) {
      if (!activeGateway) {
        setErrorMsg('এই মুহূর্তে কোনো পেমেন্ট গেটওয়ে সক্রিয় নেই। শুধু আবেদন জমা দিন।');
        return;
      }
      if (transactionId.trim().length < 3) {
        setErrorMsg('পেমেন্ট নিশ্চিত করতে Transaction ID (TrxID) লিখুন।');
        return;
      }
    }

    setSubmitting(true);
    try {
      const result = await submitAdmissionApplication(
        {
          fullName,
          phone: cleanedPhone,
          email,
          occupation,
          classMode,
          goal,
          question,
          payNow,
          gatewayId: activeGateway?.id || '',
          gatewayName: activeGateway?.name || '',
          paymentAmount: totalPayAmount,
          transactionId,
          senderNumber,
        },
        siteMain.offerFee,
      );
      setSuccessData(result);
      resetForm();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'আবেদন জমা দিতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="admission-form" className="py-16 lg:py-24 bg-slate-50 border-t border-slate-200/80">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          {/* Urgency Header */}
          <div className="bg-[#0F172A] text-white px-6 sm:px-8 py-6">
            <p className="text-xs font-medium text-emerald-400 mb-1.5">
              {siteMain.batchName} · শুরু: {siteMain.nextStartDate} · মাত্র{' '}
              <span className="font-mono tabular-nums">{siteMain.seatsLeft}</span>টি আসন বাকি
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold leading-snug">
              ভর্তির আবেদন ফর্ম (আগামী ব্যাচের জন্য)
            </h2>
            <p className="text-sm text-slate-300 mt-1.5">
              নিচের তথ্যগুলো পূরণ করুন। চাইলে এখনই পছন্দের পেমেন্ট গেটওয়ে দিয়ে আসন কনফার্ম করতে পারবেন।
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5" noValidate>
            {errorMsg && (
              <div
                role="alert"
                className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
              >
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="adm-name"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  পূর্ণ নাম <span className="text-red-600">*</span>
                </label>
                <input
                  id="adm-name"
                  type="text"
                  required
                  maxLength={120}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="যেমন: মো. তানভীর আহমেদ"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                />
              </div>

              <div>
                <label
                  htmlFor="adm-phone"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  মোবাইল নম্বর <span className="text-red-600">*</span>
                </label>
                <input
                  id="adm-phone"
                  type="tel"
                  required
                  maxLength={20}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+8801712345678"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 text-slate-900 font-mono placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                />
                <p className="text-xs text-slate-500 mt-1">
                  বাংলাদেশি নম্বর ফরম্যাট: +8801XXXXXXXXX বা 01XXXXXXXXX
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="adm-email"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  ইমেইল ঠিকানা <span className="text-slate-400 font-normal">(ঐচ্ছিক)</span>
                </label>
                <input
                  id="adm-email"
                  type="email"
                  maxLength={140}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                />
              </div>

              <div>
                <label
                  htmlFor="adm-occ"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  বর্তমান পেশা <span className="text-red-600">*</span>
                </label>
                <select
                  id="adm-occ"
                  required
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value as Occupation)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                >
                  {OCCUPATIONS.map((occ) => (
                    <option key={occ} value={occ}>
                      {occ}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <fieldset>
                <legend className="block text-sm font-semibold text-slate-800 mb-1.5">
                  ক্লাসের মাধ্যম <span className="text-red-600">*</span>
                </legend>
                <div className="grid grid-cols-2 gap-2.5">
                  {CLASS_MODES.map((mode) => {
                    const selected = classMode === mode;
                    return (
                      <label
                        key={mode}
                        className={`flex items-center justify-center gap-2 min-h-[44px] px-3 py-2 rounded-lg border text-sm font-medium cursor-pointer transition-colors ${
                          selected
                            ? 'border-blue-600 bg-blue-50 text-blue-700'
                            : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="classMode"
                          value={mode}
                          checked={selected}
                          onChange={() => setClassMode(mode)}
                          className="sr-only"
                        />
                        {mode}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div>
                <label
                  htmlFor="adm-goal"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  কোর্সটি করার মূল উদ্দেশ্য <span className="text-red-600">*</span>
                </label>
                <select
                  id="adm-goal"
                  required
                  value={goal}
                  onChange={(e) => setGoal(e.target.value as LearningGoal)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                >
                  {GOALS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="adm-question"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                আপনার কোনো প্রশ্ন থাকলে লিখুন{' '}
                <span className="text-slate-400 font-normal">(ঐচ্ছিক)</span>
              </label>
              <textarea
                id="adm-question"
                rows={3}
                maxLength={800}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="ব্যাচ টাইম, ল্যাপটপ বা কোর্স সংক্রান্ত কোনো প্রশ্ন থাকলে এখানে লিখতে পারেন..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 resize-y"
              />
            </div>

            {/* Integrated Payment Gateway Checkout Step */}
            <div className="pt-4 border-t border-slate-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
                  <CreditCard className="w-4 h-4 text-blue-600" />
                  <span>পেমেন্ট গেটওয়ে (ঐচ্ছিক — এখনই আসন নিশ্চিত করুন)</span>
                </div>
                <div className="inline-flex p-1 bg-slate-100 rounded-lg self-start">
                  <button
                    type="button"
                    onClick={() => setPayNow(false)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      !payNow ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    পরে পেমেন্ট করব
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayNow(true)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      payNow ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    এখনই পেমেন্ট করুন
                  </button>
                </div>
              </div>

              {payNow && (
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 sm:p-5 space-y-4">
                  {/* Amount Choice */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPayOption('booking')}
                      className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                        payOption === 'booking'
                          ? 'border-blue-600 bg-white text-slate-900'
                          : 'border-slate-200 bg-white/70 text-slate-600'
                      }`}
                    >
                      <span className="block text-xs text-slate-500">আসন বুকিং ফি</span>
                      <span className="font-mono tabular-nums text-base font-bold text-slate-900">
                        {formatBDT(siteMain.bookingFee)}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPayOption('full')}
                      className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                        payOption === 'full'
                          ? 'border-blue-600 bg-white text-slate-900'
                          : 'border-slate-200 bg-white/70 text-slate-600'
                      }`}
                    >
                      <span className="block text-xs text-slate-500">সম্পূর্ণ কোর্স ফি</span>
                      <span className="font-mono tabular-nums text-base font-bold text-slate-900">
                        {formatBDT(siteMain.offerFee)}
                      </span>
                    </button>
                  </div>

                  {/* Enabled Gateway Tabs */}
                  {gateways.length === 0 ? (
                    <p className="text-sm text-slate-600">
                      এই মুহূর্তে কোনো পেমেন্ট গেটওয়ে চালু নেই। অনুগ্রহ করে &ldquo;পরে পেমেন্ট করব&rdquo; বেছে নিয়ে আবেদন জমা দিন।
                    </p>
                  ) : (
                    <>
                      <div className="flex flex-wrap gap-2">
                        {gateways.map((gw) => (
                          <button
                            key={gw.id}
                            type="button"
                            onClick={() => setSelectedGatewayId(gw.id)}
                            className={`px-3.5 py-2 rounded-lg border text-sm font-semibold transition-colors cursor-pointer ${
                              activeGateway?.id === gw.id
                                ? 'border-slate-900 bg-slate-900 text-white'
                                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {gw.name}
                          </button>
                        ))}
                      </div>

                      {activeGateway && (
                        <div className="rounded-lg bg-white border border-slate-200 p-4 space-y-2.5 text-sm">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="text-xs text-slate-500 block">
                                {activeGateway.accountType || activeGateway.name}
                              </span>
                              <span className="font-mono tabular-nums font-bold text-slate-900">
                                {activeGateway.accountNumber}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyAccount(activeGateway.accountNumber, activeGateway.id)
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                              {copiedId === activeGateway.id ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  কপি হয়েছে
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  নম্বর কপি
                                </>
                              )}
                            </button>
                          </div>
                          <p className="text-xs leading-relaxed text-slate-600">
                            {activeGateway.instructions}
                          </p>
                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-800">
                            <span>মোট পরিশোধযোগ্য (চার্জসহ)</span>
                            <span className="font-mono tabular-nums text-blue-700 text-sm">
                              {formatBDT(totalPayAmount)}
                            </span>
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="adm-sender"
                            className="block text-xs font-semibold text-slate-700 mb-1"
                          >
                            যে নম্বর থেকে পাঠিয়েছেন
                          </label>
                          <input
                            id="adm-sender"
                            type="text"
                            maxLength={24}
                            value={senderNumber}
                            onChange={(e) => setSenderNumber(e.target.value)}
                            placeholder="01XXXXXXXXX"
                            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="adm-trx"
                            className="block text-xs font-semibold text-slate-700 mb-1"
                          >
                            Transaction ID (TrxID) <span className="text-red-600">*</span>
                          </label>
                          <input
                            id="adm-trx"
                            type="text"
                            maxLength={80}
                            value={transactionId}
                            onChange={(e) => setTransactionId(e.target.value)}
                            placeholder="যেমন: BGH7K92L1P"
                            className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-blue-600"
                          />
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[50px] px-6 py-3.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-base font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  আবেদন জমা হচ্ছে...
                </>
              ) : (
                'আবেদন জমা দিন'
              )}
            </button>

            <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              আপনার সকল তথ্য সম্পূর্ণ নিরাপদ এবং শুধুমাত্র ভর্তি যোগাযোগের জন্য ব্যবহৃত হবে।
            </p>
          </form>
        </div>
      </div>

      {/* Clean Success Modal */}
      {successData && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="success-modal-title"
        >
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-7 relative">
            <button
              type="button"
              onClick={() => setSuccessData(null)}
              aria-label="বন্ধ করুন"
              className="absolute top-4 right-4 w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h3
              id="success-modal-title"
              className="text-xl font-bold text-slate-900 text-center mb-2"
            >
              আপনার ভর্তির আবেদন সফলভাবে জমা হয়েছে!
            </h3>
            <p className="text-sm text-slate-600 text-center leading-relaxed mb-5">
              ধন্যবাদ! NextGen Freelance Hub টিম খুব শীঘ্রই আপনার সাথে যোগাযোগ করে ব্যাচের বিস্তারিত ও ভর্তি প্রক্রিয়া নিশ্চিত করবে।
            </p>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-sm mb-6">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">আবেদন রেফারেন্স ID</span>
                <span className="font-mono font-bold text-slate-900">
                  {successData.referenceCode}
                </span>
              </div>
              {successData.paymentSubmitted && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">পেমেন্ট মাধ্যম</span>
                    <span className="font-medium text-slate-800">{successData.gatewayName}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">জমা দেওয়া পরিমাণ</span>
                    <span className="font-mono tabular-nums font-semibold text-emerald-700">
                      {formatBDT(successData.amountSubmitted)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">TrxID</span>
                    <span className="font-mono text-slate-800">{successData.transactionId}</span>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setSuccessData(null)}
              className="w-full min-h-[44px] rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              ঠিক আছে, ধন্যবাদ
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
