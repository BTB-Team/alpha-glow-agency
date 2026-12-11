import { useParams } from 'react-router-dom';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import { useStore } from '../store/useStore'; // اگر فایل داخل پوشه home است، مسیر را به ../../store/useStore تغییر بده
import db from '/db.json';

// باندل کردن خودکار تصاویر داخل src/assets/images توسط Vite برای گیت‌هاب پیجز
const assetImages = import.meta.glob(
  '/src/assets/images/**/*.{png,jpg,jpeg,webp,svg,avif}',
  { eager: true, import: 'default' }
);

export default function CorporateBanner({ onAction }) {
  const { lang } = useParams();
  const currentLang = lang === 'fa' ? 'fa' : 'en';
  const isRTL = currentLang === 'fa';
  const openProjectModal = useStore((state) => state.openProjectModal);

  const bannerData = db?.promotionalBanner;
  if (!bannerData) return null;

  const handleOpenModal = () => {
    if (onAction) {
      onAction();
    } else if (openProjectModal) {
      openProjectModal();
    } else {
      window.dispatchEvent(new CustomEvent('open-project-modal'));
    }
  };

  const getImageUrl = (path) => {
    if (!path) return '';
    if (path.startsWith('http')) return path;

    const cleanPath = path.replace(/^\/+/, '');
    const assetKey = `/src/assets/images/${cleanPath}`;

    if (assetImages[assetKey]) {
      return assetImages[assetKey];
    }

    return `${import.meta.env.BASE_URL}${cleanPath}`;
  };

  const mainImageSrc = getImageUrl(bannerData.image || bannerData.mainImage);
  const floatImageSrc = getImageUrl(bannerData.floatImage);

  const title = bannerData.title?.[currentLang] || bannerData.title?.en;
  const subtitle = bannerData.subtitle?.[currentLang] || bannerData.subtitle?.en;
  const buttonText = bannerData.buttonText?.[currentLang] || bannerData.buttonText?.en;
  const ArrowDir = isRTL ? ArrowLeft : ArrowRight;

  return (
    <section
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative w-full max-w-[1440px] mx-auto my-20 px-4 sm:px-6 lg:px-8"
    >
      <div className="relative rounded-[32px] overflow-hidden bg-gradient-to-br from-[#0c1836] via-[#13285c] to-[#0c1836] dark:from-[#030712] dark:via-[#07122e] dark:to-[#030712] text-white border border-white/15 shadow-[0_24px_60px_-15px_rgba(12,24,54,0.35)] dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.65)] min-h-[380px] md:min-h-[420px] flex items-center transition-colors duration-500">
        {/* هاله‌های نوری ملایم و هماهنگ با پس‌زمینه تیره */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none overflow-hidden z-0"
        >
          <div className="absolute -bottom-24 -left-20 w-[560px] h-[300px] bg-[#213668]/70 dark:bg-[#213668]/45 rounded-full blur-[90px] transform rotate-12" />
          <div className="absolute -top-24 -right-16 w-[420px] h-[260px] bg-sky-400/12 dark:bg-sky-400/10 rounded-full blur-[110px]" />
        </div>

        <div className="relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center px-8 md:px-16 py-12">
          <div className="lg:col-span-7 flex flex-col items-start text-start">
            <span
              className={`text-xs md:text-sm font-bold uppercase text-sky-300 font-body mb-3 ${
                isRTL ? 'tracking-[0.12em]' : 'tracking-[0.28em]'
              }`}
            >
              {isRTL ? 'بنر شرکتی الفا گلو' : 'CORPORATE BANNER'}
            </span>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black font-heading tracking-tight text-white mb-4 leading-tight">
              {title}
            </h2>

            <p className="font-body text-white/80 text-sm md:text-base leading-relaxed max-w-xl mb-8">
              {subtitle}
            </p>

            <button
              type="button"
              onClick={handleOpenModal}
              className="alpha-glass-control group inline-flex items-center gap-2.5 px-7 py-3 rounded-full bg-white/12 hover:!bg-white text-white hover:text-[#0c1836] !border !border-white/30 hover:!border-white font-body font-bold text-xs sm:text-sm backdrop-blur-xl shadow-[0_12px_30px_rgba(0,0,0,0.3)] hover:scale-[1.03] active:scale-[0.98] transition-all duration-300 cursor-pointer"
            >
              <span>{buttonText}</span>
              <ArrowDir
                size={16}
                className="transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
              />
            </button>
          </div>

          <div className="lg:col-span-5 relative flex items-center justify-center lg:justify-end">
            <div className="relative w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-2 border-white/25 bg-white/10 backdrop-blur-md shadow-2xl overflow-hidden flex items-center justify-center p-3">
                {mainImageSrc && (
                  <img
                    src={mainImageSrc}
                    alt={title}
                    className="w-full h-full object-cover rounded-full transition-all duration-700 hover:scale-105"
                  />
                )}
              </div>

              <div className="absolute -top-4 right-4 w-24 h-24 sm:w-28 sm:h-28 rounded-full border-2 border-white/35 bg-[#0c1836] shadow-xl flex items-center justify-center overflow-hidden p-1.5 animate-bounce duration-1000">
                {floatImageSrc ? (
                  <img
                    src={floatImageSrc}
                    alt="Alpha Glow Badge"
                    className="w-full h-full object-cover rounded-full"
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-[#13285c] flex items-center justify-center text-white font-heading font-bold text-xs">
                    Alpha Glow
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}