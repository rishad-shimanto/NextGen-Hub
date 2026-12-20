import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  brandName: string;
  onOpenAdmin: () => void;
  onScrollToForm: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ brandName, onOpenAdmin, onScrollToForm }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: 'মডিউল', href: '#modules' },
    { label: 'কেন শিখবেন', href: '#why-nextgen' },
    { label: 'ফ্রিল্যান্সিং', href: '#freelancing' },
    { label: 'FAQ', href: '#faq' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded"
        >
          {brandName}
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-blue-600"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onOpenAdmin}
            className="hover:text-blue-600 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-blue-600 cursor-pointer"
          >
            অ্যাডমিন
          </button>
        </nav>

        {/* Zone 3: Primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onScrollToForm}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            আসন বুক করুন
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="flex items-center min-h-[44px] px-3 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenAdmin();
            }}
            className="w-full flex items-center min-h-[44px] px-3 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50 text-left"
          >
            অ্যাডমিন প্যানেল
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onScrollToForm();
            }}
            className="w-full flex items-center justify-center min-h-[44px] px-4 mt-2 rounded-lg text-base font-semibold text-white bg-blue-600 hover:bg-blue-700"
          >
            আসন বুক করুন
          </button>
        </div>
      )}
    </header>
  );
};
