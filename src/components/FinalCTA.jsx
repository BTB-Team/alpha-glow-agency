import { useParams, Link } from 'react-router-dom';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import db from '/db.json';

const DEFAULT_FINAL_CTA_BG =
  'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1920&q=80';

export default function FinalCTA({ bgImage }) {
  const { lang } = useParams();
  const currentLang = lang === 'fa' ? 'fa' : 'en';
  const isRTL = currentLang === 'fa';

  const ctaData = db?.finalCta;
  if (!ctaData) return null;

  const badge = ctaData.badge?.[currentLang] || ctaData.badge?.en;
  const titlePart1 = ctaData.titlePart1?.[currentLang] || ctaData.titlePart1?.en;
  const titleHighlight = ctaData.titleHighlight?.[currentLang] || ctaData.titleHighlight?.en;
  const subtitle = ctaData.subtitle?.[currentLang] || ctaData.subtitle?.en;
  const primaryBtnText = ctaData.primaryBtnText?.[currentLang] || ctaData.primaryBtnText?.en;
  const secondaryBtnText = ctaData.secondaryBtnText?.[currentLang] || ctaData.secondaryBtnText?.en;
  const resolvedBg = bgImage || ctaData.bgImage || DEFAULT_FINAL_CTA_BG;

  const handleOpenOrderModal = () => {
    window.dispatchEvent(
      new CustomEvent('open-project-modal', {
        detail: { service: ctaData.defaultService || '' },
      })
    );
  };

  return (
    <section
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative w-full py-24 md:py-32 overflow-hidden select-none border-t border-slate-200 dark:border-slate-800"
    >
      {/* تصویر پس‌زمینه */}
      <img
        src={resolvedBg}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover object-center scale-105"
      />

      {/* لایه گرادیانت تیره برای خوانایی کامل متن */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-blue-950/90 via-blue-950/82 to-slate-950/95 dark:from-[#030712]/92 dark:via-slate-950/85 dark:to-[#030712]/96"
      />

      {/* خط نوری ظریف بالا */}
      <div
        aria-hidden="true"
        className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-sky-400/50 to-transparent"
      />

      <div className="relative z-10 max-w-4xl mx-auto px-6 flex flex-col items-center text-center">
        <div className="flex items-center gap-4 mb-4">
          <span className="w-12 md:w-16 h-[1.5px] bg-gradient-to-r from-transparent via-blue-400 to-sky-400" />
          <span
            className={`text-xs md:text-sm font-bold uppercase text-sky-300 font-body ${
              isRTL ? 'tracking-[0.12em]' : 'tracking-[0.28em]'
            }`}
          >
            {badge}
          </span>
          <span className="w-12 md:w-16 h-[1.5px] bg-gradient-to-l from-transparent via-blue-400 to-sky-400" />
        </div>

        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black font-heading tracking-tight text-white leading-[1.2] mb-4">
          <span>{titlePart1} </span>
          <span className="text-sky-300 font-heading">{titleHighlight}</span>
        </h2>

        <p className="font-body text-slate-200/90 dark:text-slate-300 max-w-xl text-sm md:text-base leading-relaxed mb-9">
          {subtitle}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3.5">
          {/* دکمه باز کردن مودال ثبت سفارش پروژه */}
          <button
            type="button"
            onClick={handleOpenOrderModal}
            className="alpha-glass-bar inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full text-white font-body font-bold text-xs sm:text-sm shadow-xl transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
          >
            <span>{primaryBtnText}</span>
            {isRTL ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
          </button>

          {/* دکمه دوم (مثلاً هدایت به صفحه تماس با ما) */}
          {secondaryBtnText && (
            <Link
              to={`/${currentLang}${ctaData.secondaryBtnLink}`}
              className="alpha-glass-bar inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full text-white font-body font-bold text-xs sm:text-sm shadow-xl transition-all duration-300 hover:-translate-y-0.5"
            >
              <span>{secondaryBtnText}</span>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}