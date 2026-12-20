import React, { useState } from 'react';
import { ArrowRight, Code2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { HERO_WORKSPACE_IMAGE } from '../../i18n/translations';

interface HubHeroProps {
  onExplorePrograms: () => void;
  onBookCounseling: () => void;
}

export const HubHero: React.FC<HubHeroProps> = ({ onExplorePrograms, onBookCounseling }) => {
  const { t } = useLanguage();
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#0b1924] border-b border-[#1e3a4d]"
    >
      {/* Subtle electric teal atmospheric corner accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 right-0 w-[520px] h-[520px] rounded-full opacity-[0.12] blur-3xl"
        style={{ background: 'radial-gradient(circle, #38f2e8 0%, transparent 70%)' }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-22">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Copy Column */}
          <div className="lg:col-span-6 flex flex-col justify-center animate-hub-rise">
            <p className="text-sm font-semibold text-[#38f2e8] mb-4">{t('hero.kicker')}</p>

            <h1 className="text-[clamp(2.1rem,4vw,3.45rem)] leading-[1.15] font-extrabold tracking-tight text-white mb-5 max-w-xl">
              {t('hero.title')}
            </h1>

            <p className="text-base sm:text-lg leading-[1.68] text-[#9bb2c4] max-w-xl mb-8">
              {t('hero.subtitle')}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 mb-10">
              <button
                type="button"
                onClick={onExplorePrograms}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-lg bg-[#38f2e8] hover:bg-[#24dfd5] text-[#0b1924] font-bold text-base transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38f2e8]"
              >
                {t('hero.ctaPrimary')}
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onBookCounseling}
                className="inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-lg bg-[#112230] border border-[#1e3a4d] hover:border-[#38f2e8] text-white font-semibold text-base transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38f2e8]"
              >
                {t('hero.ctaSecondary')}
              </button>
            </div>

            {/* Clean Unboxed Stats Strip */}
            <div className="grid grid-cols-3 gap-5 pt-6 border-t border-[#1e3a4d] max-w-lg">
              <div>
                <p className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-white">
                  {t('hero.stat1Value')}
                </p>
                <p className="text-xs sm:text-sm text-[#9bb2c4] mt-1">{t('hero.stat1Label')}</p>
              </div>
              <div>
                <p className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#38f2e8]">
                  {t('hero.stat2Value')}
                </p>
                <p className="text-xs sm:text-sm text-[#9bb2c4] mt-1">{t('hero.stat2Label')}</p>
              </div>
              <div>
                <p className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-white">
                  {t('hero.stat3Value')}
                </p>
                <p className="text-xs sm:text-sm text-[#9bb2c4] mt-1">{t('hero.stat3Label')}</p>
              </div>
            </div>
          </div>

          {/* Right Studio Visual */}
          <div className="lg:col-span-6 flex items-stretch">
            <div className="relative w-full min-h-[290px] sm:min-h-[360px] rounded-2xl overflow-hidden border border-[#1e3a4d] bg-[#112230]">
              {!imgFailed ? (
                <img
                  src={HERO_WORKSPACE_IMAGE}
                  alt={t('brand.name')}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                  <Code2 className="w-12 h-12 text-[#38f2e8] mb-3" />
                  <p className="text-lg font-bold text-white">{t('brand.name')}</p>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b1924]/95 via-[#0b1924]/60 to-transparent p-6">
                <p className="text-base sm:text-lg font-bold text-white">{t('hero.captionTitle')}</p>
                <p className="text-xs sm:text-sm text-[#9bb2c4] mt-1">{t('hero.captionMeta')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
