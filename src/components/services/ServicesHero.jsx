import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import gsap from 'gsap';
import {
  ArrowUpLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import db from '../../../db.json';
import fa from '../../locales/fa.json';
import en from '../../locales/en.json';
import { useStore } from '../../store/useStore';

const serviceAssetImages = import.meta.glob(
  '../../assets/**/*.{webp,png,jpg,jpeg,avif,svg}',
  { eager: true, import: 'default' }
);

export const resolveServiceImage = (imgName) => {
  if (!imgName) return '';
  if (imgName.startsWith('http') || imgName.startsWith('/')) return imgName;

  const matchedKey = Object.keys(serviceAssetImages).find((path) =>
    path.endsWith(`/${imgName}`)
  );
  if (matchedKey) return serviceAssetImages[matchedKey];

  return `/images/services/${imgName}`;
};

// پالت یکدست و وفادار به هویت بصری الفاگلو (#0c1836، #213668، سرمه‌ای عمیق و هایلایت ملایم آبی آسمانی)
const SERVICE_SCENES = {
  'website-design': {
    sphereMain:
      'radial-gradient(circle at 28% 24%, #3b82f6 0%, #213668 38%, #0c1836 74%, #030712 100%)',
    sphereSecond:
      'radial-gradient(circle at 26% 24%, #60a5fa 0%, #1e3a8a 40%, #0c1836 78%, #030712 100%)',
    sphereAccent:
      'radial-gradient(circle at 30% 26%, #7dd3fc 0%, #213668 48%, #0c1836 100%)',
    ringStops: ['#60a5fa', '#213668', '#0c1836', '#030712'],
    ambientGlow: 'rgba(33, 54, 104, 0.22)',
    positions: {
      main: { x: 0, y: 0, scale: 1 },
      second: { x: 0, y: 0, scale: 1 },
      ringTop: { x: 0, y: 0, rotation: -18, scale: 1 },
      ringBottom: { x: 0, y: 0, rotation: 24, scale: 1 },
      smallLeft: { x: 0, y: 0, scale: 1 },
      smallRight: { x: 0, y: 0, scale: 1 },
    },
  },
  'graphic-design': {
    sphereMain:
      'radial-gradient(circle at 28% 24%, #38bdf8 0%, #1e3a8a 38%, #0c1836 74%, #030712 100%)',
    sphereSecond:
      'radial-gradient(circle at 26% 24%, #60a5fa 0%, #213668 42%, #09132b 78%, #030712 100%)',
    sphereAccent:
      'radial-gradient(circle at 30% 26%, #93c5fd 0%, #1e3a8a 48%, #0c1836 100%)',
    ringStops: ['#38bdf8', '#1e3a8a', '#0c1836', '#030712'],
    ambientGlow: 'rgba(30, 58, 138, 0.22)',
    positions: {
      main: { x: -75, y: 40, scale: 0.94 },
      second: { x: 65, y: -35, scale: 1.08 },
      ringTop: { x: 90, y: 30, rotation: 22, scale: 1.06 },
      ringBottom: { x: -70, y: -40, rotation: -18, scale: 0.92 },
      smallLeft: { x: 35, y: -55, scale: 1.15 },
      smallRight: { x: -45, y: 40, scale: 0.88 },
    },
  },
  branding: {
    sphereMain:
      'radial-gradient(circle at 28% 24%, #60a5fa 0%, #172554 38%, #0c1836 74%, #030712 100%)',
    sphereSecond:
      'radial-gradient(circle at 26% 24%, #3b82f6 0%, #213668 42%, #0a142e 78%, #030712 100%)',
    sphereAccent:
      'radial-gradient(circle at 30% 26%, #bae6fd 0%, #213668 48%, #0c1836 100%)',
    ringStops: ['#93c5fd', '#213668', '#0c1836', '#030712'],
    ambientGlow: 'rgba(23, 37, 84, 0.24)',
    positions: {
      main: { x: -35, y: 85, scale: 1.04 },
      second: { x: 40, y: -75, scale: 0.92 },
      ringTop: { x: -55, y: 55, rotation: 48, scale: 0.94 },
      ringBottom: { x: 60, y: -25, rotation: -35, scale: 1.08 },
      smallLeft: { x: 70, y: 35, scale: 0.9 },
      smallRight: { x: -30, y: -65, scale: 1.18 },
    },
  },
  print: {
    sphereMain:
      'radial-gradient(circle at 28% 24%, #7dd3fc 0%, #213668 38%, #0c1836 74%, #030712 100%)',
    sphereSecond:
      'radial-gradient(circle at 26% 24%, #3b82f6 0%, #172554 42%, #0c1836 78%, #030712 100%)',
    sphereAccent:
      'radial-gradient(circle at 30% 26%, #93c5fd 0%, #213668 48%, #0c1836 100%)',
    ringStops: ['#7dd3fc', '#213668', '#0c1836', '#030712'],
    ambientGlow: 'rgba(33, 54, 104, 0.22)',
    positions: {
      main: { x: -95, y: 15, scale: 0.98 },
      second: { x: 95, y: -15, scale: 1.02 },
      ringTop: { x: 45, y: -20, rotation: -42, scale: 1.04 },
      ringBottom: { x: -45, y: 20, rotation: 55, scale: 0.96 },
      smallLeft: { x: -20, y: 60, scale: 1.1 },
      smallRight: { x: 20, y: -45, scale: 0.95 },
    },
  },
};

/* حلقه سه‌بعدی (Torus) با عمق و نورپردازی متناسب با تم الفاگلو */
function TorusRing3D({ id, stops, className = '' }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      aria-hidden="true"
      className={`overflow-visible drop-shadow-[0_24px_34px_rgba(12,24,54,0.28)] dark:drop-shadow-[0_28px_42px_rgba(2,6,23,0.82)] ${className}`}
    >
      <defs>
        <linearGradient id={`${id}-main`} x1="20%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stopColor={stops[0]} />
          <stop offset="32%" stopColor={stops[1]} />
          <stop offset="72%" stopColor={stops[2]} />
          <stop offset="100%" stopColor={stops[3]} />
        </linearGradient>
        <linearGradient id={`${id}-spec`} x1="15%" y1="10%" x2="70%" y2="75%">
          <stop offset="0%" stopColor="rgba(224,242,254,0.52)" />
          <stop offset="45%" stopColor="rgba(186,230,253,0.12)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
      </defs>

      <circle
        cx="120"
        cy="120"
        r="82"
        stroke={`url(#${id}-main)`}
        strokeWidth="34"
      />
      <circle
        cx="120"
        cy="120"
        r="85"
        stroke={`url(#${id}-spec)`}
        strokeWidth="9"
        style={{ filter: 'blur(2.5px)' }}
      />
      <circle
        cx="120"
        cy="120"
        r="65"
        stroke="rgba(3,7,18,0.34)"
        strokeWidth="6"
        style={{ filter: 'blur(3px)' }}
      />
    </svg>
  );
}

