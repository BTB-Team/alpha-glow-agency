import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import { useStore } from '../../store/useStore';
import fa from '../../locales/fa.json';
import en from '../../locales/en.json';

export default function HomeAbout() {
  const { lang } = useParams();
  const { theme } = useStore();
  const currentLang = lang === 'fa' ? 'fa' : 'en';
  const isRTL = currentLang === 'fa';
  const t = currentLang === 'en' ? en : fa;

  const isDark = theme === 'dark';
  const content = t.homeAbout || {};
  const ArrowDir = isRTL ? ArrowLeft : ArrowRight;

  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const isDarkRef = useRef(isDark);
  const mouseRef = useRef({ x: 0, y: 0, active: false });

  isDarkRef.current = isDark;

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = null;
    let width = 0;
    let height = 0;
    let tiles = [];
    const startTime = performance.now();

    const R = 44;
    const GAP = 1.3;
    const tileRadius = R - GAP;
    const hexW = Math.sqrt(3) * R;
    const rowStep = 1.5 * R;

    const buildGrid = () => {
      const rect = section.getBoundingClientRect();
      width = rect.width;
      height = rect.height;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = Math.ceil(width / hexW) + 2;
      const rows = Math.ceil(height / rowStep) + 2;

      tiles = [];
      for (let row = -1; row < rows; row++) {
        for (let col = -1; col < cols; col++) {
          const cx = col * hexW + (row % 2 !== 0 ? hexW / 2 : 0);
          const cy = row * rowStep;
          tiles.push({ cx, cy });
        }
      }
    };

    const drawHexagon = (cx, cy, radius) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 2;
        const px = cx + radius * Math.cos(angle);
        const py = cy + radius * Math.sin(angle);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    const render = (now) => {
      const elapsed = now - startTime;
      const dark = isDarkRef.current;

      // ۱. پس‌زمینه پایه زیر درزها
      ctx.fillStyle = dark ? '#061333' : '#08122b';
      ctx.fillRect(0, 0, width, height);

      // ۲. انیمیشن تنفس نوری مرکزی (سیکل ۳ ثانیه‌ای)
      const breathe = 0.5 + 0.5 * Math.sin((elapsed / 3000) * Math.PI * 2);
      const breatheRadius = Math.min(width, height) * (0.48 + breathe * 0.18);
      const centerGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        0,
        width * 0.5,
        height * 0.5,
        breatheRadius
      );

      centerGrad.addColorStop(0, `rgba(255, 255, 255, ${0.5 + breathe * 0.4})`);
      centerGrad.addColorStop(0.42, `rgba(148, 178, 235, ${0.22 + breathe * 0.25})`);
      centerGrad.addColorStop(1, 'rgba(11, 29, 69, 0)');
      ctx.fillStyle = centerGrad;
      ctx.fillRect(0, 0, width, height);

      // ۳. نور تعاملی دنبال‌کننده کرسر موس
      if (mouseRef.current.active) {
        const { x, y } = mouseRef.current;
        const mouseGrad = ctx.createRadialGradient(x, y, 0, x, y, 270);
        mouseGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        mouseGrad.addColorStop(0.4, 'rgba(148, 178, 235, 0.5)');
        mouseGrad.addColorStop(1, 'rgba(11, 29, 69, 0)');
        ctx.fillStyle = mouseGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // ۴. رسم تمام کاشی‌های شش‌ضلعی به‌صورت ثابت و یکدست
      ctx.fillStyle = dark ? '#0b1d45' : '#0f204a';
      for (let i = 0; i < tiles.length; i++) {
        const tile = tiles[i];
        drawHexagon(tile.cx, tile.cy, tileRadius);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    buildGrid();
    rafId = requestAnimationFrame(render);

    const resizeObserver = new ResizeObserver(() => buildGrid());
    resizeObserver.observe(section);
    window.addEventListener('resize', buildGrid);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', buildGrid);
    };
  }, []);

  const handleMouseMove = (e) => {
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    };
  };

  const handleMouseLeave = () => {
    mouseRef.current.active = false;
  };

  return (
    <section
      ref={sectionRef}
      dir={isRTL ? 'rtl' : 'ltr'}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full py-24 md:py-32 overflow-hidden select-none transition-colors duration-500 bg-[#0f204a] dark:bg-alpha-dark text-white border-t border-white/10"
    >
      {/* بوم شش‌ضلعی‌ها + تنفس نوری مرکزی + نور زیر موس */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      />

      {/* سایه محیطی نرم اطراف لبه‌ها */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse 78% 72% at 50% 50%, transparent 34%, rgba(11, 29, 69, 0.85) 100%)'
            : 'radial-gradient(ellipse 78% 72% at 50% 50%, transparent 34%, rgba(15, 32, 74, 0.85) 100%)',
        }}
      />

      {/* هاله محوشدگی نرم دقیقاً پشت متن‌ها برای خوانایی ۱۰۰٪ */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse 56% 48% at 50% 50%, rgba(11, 29, 69, 0.82) 0%, rgba(11, 29, 69, 0.54) 48%, transparent 82%)'
            : 'radial-gradient(ellipse 56% 48% at 50% 50%, rgba(15, 32, 74, 0.82) 0%, rgba(15, 32, 74, 0.54) 48%, transparent 82%)',
        }}
      />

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