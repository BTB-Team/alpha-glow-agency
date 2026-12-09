import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useStore } from '../../store/useStore';
// import Header from '../Header';
import fa from '../../locales/fa.json';
import en from '../../locales/en.json';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;

export default function Hero() {
  const { lang } = useParams();
  const { theme, openProjectModal, isAppReady } = useStore();
  const currentLang = lang === 'fa' ? 'fa' : 'en';
  const isRTL = currentLang === 'fa';
  const t = currentLang === 'en' ? en : fa;

  const isDark = theme === 'dark';
  const ArrowDir = isRTL ? ArrowLeft : ArrowRight;

  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const isDarkRef = useRef(isDark);
  const isRTLRef = useRef(isRTL);
  const mouseRef = useRef({ x: 0, y: 0, active: false });

  isDarkRef.current = isDark;
  isRTLRef.current = isRTL;

  useEffect(() => {
    if (!isAppReady) return;
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const ctx = canvas.getContext('2d');
    let rafId = null;
    let width = 0;
    let height = 0;
    let tiles = [];
    const startTime = performance.now();

    // ابعاد شش‌ضلعی‌ها با درز مویی و ظریف (~1.3px)
    const R = 44;
    const GAP = 1.3;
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

          // تولید عدد شبه‌تصادفی ثابت برای هر کاشی
          const hash1 = Math.abs(Math.sin(row * 12.9898 + col * 78.233) * 43758.5453) % 1;
          const hash2 = Math.abs(Math.sin(row * 39.346 + col * 11.135) * 24634.6345) % 1;

          // موج نامتقارن و ارگانیک (شبیه موج روی آب از یک سمت)
          const dirX = isRTLRef.current ? width - cx : cx;
          const waveFront =
            dirX / Math.max(width, 1) +
            Math.sin((cy / Math.max(height, 1)) * Math.PI * 1.8) * 0.16;

          const baseDelay = Math.max(0, waveFront) * 1850;
          const organicJitter = hash1 * 720;

          // حدود ۴۰٪ کاشی‌ها هنگام ساخته شدن دور می‌خورند (۶۰ درجه)
          const shouldRotate = hash2 > 0.58;
          const startAngle = shouldRotate
            ? (hash1 > 0.5 ? 1 : -1) * (Math.PI / 3)
            : 0;

          tiles.push({
            cx,
            cy,
            delay: baseDelay + organicJitter,
            startAngle,
            peakLift: 10 + hash2 * 10, // شدت بالا آمدن موج برای این کاشی
          });
        }
      }
    };

    const getHexVertices = (cx, cy, radius, rotation = 0) => {
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 2 + rotation;
        pts.push({
          x: cx + radius * Math.cos(angle),
          y: cy + radius * Math.sin(angle),
        });
      }
      return pts;
    };

    const drawPolygon = (pts) => {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.closePath();
    };

    const render = (now) => {
      const elapsed = now - startTime;
      const dark = isDarkRef.current;

      // ۱. پس‌زمینه پایه زیر درزها
      ctx.fillStyle = dark ? '#040a1a' : '#eaf0fa';
      ctx.fillRect(0, 0, width, height);

      // ۲. انیمیشن تنفس نوری مرکزی (سیکل ۳ ثانیه‌ای زنده)
      const breathe = 0.5 + 0.5 * Math.sin((elapsed / 3000) * Math.PI * 2);
      const breatheRadius = Math.min(width, height) * (0.42 + breathe * 0.18);
      const centerGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.48,
        0,
        width * 0.5,
        height * 0.48,
        breatheRadius
      );

      if (dark) {
        centerGrad.addColorStop(0, `rgba(255, 255, 255, ${0.55 + breathe * 0.45})`);
        centerGrad.addColorStop(0.42, `rgba(148, 178, 235, ${0.22 + breathe * 0.28})`);
        centerGrad.addColorStop(1, 'rgba(7, 18, 46, 0)');
      } else {
        centerGrad.addColorStop(0, `rgba(12, 24, 54, ${0.55 + breathe * 0.4})`);
        centerGrad.addColorStop(0.45, `rgba(33, 54, 104, ${0.18 + breathe * 0.22})`);
        centerGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      }
      ctx.fillStyle = centerGrad;
      ctx.fillRect(0, 0, width, height);

      // ۳. نور تعاملی دنبال‌کننده کرسر
      if (mouseRef.current.active) {
        const { x, y } = mouseRef.current;
        const mouseGrad = ctx.createRadialGradient(x, y, 0, x, y, 270);
        if (dark) {
          mouseGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
          mouseGrad.addColorStop(0.4, 'rgba(148, 178, 235, 0.48)');
          mouseGrad.addColorStop(1, 'rgba(7, 18, 46, 0)');
        } else {
          mouseGrad.addColorStop(0, 'rgba(12, 24, 54, 0.95)');
          mouseGrad.addColorStop(0.4, 'rgba(33, 54, 104, 0.4)');
          mouseGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        }
        ctx.fillStyle = mouseGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // زمان‌بندی آرام‌تر و سینمایی برای ساخت و نشستن موج
      const riseDur = 920;
      const settleDur = 1150;
      const totalDur = riseDur + settleDur;
      const tileRadius = R - GAP;

      const settledTiles = [];
      const activeTiles = [];

      // ۴. محاسبه وضعیت هر کاشی + پخش نور قوی در درزهای بخش در حال ساخت
      for (let i = 0; i < tiles.length; i++) {
        const tile = tiles[i];
        const localT = elapsed - tile.delay;
        if (localT <= 0) continue;

        if (localT >= totalDur) {
          settledTiles.push(tile);
          continue;
        }

        let scale = 1;
        let lift = 0;
        let rotation = 0;
        let waveIntensity = 0;

        if (localT < riseDur) {
          // مرحله ۱: بالا آمدن موج، چرخش و نزدیک شدن به چشم کاربر
          const p = easeOutCubic(localT / riseDur);
          waveIntensity = Math.sin(p * (Math.PI / 2));
          scale = 0.08 + 1.04 * p; // تا 1.12 بزرگ می‌شود (حس نزدیک شدن)
          lift = tile.peakLift * p;
          rotation = tile.startAngle * (1 - p);
        } else {
          // مرحله ۲: نشستن آرام موج و تخت شدن کامل
          const p = easeInOutSine((localT - riseDur) / settleDur);
          waveIntensity = 1 - p;
          scale = 1.12 - 0.12 * p;
          lift = tile.peakLift * (1 - p);
          rotation = 0;
        }

        // نور بسیار واضح زیر درزهای کاشی‌هایی که در حال ساخته شدن هستند
        if (waveIntensity > 0.04) {
          const glowR = R * (1.85 + waveIntensity * 0.7);
          const seamGrad = ctx.createRadialGradient(
            tile.cx,
            tile.cy,
            0,
            tile.cx,
            tile.cy,
            glowR
          );
          if (dark) {
            seamGrad.addColorStop(0, `rgba(255, 255, 255, ${0.95 * waveIntensity})`);
            seamGrad.addColorStop(0.5, `rgba(148, 178, 235, ${0.45 * waveIntensity})`);
            seamGrad.addColorStop(1, 'rgba(7, 18, 46, 0)');
          } else {
            seamGrad.addColorStop(0, `rgba(12, 24, 54, ${0.92 * waveIntensity})`);
            seamGrad.addColorStop(0.5, `rgba(33, 54, 104, ${0.38 * waveIntensity})`);
            seamGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          }
          ctx.fillStyle = seamGrad;
          ctx.beginPath();
          ctx.arc(tile.cx, tile.cy, glowR, 0, Math.PI * 2);
          ctx.fill();
        }

        activeTiles.push({ tile, scale, lift, rotation, waveIntensity });
      }

      const flatFill = dark ? '#07122e' : '#ffffff';

      // ۵. رسم کاشی‌های کاملاً نشسته و تخت (یکدست و بدون لایه اضافه)
      ctx.fillStyle = flatFill;
      for (let i = 0; i < settledTiles.length; i++) {
        const tile = settledTiles[i];
        drawPolygon(getHexVertices(tile.cx, tile.cy, tileRadius, 0));
        ctx.fill();
      }

      // ۶. رسم کاشی‌های در حال موج و ساخت (مرتب‌شده بر اساس ارتفاع تا روی بقیه قرار بگیرند)
      activeTiles.sort((a, b) => a.lift - b.lift);

      for (let i = 0; i < activeTiles.length; i++) {
        const { tile, scale, lift, rotation, waveIntensity } = activeTiles[i];
        const pts = getHexVertices(tile.cx, tile.cy - lift * 0.55, tileRadius * scale, rotation);

        ctx.save();
        // سایه عمق‌دار سه‌بعدی (بدون رسم لایه دوتایی زیر کاشی)
        ctx.shadowColor = dark
          ? `rgba(2, 6, 18, ${0.85 * waveIntensity})`
          : `rgba(12, 24, 54, ${0.28 * waveIntensity})`;
        ctx.shadowBlur = 18 * waveIntensity;
        ctx.shadowOffsetY = lift * 0.85;

        drawPolygon(pts);
        ctx.fillStyle = flatFill;
        ctx.fill();

        // درخشش واضح روی لبه کاشی فقط در حین ساخته شدن
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = dark
          ? `rgba(255, 255, 255, ${0.75 * waveIntensity})`
          : `rgba(22, 40, 84, ${0.55 * waveIntensity})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();

        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    buildGrid();
    rafId = requestAnimationFrame(render);

    const handleResize = () => buildGrid();
    window.addEventListener('resize', handleResize);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [isAppReady]);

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

  const eyebrowText =
    t.hero?.eyebrow || (isRTL ? 'الفا گلو' : 'ALPHA GLOW');

  const badgeText =
    t.hero?.badge ||
    (isRTL
      ? ''
      : '');

  const titlePart1 =
    t.hero?.titlePart1 || (isRTL ? 'محل درخشش' : 'Where Brands');
  const titleHighlight =
    t.hero?.titleHighlight || (isRTL ? 'برند ها' : 'Start to Glow.');

  const subtitleText =
    t.hero?.subtitle ||
    (isRTL
      ? 'ما ایده‌ها را به برندهای قدرتمند، طراحی‌های ماندگار و تجربه‌های دیجیتالی تأثیرگذار تبدیل می‌کنیم.'
      : 'We turn ideas into powerful brands, timeless designs, and digital experiences that make an impact.');

  const primaryCta = t.hero?.ctaPrimary || (isRTL ? 'شروع پروژه' : 'Start a Project');
  const secondaryCta = t.hero?.ctaSecondary || (isRTL ? 'مشاهده خدمات' : 'Explore Services');

  const servicesList = isRTL
    ? ['وبسایت', 'برندینگ', 'گرافیک', 'چاپ']
    : ['Website', 'Branding', 'Graphic', 'Print'];

  return (
    <section
      ref={sectionRef}
      dir={isRTL ? 'rtl' : 'ltr'}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full min-h-[100svh] flex flex-col justify-between overflow-hidden bg-[#f4f7fc] dark:bg-[#050c20] text-[#0c1836] dark:text-white transition-colors duration-500"
    >
      {/* بوم انیمیشن موج نامتقارن ساخت شش‌ضلعی‌ها + تنفس نوری */}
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
            ? 'radial-gradient(ellipse 78% 72% at 50% 48%, transparent 34%, rgba(5, 12, 32, 0.85) 100%)'
            : 'radial-gradient(ellipse 78% 72% at 50% 48%, transparent 38%, rgba(244, 247, 252, 0.82) 100%)',
        }}
      />

      {/* هاله محوشدگی نرم دقیقاً پشت متن‌ها برای خوانایی ۱۰۰٪ */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse 52% 42% at 50% 48%, rgba(7, 18, 46, 0.84) 0%, rgba(7, 18, 46, 0.56) 48%, transparent 82%)'
            : 'radial-gradient(ellipse 52% 42% at 50% 48%, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0.65) 48%, transparent 82%)',
        }}
      />

      {/* گرادیان سرمه‌ای بالای صفحه (فقط لایت‌مود) برای خوانایی کامل هدر شیشه‌ای سفید */}
      <div
        aria-hidden="true"
        className="dark:hidden pointer-events-none absolute inset-x-0 top-0 h-32 sm:h-36 md:h-40 z-[3]"
        style={{
          background:
            'linear-gradient(180deg, rgba(12, 24, 54, 0.92) 0%, rgba(22, 40, 84, 0.58) 46%, rgba(33, 54, 104, 0.16) 76%, rgba(33, 54, 104, 0) 100%)',
        }}
      />

      {/* اگر در Layout هدر نداری، خط زیر را از کامنت درآور */}
      {/* <Header /> */}

      {/* محتوای مرکزی هیرو */}
      <div className="relative z-10 w-full max-w-5xl mx-auto flex-1 flex flex-col items-center justify-center text-center px-5 sm:px-8 md:px-12 pt-32 sm:pt-36 md:pt-40 pb-12">
        {/* ردیف ۱: خط گرادیانی + نام برند */}
        <div className="flex items-center justify-center gap-3.5 sm:gap-4 mb-3">
          <span
            aria-hidden="true"
            className="w-10 sm:w-14 h-[1.5px] bg-gradient-to-r from-transparent via-blue-500 to-sky-400"
          />
          <span
            className={`text-[11px] sm:text-xs md:text-sm font-bold uppercase text-blue-900 dark:text-sky-300 font-body ${
              isRTL ? 'tracking-[0.12em]' : 'tracking-[0.28em]'
            }`}
          >
            {eyebrowText}
          </span>
          <span
            aria-hidden="true"
            className="w-10 sm:w-14 h-[1.5px] bg-gradient-to-l from-transparent via-blue-500 to-sky-400"
          />
        </div>

        {/* ردیف ۲: زیرتیتر بالایی */}
        <p
          className={`text-[11px] sm:text-xs md:text-[13px] font-semibold uppercase text-blue-600 dark:text-sky-400/90 font-body mb-4 ${
            isRTL ? 'tracking-normal' : 'tracking-[0.14em]'
          }`}
        >
          {badgeText}
        </p>

        {/* ردیف ۳: تیتر اصلی دو-تُنه */}
        <h1 className="text-4xl sm:text-6xl lg:text-[72px] font-black font-heading tracking-tight leading-[1.1] text-[#0c1836] dark:text-white mb-5 drop-shadow-[0_2px_18px_rgba(255,255,255,0.65)] dark:drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]">
          <span>{titlePart1} </span>
          <span className="bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-950 dark:from-white dark:via-sky-200 dark:to-sky-400 bg-clip-text text-transparent">
            {titleHighlight}
          </span>
        </h1>

        {/* ردیف ۴: توضیحات کوتاه */}
        <p className="max-w-2xl lg:max-w-none lg:whitespace-nowrap text-sm sm:text-base lg:text-lg text-[#172852] dark:text-white/85 font-medium font-body leading-relaxed mb-9">
          {subtitleText}
        </p>
        {/* دکمه‌های شیشه‌ای با باردر ظریف و نورانی تضمینی در لایت‌مود */}
        <div className="flex flex-wrap items-center justify-center gap-3.5 sm:gap-4">
            <button
            type="button"
            onClick={() => openProjectModal({})}
            className="alpha-glass-control group inline-flex items-center justify-center gap-2.5 px-7 sm:px-8 py-3.5 rounded-full font-bold font-body text-xs sm:text-base bg-white/80 hover:bg-white text-[#0c1836] !border !border-[#0c1836]/55 hover:!border-[#0c1836] ring-1 ring-[#213668]/20 shadow-[0_0_22px_rgba(12,24,54,0.22),0_8px_24px_rgba(12,24,54,0.12),inset_0_1px_2px_rgba(255,255,255,1)] dark:bg-white/15 dark:hover:bg-white/25 dark:text-white dark:!border-white/35 dark:hover:!border-white/65 dark:ring-white/15 dark:shadow-[0_0_24px_rgba(255,255,255,0.14),0_12px_32px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.35)] backdrop-blur-xl transition-all duration-300 hover:scale-[1.03] cursor-pointer"
          >
            <span>{primaryCta}</span>
            <ArrowDir
              size={17}
              className="transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
            />
          </button>

          <Link
            to={`/${currentLang}/services`}
            className="alpha-glass-control group inline-flex items-center justify-center gap-2 px-7 sm:px-8 py-3.5 rounded-full font-semibold font-body text-xs sm:text-base bg-white/60 hover:bg-white/90 text-[#0c1836] !border !border-[#0c1836]/45 hover:!border-[#0c1836]/85 ring-1 ring-[#213668]/15 shadow-[0_0_18px_rgba(12,24,54,0.18),0_6px_20px_rgba(12,24,54,0.08),inset_0_1px_2px_rgba(255,255,255,0.95)] dark:bg-white/[0.06] dark:hover:bg-white/[0.14] dark:text-white dark:!border-white/25 dark:hover:!border-white/55 dark:ring-white/10 dark:shadow-[0_0_18px_rgba(255,255,255,0.1),0_10px_28px_rgba(0,0,0,0.35),inset_0_1px_1px_rgba(255,255,255,0.22)] backdrop-blur-xl transition-all duration-300 hover:scale-[1.03]"
          >
            <span>{secondaryCta}</span>
            <ArrowDir
              size={17}
              className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
            />
          </Link>
        </div>
      </div>

      {/* نوار خدمات مینیمال در پایین هیرو */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 md:px-12 pb-6 sm:pb-8">
        <div className="pt-4 sm:pt-5 border-t border-[#0c1836]/20 dark:border-white/20 flex flex-wrap items-center justify-center gap-x-5 sm:gap-x-6 gap-y-2 text-xs sm:text-sm font-extrabold text-[#0c1836] dark:text-white font-body">
          {servicesList.map((item, idx) => (
            <div key={item} className="inline-flex items-center gap-5 sm:gap-6">
              {idx > 0 && (
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full bg-[#0c1836]/60 dark:bg-white/70"
                />
              )}
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}