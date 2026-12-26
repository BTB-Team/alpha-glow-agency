import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  ArrowLeft,
  Globe,
  PenTool,
  Printer,
  Sparkles,
  Layers,
} from 'lucide-react';
import HexBackground from '../HexBackground';
import db from '../../../db.json';
import fa from '../../locales/fa.json';
import en from '../../locales/en.json';

function ServiceMinimalIcon({ type }) {
  const iconProps = { size: 30, strokeWidth: 1.5 };

  switch (type) {
    case 'code-window':
      return <Globe {...iconProps} />;
    case 'pen-bezier':
      return <PenTool {...iconProps} />;
    case 'printer':
      return <Printer {...iconProps} />;
    case 'alpha-logo':
      return <Sparkles {...iconProps} />;
    default:
      return <Layers {...iconProps} />;
  }
}

function ServiceGlassCard({ service, currentLang }) {
  const [tilt, setTilt] = useState({
    rotateX: 0,
    rotateY: 0,
    active: false,
  });

  const title = service.title?.[currentLang] || service.title?.en || '';

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // فعال‌سازی نور شیشه‌ای دنبال‌کننده موس
    e.currentTarget.style.setProperty('--mx', `${x}px`);
    e.currentTarget.style.setProperty('--my', `${y}px`);

    const nx = x / rect.width - 0.5;
    const ny = y / rect.height - 0.5;
    const maxTilt = 14;

    setTilt({
      rotateX: -ny * maxTilt,
      rotateY: nx * maxTilt,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({
      rotateX: 0,
      rotateY: 0,
      active: false,
    });
  };

  return (
    <div className="[perspective:1000px]">
      <Link
        to={`/${currentLang}/services?category=${service.slug}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: tilt.active
            ? `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) scale3d(0.99, 0.99, 0.99)`
            : 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
          transition: tilt.active
            ? 'transform 0.12s ease-out, border-color 0.3s ease, background-color 0.3s ease'
            : 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.3s ease, background-color 0.3s ease',
          transformStyle: 'preserve-3d',
        }}
        className="alpha-glass-control !rounded-[28px] group relative overflow-hidden p-8 sm:p-10 flex flex-col items-center justify-center text-center gap-6 min-h-[220px] sm:min-h-[250px] bg-white/[0.07] hover:bg-white/[0.13] backdrop-blur-md border border-white/25 hover:border-white/50 shadow-[0_12px_30px_rgba(0,0,0,0.25)] will-change-transform"
      >
        {/* آیکون مینیمال با عمق سه‌بعدی */}
        <div
          style={{ transform: 'translateZ(26px)' }}
          className="relative z-10 w-16 h-16 rounded-2xl border border-white/20 bg-white/[0.07] flex items-center justify-center text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.35)] transition-all duration-300 group-hover:bg-white group-hover:text-[#0f204b]"
        >
          <ServiceMinimalIcon type={service.icon} />
        </div>

        {/* نام خدمت با عمق سه‌بعدی */}
        <h3
          style={{ transform: 'translateZ(18px)' }}
          className="relative z-10 text-xl sm:text-2xl font-bold text-white tracking-tight"
        >
          {title}
        </h3>
      </Link>
    </div>
  );
}

export default function HomeServices() {
  const { lang } = useParams();
  const currentLang = lang === 'fa' ? 'fa' : 'en';
  const isRTL = currentLang === 'fa';
  const t = currentLang === 'en' ? en : fa;
  const ts = t.homeServices || {};

  const services = db?.services?.slice(0, 4) || [];
  const ArrowDir = isRTL ? ArrowLeft : ArrowRight;

  return (
    <section
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative w-full py-20 sm:py-24 lg:py-28 overflow-hidden bg-[#0f204b] dark:bg-alpha-darker text-white transition-colors duration-500"
    >
      {/* پس‌زمینه شش‌ضلعی تعاملی (پشت کارت‌ها) */}
      <HexBackground alwaysDark/>

      {/* هاله نوری ملایم و صرفاً سرمه‌ای در پس‌زمینه */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[760px] h-[420px] rounded-full bg-[#213668]/70 dark:bg-[#213668]/35 blur-[140px]"
      />

      {/* خطوط جداکننده ظریف بالا و پایین سکشن */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-white/15 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-white/15 to-transparent"
      />

      <div className="w-full max-w-7xl mx-auto px-5 sm:px-8 md:px-12 relative z-10">
        {/* هدر سکشن */}
        <div className="flex flex-col items-center text-center mb-12 sm:mb-16">
          {ts.badge && (
            <div className="flex items-center gap-4 mb-3">
              <span
                aria-hidden="true"
                className="w-12 md:w-20 h-[1.5px] bg-gradient-to-r from-transparent via-blue-500 to-sky-400"
              />
              <span
                className={`text-xs md:text-sm font-bold uppercase text-sky-300 font-body ${
                  isRTL ? 'tracking-[0.12em]' : 'tracking-[0.28em]'
                }`}
              >
                {ts.badge}
              </span>
              <span
                aria-hidden="true"
                className="w-12 md:w-20 h-[1.5px] bg-gradient-to-l from-transparent via-blue-500 to-sky-400"
              />
            </div>
          )}

          {(ts.titlePart1 || ts.titleHighlight) && (
            <h2 className="text-3xl sm:text-5xl md:text-6xl font-black font-heading tracking-tight text-white mb-3 md:mb-4">
              {ts.titlePart1 && <span>{ts.titlePart1} </span>}
              {ts.titleHighlight && (
                <span className="bg-gradient-to-br from-white via-sky-200 to-sky-400 bg-clip-text text-transparent">
                  {ts.titleHighlight}
                </span>
              )}
            </h2>
          )}

          {ts.subtitle && (
            <p className="text-sm sm:text-base md:text-xl text-white/70 font-body max-w-2xl">
              {ts.subtitle}
            </p>
          )}
        </div>

        {/* گرید ۴ کارت شیشه‌ای مینیمال */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          {services.map((service) => (
            <ServiceGlassCard
              key={service.id}
              service={service}
              currentLang={currentLang}
            />
          ))}
        </div>

        {/* دکمه شیشه‌ای مشاهده همه خدمات */}
        {ts.ctaAll && (
          <div className="mt-12 sm:mt-14 flex justify-center">
            <Link
              to={`/${currentLang}/services`}
              className="alpha-glass-control group inline-flex items-center gap-3 px-8 py-3.5 rounded-full text-xs sm:text-sm md:text-base font-bold font-body text-white bg-white/[0.07] hover:bg-white/[0.15] backdrop-blur-md border border-white/25 hover:border-white/50 transition-all duration-300 hover:scale-[1.03] shadow-[0_12px_30px_rgba(0,0,0,0.25)]"
            >
              <span>{ts.ctaAll}</span>
              <ArrowDir
                size={17}
                className="transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
              />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}