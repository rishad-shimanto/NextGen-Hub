import React, { useState } from 'react';
import { ChevronDown, Mail, MapPin, Phone, Shield, Star } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { DEFAULT_SITE_MAIN } from '../../data/defaultContent';
import { LAB_PHOTO_IMAGE, TESTIMONIALS_DATA } from '../../i18n/translations';
import type { SiteMainContent } from '../../types';

interface HubSectionsProps {
  siteMain?: SiteMainContent;
  onOpenAdmin: () => void;
}

function Avatar({ src, name }: { src: string; name: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className="w-11 h-11 rounded-full bg-[#38f2e8] text-[#0b1924] font-bold flex items-center justify-center shrink-0">
        {name.charAt(0)}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-11 h-11 rounded-full object-cover object-top shrink-0 border border-[#1e3a4d]"
    />
  );
}

export const HubSections: React.FC<HubSectionsProps> = ({ siteMain, onOpenAdmin }) => {
  const { t } = useLanguage();
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [labFailed, setLabFailed] = useState(false);

  const footerPhone = siteMain?.contactPhone?.trim() || '+880 1700-000000';
  const footerEmail = siteMain?.contactEmail?.trim() || 'hello@nextgenfreelancehub.com';
  const footerAddress =
    siteMain?.contactAddress?.trim() &&
    siteMain.contactAddress.trim() !== DEFAULT_SITE_MAIN.contactAddress
      ? siteMain.contactAddress.trim()
      : t('footer.address');
  const footerCopyright =
    siteMain?.footerCopyright?.trim() &&
    siteMain.footerCopyright.trim() !== DEFAULT_SITE_MAIN.footerCopyright
      ? siteMain.footerCopyright.trim()
      : t('footer.copyright');

  const steps = [
    {
      num: t('mentor.step1Num'),
      title: t('mentor.step1Title'),
      desc: t('mentor.step1Desc'),
    },
    {
      num: t('mentor.step2Num'),
      title: t('mentor.step2Title'),
      desc: t('mentor.step2Desc'),
    },
    {
      num: t('mentor.step3Num'),
      title: t('mentor.step3Title'),
      desc: t('mentor.step3Desc'),
    },
  ];

  const faqs = [
    { q: t('f1.q'), a: t('f1.a') },
    { q: t('f2.q'), a: t('f2.a') },
    { q: t('f3.q'), a: t('f3.a') },
    { q: t('f4.q'), a: t('f4.a') },
  ];

  return (
    <>
      {/* Mentorship Section */}
      <section
        id="mentorship"
        className="py-16 lg:py-24 bg-[#0e202e] border-y border-[#1e3a4d]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-5">
              <div className="relative h-full min-h-[280px] rounded-2xl overflow-hidden border border-[#1e3a4d] bg-[#112230]">
                {!labFailed ? (
                  <img
                    src={LAB_PHOTO_IMAGE}
                    alt={t('mentor.labCaption')}
                    referrerPolicy="no-referrer"
                    onError={() => setLabFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-[#112230]" />
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b1924]/95 via-[#0b1924]/55 to-transparent p-5">
                  <p className="text-sm font-medium text-white">{t('mentor.labCaption')}</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-sm font-semibold text-[#38f2e8] mb-2">{t('mentor.kicker')}</p>
              <h2 className="text-3xl sm:text-4xl font-bold text-white leading-tight mb-3">
                {t('mentor.title')}
              </h2>
              <p className="text-base text-[#9bb2c4] leading-relaxed mb-8">
                {t('mentor.subtitle')}
              </p>

              <div className="divide-y divide-[#1e3a4d] border-y border-[#1e3a4d]">
                {steps.map((s) => (
                  <div key={s.num} className="py-5 flex items-start gap-5">
                    <span className="font-mono text-lg font-bold text-[#38f2e8] shrink-0 mt-0.5">
                      {s.num}.
                    </span>
                    <div>
                      <h3 className="text-lg font-bold text-white mb-1">{s.title}</h3>
                      <p className="text-sm text-[#9bb2c4] leading-relaxed">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Graduate Outcomes / Testimonials */}
      <section id="outcomes" className="py-16 lg:py-24 bg-[#0b1924]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-semibold text-[#38f2e8] mb-2">{t('outcomes.kicker')}</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white leading-tight mb-3">
              {t('outcomes.title')}
            </h2>
            <p className="text-base text-[#9bb2c4]">{t('outcomes.subtitle')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS_DATA.map((item) => {
              const name = t(item.nameKey);
              return (
                <article
                  key={item.id}
                  className="bg-[#112230] border border-[#1e3a4d] rounded-2xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-1 mb-4" aria-hidden="true">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-[#38f2e8] text-[#38f2e8]" />
                      ))}
                    </div>
                    <p className="text-sm sm:text-base text-slate-200 leading-relaxed mb-5">
                      &ldquo;{t(item.quoteKey)}&rdquo;
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#1e3a4d]">
                    <div className="flex items-center gap-3 mb-2">
                      <Avatar src={item.avatar} name={name} />
                      <div>
                        <h3 className="text-base font-bold text-white leading-snug">{name}</h3>
                        <p className="text-xs text-[#9bb2c4]">{t(item.roleKey)}</p>
                      </div>
                    </div>
                    <p className="text-xs font-semibold text-[#38f2e8] mt-2">
                      {t(item.resultKey)}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bilingual FAQ */}
      <section
        id="faq"
        className="py-16 lg:py-20 bg-[#0e202e] border-t border-[#1e3a4d]"
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-sm font-semibold text-[#38f2e8] mb-2">{t('faq.kicker')}</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white leading-tight">
              {t('faq.title')}
            </h2>
          </div>

          <div className="divide-y divide-[#1e3a4d] border border-[#1e3a4d] rounded-xl bg-[#112230] overflow-hidden">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-6 py-4 min-h-[56px] flex items-center justify-between gap-4 text-left hover:bg-[#152a3b] transition-colors cursor-pointer"
                  >
                    <span className="text-base font-semibold text-white">{faq.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#9bb2c4] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#38f2e8]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm sm:text-base leading-relaxed text-[#9bb2c4]">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bilingual Footer */}
      <footer className="bg-[#08121b] text-[#9bb2c4] border-t border-[#1e3a4d]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5">
              <p className="text-xl font-bold text-white tracking-tight mb-3">
                {t('brand.name')}
              </p>
              <p className="text-sm leading-relaxed max-w-sm mb-5">{t('footer.tagline')}</p>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#1e3a4d] bg-[#112230] text-xs font-semibold text-slate-200 hover:border-[#38f2e8] hover:text-[#38f2e8] transition-colors cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5 text-[#38f2e8]" />
                {t('footer.adminLink')}
              </button>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-sm font-bold text-white mb-4">{t('footer.colLinks')}</h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <a href="#programs" className="hover:text-[#38f2e8] transition-colors">
                    {t('nav.programs')}
                  </a>
                </li>
                <li>
                  <a href="#mentorship" className="hover:text-[#38f2e8] transition-colors">
                    {t('nav.mentorship')}
                  </a>
                </li>
                <li>
                  <a href="#outcomes" className="hover:text-[#38f2e8] transition-colors">
                    {t('nav.outcomes')}
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-[#38f2e8] transition-colors">
                    {t('nav.faq')}
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <h3 className="text-sm font-bold text-white mb-4">{t('footer.colContact')}</h3>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-[#38f2e8] shrink-0 mt-0.5" />
                  <span className="font-mono tabular-nums">{footerPhone}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-[#38f2e8] shrink-0 mt-0.5" />
                  <span>{footerEmail}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#38f2e8] shrink-0 mt-0.5" />
                  <span>{footerAddress}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-[#1e3a4d] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
            <p>{footerCopyright}</p>
            <p className="font-mono">EN · বাং</p>
          </div>
        </div>
      </footer>
    </>
  );
};
