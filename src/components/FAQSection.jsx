import { useState, useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { HelpCircle, ArrowLeft, ArrowRight } from 'lucide-react';
import HexBackground from './HexBackground';
import db from '../../db.json';
import fa from '../locales/fa.json';
import en from '../locales/en.json';

// قیدهای استاندارد برای هماهنگی با ادمین پنل
export const FAQ_LIMITS = {
  maxVisibleOnService: 6,
  maxVisibleOnHome: 8,
};

/* آیکون اختصاصی پلک و مژه:
- حالت بسته (پاسخ پنهان): پلک بسته همراه با مژه‌ها
- حالت باز (پاسخ نمایان): چشم باز */
function EyelidToggleIcon({ isOpen }) {
  return (
    <span className="relative w-5 h-5 flex items-center justify-center shrink-0">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`absolute inset-0 w-5 h-5 transition-all duration-200 ease-out ${
          isOpen
            ? 'opacity-0 scale-75 -translate-y-0.5'
            : 'opacity-100 scale-100 translate-y-0'
        }`}
      >
        <path d="M2 10c2.6 3.6 6 5.5 10 5.5s7.4-1.9 10-5.5" />
        <path d="M5 13l-1.5 2.8" />
        <path d="M9.5 15.2l-.7 3.1" />
        <path d="M14.5 15.2l.7 3.1" />
        <path d="M19 13l1.5 2.8" />
      </svg>

      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`absolute inset-0 w-5 h-5 transition-all duration-200 ease-out ${
          isOpen
            ? 'opacity-100 scale-100 translate-y-0'
            : 'opacity-0 scale-75 translate-y-0.5'
        }`}
      >
        <path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12z" />
        <circle cx="12" cy="12" r="2.8" />
      </svg>
    </span>
  );
}

