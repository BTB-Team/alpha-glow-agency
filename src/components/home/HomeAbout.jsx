import { Link, useParams } from 'react-router-dom';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import fa from '../../locales/fa.json';
import en from '../../locales/en.json';

export default function HomeAbout() {
  const { lang } = useParams();
  const currentLang = lang === 'fa' ? 'fa' : 'en';
  const isRTL = currentLang === 'fa';
  const t = currentLang === 'en' ? en : fa;

  const content = t.homeAbout || {};
  const ArrowDir = isRTL ? ArrowLeft : ArrowRight;

  return (
    <section
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative w-full py-24 md:py-32 overflow-hidden select-none transition-colors duration-500 bg-gradient-to-br from-[#0c1836] via-[#13285c] to-[#0c1836] dark:from-[#030712] dark:via-[#07122e] dark:to-[#030712] text-white border-t border-white/10"
    >
      {/* هاله نوری ملایم و مینیمال پس‌زمینه */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[680px] h-[360px] rounded-full bg-sky-400/10 dark:bg-sky-500/10 blur-[140px]" />
      </div>

      {/* عرض و حاشیه دقیقاً هم‌اندازه هدر و بقیه سکشن‌ها */}
      <div className="container-custom relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 md:px-12 flex flex-col items-center text-center">
        {/* ردیف ۱: اسم سکشن */}
        {content.badge && (
          <div className="flex items-center justify-center gap-3.5 sm:gap-4 mb-3">
            <span
              aria-hidden="true"
              className="w-10 sm:w-14 h-[1.5px] bg-gradient-to-r from-transparent via-blue-500 to-sky-400"
            />
            <span
              className={`text-[11px] sm:text-xs md:text-sm font-bold uppercase text-sky-300 font-body ${
                isRTL ? 'tracking-[0.12em]' : 'tracking-[0.28em]'
              }`}
            >
              {content.badge}
            </span>
            <span
              aria-hidden="true"
              className="w-10 sm:w-14 h-[1.5px] bg-gradient-to-l from-transparent via-blue-500 to-sky-400"
            />
          </div>
        )}

        {/* ردیف ۲: زیرتیتر سفید خالص */}
        {content.subHeader && (
          <p
            className={`text-[11px] sm:text-xs md:text-[13px] font-semibold uppercase text-white mb-4 font-body ${
              isRTL ? 'tracking-normal' : 'tracking-[0.14em]'
            }`}
          >
            {content.subHeader}
          </p>
        )}

        {/* ردیف ۳: عنوان اصلی */}
        <h2 className="w-full text-3xl sm:text-5xl md:text-6xl font-black font-heading tracking-tight text-white mb-7 leading-[1.15]">
          {content.titlePart1 && <span>{content.titlePart1} </span>}
          {content.titleHighlight && (
            <span className="bg-gradient-to-br from-white via-sky-200 to-sky-400 bg-clip-text text-transparent">
              {content.titleHighlight}
            </span>
          )}
        </h2>

        {/* ردیف ۴: متن توضیحات عریض هم‌اندازه هدر */}
        <div className="w-full space-y-4 font-body text-white/85 text-sm sm:text-base md:text-lg leading-relaxed mb-10">
          {content.para1 && <p>{content.para1}</p>}
          {content.para2 && <p>{content.para2}</p>}
        </div>

        {/* ردیف ۵: دکمه شیشه‌ای */}
        {content.ctaStory && (
          <Link
            to={`/${currentLang}/about`}
            className="alpha-glass-control group inline-flex items-center justify-center gap-2.5 px-7 sm:px-8 py-3.5 rounded-full font-bold font-body text-xs sm:text-base bg-white/12 hover:bg-white/22 text-white !border !border-white/30 hover:!border-white/60 ring-1 ring-white/10 shadow-[0_0_24px_rgba(255,255,255,0.12),0_12px_32px_rgba(0,0,0,0.35),inset_0_1px_1px_rgba(255,255,255,0.35)] backdrop-blur-xl transition-all duration-300 hover:scale-[1.03]"
          >
            <span>{content.ctaStory}</span>
            <ArrowDir
              size={17}
              className="transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
            />
          </Link>
        )}
      </div>
    </section>
  );
}