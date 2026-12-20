import React from 'react';
import { ArrowRight, BarChart3, Clock, Layers, TrendingUp, Users } from 'lucide-react';
import type { SiteMainContent } from '../types';

interface HeroSectionProps {
  content: SiteMainContent;
  onScrollToForm: () => void;
  onScrollToModules: () => void;
}

const CHART_MONTHS = ['মাস ১', 'মাস ২', 'মাস ৩', 'মাস ৪', 'মাস ৫', 'মাস ৬'];

export const HeroSection: React.FC<HeroSectionProps> = ({
  content,
  onScrollToForm,
  onScrollToModules,
}) => {
  const chartValues =
    content.dashboardChart && content.dashboardChart.length > 0
      ? content.dashboardChart.slice(0, 6)
      : [34, 48, 44, 66, 78, 94];
  const maxVal = Math.max(...chartValues, 100);

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-slate-50 border-b border-slate-200/80"
    >
      {/* Subtle architectural grid background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #e2e8f0 1px, transparent 1px), linear-gradient(to bottom, #e2e8f0 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Content Column */}
          <div className="lg:col-span-7 flex flex-col justify-center animate-subtle-rise">
            <p className="text-sm font-semibold text-blue-700 mb-4 tracking-normal">
              {content.heroBadge}
            </p>

            <h1 className="text-[clamp(2.15rem,4vw,3.5rem)] leading-[1.18] font-bold text-slate-900 tracking-tight mb-5 max-w-2xl">
              {content.heroHeadline}
            </h1>

            <p className="text-base sm:text-lg leading-[1.68] text-slate-600 max-w-xl mb-8">
              {content.heroSubheadline}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 mb-8">
              <button
                type="button"
                onClick={onScrollToForm}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 min-h-[48px] text-base font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                {content.heroPrimaryCta}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onScrollToModules}
                className="inline-flex items-center justify-center px-6 py-3.5 min-h-[48px] text-base font-semibold text-slate-800 bg-white border border-slate-300 hover:border-slate-400 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                {content.heroSecondaryCta}
              </button>
            </div>

            {/* Clean Unboxed Metadata Strip */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-6 border-t border-slate-200 text-sm font-medium text-slate-700">
              <span className="inline-flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600 shrink-0" />
                {content.heroDuration}
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-slate-300">
                ·
              </span>
              <span className="inline-flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-blue-600 shrink-0" />
                {content.heroClasses}
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-slate-300">
                ·
              </span>
              <span className="inline-flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-600 shrink-0" />
                {content.heroModeNote}
              </span>
            </div>
          </div>

          {/* Right Performance Marketing Dashboard Card */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <div className="bg-[#0F172A] text-white rounded-2xl p-6 sm:p-7 border border-slate-800 h-full flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-800">
                  <div>
                    <h2 className="text-lg font-bold text-white leading-snug">
                      {content.dashboardTitle}
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">{content.dashboardSubtitle}</p>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center text-emerald-400 shrink-0">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                </div>

                {/* 3 Quantified Metrics */}
                <div className="grid grid-cols-3 gap-4 py-5 border-b border-slate-800">
                  <div>
                    <p className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-white">
                      {content.dashboardReach}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">{content.dashboardReachLabel}</p>
                  </div>
                  <div>
                    <p className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-emerald-400">
                      {content.dashboardRoas}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">{content.dashboardRoasLabel}</p>
                  </div>
                  <div>
                    <p className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-blue-400">
                      {content.dashboardStudents}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">{content.dashboardStudentsLabel}</p>
                  </div>
                </div>

                {/* Inline SVG Campaign Growth Chart */}
                <div className="pt-5 pb-4">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
                    <span>মাসিক ক্যাম্পেইন গ্রোথ সূচক</span>
                    <span className="font-mono tabular-nums text-emerald-400">+176% প্রবৃদ্ধি</span>
                  </div>
                  <svg
                    viewBox="0 0 360 128"
                    className="w-full h-32 overflow-visible"
                    role="img"
                    aria-label="মাসিক ডিজিটাল মার্কেটিং গ্রোথ চার্ট"
                  >
                    <line x1="0" y1="30" x2="360" y2="30" stroke="#1E293B" strokeDasharray="3 4" />
                    <line x1="0" y1="68" x2="360" y2="68" stroke="#1E293B" strokeDasharray="3 4" />
                    <line x1="0" y1="106" x2="360" y2="106" stroke="#334155" />
                    {chartValues.map((val, idx) => {
                      const barWidth = 36;
                      const gap = (360 - barWidth * chartValues.length) / (chartValues.length + 1);
                      const x = gap + idx * (barWidth + gap);
                      const h = Math.max(12, Math.round((val / maxVal) * 92));
                      const y = 106 - h;
                      const isLast = idx === chartValues.length - 1;
                      return (
                        <g key={idx}>
                          <rect
                            x={x}
                            y={y}
                            width={barWidth}
                            height={h}
                            rx="5"
                            fill={isLast ? '#10B981' : '#2563EB'}
                            fillOpacity={isLast ? 1 : 0.45 + idx * 0.1}
                          />
                          <text
                            x={x + barWidth / 2}
                            y="123"
                            textAnchor="middle"
                            fill="#94A3B8"
                            fontSize="10"
                          >
                            {CHART_MONTHS[idx] || `M${idx + 1}`}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>

              <div className="mt-2 pt-4 border-t border-slate-800 flex items-start gap-3">
                <Users className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm leading-relaxed text-slate-300">
                  {content.dashboardHighlight}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