function AccordionItem({ item, index, isOpen, onToggle, getLocalized }) {
  const question = getLocalized(item.question);
  const answer = getLocalized(item.answer);
  const panelId = `faq-panel-${item.id}`;

  return (
    <div
      style={
        isOpen
          ? {
              boxShadow:
                '0 0 32px rgba(33, 54, 104, 0.24), 0 12px 30px rgba(12, 24, 54, 0.14)',
            }
          : undefined
      }
      className={`faq-item-card alpha-glass-control !rounded-2xl relative overflow-hidden backdrop-blur-md transition-all duration-300 ${
        isOpen
          ? 'bg-white dark:bg-white/[0.13] !border !border-[#0c1836]/60 dark:!border-white/50'
          : 'bg-white/70 hover:bg-white/90 dark:bg-white/[0.03] dark:hover:bg-white/[0.06] !border !border-[#0c1836]/12 dark:!border-white/12 opacity-90 hover:opacity-100'
      }`}
    >
      {/* هاله نورانی نرم داخلی فقط برای آیتم باز */}
      {isOpen && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -inset-x-6 h-28 bg-gradient-to-b from-[#213668]/20 dark:from-white/15 to-transparent blur-2xl"
        />
      )}

      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className="relative z-10 w-full p-5 sm:p-6 flex items-center justify-between gap-4 text-start cursor-pointer"
      >
        <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 min-w-0">
          <span
            className={`shrink-0 text-xs sm:text-sm font-black tracking-[0.18em] pt-1 sm:pt-0 transition-colors ${
              isOpen
                ? 'text-[#0c1836] dark:text-sky-200'
                : 'text-[#0c1836]/35 dark:text-white/35'
            }`}
          >
            {String(index + 1).padStart(2, '0')}
          </span>
          <h3 className="font-body font-bold text-[#0c1836] dark:text-white leading-snug">
            {question}
          </h3>
        </div>

        <span
          aria-hidden="true"
          className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center border transition-all duration-300 ${
            isOpen
              ? 'bg-[#0c1836] text-white border-[#0c1836] dark:bg-white dark:text-[#0c1836] dark:border-white shadow-[0_0_16px_rgba(33,54,104,0.35)] dark:shadow-[0_0_18px_rgba(255,255,255,0.28)]'
              : 'bg-[#0c1836]/[0.05] text-[#0c1836] border-[#0c1836]/15 dark:bg-white/[0.06] dark:text-white/75 dark:border-white/15'
          }`}
        >
          <EyelidToggleIcon isOpen={isOpen} />
        </span>
      </button>

      {/* باز و بسته شدن نرم با CSS Grid */}
      <div
        id={panelId}
        className={`relative z-10 grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="px-5 sm:px-6 pb-6 pt-0 sm:ps-[62px]">
            <div className="pt-3.5 border-t border-[#0c1836]/12 dark:border-white/12">
              <p className="font-body text-slate-600 dark:text-slate-300 leading-relaxed">
                {answer}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function FAQSection({ activeService = null, id }) {
  const { lang } = useParams();

  const currentLang = lang === 'fa' ? 'fa' : 'en';
  const isRTL = currentLang === 'fa';
  const t = currentLang === 'en' ? en : fa;
  const tf = t.faq || {};

  const isServiceMode = Boolean(activeService);
  const resolvedId = id ?? (isServiceMode ? 'service-faq' : 'faq');

  const services = db?.services || [];
  const allFaqs = Array.isArray(db?.faqs) ? db.faqs : [];
  const hasGeneralFaqs = allFaqs.some((f) => f.category === 'general');

  const [selectedFilter, setSelectedFilter] = useState(
    hasGeneralFaqs ? 'general' : 'all'
  );
  const [openId, setOpenId] = useState(null);

  const getLocalized = (field) => {
    if (!field) return '';
    return typeof field === 'object' ? field[currentLang] || field.en || '' : field;
  };

  const homeFilters = useMemo(() => {
    if (isServiceMode) return [];
    const availableCats = new Set(allFaqs.map((f) => f.category));
    const list = [];

    if (availableCats.has('general')) {
      list.push({ key: 'general', label: tf.filters?.general || '' });
    }

    services.forEach((srv) => {
      if (availableCats.has(srv.slug)) {
        list.push({ key: srv.slug, label: getLocalized(srv.title) });
      }
    });

    list.push({ key: 'all', label: tf.filters?.all || '' });

    return list;
  }, [isServiceMode, allFaqs, services, tf, currentLang]);

  const visibleFaqs = useMemo(() => {
    if (!allFaqs.length) return [];

    if (isServiceMode) {
      const serviceSpecific = allFaqs.filter((f) => f.category === activeService);
      const general = allFaqs.filter((f) => f.category === 'general');
      return [...serviceSpecific, ...general].slice(
        0,
        FAQ_LIMITS.maxVisibleOnService
      );
    }

    if (selectedFilter === 'all') {
      const featured = allFaqs.filter((f) => f.showOnHome !== false);
      const base = featured.length ? featured : allFaqs;
      return base.slice(0, FAQ_LIMITS.maxVisibleOnHome);
    }

    return allFaqs
      .filter((f) => f.category === selectedFilter)
      .slice(0, FAQ_LIMITS.maxVisibleOnHome);
  }, [allFaqs, isServiceMode, activeService, selectedFilter]);

  useEffect(() => {
    setOpenId(visibleFaqs[0]?.id || null);
  }, [activeService, selectedFilter, visibleFaqs]);

  if (!allFaqs.length) return null;

  const activeServiceObj = isServiceMode
    ? services.find((s) => s.slug === activeService)
    : null;
  const serviceTitle = getLocalized(activeServiceObj?.title);
  const ArrowDir = isRTL ? ArrowLeft : ArrowRight;

  return (
    <section
      id={resolvedId}
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative w-full py-20 md:py-28 overflow-hidden bg-white dark:bg-alpha-darker border-t border-[#0c1836]/10 dark:border-white/10 transition-colors duration-500 scroll-mt-24"
    >
      {/* پس‌زمینه شش‌ضلعی تعاملی (پشت محتوا) */}
      <HexBackground />

      <div className="container-custom max-w-4xl mx-auto px-4 sm:px-6 relative z-10">
        {/* هدر وسط‌چین تک‌ستونه */}
        <div className="flex flex-col items-center text-center mb-10 md:mb-14">
          <div className="flex items-center gap-4 mb-3">
            <span className="w-10 md:w-14 h-[1.5px] bg-gradient-to-r from-transparent via-blue-500 to-sky-400" />
            <span
              className={`text-xs md:text-sm font-bold uppercase text-blue-900 dark:text-sky-300 font-body ${
                isRTL ? 'tracking-[0.12em]' : 'tracking-[0.24em]'
              }`}
            >
              {tf.badge}
            </span>
            <span className="w-10 md:w-14 h-[1.5px] bg-gradient-to-l from-transparent via-blue-500 to-sky-400" />
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-heading font-black tracking-tight text-[#0c1836] dark:text-white mb-4">
            {isServiceMode && serviceTitle ? (
              <>
                <span>{tf.serviceTitlePrefix}</span>
                <span className="bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-950 dark:from-white dark:via-sky-200 dark:to-sky-400 bg-clip-text text-transparent font-heading">
                  {serviceTitle}
                </span>
                {tf.serviceTitleSuffix && <span>{tf.serviceTitleSuffix}</span>}
              </>
            ) : (
              <>
                <span>{tf.titlePart1}</span>
                <span className="bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-950 dark:from-white dark:via-sky-200 dark:to-sky-400 bg-clip-text text-transparent font-heading">
                  {tf.titleHighlight}
                </span>
              </>
            )}
          </h2>

          <p className="font-body text-slate-600 dark:text-slate-300 max-w-2xl">
            {tf.subtitle}
          </p>
        </div>

        {/* تب‌های فیلتر وسط‌چین (فقط در صفحه اصلی) */}
        {!isServiceMode && homeFilters.length > 2 && (
          <div className="flex flex-wrap items-center justify-center gap-2 mb-8 md:mb-10">
            {homeFilters.map((tab) => {
              const isActive = selectedFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setSelectedFilter(tab.key)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold font-body border transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-[#0c1836] hover:bg-[#172b5c] text-white border-[#0c1836] dark:bg-white dark:hover:bg-sky-100 dark:text-[#0c1836] dark:border-white shadow-sm'
                      : 'alpha-glass-control bg-white/80 hover:!bg-[#0c1836] text-[#0c1836]/80 hover:text-white !border !border-[#0c1836]/20 hover:!border-[#0c1836] dark:bg-white/[0.06] dark:hover:!bg-white dark:text-white/80 dark:hover:text-[#0c1836] dark:!border-white/15 dark:hover:!border-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}

        {/* لیست تک‌ستونه آکاردئون‌ها */}
        <div className="flex flex-col gap-3">
          {visibleFaqs.map((item, idx) => (
            <AccordionItem
              key={item.id}
              item={item}
              index={idx}
              isOpen={openId === item.id}
              onToggle={() =>
                setOpenId((prev) => (prev === item.id ? null : item.id))
              }
              getLocalized={getLocalized}
            />
          ))}
        </div>

        {/* کادر دعوت به تماس مینیمال با گلس عمومی */}
        <div className="alpha-glass-control !rounded-2xl mt-10 md:mt-12 px-5 py-4 sm:px-6 sm:py-5 bg-white/80 dark:bg-white/[0.04] !border !border-[#0c1836]/15 dark:!border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative z-10 flex items-center gap-3 text-center sm:text-start">
            <HelpCircle
              size={20}
              className="hidden sm:block text-[#0c1836] dark:text-white shrink-0"
            />
            <div>
              <span className="block font-body font-bold text-sm sm:text-base text-[#0c1836] dark:text-white">
                {tf.support?.title}
              </span>
              <span className="block text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                {tf.support?.description}
              </span>
            </div>
          </div>

          <Link
            to={`/${currentLang}/contact#contact-form`}
            className="alpha-glass-control relative z-10 group shrink-0 inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold font-body bg-white/85 hover:!bg-[#0c1836] text-[#0c1836] hover:text-white !border !border-[#0c1836]/45 hover:!border-[#0c1836] dark:bg-white/15 dark:hover:!bg-white dark:text-white dark:hover:text-[#0c1836] dark:!border-white/35 dark:hover:!border-white transition-all duration-200 hover:scale-[1.02]"
          >
            <span>{tf.support?.button}</span>
            <ArrowDir
              size={16}
              className="transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}