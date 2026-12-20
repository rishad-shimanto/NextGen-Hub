import React, { useEffect, useRef, useState } from 'react';
import { Eye, Loader2, Plus, Save, Trash2, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import {
  saveSiteCurriculum,
  saveSiteMainPartial,
  saveSiteSocialProof,
} from '../../services/firestoreService';
import type {
  AudienceItem,
  BenefitItem,
  CourseModule,
  FaqItem,
  SiteCurriculum,
  SiteMainContent,
  SiteSocialProof,
  TestimonialItem,
} from '../../types';

interface ContentEditorTabProps {
  siteMain: SiteMainContent;
  curriculum: SiteCurriculum;
  socialProof: SiteSocialProof;
  isFullAdmin: boolean;
  onUpdated: (bundle: {
    main?: SiteMainContent;
    curriculum?: SiteCurriculum;
    socialProof?: SiteSocialProof;
  }) => void;
  onPreview: () => void;
}

type EditorSubTab = 'hero' | 'modules' | 'audience' | 'pricing' | 'social';

interface NoticeState {
  type: 'ok' | 'err';
  text: string;
  detail?: string;
}

function formatCmsSaveError(err: unknown, lang: 'en' | 'bn'): { text: string; detail?: string } {
  const raw = err instanceof Error ? err.message : String(err ?? '');

  if (raw.startsWith('VALIDATION_ERROR:')) {
    return { text: raw.replace(/^VALIDATION_ERROR:\s*/, '') };
  }
  if (raw.startsWith('AUTH_REQUIRED:')) {
    return { text: raw.replace(/^AUTH_REQUIRED:\s*/, '') };
  }

  try {
    const parsed = JSON.parse(raw) as {
      code?: string | null;
      error?: string;
      path?: string;
      operationType?: string;
      authInfo?: { email?: string | null; emailVerified?: boolean | null };
    };
    if (parsed && typeof parsed.error === 'string') {
      const msg = parsed.error;
      const code = parsed.code || 'unknown';
      const detailText = `Firebase Error Code: ${code}\nOperation: ${parsed.operationType ?? 'write'}\nPath: ${parsed.path ?? 'siteContent/main'}\nMessage: ${msg}\n\n${raw}`;
      if (/permission-denied|Missing or insufficient permissions|PERMISSION_DENIED/i.test(`${code} ${msg}`)) {
        const verifiedNote =
          parsed.authInfo?.emailVerified === false
            ? lang === 'bn'
              ? ' (আপনার ইমেইল ভেরিফায়েড নয়)'
              : ' (your email is not verified)'
            : '';
        return {
          text:
            lang === 'bn'
              ? `পারমিশন এরর (${code})${verifiedNote}। অ্যাডমিন ইমেইল: ${parsed.authInfo?.email ?? 'unknown'}। নিচে "টেকনিক্যাল বিস্তারিত দেখুন"-এ পুরো এরর তথ্য রয়েছে।`
              : `Permission denied (${code})${verifiedNote}. Signed in as: ${parsed.authInfo?.email ?? 'unknown'}. Open "Show technical details" below for the full error code and message.`,
          detail: detailText,
        };
      }
      if (/Quota exceeded/i.test(msg)) {
        return {
          text:
            lang === 'bn'
              ? 'আজকের ডাটাবেস রাইট কোটা শেষ হয়ে গেছে। আগামীকাল আবার চেষ্টা করুন।'
              : 'Daily Firestore quota exceeded. Please try again after quota resets.',
          detail: detailText,
        };
      }
      if (/offline|unavailable|network/i.test(`${code} ${msg}`)) {
        return {
          text:
            lang === 'bn'
              ? 'সার্ভারের সাথে সংযোগ স্থাপন করা যাচ্ছে না। ইন্টারনেট সংযোগ চেক করে আবার চেষ্টা করুন।'
              : 'Unable to reach Firestore. Please check your internet connection and retry.',
          detail: detailText,
        };
      }
      return { text: `${code}: ${msg}`, detail: detailText };
    }
  } catch {
    // Plain error message
  }

  return {
    text:
      raw ||
      (lang === 'bn' ? 'সেভ করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।' : 'Failed to save changes.'),
  };
}

export const ContentEditorTab: React.FC<ContentEditorTabProps> = ({
  siteMain,
  curriculum,
  socialProof,
  isFullAdmin,
  onUpdated,
  onPreview,
}) => {
  const { lang } = useLanguage();
  const [subTab, setSubTab] = useState<EditorSubTab>('hero');
  const [draftMain, setDraftMain] = useState<SiteMainContent>(siteMain);
  const [draftCurr, setDraftCurr] = useState<SiteCurriculum>(curriculum);
  const [draftSocial, setDraftSocial] = useState<SiteSocialProof>(socialProof);
  const [dirtyMain, setDirtyMain] = useState(false);
  const [dirtyCurr, setDirtyCurr] = useState(false);
  const [dirtySocial, setDirtySocial] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<NoticeState | null>(null);
  const okTimerRef = useRef<number | null>(null);

  // Sync drafts when parent loads fresh Firestore data (without overwriting unsaved edits)
  useEffect(() => {
    if (!dirtyMain) setDraftMain(siteMain);
  }, [siteMain, dirtyMain]);

  useEffect(() => {
    if (!dirtyCurr) setDraftCurr(curriculum);
  }, [curriculum, dirtyCurr]);

  useEffect(() => {
    if (!dirtySocial) setDraftSocial(socialProof);
  }, [socialProof, dirtySocial]);

  useEffect(() => {
    return () => {
      if (okTimerRef.current !== null) window.clearTimeout(okTimerRef.current);
    };
  }, []);

  const showSuccess = (text: string) => {
    if (okTimerRef.current !== null) window.clearTimeout(okTimerRef.current);
    setNotice({ type: 'ok', text });
    okTimerRef.current = window.setTimeout(() => setNotice(null), 5000);
  };

  const showError = (err: unknown) => {
    console.error('CMS Save Error:', err);
    if (okTimerRef.current !== null) window.clearTimeout(okTimerRef.current);
    const formatted = formatCmsSaveError(err, lang);
    setNotice({ type: 'err', text: formatted.text, detail: formatted.detail });
  };

  const dirtyMainKeysRef = useRef<Set<keyof SiteMainContent>>(new Set());

  const patchMain = (patch: Partial<SiteMainContent>) => {
    setDirtyMain(true);
    for (const key of Object.keys(patch) as (keyof SiteMainContent)[]) {
      dirtyMainKeysRef.current.add(key);
    }
    setDraftMain((prev) => ({ ...prev, ...patch }));
  };

  const PRICING_CONTACT_KEYS: (keyof SiteMainContent)[] = [
    'regularFee',
    'offerFee',
    'bookingFee',
    'batchName',
    'nextStartDate',
    'seatsLeft',
    'discountLabel',
    'installmentNote',
    'pricingFeatures',
    'contactPhone',
    'contactEmail',
    'contactAddress',
    'facebookUrl',
    'youtubeUrl',
    'linkedinUrl',
    'footerCopyright',
  ];

  const HERO_DASHBOARD_KEYS: (keyof SiteMainContent)[] = [
    'brandName',
    'heroBadge',
    'heroHeadline',
    'heroSubheadline',
    'heroPrimaryCta',
    'heroSecondaryCta',
    'heroDuration',
    'heroClasses',
    'heroModeNote',
    'dashboardTitle',
    'dashboardSubtitle',
    'dashboardReach',
    'dashboardReachLabel',
    'dashboardRoas',
    'dashboardRoasLabel',
    'dashboardStudents',
    'dashboardStudentsLabel',
    'dashboardChart',
    'dashboardHighlight',
  ];

  const buildScopedPatch = (allowedKeys: (keyof SiteMainContent)[]): Partial<SiteMainContent> => {
    const patch: Partial<SiteMainContent> = {};
    const dirtyKeys = dirtyMainKeysRef.current;
    const keysToSend = allowedKeys.filter((k) => dirtyKeys.has(k));
    const effectiveKeys = keysToSend.length > 0 ? keysToSend : allowedKeys;
    for (const key of effectiveKeys) {
      if (draftMain[key] !== undefined) {
        (patch as Record<string, unknown>)[key] = draftMain[key];
      }
    }
    return patch;
  };

  const handleSaveScopedMain = async (
    allowedKeys: (keyof SiteMainContent)[],
    successBn: string,
    successEn: string,
  ) => {
    setSaving(true);
    setNotice(null);
    try {
      const partial = buildScopedPatch(allowedKeys);
      const saved = await saveSiteMainPartial(partial, draftMain);
      for (const k of allowedKeys) {
        dirtyMainKeysRef.current.delete(k);
      }
      setDraftMain(saved);
      setDirtyMain(dirtyMainKeysRef.current.size > 0);
      onUpdated({ main: saved });
      showSuccess(lang === 'bn' ? successBn : successEn);
    } catch (err) {
      showError(err);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveMain = () =>
    handleSaveScopedMain(
      HERO_DASHBOARD_KEYS,
      'হিরো ও ব্র্যান্ড তথ্য সফলভাবে সেভ ও লাইভ হয়েছে!',
      'Hero & brand settings saved and published!',
    );

  const handleSavePricingContact = () =>
    handleSaveScopedMain(
      PRICING_CONTACT_KEYS,
      'ফি ও যোগাযোগের তথ্য (ঠিকানাসহ) সফলভাবে সেভ হয়েছে!',
      'Pricing & contact details (including address) saved!',
    );

  const handleSaveCurr = async () => {
    setSaving(true);
    setNotice(null);
    try {
      await saveSiteCurriculum(draftCurr);
      setDirtyCurr(false);
      onUpdated({ curriculum: draftCurr });
      showSuccess(
        lang === 'bn'
          ? 'কোর্স মডিউল ও বিশেষত্ব সফলভাবে সেভ হয়েছে!'
          : 'Course modules & benefits saved!',
      );
    } catch (err) {
      showError(err);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSocial = async () => {
    setSaving(true);
    setNotice(null);
    try {
      await saveSiteSocialProof(draftSocial);
      setDirtySocial(false);
      onUpdated({ socialProof: draftSocial });
      showSuccess(
        lang === 'bn'
          ? 'রিভিউ ও সাধারণ জিজ্ঞাসা সফলভাবে সেভ হয়েছে!'
          : 'Testimonials & FAQ saved!',
      );
    } catch (err) {
      showError(err);
    } finally {
      setSaving(false);
    }
  };

  const updateModule = (idx: number, patch: Partial<CourseModule>) => {
    setDirtyCurr(true);
    setDraftCurr((prev) => ({
      ...prev,
      modules: prev.modules.map((m, i) => (i === idx ? { ...m, ...patch } : m)),
    }));
  };

  const updateAudience = (idx: number, patch: Partial<AudienceItem>) => {
    setDirtyCurr(true);
    setDraftCurr((prev) => ({
      ...prev,
      audience: prev.audience.map((a, i) => (i === idx ? { ...a, ...patch } : a)),
    }));
  };

  const updateBenefit = (idx: number, patch: Partial<BenefitItem>) => {
    setDirtyCurr(true);
    setDraftCurr((prev) => ({
      ...prev,
      benefits: prev.benefits.map((b, i) => (i === idx ? { ...b, ...patch } : b)),
    }));
  };

  const updateTestimonial = (idx: number, patch: Partial<TestimonialItem>) => {
    setDirtySocial(true);
    setDraftSocial((prev) => ({
      ...prev,
      testimonials: prev.testimonials.map((t, i) => (i === idx ? { ...t, ...patch } : t)),
    }));
  };

  const updateFaq = (idx: number, patch: Partial<FaqItem>) => {
    setDirtySocial(true);
    setDraftSocial((prev) => ({
      ...prev,
      faqs: prev.faqs.map((f, i) => (i === idx ? { ...f, ...patch } : f)),
    }));
  };

  const tabs: { id: EditorSubTab; label: string }[] = [
    { id: 'hero', label: 'হিরো ও ব্র্যান্ড' },
    { id: 'modules', label: 'কোর্স মডিউল' },
    { id: 'audience', label: 'কাদের জন্য ও বিশেষত্ব' },
    { id: 'pricing', label: 'ফি, অফার ও যোগাযোগ' },
    { id: 'social', label: 'রিভিউ ও FAQ' },
  ];

  const inputClass =
    'w-full px-3.5 py-2 rounded-lg border border-[#1f3d52] text-sm text-[#eaf3fa] placeholder:text-[#68879e] bg-[#091520] focus:outline-none focus:border-[#38f2e8] focus:ring-2 focus:ring-[#38f2e8]/25 [color-scheme:dark]';

  if (!isFullAdmin) {
    return (
      <div className="bg-[#0e202e] border border-[#1f3d52] rounded-xl p-8 text-center">
        <p className="text-base font-semibold text-white mb-1">শুধুমাত্র সুপার অ্যাডমিনের জন্য</p>
        <p className="text-sm text-[#9bb2c4]">
          ল্যান্ডিং পেজের কনটেন্ট পরিবর্তন করতে সুপার অ্যাডমিন অনুমতি প্রয়োজন।
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">সম্পূর্ণ পেজ এডিটর (CMS)</h2>
          <p className="text-sm text-[#9bb2c4]">
            যেকোনো লেখা, ফি, মডিউল, রিভিউ বা যোগাযোগের তথ্য এখান থেকে সরাসরি পরিবর্তন করুন।
          </p>
        </div>
        <button
          type="button"
          onClick={onPreview}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#1f3d52] bg-[#13293a] text-sm font-semibold text-[#dcebf5] hover:bg-[#1a374d] cursor-pointer self-start"
        >
          <Eye className="w-4 h-4 text-[#38f2e8]" />
          লাইভ পেজ দেখুন
        </button>
      </div>

      {notice && (
        <div
          role={notice.type === 'err' ? 'alert' : 'status'}
          className={`rounded-xl px-4 py-3 text-sm border flex items-start justify-between gap-3 ${
            notice.type === 'ok'
              ? 'bg-emerald-500/12 border-emerald-500/30 text-emerald-200'
              : 'bg-red-950/60 border-red-500/40 text-red-200'
          }`}
        >
          <div className="min-w-0 space-y-1">
            <p className="font-medium break-words">{notice.text}</p>
            {notice.detail && (
              <details className="text-xs opacity-80">
                <summary className="cursor-pointer select-none">
                  {lang === 'bn' ? 'টেকনিক্যাল বিস্তারিত দেখুন' : 'Show technical details'}
                </summary>
                <pre className="mt-1 whitespace-pre-wrap break-all font-mono text-[11px] bg-black/30 rounded p-2">
                  {notice.detail}
                </pre>
              </details>
            )}
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label={lang === 'bn' ? 'বন্ধ করুন' : 'Dismiss'}
            className="shrink-0 p-1 rounded hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Segmented Sub-tabs */}
      <div className="flex flex-wrap gap-1 p-1 bg-[#0b1924] border border-[#183244] rounded-xl">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              subTab === t.id
                ? 'bg-[#38f2e8] text-[#06131c]'
                : 'text-[#9bb2c4] hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* HERO & BRAND */}
      {subTab === 'hero' && (
        <div className="bg-[#0e202e] border border-[#1f3d52] rounded-xl p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#b8cede] mb-1">ব্র্যান্ড নাম</label>
              <input
                className={inputClass}
                value={draftMain.brandName}
                onChange={(e) => patchMain({ brandName: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                হিরো অ্যানাউন্সমেন্ট টেক্সট
              </label>
              <input
                className={inputClass}
                value={draftMain.heroBadge ?? ''}
                onChange={(e) => patchMain({ heroBadge: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#b8cede] mb-1">প্রধান শিরোনাম (Headline)</label>
            <input
              className={inputClass}
              value={draftMain.heroHeadline ?? ''}
              onChange={(e) => patchMain({ heroHeadline: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#b8cede] mb-1">সাব-হেডলাইন</label>
            <textarea
              rows={2}
              className={inputClass}
              value={draftMain.heroSubheadline ?? ''}
              onChange={(e) => patchMain({ heroSubheadline: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#b8cede] mb-1">প্রাইমারি বাটন লেখা</label>
              <input
                className={inputClass}
                value={draftMain.heroPrimaryCta ?? ''}
                onChange={(e) => patchMain({ heroPrimaryCta: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#b8cede] mb-1">সেকেন্ডারি বাটন লেখা</label>
              <input
                className={inputClass}
                value={draftMain.heroSecondaryCta ?? ''}
                onChange={(e) => patchMain({ heroSecondaryCta: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#b8cede] mb-1">মেয়াদ</label>
              <input
                className={inputClass}
                value={draftMain.heroDuration ?? ''}
                onChange={(e) => patchMain({ heroDuration: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#b8cede] mb-1">মোট ক্লাস</label>
              <input
                className={inputClass}
                value={draftMain.heroClasses ?? ''}
                onChange={(e) => patchMain({ heroClasses: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#b8cede] mb-1">প্রশিক্ষণ ধরন</label>
              <input
                className={inputClass}
                value={draftMain.heroModeNote ?? ''}
                onChange={(e) => patchMain({ heroModeNote: e.target.value })}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#183244]">
            <h3 className="text-sm font-bold text-white mb-3">
              ডান পাশের মার্কেটিং ড্যাশবোর্ড কার্ড
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs font-semibold text-[#b8cede] mb-1">কার্ড টাইটেল</label>
                <input
                  className={inputClass}
                  value={draftMain.dashboardTitle ?? ''}
                  onChange={(e) => patchMain({ dashboardTitle: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#b8cede] mb-1">সাবটাইটেল</label>
                <input
                  className={inputClass}
                  value={draftMain.dashboardSubtitle ?? ''}
                  onChange={(e) => patchMain({ dashboardSubtitle: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-xs font-semibold text-[#b8cede] mb-1">অ্যাড রিচ</label>
                <input
                  className={inputClass}
                  value={draftMain.dashboardReach ?? ''}
                  onChange={(e) => patchMain({ dashboardReach: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#b8cede] mb-1">গড় ROAS</label>
                <input
                  className={inputClass}
                  value={draftMain.dashboardRoas ?? ''}
                  onChange={(e) => patchMain({ dashboardRoas: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#b8cede] mb-1">সফল শিক্ষার্থী</label>
                <input
                  className={inputClass}
                  value={draftMain.dashboardStudents ?? ''}
                  onChange={(e) => patchMain({ dashboardStudents: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                সাকসেস হাইলাইট নোট
              </label>
              <input
                className={inputClass}
                value={draftMain.dashboardHighlight ?? ''}
                onChange={(e) => patchMain({ dashboardHighlight: e.target.value })}
              />
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={handleSaveMain}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#38f2e8] hover:bg-[#4ef7ee] disabled:opacity-60 text-[#06131c] text-sm font-bold cursor-pointer"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            হিরো ও ব্র্যান্ড সেভ করুন
          </button>
        </div>
      )}

      {/* MODULES */}
      {subTab === 'modules' && (
        <div className="space-y-4">
          <div className="bg-[#0e202e] border border-[#1f3d52] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#b8cede] mb-1">সেকশন শিরোনাম</label>
              <input
                className={inputClass}
                value={draftCurr.modulesTitle}
                onChange={(e) => setDraftCurr({ ...draftCurr, modulesTitle: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#b8cede] mb-1">সেকশন সাবটাইটেল</label>
              <input
                className={inputClass}
                value={draftCurr.modulesSubtitle}
                onChange={(e) => setDraftCurr({ ...draftCurr, modulesSubtitle: e.target.value })}
              />
            </div>
          </div>

          {draftCurr.modules.map((mod, idx) => (
            <div key={mod.id} className="bg-[#0e202e] border border-[#1f3d52] rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#38f2e8]">Module {mod.number}</span>
                <button
                  type="button"
                  onClick={() =>
                    setDraftCurr((prev) => ({
                      ...prev,
                      modules: prev.modules.filter((_, i) => i !== idx),
                    }))
                  }
                  className="inline-flex items-center gap-1 text-xs text-[#ef4444] hover:text-[#f87171] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  মুছুন
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  className={inputClass}
                  placeholder="নম্বর (01)"
                  value={mod.number}
                  onChange={(e) => updateModule(idx, { number: e.target.value })}
                />
                <input
                  className={`${inputClass} sm:col-span-2`}
                  placeholder="মডিউল শিরোনাম"
                  value={mod.title}
                  onChange={(e) => updateModule(idx, { title: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  className={inputClass}
                  placeholder="সাবটাইটেল"
                  value={mod.subtitle}
                  onChange={(e) => updateModule(idx, { subtitle: e.target.value })}
                />
                <input
                  className={inputClass}
                  placeholder="সময়কাল (যেমন: ২ সপ্তাহ · ৬টি ক্লাস)"
                  value={mod.duration}
                  onChange={(e) => updateModule(idx, { duration: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-[#9bb2c4] mb-1">
                  পাঠ্যক্রম / টপিক (প্রতি লাইনে একটি)
                </label>
                <textarea
                  rows={3}
                  className={inputClass}
                  value={mod.lessons.join('\n')}
                  onChange={(e) =>
                    updateModule(idx, {
                      lessons: e.target.value.split('\n'),
                    })
                  }
                />
              </div>
              <input
                className={inputClass}
                placeholder="প্রজেক্ট ফলাফল (Outcome)"
                value={mod.outcome}
                onChange={(e) => updateModule(idx, { outcome: e.target.value })}
              />
            </div>
          ))}

          <div className="flex flex-wrap gap-3">
            {draftCurr.modules.length < 12 && (
              <button
                type="button"
                onClick={() =>
                  setDraftCurr((prev) => ({
                    ...prev,
                    modules: [
                      ...prev.modules,
                      {
                        id: `mod-${Date.now()}`,
                        number: String(prev.modules.length + 1).padStart(2, '0'),
                        title: 'নতুন মডিউল',
                        subtitle: 'সংক্ষিপ্ত বিবরণ লিখুন',
                        duration: '২ সপ্তাহ · ৪টি ক্লাস',
                        lessons: ['টপিক ১', 'টপিক ২'],
                        outcome: 'প্রজেক্ট আউটকাম লিখুন',
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#1f3d52] bg-[#13293a] text-sm font-semibold text-[#dcebf5] hover:bg-[#1a374d] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                নতুন মডিউল যোগ করুন
              </button>
            )}

            <button
              type="button"
              disabled={saving}
              onClick={handleSaveCurr}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#38f2e8] hover:bg-[#4ef7ee] disabled:opacity-60 text-[#06131c] text-sm font-bold cursor-pointer"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              মডিউল সেভ করুন
            </button>
          </div>
        </div>
      )}

      {/* AUDIENCE & BENEFITS */}
      {subTab === 'audience' && (
        <div className="space-y-6">
          <div className="bg-[#0e202e] border border-[#1f3d52] rounded-xl p-5 space-y-4">
            <h3 className="text-base font-bold text-white">কোর্সটি কাদের জন্য?</h3>
            <input
              className={inputClass}
              value={draftCurr.audienceTitle}
              onChange={(e) => setDraftCurr({ ...draftCurr, audienceTitle: e.target.value })}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {draftCurr.audience.map((aud, idx) => (
                <div key={aud.id} className="p-4 rounded-lg border border-[#183244] space-y-2.5">
                  <input
                    className={inputClass}
                    value={aud.title}
                    onChange={(e) => updateAudience(idx, { title: e.target.value })}
                  />
                  <textarea
                    rows={2}
                    className={inputClass}
                    value={aud.description}
                    onChange={(e) => updateAudience(idx, { description: e.target.value })}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#0e202e] border border-[#1f3d52] rounded-xl p-5 space-y-4">
            <h3 className="text-base font-bold text-white">আমাদের বিশেষত্ব (Why NextGen Freelance Hub)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                className={inputClass}
                value={draftCurr.benefitsTitle}
                onChange={(e) => setDraftCurr({ ...draftCurr, benefitsTitle: e.target.value })}
              />
              <input
                className={inputClass}
                value={draftCurr.benefitsSubtitle}
                onChange={(e) => setDraftCurr({ ...draftCurr, benefitsSubtitle: e.target.value })}
              />
            </div>
            <div className="space-y-3">
              {draftCurr.benefits.map((ben, idx) => (
                <div key={ben.id} className="p-4 rounded-lg border border-[#183244] space-y-2">
                  <input
                    className={inputClass}
                    value={ben.title}
                    onChange={(e) => updateBenefit(idx, { title: e.target.value })}
                  />
                  <textarea
                    rows={2}
                    className={inputClass}
                    value={ben.description}
                    onChange={(e) => updateBenefit(idx, { description: e.target.value })}
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={handleSaveCurr}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#38f2e8] hover:bg-[#4ef7ee] disabled:opacity-60 text-[#06131c] text-sm font-bold cursor-pointer"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            সব পরিবর্তন সেভ করুন
          </button>
        </div>
      )}

      {/* PRICING & CONTACT */}
      {subTab === 'pricing' && (
        <div className="bg-[#0e202e] border border-[#1f3d52] rounded-xl p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                {lang === 'bn' ? 'রেগুলার ফি (৳)' : 'Regular Fee (৳)'}
              </label>
              <input
                type="number"
                className={`${inputClass} font-mono tabular-nums`}
                value={Number.isFinite(draftMain.regularFee) ? draftMain.regularFee : 0}
                onChange={(e) =>
                  patchMain({ regularFee: Number(e.target.value) || 0 })
                }
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                {lang === 'bn' ? 'অফার ব্যাচ ফি (৳)' : 'Offer Fee (৳)'}
              </label>
              <input
                type="number"
                className={`${inputClass} font-mono tabular-nums`}
                value={Number.isFinite(draftMain.offerFee) ? draftMain.offerFee : 0}
                onChange={(e) =>
                  patchMain({ offerFee: Number(e.target.value) || 0 })
                }
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                {lang === 'bn' ? 'আসন বুকিং ফি (৳)' : 'Booking Fee (৳)'}
              </label>
              <input
                type="number"
                className={`${inputClass} font-mono tabular-nums`}
                value={Number.isFinite(draftMain.bookingFee) ? draftMain.bookingFee : 0}
                onChange={(e) =>
                  patchMain({ bookingFee: Number(e.target.value) || 0 })
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                {lang === 'bn' ? 'ব্যাচের নাম' : 'Batch Name'}
              </label>
              <input
                className={inputClass}
                value={draftMain.batchName ?? ''}
                onChange={(e) => patchMain({ batchName: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                {lang === 'bn' ? 'ক্লাস শুরুর তারিখ' : 'Start Date'}
              </label>
              <input
                className={inputClass}
                value={draftMain.nextStartDate ?? ''}
                onChange={(e) => patchMain({ nextStartDate: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                {lang === 'bn' ? 'বাকি আসন সংখ্যা' : 'Seats Left'}
              </label>
              <input
                type="number"
                className={`${inputClass} font-mono tabular-nums`}
                value={Number.isFinite(draftMain.seatsLeft) ? draftMain.seatsLeft : 0}
                onChange={(e) =>
                  patchMain({ seatsLeft: Number(e.target.value) || 0 })
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                {lang === 'bn' ? 'ছাড়ের লেবেল' : 'Discount Label'}
              </label>
              <input
                className={inputClass}
                value={draftMain.discountLabel ?? ''}
                onChange={(e) => patchMain({ discountLabel: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                {lang === 'bn' ? 'কিস্তি নোট' : 'Installment Note'}
              </label>
              <input
                className={inputClass}
                value={draftMain.installmentNote ?? ''}
                onChange={(e) => patchMain({ installmentNote: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#b8cede] mb-1">
              {lang === 'bn'
                ? 'ফি-এর সাথে অন্তর্ভুক্ত সুবিধাসমূহ (প্রতি লাইনে একটি)'
                : 'Included Features (one per line)'}
            </label>
            <textarea
              rows={4}
              className={inputClass}
              value={Array.isArray(draftMain.pricingFeatures) ? draftMain.pricingFeatures.join('\n') : ''}
              onChange={(e) =>
                patchMain({ pricingFeatures: e.target.value.split('\n') })
              }
            />
          </div>

          <div className="pt-4 border-t border-[#183244] grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                {lang === 'bn' ? 'ফোন নম্বর' : 'Phone Number'}
              </label>
              <input
                className={inputClass}
                value={draftMain.contactPhone ?? ''}
                onChange={(e) => patchMain({ contactPhone: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                {lang === 'bn' ? 'ইমেইল' : 'Email'}
              </label>
              <input
                className={inputClass}
                value={draftMain.contactEmail ?? ''}
                onChange={(e) => patchMain({ contactEmail: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                {lang === 'bn' ? 'ঠিকানা' : 'Address'}
              </label>
              <input
                type="text"
                className={inputClass}
                placeholder={
                  lang === 'bn'
                    ? 'যেমন: Naldanga-5711, Sadullapur, Gaibandha বা বাংলায় ঠিকানা'
                    : 'e.g. Naldanga-5711, Sadullapur, Gaibandha'
                }
                value={draftMain.contactAddress ?? ''}
                onChange={(e) => patchMain({ contactAddress: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                {lang === 'bn' ? 'Facebook লিংক' : 'Facebook URL'}
              </label>
              <input
                className={inputClass}
                value={draftMain.facebookUrl ?? ''}
                onChange={(e) => patchMain({ facebookUrl: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                {lang === 'bn' ? 'YouTube লিংক' : 'YouTube URL'}
              </label>
              <input
                className={inputClass}
                value={draftMain.youtubeUrl ?? ''}
                onChange={(e) => patchMain({ youtubeUrl: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                {lang === 'bn' ? 'LinkedIn লিংক' : 'LinkedIn URL'}
              </label>
              <input
                className={inputClass}
                value={draftMain.linkedinUrl ?? ''}
                onChange={(e) => patchMain({ linkedinUrl: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#b8cede] mb-1">
                {lang === 'bn' ? 'কপিরাইট টেক্সট' : 'Copyright Text'}
              </label>
              <input
                className={inputClass}
                value={draftMain.footerCopyright ?? ''}
                onChange={(e) => patchMain({ footerCopyright: e.target.value })}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={saving}
              onClick={handleSavePricingContact}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#38f2e8] hover:bg-[#4ef7ee] disabled:opacity-60 text-[#06131c] text-sm font-bold cursor-pointer"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {lang === 'bn' ? 'ফি ও যোগাযোগ সেভ করুন' : 'Save Pricing & Contact'}
            </button>
            {notice && (
              <span
                className={`text-xs sm:text-sm font-medium ${
                  notice.type === 'ok' ? 'text-emerald-300' : 'text-red-300'
                }`}
              >
                {notice.text}
              </span>
            )}
          </div>
        </div>
      )}

      {/* TESTIMONIALS & FAQ */}
      {subTab === 'social' && (
        <div className="space-y-6">
          <div className="bg-[#0e202e] border border-[#1f3d52] rounded-xl p-5 space-y-4">
            <h3 className="text-base font-bold text-white">শিক্ষার্থীদের মতামত (Testimonials)</h3>
            {draftSocial.testimonials.map((t, idx) => (
              <div key={t.id} className="p-4 rounded-lg border border-[#183244] space-y-2.5">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-[#7f9cb2]">রিভিউ #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraftSocial((prev) => ({
                        ...prev,
                        testimonials: prev.testimonials.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-xs text-[#ef4444] hover:text-[#f87171] cursor-pointer"
                  >
                    মুছুন
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    className={inputClass}
                    placeholder="শিক্ষার্থীর নাম"
                    value={t.name}
                    onChange={(e) => updateTestimonial(idx, { name: e.target.value })}
                  />
                  <input
                    className={inputClass}
                    placeholder="পেশা / পরিচয়"
                    value={t.role}
                    onChange={(e) => updateTestimonial(idx, { role: e.target.value })}
                  />
                  <input
                    className={inputClass}
                    placeholder="সাফল্যের ফলাফল"
                    value={t.result}
                    onChange={(e) => updateTestimonial(idx, { result: e.target.value })}
                  />
                </div>
                <textarea
                  rows={2}
                  className={inputClass}
                  value={t.quote}
                  onChange={(e) => updateTestimonial(idx, { quote: e.target.value })}
                />
              </div>
            ))}
            {draftSocial.testimonials.length < 12 && (
              <button
                type="button"
                onClick={() =>
                  setDraftSocial((prev) => ({
                    ...prev,
                    testimonials: [
                      ...prev.testimonials,
                      {
                        id: `test-${Date.now()}`,
                        name: 'নতুন শিক্ষার্থী',
                        role: 'ডিজিটাল মার্কেটার',
                        result: 'সফল প্রজেক্ট সম্পন্ন',
                        quote: 'কোর্সের অভিজ্ঞতা লিখুন...',
                        avatarUrl: '',
                        rating: 5,
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#1f3d52] bg-[#13293a] text-xs font-semibold text-[#dcebf5] hover:bg-[#1a374d] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                নতুন রিভিউ যোগ করুন
              </button>
            )}
          </div>

          <div className="bg-[#0e202e] border border-[#1f3d52] rounded-xl p-5 space-y-4">
            <h3 className="text-base font-bold text-white">সাধারণ জিজ্ঞাসা (FAQ)</h3>
            {draftSocial.faqs.map((faq, idx) => (
              <div key={faq.id} className="p-4 rounded-lg border border-[#183244] space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-[#7f9cb2]">প্রশ্ন #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraftSocial((prev) => ({
                        ...prev,
                        faqs: prev.faqs.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-xs text-[#ef4444] hover:text-[#f87171] cursor-pointer"
                  >
                    মুছুন
                  </button>
                </div>
                <input
                  className={inputClass}
                  placeholder="প্রশ্ন"
                  value={faq.question}
                  onChange={(e) => updateFaq(idx, { question: e.target.value })}
                />
                <textarea
                  rows={2}
                  className={inputClass}
                  placeholder="উত্তর"
                  value={faq.answer}
                  onChange={(e) => updateFaq(idx, { answer: e.target.value })}
                />
              </div>
            ))}
            {draftSocial.faqs.length < 16 && (
              <button
                type="button"
                onClick={() =>
                  setDraftSocial((prev) => ({
                    ...prev,
                    faqs: [
                      ...prev.faqs,
                      {
                        id: `faq-${Date.now()}`,
                        question: 'নতুন প্রশ্ন লিখুন?',
                        answer: 'এখানে উত্তর লিখুন...',
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#1f3d52] bg-[#13293a] text-xs font-semibold text-[#dcebf5] hover:bg-[#1a374d] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                নতুন প্রশ্ন যোগ করুন
              </button>
            )}
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={handleSaveSocial}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#38f2e8] hover:bg-[#4ef7ee] disabled:opacity-60 text-[#06131c] text-sm font-bold cursor-pointer"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            রিভিউ ও FAQ সেভ করুন
          </button>
        </div>
      )}
    </div>
  );
};
