import React, { useState } from 'react';
import { Heart, Menu, User, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface HubNavbarProps {
  wishlistCount: number;
  isSignedIn: boolean;
  onOpenWishlist: () => void;
  onOpenAccount: () => void;
}

export const HubNavbar: React.FC<HubNavbarProps> = ({
  wishlistCount,
  isSignedIn,
  onOpenWishlist,
  onOpenAccount,
}) => {
  const { lang, setLang, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { href: '#programs', label: t('nav.programs') },
    { href: '#mentorship', label: t('nav.mentorship') },
    { href: '#outcomes', label: t('nav.outcomes') },
    { href: '#faq', label: t('nav.faq') },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#0b1924]/92 backdrop-blur-md border-b border-[#1e3a4d]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#top"
          className="text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#38f2e8] rounded"
        >
          <span className="hidden sm:inline">{t('brand.name')}</span>
          <span className="sm:hidden">{t('brand.short')}</span>
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#9bb2c4]">
          {links.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#38f2e8]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: EN | বাং pill switcher + Wishlist + Account */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Pill-shaped Bilingual Toggle Switch */}
          <div
            role="group"
            aria-label={t('nav.langSwitchAria')}
            className="inline-flex items-center p-0.5 rounded-full bg-[#112230] border border-[#1e3a4d] shrink-0"
          >
            <button
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#38f2e8] ${
                lang === 'en'
                  ? 'bg-[#38f2e8] text-[#0b1924]'
                  : 'text-[#9bb2c4] hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('bn')}
              aria-pressed={lang === 'bn'}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#38f2e8] ${
                lang === 'bn'
                  ? 'bg-[#38f2e8] text-[#0b1924]'
                  : 'text-[#9bb2c4] hover:text-white'
              }`}
            >
              বাং
            </button>
          </div>

          {/* Wishlist / Heart Button */}
          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label={t('nav.wishlistAria')}
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#112230] border border-[#1e3a4d] text-slate-200 hover:border-[#38f2e8] hover:text-[#38f2e8] transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38f2e8]"
          >
            <Heart
              className={`w-4 h-4 ${wishlistCount > 0 ? 'fill-[#38f2e8] text-[#38f2e8]' : ''}`}
            />
            {wishlistCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#38f2e8] text-[#0b1924] text-[10px] font-mono font-bold tabular-nums flex items-center justify-center">
                {wishlistCount}
              </span>
            )}
          </button>

          {/* Account Button */}
          <button
            type="button"
            onClick={onOpenAccount}
            aria-label={t('nav.accountAria')}
            className={`inline-flex items-center justify-center w-10 h-10 rounded-full border transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38f2e8] ${
              isSignedIn
                ? 'bg-[#38f2e8]/15 border-[#38f2e8] text-[#38f2e8]'
                : 'bg-[#112230] border-[#1e3a4d] text-slate-200 hover:border-[#38f2e8] hover:text-[#38f2e8]'
            }`}
          >
            <User className="w-4 h-4" />
          </button>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? t('nav.menuClose') : t('nav.menuOpen')}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#112230] border border-[#1e3a4d] text-slate-200 hover:border-[#38f2e8] transition-colors shrink-0 cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#0e202e] border-t border-[#1e3a4d] px-4 py-3 space-y-1">
          {links.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="flex items-center min-h-[44px] px-3 rounded-lg text-base font-medium text-slate-200 hover:bg-[#152a3b] hover:text-[#38f2e8] transition-colors"
            >
              {item.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
};
