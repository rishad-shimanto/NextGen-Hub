import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  Briefcase,
  Check,
  ChevronDown,
  GraduationCap,
  Headphones,
  Laptop,
  Mail,
  MapPin,
  Phone,
  Rocket,
  Shield,
  Star,
  Store,
  Video,
} from 'lucide-react';
import { PRACTICAL_LAB_IMAGE, formatBDT } from '../data/defaultContent';
import {
  sanitizeUrl,
  type AudienceItem,
  type BenefitItem,
  type SiteCurriculum,
  type SiteMainContent,
  type SiteSocialProof,
} from '../types';

function AudienceIcon({ name }: { name: AudienceItem['icon'] }) {
  switch (name) {
    case 'briefcase':
      return <Briefcase className="w-5 h-5" />;
    case 'store':
      return <Store className="w-5 h-5" />;
    case 'laptop':
      return <Laptop className="w-5 h-5" />;
    default:
      return <GraduationCap className="w-5 h-5" />;
  }
}

function BenefitIcon({ name }: { name: BenefitItem['icon'] }) {
  switch (name) {
    case 'headphones':
      return <Headphones className="w-5 h-5" />;
    case 'video':
      return <Video className="w-5 h-5" />;
    case 'award':
      return <Award className="w-5 h-5" />;
    default:
      return <Rocket className="w-5 h-5" />;
  }
}

