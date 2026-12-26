import { useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import HexBackground from '../HexBackground';
import db from '../../../db.json';
import fa from '../../locales/fa.json';
import en from '../../locales/en.json';

export default function TestimonialsMarquee() {
  const { lang } = useParams();
  const currentLang = lang === 'fa' ? 'fa' : 'en';
  const isRTL = currentLang === 'fa';
  const t = currentLang === 'en' ? en : fa;

  const scrollerRef = useRef(null);
  const isPausedRef = useRef(false);
  const resumeTimerRef = useRef(null);
  const dragRef = useRef({
    isDown: false,
    startX: 0,
    startScrollLeft: 0,
  });

  // استخراج داینامیک از db.json بر اساس تگ isFeaturedOnHome
  const projects = db?.portfolio || [];
  const featuredTestimonials = projects.flatMap((project) =>
    (project.testimonials || []).filter((item) => item.isFeaturedOnHome === true)
  );

  const shouldLoop = featuredTestimonials.length > 1;
  const displayItems = shouldLoop
    ? [...featuredTestimonials, ...featuredTestimonials]
    : featuredTestimonials;

  const pauseTemporarily = (ms = 2500) => {
    isPausedRef.current = true;
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    if (ms > 0) {
      resumeTimerRef.current = setTimeout(() => {
        if (!dragRef.current.isDown) {
          isPausedRef.current = false;
        }
      }, ms);
    }
  };

  // اسکرول خودکار روان روی scrollLeft (کاملاً سازگار با اسکرول دستی، ترک‌پد و تاچ)
  useEffect(() => {
    if (!shouldLoop) return;

    let rafId = null;
    let lastTime = performance.now();
    let floatScroll = 0;
    const speedPxPerSec = 32;

    const step = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const el = scrollerRef.current;
      if (el && !isPausedRef.current && !dragRef.current.isDown) {
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0) {
          const dir = isRTL ? -1 : 1;
          floatScroll += speedPxPerSec * dt * dir;

          if (Math.abs(floatScroll) >= 1) {
            const delta = Math.trunc(floatScroll);
            el.scrollLeft += delta;
            floatScroll -= delta;
          }

          // حلقه بی‌نهایت بدون پرش
          const currentPos = Math.abs(el.scrollLeft);
          if (currentPos >= halfWidth) {
            el.scrollLeft -= halfWidth * dir;
          }
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, [shouldLoop, isRTL]);

  if (featuredTestimonials.length === 0) return null;

  // گرفتن و کشیدن با موس در دسکتاپ (Click & Drag)
  const handleMouseDown = (e) => {
    const el = scrollerRef.current;
    if (!el) return;
    dragRef.current = {
      isDown: true,
      startX: e.pageX,
      startScrollLeft: el.scrollLeft,
    };
    isPausedRef.current = true;
  };

  const handleMouseMove = (e) => {
    if (!dragRef.current.isDown || !scrollerRef.current) return;
    const dx = e.pageX - dragRef.current.startX;
    scrollerRef.current.scrollLeft = dragRef.current.startScrollLeft - dx;
  };

  const handleMouseUpOrLeave = (isLeaving = false) => {
    dragRef.current.isDown = false;
    pauseTemporarily(isLeaving ? 800 : 2500);
  };

  // اسکرول دستی با دکمه‌های قبلی / بعدی
  const handleStep = (direction) => {
    const el = scrollerRef.current;
    if (!el) return;

    pauseTemporarily(2800);
    const stepAmount = 380;
    const delta = direction === 'left' ? -stepAmount : stepAmount;

    el.scrollBy({
      left: delta,
      behavior: 'smooth',
    });
  };

  return (
    <section
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative w-full py-20 md:py-28 overflow-hidden select-none transition-colors duration-500 bg-white dark:bg-alpha-darker border-t border-[#0c1836]/10 dark:border-white/10"
    >
      {/* پس‌زمینه شش‌ضلعی تعاملی (پشت کارت‌ها) */}
      <HexBackground />

      {/* هاله نوری ملایم هم‌رنگ پالت پروژه */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[380px] rounded-full bg-[#213668]/6 dark:bg-[#213668]/25 blur-[140px]"
      />

      <div className="container-custom relative z-10 max-w-7xl mx-auto px-5 sm:px-8 md:px-12 mb-12 md:mb-16">
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center gap-4 mb-3">
            <span className="w-12 md:w-16 h-[1.5px] bg-gradient-to-r from-transparent via-blue-500 to-sky-400" />
            <span
              className={`text-xs md:text-sm font-bold uppercase text-blue-900 dark:text-sky-300 font-body ${
                isRTL ? 'tracking-[0.12em]' : 'tracking-[0.28em]'
              }`}
            >
              {t.homeTestimonials?.badge || (isRTL ? 'نظرات مشتریان' : 'TESTIMONIALS')}
            </span>
            <span className="w-12 md:w-16 h-[1.5px] bg-gradient-to-l from-transparent via-blue-500 to-sky-400" />
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black font-heading tracking-tight text-[#0c1836] dark:text-white mb-3">
            <span>{t.homeTestimonials?.titlePart1 || (isRTL ? 'صدای' : 'What')} </span>
            <span className="bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-950 dark:from-white dark:via-sky-200 dark:to-sky-400 bg-clip-text text-transparent font-heading">
              {t.homeTestimonials?.titleHighlight || (isRTL ? 'مشتریان ما' : 'Clients Say')}
            </span>
          </h2>

          <p className="font-body text-slate-600 dark:text-slate-300 max-w-lg text-sm md:text-base">
            {t.homeTestimonials?.subtitle ||
              (isRTL
                ? 'تجربه همکاری با الفا گلو از زبان برندها'
                : 'Real feedback from our valued partners.')}
          </p>
        </div>
      </div>

      {/* ردیف قابل اسکرول دستی (لمس، ترک‌پد و درگ با موس) + حرکت خودکار */}
      <div
        ref={scrollerRef}
        onMouseEnter={() => {
          isPausedRef.current = true;
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={() => handleMouseUpOrLeave(false)}
        onMouseLeave={() => handleMouseUpOrLeave(true)}
        onTouchStart={() => pauseTemporarily(3500)}
        onWheel={() => pauseTemporarily(2500)}
        className="relative z-10 w-full overflow-x-auto py-4 cursor-grab active:cursor-grabbing touch-pan-x touch-pan-y [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <div className="flex items-stretch w-max px-4 sm:px-8">
          {displayItems.map((item, idx) => {
            const clientName =
              typeof item.name === 'object'
                ? item.name[currentLang] || item.name.en
                : item.name;
            const clientRole =
              typeof item.role === 'object'
                ? item.role[currentLang] || item.role.en
                : item.role;
            const clientComment =
              typeof item.comment === 'object'
                ? item.comment[currentLang] || item.comment.en
                : item.comment;

            return (
              <article
                key={`${item.id}-${idx}`}
                className="relative flex-shrink-0 w-[300px] sm:w-[340px] md:w-[370px] mx-3 sm:mx-4 pt-10 flex flex-col"
              >
                {/* آواتار دایره‌ای بالا */}
                <div className="relative z-20 mx-auto -mb-9 size-20 rounded-full bg-white dark:bg-alpha-darker p-1 border border-[#0c1836]/20 dark:border-white/25 shadow-sm flex items-center justify-center shrink-0">
                  {item.avatar ? (
                    <img
                      src={item.avatar}
                      alt={clientName}
                      draggable={false}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full rounded-full bg-[#0c1836] dark:bg-white text-white dark:text-[#0c1836] font-bold font-heading text-lg flex items-center justify-center">
                      {clientName ? clientName.charAt(0) : 'A'}
                    </div>
                  )}
                </div>

                {/* کارت گلس مینیمال با ارتفاع یکدست و نمایش کامل متن */}
                <div className="alpha-glass-control !rounded-2xl pt-12 pb-6 px-6 sm:px-7 flex-1 bg-white/80 dark:bg-white/[0.05] !border !border-[#0c1836]/15 dark:!border-white/15 backdrop-blur-md flex flex-col items-center text-center">
                  <h4 className="font-bold font-heading text-[#0c1836] dark:text-white text-base sm:text-lg mb-1 tracking-tight shrink-0">
                    {clientName}
                  </h4>
                  <p className="text-xs sm:text-sm text-[#0c1836]/70 dark:text-sky-300 font-body mb-4 font-semibold shrink-0">
                    {clientRole}
                  </p>
                  <p className="text-xs sm:text-sm font-body text-slate-600 dark:text-slate-300 leading-relaxed my-auto">
                    {clientComment}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* کنترل‌های دستی قبلی / بعدی */}
      {shouldLoop && (
        <div className="relative z-10 flex items-center justify-center gap-3.5 mt-8">
          <button
            type="button"
            onClick={() => handleStep('left')}
            aria-label="Previous Testimonial"
            className="alpha-glass-control w-11 h-11 rounded-full flex items-center justify-center bg-white/80 hover:!bg-[#0c1836] text-[#0c1836] hover:text-white !border !border-[#0c1836]/20 hover:!border-[#0c1836] dark:bg-white/[0.06] dark:hover:!bg-white dark:text-white dark:hover:text-[#0c1836] dark:!border-white/15 dark:hover:!border-white transition-all duration-300 cursor-pointer"
          >
            {isRTL ? <ChevronRight size={19} /> : <ChevronLeft size={19} />}
          </button>

          <button
            type="button"
            onClick={() => handleStep('right')}
            aria-label="Next Testimonial"
            className="alpha-glass-control w-11 h-11 rounded-full flex items-center justify-center bg-white/80 hover:!bg-[#0c1836] text-[#0c1836] hover:text-white !border !border-[#0c1836]/20 hover:!border-[#0c1836] dark:bg-white/[0.06] dark:hover:!bg-white dark:text-white dark:hover:text-[#0c1836] dark:!border-white/15 dark:hover:!border-white transition-all duration-300 cursor-pointer"
          >
            {isRTL ? <ChevronLeft size={19} /> : <ChevronRight size={19} />}
          </button>
        </div>
      )}
    </section>
  );
}