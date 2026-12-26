import { useLayoutEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import gsap from 'gsap';
import Header from '../../components/Header';
import HexBackground from '../../components/HexBackground';
import fa from '../../locales/fa.json';
import en from '../../locales/en.json';

export default function AboutHero() {
  const { lang } = useParams();
  const heroRef = useRef(null);

  const currentLang = lang === 'fa' ? 'fa' : 'en';
  const isRTL = currentLang === 'fa';
  const t = currentLang === 'en' ? en : fa;

  useLayoutEffect(() => {
    if (!heroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-reveal',
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }, heroRef);

    return () => ctx.revert();
  }, [currentLang]);

  return (
    <section
      ref={heroRef}
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative w-full overflow-hidden select-none bg-slate-50 dark:bg-alpha-dark pt-36 sm:pt-40 md:pt-44 pb-12 sm:pb-16 md:pb-20 transition-colors duration-500"
    >
      <Header />

      {/* پس‌زمینه شش‌ضلعی تعاملی */}
      <HexBackground />

      {/* گرادیان سرمه‌ای تیره برند زیر هدر (فقط لایت‌مود) برای خوانایی کامل لوگو و آیکون‌های سفید */}
      <div
        aria-hidden="true"
        className="dark:hidden pointer-events-none absolute inset-x-0 top-0 h-36 sm:h-40 md:h-44 z-[1]"
        style={{
          background:
            'linear-gradient(180deg, rgba(15, 29, 64, 0.94) 0%, rgba(23, 37, 84, 0.84) 46%, rgba(33, 54, 104, 0.42) 70%, rgba(33, 54, 104, 0.1) 86%, rgba(33, 54, 104, 0) 100%)',
        }}
      />

      {/* هاله نوری ملایم در بالای هیرو (فقط در دارک‌مود — بدون blur سنگین) */}
      <div
        aria-hidden="true"
        className="hidden dark:block pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 45% at 50% 0%, rgba(56, 189, 248, 0.14) 0%, rgba(29, 78, 216, 0.12) 40%, transparent 75%)',
        }}
      />

      {/* محتوای متنی هیرو */}
      <div className="container-custom relative z-10 px-5 sm:px-6">
        <div className="max-w-2xl flex flex-col items-start text-start">
          <div className="hero-reveal flex items-center gap-4 mb-3">
            <span className="w-12 md:w-16 h-[1.5px] bg-gradient-to-r from-transparent via-blue-500 to-sky-400" />
            <span
              className={`text-xs md:text-sm font-bold uppercase text-blue-900 dark:text-sky-300 font-body ${
                isRTL ? 'tracking-[0.12em]' : 'tracking-[0.28em]'
              }`}
            >
              {t.aboutHero?.badge}
            </span>
            <span className="w-12 md:w-16 h-[1.5px] bg-gradient-to-l from-transparent via-blue-500 to-sky-400" />
          </div>

          <h1 className="hero-reveal text-3xl sm:text-5xl md:text-6xl font-black font-heading tracking-tight text-slate-900 dark:text-white mb-4 leading-tight">
            <span>{t.aboutHero?.titlePart1} </span>
            <span className="bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-950 dark:from-white dark:via-sky-200 dark:to-sky-400 bg-clip-text text-transparent font-heading">
              {t.aboutHero?.titleHighlight}
            </span>
          </h1>

          <p className="hero-reveal font-body text-slate-600 dark:text-slate-400 text-sm md:text-base leading-relaxed max-w-xl">
            {t.aboutHero?.subtitle}
          </p>
        </div>
      </div>

      {/* خط جداکننده نوری ظریف در مرز پایینی هیرو */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-slate-300/70 dark:via-sky-400/20 to-transparent"
      />
    </section>
  );
}