export default function ServicesHero({ activeService, onSelectService }) {
  const { lang } = useParams();
  const openProjectModal = useStore((state) => state.openProjectModal);

  const currentLang = lang === 'fa' ? 'fa' : 'en';
  const isRTL = currentLang === 'fa';
  const t = currentLang === 'en' ? en : fa;
  const th = t.servicesPage?.hero || {};

  const services = db?.services || [];

  const [internalSlug, setInternalSlug] = useState(
    services[0]?.slug || 'website-design'
  );
  const currentSlug = activeService || internalSlug;
  const handleSelect = (slug) => {
    if (onSelectService) onSelectService(slug);
    else setInternalSlug(slug);
  };

  const activeIndex = Math.max(
    0,
    services.findIndex((s) => s.slug === currentSlug)
  );
  const current = services[activeIndex] || services[0];
  const scene = SERVICE_SCENES[current?.slug] || SERVICE_SCENES['website-design'];

  const heroRef = useRef(null);
  const shapeRefs = useRef({});
  const parallaxRefs = useRef([]);
  const quickParallaxRef = useRef([]);
  const touchStartX = useRef(null);

  const getLocalized = (field) => {
    if (!field) return '';
    return typeof field === 'object' ? field[currentLang] || field.en || '' : field;
  };

  useEffect(() => {
    if (!heroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.to('.hero-float-slow', {
        y: -14,
        duration: 4.2,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        stagger: 0.45,
      });

      gsap.to('.hero-float-alt', {
        y: 12,
        x: 6,
        duration: 5.1,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        stagger: 0.6,
      });
    }, heroRef);

    quickParallaxRef.current = parallaxRefs.current.map((el, i) => {
      if (!el) return null;
      const depth = [26, 22, 18, 16, 34, 30][i] || 20;
      return {
        depth,
        x: gsap.quickTo(el, 'x', { duration: 1.1, ease: 'power3.out' }),
        y: gsap.quickTo(el, 'y', { duration: 1.1, ease: 'power3.out' }),
      };
    });

    return () => {
      quickParallaxRef.current = [];
      ctx.revert();
    };
  }, []);

  useEffect(() => {
    if (!heroRef.current || !scene) return;

    const pos = scene.positions;
    const keys = [
      'main',
      'second',
      'ringTop',
      'ringBottom',
      'smallLeft',
      'smallRight',
    ];

    keys.forEach((key) => {
      const el = shapeRefs.current[key];
      if (!el || !pos[key]) return;
      gsap.to(el, {
        x: pos[key].x,
        y: pos[key].y,
        scale: pos[key].scale,
        rotation: pos[key].rotation ?? 0,
        duration: 1.15,
        ease: 'power3.inOut',
      });
    });

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.glass-hero-copy',
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.06,
          ease: 'power3.out',
        }
      );
    }, heroRef);

    return () => ctx.revert();
  }, [current?.slug, scene]);

  const handleMouseMove = (e) => {
    if (window.innerWidth < 1024 || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;

    quickParallaxRef.current.forEach((item, idx) => {
      if (!item) return;
      const dir = idx % 2 === 0 ? -1 : 1;
      item.x(nx * item.depth * dir);
      item.y(ny * item.depth * dir);
    });
  };

  const handleMouseLeave = () => {
    quickParallaxRef.current.forEach((item) => {
      if (!item) return;
      item.x(0);
      item.y(0);
    });
  };

  const handleStep = (direction) => {
    if (!services.length) return;
    const nextIdx = (activeIndex + direction + services.length) % services.length;
    handleSelect(services[nextIdx].slug);
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(deltaX) < 45) return;

    if (deltaX < 0) handleStep(isRTL ? -1 : 1);
    else handleStep(isRTL ? 1 : -1);
  };

  const handleScrollDown = () => {
    const target = document.getElementById('service-details-section');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (!current) return null;

  const ActionArrow = isRTL ? ArrowUpLeft : ArrowUpRight;
  const PrevIcon = isRTL ? ChevronRight : ChevronLeft;
  const NextIcon = isRTL ? ChevronLeft : ChevronRight;
  const title = getLocalized(current.title);
  const shortDesc = getLocalized(current.shortDescription);
  const timeline = getLocalized(current.estimatedTimeline);

  return (
    <section
      ref={heroRef}
      dir={isRTL ? 'rtl' : 'ltr'}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-label={isRTL ? 'معرفی خدمات الفاگلو' : 'Alpha Glow Services Hero'}
      className="relative w-full min-h-[100svh] lg:h-[100svh] lg:min-h-[740px] lg:max-h-[980px] overflow-hidden flex items-center justify-center pt-28 pb-10 sm:pt-32 sm:pb-12 px-4 sm:px-8 lg:px-12 bg-slate-50 dark:bg-[#030712] transition-colors duration-500 select-none"
    >
      {/* گرادیان سرمه‌ای تیره زیر هدر (فقط لایت‌مود) هماهنگ با PortfolioHero و AboutHero */}
      <div
        aria-hidden="true"
        className="dark:hidden pointer-events-none absolute inset-x-0 top-0 h-36 sm:h-40 md:h-44 z-[1]"
        style={{
          background:
            'linear-gradient(180deg, rgba(15, 29, 64, 0.94) 0%, rgba(23, 37, 84, 0.84) 46%, rgba(33, 54, 104, 0.42) 70%, rgba(33, 54, 104, 0.1) 86%, rgba(33, 54, 104, 0) 100%)',
        }}
      />

      {/* هاله نوری مرکزی پس‌زمینه هم‌رنگ پالت پروژه */}
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[520px] rounded-full blur-[130px] pointer-events-none transition-all duration-700 opacity-50 dark:opacity-100"
        style={{ background: scene.ambientGlow }}
      />

      {/* لایه احجام سه‌بعدی (کره‌ها و حلقه‌ها) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none overflow-hidden"
      >
        {/* ۱. کره بزرگ اصلی */}
        <div
          ref={(el) => (shapeRefs.current.main = el)}
          className={`absolute -top-12 sm:-top-16 ${
            isRTL ? '-left-12 sm:left-[6%]' : '-right-12 sm:right-[6%]'
          } will-change-transform`}
        >
          <div ref={(el) => (parallaxRefs.current[0] = el)}>
            <div
              className="hero-float-slow w-[270px] h-[270px] sm:w-[390px] sm:h-[390px] lg:w-[460px] lg:h-[460px] rounded-full transition-[background] duration-700 shadow-[0_38px_80px_-16px_rgba(12,24,54,0.35)] dark:shadow-[0_38px_90px_-14px_rgba(2,6,23,0.9)]"
              style={{
                background: scene.sphereMain,
                boxShadow:
                  'inset 16px 18px 42px rgba(255,255,255,0.35), inset -22px -28px 50px rgba(3,7,18,0.5)',
              }}
            />
          </div>
        </div>

        {/* ۲. کره دوم */}
        <div
          ref={(el) => (shapeRefs.current.second = el)}
          className={`absolute -bottom-16 sm:-bottom-20 ${
            isRTL ? '-right-12 sm:right-[4%]' : '-left-12 sm:left-[4%]'
          } will-change-transform`}
        >
          <div ref={(el) => (parallaxRefs.current[1] = el)}>
            <div
              className="hero-float-alt w-[210px] h-[210px] sm:w-[290px] sm:h-[290px] lg:w-[340px] lg:h-[340px] rounded-full transition-[background] duration-700"
              style={{
                background: scene.sphereSecond,
                boxShadow:
                  'inset 14px 16px 34px rgba(255,255,255,0.32), inset -18px -22px 44px rgba(3,7,18,0.52), 0 32px 68px -14px rgba(12,24,54,0.32)',
              }}
            />
          </div>
        </div>

        {/* ۳. حلقه سه‌بعدی بالا */}
        <div
          ref={(el) => (shapeRefs.current.ringTop = el)}
          className={`hidden sm:block absolute top-[10%] ${
            isRTL ? 'right-[20%] lg:right-[26%]' : 'left-[20%] lg:left-[26%]'
          } will-change-transform`}
        >
          <div ref={(el) => (parallaxRefs.current[2] = el)}>
            <div className="hero-float-alt">
              <TorusRing3D
                id="hero-ring-top"
                stops={scene.ringStops}
                className="w-[155px] h-[155px] lg:w-[215px] lg:h-[215px]"
              />
            </div>
          </div>
        </div>

        {/* ۴. حلقه سه‌بعدی پایین */}
        <div
          ref={(el) => (shapeRefs.current.ringBottom = el)}
          className={`absolute bottom-[2%] sm:bottom-[4%] ${
            isRTL ? 'left-[22%] lg:left-[30%]' : 'right-[22%] lg:right-[30%]'
          } will-change-transform`}
        >
          <div ref={(el) => (parallaxRefs.current[3] = el)}>
            <div className="hero-float-slow">
              <TorusRing3D
                id="hero-ring-bottom"
                stops={scene.ringStops}
                className="w-[130px] h-[130px] sm:w-[165px] sm:h-[165px] lg:w-[195px] lg:h-[195px]"
              />
            </div>
          </div>
        </div>

        {/* ۵. گوی کوچک شناور کناری (چپ) */}
        <div
          ref={(el) => (shapeRefs.current.smallLeft = el)}
          className={`absolute top-[46%] ${
            isRTL ? 'right-[4%] sm:right-[7%]' : 'left-[4%] sm:left-[7%]'
          } will-change-transform`}
        >
          <div ref={(el) => (parallaxRefs.current[4] = el)}>
            <div
              className="hero-float-slow w-14 h-14 sm:w-20 sm:h-20 rounded-full transition-[background] duration-700"
              style={{
                background: scene.sphereAccent,
                boxShadow:
                  'inset 6px 6px 14px rgba(255,255,255,0.45), inset -8px -10px 16px rgba(3,7,18,0.42), 0 18px 34px rgba(12,24,54,0.28)',
              }}
            />
          </div>
        </div>

        {/* ۶. گوی کوچک شناور کناری (راست) */}
        <div
          ref={(el) => (shapeRefs.current.smallRight = el)}
          className={`hidden md:block absolute top-[58%] ${
            isRTL ? 'left-[5%] lg:left-[8%]' : 'right-[5%] lg:right-[8%]'
          } will-change-transform`}
        >
          <div ref={(el) => (parallaxRefs.current[5] = el)}>
            <div
              className="hero-float-alt w-14 h-14 lg:w-[72px] lg:h-[72px] rounded-full transition-[background] duration-700"
              style={{
                background: scene.sphereAccent,
                boxShadow:
                  'inset 5px 5px 12px rgba(255,255,255,0.45), inset -7px -8px 14px rgba(3,7,18,0.42), 0 16px 30px rgba(12,24,54,0.26)',
              }}
            />
          </div>
        </div>
      </div>

      {/* قاب اصلی شیشه مات هماهنگ با گلس پروژه */}
        <div className="alpha-glass-control relative z-10 w-full max-w-[1120px] min-h-[500px] sm:min-h-[540px] lg:h-[68vh] lg:min-h-[520px] lg:max-h-[640px] !rounded-[24px] sm:!rounded-[30px] p-6 sm:p-10 lg:p-14 flex flex-col justify-between !bg-white/82 dark:!bg-[#050c20]/65 backdrop-blur-[32px] backdrop-saturate-150 !border !border-[#0c1836]/15 dark:!border-white/15 shadow-[0_30px_90px_-20px_rgba(12,24,54,0.16),inset_0_1px_1.5px_rgba(255,255,255,0.9)] dark:shadow-[0_35px_95px_-20px_rgba(0,0,0,0.75),inset_0_1px_1.5px_rgba(255,255,255,0.18)] overflow-hidden transition-colors duration-500">
      {/* درخشش بسیار ملایم روی لبه بالایی شیشه */}
        <div
          aria-hidden="true"
          className="absolute inset-x-10 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/90 dark:via-sky-300/40 to-transparent pointer-events-none"
        />

        {/* ردیف بالای قاب: نشانگر برند + انتخابگر مینیمال ۴ خدمت */}
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5 pb-6 border-b border-[#0c1836]/12 dark:border-white/12">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-[#0c1836] dark:bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.65)]" />
            <span
              className={`font-body !text-[12px] sm:!text-[13px] font-bold uppercase text-[#0c1836] dark:text-white/85 ${
                isRTL ? 'tracking-[0.12em]' : 'tracking-[0.26em]'
              }`}
            >
              {isRTL ? 'خدمات الفاگلو' : 'ALPHA GLOW SERVICES'}
            </span>
          </div>

            <nav
              aria-label={isRTL ? 'انتخاب خدمت' : 'Select Service'}
              className="flex flex-wrap items-center gap-x-1 gap-y-2 sm:gap-x-1.5 p-1.5 rounded-full bg-white/80 dark:bg-white/[0.06] border border-[#0c1836]/10 dark:border-white/10 backdrop-blur-md"
            >
            {services.map((srv, idx) => {
              const isActive = srv.slug === current.slug;
              return (
                <div key={srv.id} className="inline-flex items-center">
                  <button
                    type="button"
                    onClick={() => handleSelect(srv.slug)}
                    className={`relative px-3 py-1.5 rounded-full font-body !text-[12px] sm:!text-[13px] transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'font-bold text-white bg-[#0c1836] dark:bg-white dark:text-[#0c1836] shadow-sm'
                        : 'font-semibold text-[#0c1836]/75 hover:text-[#0c1836] hover:bg-[#0c1836]/[0.06] dark:text-white/70 dark:hover:text-white dark:hover:bg-white/10'
                    }`}
                  >
                    {getLocalized(srv.title)}
                  </button>

                  {idx < services.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="hidden sm:inline-block mx-1 w-[1px] h-3.5 bg-[#0c1836]/20 dark:bg-white/20"
                    />
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* فضای میانی و پایینی قاب */}
        <div className="relative z-10 mt-auto pt-10 sm:pt-14 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div
            key={current.id}
            className={`max-w-lg flex flex-col items-start ${
              isRTL ? 'text-right' : 'text-left'
            }`}
          >
            <span
              className={`glass-hero-copy font-body !text-[12px] sm:!text-[13px] font-bold uppercase text-[#0c1836]/70 dark:text-sky-300 mb-2 ${
                isRTL ? 'tracking-[0.08em]' : 'tracking-[0.2em]'
              }`}
            >
              {timeline
                ? `${String(activeIndex + 1).padStart(2, '0')} • ${timeline}`
                : `${String(activeIndex + 1).padStart(2, '0')} • ${
                    isRTL ? 'خدمت تخصصی' : 'SPECIALIZED SERVICE'
                  }`}
            </span>

            <h1 className="glass-hero-copy font-heading font-black !text-[32px] sm:!text-[44px] lg:!text-[52px] !leading-[1.1] tracking-tight text-[#0c1836] dark:text-white mb-3.5">
              {title}
            </h1>

            <p className="glass-hero-copy font-body !text-[15px] sm:!text-[16px] !leading-relaxed text-slate-700 dark:text-slate-300 mb-7 max-w-md">
              {shortDesc}
            </p>

            <div className="glass-hero-copy flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openProjectModal({ service: current.slug })}
                className="group inline-flex items-center gap-2.5 px-7 py-3 rounded-full bg-[#0c1836] hover:bg-[#172b5c] text-white dark:bg-white dark:hover:bg-sky-100 dark:text-[#0c1836] font-body font-bold !text-[14px] shadow-[0_14px_30px_-8px_rgba(12,24,54,0.35)] transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
              >
                <span>
                  {th.orderNow || (isRTL ? 'شروع این پروژه' : 'Start Project')}
                </span>
                <ActionArrow
                  size={16}
                  className="transition-transform duration-300 group-hover:-translate-y-0.5"
                />
              </button>

              <button
                type="button"
                onClick={handleScrollDown}
                aria-label={
                  th.exploreDetails ||
                  (isRTL ? 'مشاهده جزئیات' : 'Explore Details')
                }
                className="alpha-glass-control inline-flex items-center gap-1.5 px-5 py-3 rounded-full !bg-white/90 hover:!bg-[#0c1836] text-[#0c1836] hover:text-white !border !border-[#0c1836]/25 hover:!border-[#0c1836] dark:!bg-white/[0.06] dark:hover:!bg-white dark:text-white dark:hover:text-[#0c1836] dark:!border-white/20 dark:hover:!border-white font-body font-semibold !text-[13px] transition-all duration-300 cursor-pointer"
              >
                <span>
                  {th.exploreDetails || (isRTL ? 'جزئیات' : 'Details')}
                </span>
                <ChevronDown size={15} />
              </button>
            </div>
          </div>

          {/* شمارنده و کنترل‌های مینیمال قبلی/بعدی */}
          <div className="flex items-center justify-between lg:justify-end gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                aria-label={isRTL ? 'خدمت قبلی' : 'Previous service'}
                className="alpha-glass-control w-10 h-10 rounded-full bg-white/80 hover:!bg-[#0c1836] text-[#0c1836] hover:text-white !border !border-[#0c1836]/20 hover:!border-[#0c1836] dark:bg-white/[0.06] dark:hover:!bg-white dark:text-white dark:hover:text-[#0c1836] dark:!border-white/15 dark:hover:!border-white flex items-center justify-center transition-all duration-300 cursor-pointer active:scale-95"
              >
                <PrevIcon size={17} />
              </button>
              <button
                type="button"
                onClick={() => handleStep(1)}
                aria-label={isRTL ? 'خدمت بعدی' : 'Next service'}
                className="alpha-glass-control w-10 h-10 rounded-full bg-white/80 hover:!bg-[#0c1836] text-[#0c1836] hover:text-white !border !border-[#0c1836]/20 hover:!border-[#0c1836] dark:bg-white/[0.06] dark:hover:!bg-white dark:text-white dark:hover:text-[#0c1836] dark:!border-white/15 dark:hover:!border-white flex items-center justify-center transition-all duration-300 cursor-pointer active:scale-95"
              >
                <NextIcon size={17} />
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="font-body !text-[13px] font-bold tracking-[0.2em] text-[#0c1836] dark:text-sky-300">
                {String(activeIndex + 1).padStart(2, '0')}
              </span>
              <span className="w-8 h-[1px] bg-[#0c1836]/25 dark:bg-white/25" />
              <span className="font-body !text-[12px] font-medium tracking-[0.18em] text-[#0c1836]/55 dark:text-white/45">
                {String(services.length).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}