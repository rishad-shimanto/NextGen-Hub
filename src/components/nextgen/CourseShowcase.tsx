import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Heart, Star } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { COURSES, formatCurrency, type CourseItem } from '../../i18n/translations';

interface CourseShowcaseProps {
  wishlistIds: string[];
  onToggleWishlist: (courseId: string) => void;
  onEnroll: (course: CourseItem) => void;
}

type FilterCategory = 'all' | CourseItem['category'];

function CourseThumbnail({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="w-full h-full bg-[#152a3b] flex items-center justify-center text-[#38f2e8]">
        <BookOpen className="w-8 h-8" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );
}

export const CourseShowcase: React.FC<CourseShowcaseProps> = ({
  wishlistIds,
  onToggleWishlist,
  onEnroll,
}) => {
  const { lang, t } = useLanguage();
  const [category, setCategory] = useState<FilterCategory>('all');

  const filterTabs: { id: FilterCategory; label: string }[] = [
    { id: 'all', label: t('filter.all') },
    { id: 'marketing', label: t('filter.marketing') },
    { id: 'design', label: t('filter.design') },
    { id: 'development', label: t('filter.development') },
    { id: 'automation', label: t('filter.automation') },
  ];

  const visibleCourses = useMemo(() => {
    if (category === 'all') return COURSES;
    return COURSES.filter((c) => c.category === category);
  }, [category]);

  return (
    <section id="programs" className="py-16 lg:py-24 bg-[#0b1924]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#38f2e8] mb-2">{t('programs.kicker')}</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white leading-tight mb-3">
              {t('programs.title')}
            </h2>
            <p className="text-base text-[#9bb2c4] leading-relaxed">{t('programs.subtitle')}</p>
          </div>

          {/* Interactive Category Filter Tabs */}
          <div className="flex flex-wrap gap-1.5 p-1 bg-[#112230] border border-[#1e3a4d] rounded-xl self-start">
            {filterTabs.map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#38f2e8] text-[#0b1924]'
                      : 'text-[#9bb2c4] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Responsive Course Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleCourses.map((course) => {
            const isSaved = wishlistIds.includes(course.id);
            const title = t(course.titleKey);
            return (
              <article
                key={course.id}
                className="group bg-[#112230] border border-[#1e3a4d] rounded-2xl overflow-hidden flex flex-col justify-between transition-colors hover:border-[#38f2e8]/60"
              >
                <div>
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#152a3b]">
                    <CourseThumbnail src={course.image} alt={title} />
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(course.id)}
                      aria-label={isSaved ? t('course.saved') : t('course.save')}
                      aria-pressed={isSaved}
                      className={`absolute top-3 right-3 w-10 h-10 rounded-full flex items-center justify-center border transition-colors cursor-pointer backdrop-blur-sm ${
                        isSaved
                          ? 'bg-[#38f2e8] border-[#38f2e8] text-[#0b1924]'
                          : 'bg-[#0b1924]/75 border-[#1e3a4d] text-white hover:border-[#38f2e8] hover:text-[#38f2e8]'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#0b1924]' : ''}`} />
                    </button>
                  </div>

                  <div className="p-6">
                    {/* Clean unboxed metadata row */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#9bb2c4] mb-2.5">
                      <span>{t(course.levelKey)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t(course.durationKey)}</span>
                    </div>

                    <h3 className="text-xl font-bold text-white leading-snug mb-2">{title}</h3>
                    <p className="text-sm text-[#9bb2c4] leading-relaxed mb-4">
                      {t(course.summaryKey)}
                    </p>

                    <div className="flex items-center justify-between text-xs text-[#9bb2c4] pt-3 border-t border-[#1e3a4d]">
                      <span>
                        {t('course.mentorPrefix')}{' '}
                        <span className="text-slate-200 font-medium">{t(course.instructorKey)}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums text-slate-200">
                        <Star className="w-3.5 h-3.5 fill-[#38f2e8] text-[#38f2e8]" />
                        {course.rating}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-3 border-t border-[#1e3a4d]/70 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#9bb2c4] line-through font-mono tabular-nums">
                      {formatCurrency(course.regularPriceBdt, lang)}
                    </p>
                    <p className="text-xl font-bold text-white font-mono tabular-nums">
                      {formatCurrency(course.priceBdt, lang)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEnroll(course)}
                    className="inline-flex items-center gap-1.5 min-h-[42px] px-5 py-2 rounded-lg bg-[#38f2e8] hover:bg-[#24dfd5] text-[#0b1924] text-sm font-bold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38f2e8]"
                  >
                    {t('course.enroll')}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
