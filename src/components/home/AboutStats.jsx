import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Briefcase, Layers, Users, Calendar } from 'lucide-react';
import HexBackground from '../HexBackground';
import db from '../../../db.json';
import fa from '../../locales/fa.json';
import en from '../../locales/en.json';

const iconMap = {
  Briefcase,
  Layers,
  Users,
  Calendar,
};

// تفکیک عدد از پیشوند و پسوند (مثلاً "+150" یا "98%" یا "5+")
const parseStatValue = (raw) => {
  const str = String(raw ?? '').trim();
  const match = str.match(/^([^0-9.]*)([0-9]+(?:\.[0-9]+)?)(.*)$/);
  if (!match) {
    return { prefix: '', target: 0, decimals: 0, suffix: str, isNumeric: false };
  }
  const numStr = match[2];
  const decimals = numStr.includes('.') ? numStr.split('.')[1].length : 0;
  return {
    prefix: match[1] || '',
    target: parseFloat(numStr),
    decimals,
    suffix: match[3] || '',
    isNumeric: true,
  };
};

function AnimatedCounter({ value, shouldStart, duration = 1600 }) {
  const parsed = parseStatValue(value);
  const [display, setDisplay] = useState(parsed.isNumeric ? 0 : value);

  useEffect(() => {
    if (!parsed.isNumeric || !shouldStart) return;

    let rafId = null;
    const startTime = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      // منحنی نرم (Ease-Out Cubic) برای کند شدن لطیف در انتهای شمارش
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = parsed.target * eased;

      setDisplay(
        parsed.decimals > 0
          ? current.toFixed(parsed.decimals)
          : Math.round(current)
      );

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [shouldStart, parsed.target, parsed.decimals, parsed.isNumeric, duration]);

  if (!parsed.isNumeric) return <>{value}</>;

  return (
    <>
      {parsed.prefix}
      {display}
      {parsed.suffix}
    </>
  );
}

export default function AboutStats({ embedded = false }) {
  const { lang } = useParams();
  const currentLang = lang === 'fa' ? 'fa' : 'en';
  const isRTL = currentLang === 'fa';
  const t = currentLang === 'en' ? en : fa;

  const stats = db?.about?.stats || [];
  const sectionRef = useRef(null);
  const [hasEntered, setHasEntered] = useState(false);

  // شروع شمارش فقط زمانی که سکشن وارد دید کاربر شود
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (!stats.length) return null;

  const content = (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
      {stats.map((stat, idx) => {
        const StatIcon = iconMap[stat.icon] || Briefcase;
        const label = t.homeAbout?.stats?.[stat.id];

        return (
          <div
            key={stat.id}
            className="alpha-glass-control group relative overflow-hidden h-full rounded-2xl px-4 py-4 sm:px-5 sm:py-5 bg-white/80 hover:bg-white dark:bg-white/[0.06] dark:hover:bg-sky-400/[0.08] !border !border-[#0c1836]/15 hover:!border-[#0c1836]/45 dark:!border-white/15 dark:hover:!border-sky-400/45 shadow-[0_8px_24px_rgba(12,24,54,0.06)] hover:shadow-[0_14px_32px_rgba(12,24,54,0.16)] dark:shadow-[0_12px_30px_rgba(0,0,0,0.3)] dark:hover:shadow-[0_0_24px_rgba(56,189,248,0.18),0_14px_34px_rgba(2,6,23,0.55)] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 flex items-start justify-between gap-2.5 sm:gap-4"
          >
            {/* لایت زیر کارت هنگام هاور (سرمه‌ای در لایت‌مود، آبی ظریف در دارک‌مود) */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-4 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-[#0c1836] dark:via-sky-400/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 w-3/4 h-12 rounded-full bg-[#0c1836]/20 dark:bg-sky-400/25 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            />

            {/* عدد بالارونده و عنوان */}
            <div className="relative z-10 flex flex-col items-start text-start min-w-0">
              <span
                dir="ltr"
                className="text-2xl sm:text-3xl md:text-4xl font-black font-heading tracking-tight bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-950 dark:from-white dark:via-sky-200 dark:to-sky-400 bg-clip-text text-transparent leading-none mb-2 tabular-nums"
              >
                <AnimatedCounter
                  value={stat.value}
                  shouldStart={hasEntered}
                  duration={1500 + idx * 180}
                />
              </span>
              <span className="text-[11px] sm:text-xs md:text-sm font-bold font-body text-[#0c1836]/80 dark:text-slate-200 group-hover:text-[#0c1836] dark:group-hover:text-white transition-colors duration-300 leading-snug">
                {label}
              </span>
            </div>

            {/* آیکن شیشه‌ای */}
            <div className="relative z-10 self-center w-9 h-9 sm:w-11 sm:h-11 rounded-xl alpha-glass-control bg-[#0c1836]/[0.05] dark:bg-white/[0.08] !border !border-[#0c1836]/12 dark:!border-white/15 dark:group-hover:!border-sky-400/40 flex items-center justify-center text-[#0c1836] dark:text-sky-300 shrink-0 transition-all duration-300 group-hover:scale-105">
              <StatIcon className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={1.8} />
            </div>
          </div>
        );
      })}
    </div>
  );

  if (embedded) {
    return (
      <div ref={sectionRef} dir={isRTL ? 'rtl' : 'ltr'} className="w-full mt-12 md:mt-16 select-none">
        {content}
      </div>
    );
  }

  return (
    <section
      ref={sectionRef}
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative w-full py-10 sm:py-14 md:py-16 overflow-hidden select-none bg-white dark:bg-alpha-dark border-t border-[#0c1836]/10 dark:border-white/10 transition-colors duration-500"
    >
      <HexBackground />
      <div className="container-custom relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 md:px-12">
        {content}
      </div>
    </section>
  );
}