function ResilientAvatar({ src, name }: { src: string; name: string }) {
  const [failed, setFailed] = useState(false);
  const initial = name?.trim()?.charAt(0) || 'D';

  if (!src || failed) {
    return (
      <div className="w-12 h-12 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center shrink-0">
        {initial}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-12 h-12 rounded-full object-cover object-top shrink-0 border border-slate-200"
    />
  );
}

interface LandingSectionsProps {
  siteMain: SiteMainContent;
  curriculum: SiteCurriculum;
  socialProof: SiteSocialProof;
  onScrollToForm: () => void;
  onOpenAdmin: () => void;
  admissionSlot: React.ReactNode;
}

export const LandingSections: React.FC<LandingSectionsProps> = ({
  siteMain,
  curriculum,
  socialProof,
  onScrollToForm,
  onOpenAdmin,
  admissionSlot,
}) => {
  const [openModuleId, setOpenModuleId] = useState<string>(curriculum.modules[0]?.id || 'mod-1');
  const [openFaqId, setOpenFaqId] = useState<string>(socialProof.faqs[0]?.id || 'faq-1');
  const [labFailed, setLabFailed] = useState(false);

  const toggleModule = (id: string) => {
    setOpenModuleId((prev) => (prev === id ? '' : id));
  };

  const toggleFaq = (id: string) => {
    setOpenFaqId((prev) => (prev === id ? '' : id));
  };

  return (
    <>
      {/* 1. Course Modules Section */}
      <section id="modules" className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-semibold text-blue-600 mb-2">প্র্যাকটিক্যাল কারিকুলাম</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 leading-tight mb-3">
              {curriculum.modulesTitle}
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              {curriculum.modulesSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
            {curriculum.modules.map((mod) => {
              const isOpen = openModuleId === mod.id;
              return (
                <div
                  key={mod.id}
                  id={mod.number === '06' ? 'freelancing' : undefined}
                  className={`rounded-xl border transition-colors ${
                    isOpen ? 'border-blue-600/40 bg-slate-50/70' : 'border-slate-200 bg-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleModule(mod.id)}
                    aria-expanded={isOpen}
                    className="w-full p-5 sm:p-6 flex items-start justify-between gap-4 text-left cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1.5">
                        <span className="font-mono font-semibold text-blue-600">
                          Module {mod.number}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{mod.duration}</span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 leading-snug">
                        {mod.title}
                      </h3>
                      <p className="text-sm text-slate-600 mt-1">{mod.subtitle}</p>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-500 shrink-0 mt-1 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-blue-600' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-6 pt-1 border-t border-slate-200/70">
                      <ul className="space-y-2.5 mt-3 mb-4">
                        {mod.lessons.map((lesson, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                          >
                            <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{lesson}</span>
                          </li>
                        ))}
                      </ul>
                      {mod.outcome && (
                        <p className="text-xs sm:text-sm font-medium text-slate-800 pt-3 border-t border-slate-200/80">
                          <span className="text-emerald-700 font-semibold">প্রজেক্ট ফলাফল: </span>
                          {mod.outcome}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Who Should Join */}
      <section className="py-16 lg:py-20 bg-slate-50 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-sm font-semibold text-blue-600 mb-2">উপযোগী শিক্ষার্থী</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 leading-tight">
              {curriculum.audienceTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {curriculum.audience.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <div className="w-11 h-11 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                    <AudienceIcon name={item.icon} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-600">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Why NextGen Freelance Hub (Asymmetric Photo + Benefits) */}
      <section id="why-nextgen" className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Lab Photo */}
            <div className="lg:col-span-5">
              <div className="h-full min-h-[300px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 relative">
                {!labFailed ? (
                  <img
                    src={PRACTICAL_LAB_IMAGE}
                    alt="NextGen Freelance Hub প্র্যাকটিক্যাল ডিজিটাল মার্কেটিং ল্যাব ও টিম"
                    referrerPolicy="no-referrer"
                    onError={() => setLabFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center text-white bg-slate-900">
                    <Rocket className="w-10 h-10 text-emerald-400 mb-3" />
                    <p className="font-bold text-lg">NextGen Freelance Hub প্র্যাকটিক্যাল ল্যাব</p>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-transparent p-6">
                  <p className="text-white text-base font-semibold">
                    লাইভ প্রজেক্ট ও মেন্টর-লেড ল্যাব সেশন
                  </p>
                  <p className="text-slate-300 text-xs mt-1">
                    অনলাইন ও অফলাইন — উভয় মাধ্যমেই সমান প্র্যাকটিক্যাল সাপোর্ট।
                  </p>
                </div>
              </div>
            </div>

            {/* Right Benefits */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-sm font-semibold text-emerald-700 mb-2">আমাদের বিশেষত্ব</p>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 leading-tight mb-3">
                {curriculum.benefitsTitle}
              </h2>
              <p className="text-base text-slate-600 leading-relaxed mb-8">
                {curriculum.benefitsSubtitle}
              </p>

              <div className="divide-y divide-slate-200 border-y border-slate-200">
                {curriculum.benefits.map((ben) => (
                  <div key={ben.id} className="py-5 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-900 flex items-center justify-center shrink-0 mt-0.5">
                      <BenefitIcon name={ben.icon} />
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-1">
                        {ben.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">{ben.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Pricing & Special Offer Card */}
      <section id="pricing" className="py-16 lg:py-20 bg-[#0F172A] text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <p className="text-sm font-semibold text-emerald-400 mb-2">
                {siteMain.discountLabel}
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-white leading-tight mb-3">
                {siteMain.pricingTitle}
              </h2>
              <p className="text-slate-300 text-base mb-7 max-w-xl">
                {siteMain.pricingSubtitle}
              </p>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                {siteMain.pricingFeatures.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-200">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 sm:p-8">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-4 pb-4 border-b border-slate-800">
                  <span>{siteMain.batchName}</span>
                  <span className="text-emerald-400 font-semibold">
                    বাকি: <span className="font-mono tabular-nums">{siteMain.seatsLeft}</span>টি আসন
                  </span>
                </div>

                <div className="mb-5">
                  <p className="text-sm text-slate-400 mb-1">
                    রেগুলার কোর্স ফি:{' '}
                    <span className="line-through font-mono tabular-nums">
                      {formatBDT(siteMain.regularFee)}
                    </span>
                  </p>
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono tabular-nums text-4xl sm:text-5xl font-bold text-white">
                      {formatBDT(siteMain.offerFee)}
                    </span>
                    <span className="text-sm text-emerald-400 font-medium">বিশেষ ব্যাচ ফি</span>
                  </div>
                  <p className="text-xs text-slate-300 mt-3 leading-relaxed">
                    {siteMain.installmentNote}
                  </p>
                </div>

                <div className="text-xs text-slate-400 flex items-center justify-between py-3 mb-5 border-y border-slate-800">
                  <span>ক্লাস শুরু</span>
                  <span className="text-white font-semibold">{siteMain.nextStartDate}</span>
                </div>

                <button
                  type="button"
                  onClick={onScrollToForm}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-base transition-colors cursor-pointer"
                >
                  আসন বুক করুন
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Admission Form + Payment Checkout Slot */}
      {admissionSlot}

      {/* 6. Student Testimonials */}
      <section className="py-16 lg:py-24 bg-white border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-semibold text-blue-600 mb-2">বাস্তব সাফল্যের গল্প</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 leading-tight mb-3">
              {socialProof.testimonialsTitle}
            </h2>
            <p className="text-base text-slate-600">{socialProof.testimonialsSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {socialProof.testimonials.map((t) => (
              <article
                key={t.id}
                className="bg-slate-50 rounded-2xl border border-slate-200 p-6 flex flex-col justify-between"
              >
                <div>
                  <div
                    className="flex items-center gap-1 text-amber-500 mb-4"
                    aria-label={`${t.rating} স্টার রেটিং`}
                  >
                    {Array.from({ length: Math.min(5, Math.max(1, t.rating || 5)) }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />
                    ))}
                  </div>
                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed mb-5">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-200/80">
                  <div className="flex items-center gap-3 mb-2">
                    <ResilientAvatar src={t.avatarUrl} name={t.name} />
                    <div>
                      <h3 className="text-base font-bold text-slate-900 leading-snug">{t.name}</h3>
                      <p className="text-xs text-slate-600">{t.role}</p>
                    </div>
                  </div>
                  {t.result && (
                    <p className="text-xs font-semibold text-emerald-700 mt-2">{t.result}</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FAQ Section */}
      <section id="faq" className="py-16 lg:py-20 bg-slate-50 border-t border-slate-200/80">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 leading-tight">
              {socialProof.faqTitle}
            </h2>
          </div>

          <div className="divide-y divide-slate-200 border-y border-slate-200 bg-white rounded-xl overflow-hidden border-x">
            {socialProof.faqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    onClick={() => toggleFaq(faq.id)}
                    aria-expanded={isOpen}
                    className="w-full px-6 py-4 min-h-[56px] flex items-center justify-between gap-4 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <span className="text-base font-semibold text-slate-900">{faq.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-500 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-blue-600' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm sm:text-base leading-relaxed text-slate-600">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Footer */}
      <footer className="bg-[#0F172A] text-slate-300 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5">
              <p className="text-2xl font-bold text-white tracking-tight mb-3">
                {siteMain.brandName}
              </p>
              <p className="text-sm text-slate-400 leading-relaxed max-w-sm mb-5">
                {siteMain.heroSubheadline}
              </p>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5 text-emerald-400" />
                অ্যাডমিন প্যানেল লগইন
              </button>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-sm font-bold text-white mb-4">দ্রুত লিংক</h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <a href="#modules" className="hover:text-white transition-colors">
                    কোর্স মডিউল
                  </a>
                </li>
                <li>
                  <a href="#why-nextgen" className="hover:text-white transition-colors">
                    কেন NextGen Freelance Hub
                  </a>
                </li>
                <li>
                  <a href="#pricing" className="hover:text-white transition-colors">
                    কোর্স ফি ও অফার
                  </a>
                </li>
                <li>
                  <a href="#admission-form" className="hover:text-white transition-colors">
                    ভর্তির আবেদন ফর্ম
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-white transition-colors">
                    সাধারণ জিজ্ঞাসা
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <h3 className="text-sm font-bold text-white mb-4">যোগাযোগ</h3>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="font-mono tabular-nums">{siteMain.contactPhone}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{siteMain.contactEmail}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{siteMain.contactAddress}</span>
                </li>
              </ul>
              <div className="flex items-center gap-4 mt-5 text-xs font-medium">
                <a
                  href={sanitizeUrl(siteMain.facebookUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Facebook
                </a>
                <a
                  href={sanitizeUrl(siteMain.youtubeUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  YouTube
                </a>
                <a
                  href={sanitizeUrl(siteMain.linkedinUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  LinkedIn
                </a>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
            <p>{siteMain.footerCopyright}</p>
            <p>Digital Marketing Training Platform</p>
          </div>
        </div>
      </footer>
    </>
  );
};
