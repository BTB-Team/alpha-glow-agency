import { Link, useParams } from 'react-router-dom';
import { ArrowUpLeft, ArrowUpRight, PhoneCall } from 'lucide-react';
import { useStore } from '../store/useStore';
import fa from '../locales/fa.json';
import en from '../locales/en.json';

const DEFAULT_CTA_BG =
  'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1920&q=80';

export default function BrandStoryCTA({
  bgImage = DEFAULT_CTA_BG,
  onOrderClick,
  contactPath,
  className = '',
}) {
  const { lang } = useParams();
  const currentLang = lang === 'fa' ? 'fa' : 'en';
  const isRTL = currentLang === 'fa';
  const t = currentLang === 'en' ? en : fa;
  const tc = t.brandStoryCta || {};

  const openProjectModal = useStore((state) => state.openProjectModal);
  const ActionArrow = isRTL ? ArrowUpLeft : ArrowUpRight;

  const resolvedContactPath = contactPath || `/${currentLang}/contact`;

  const handleOrder = () => {
    if (onOrderClick) {
      onOrderClick();
    } else if (openProjectModal) {
      openProjectModal();
    } else {
      window.dispatchEvent(new CustomEvent('open-project-modal'));
    }
  };

  return (
    <section
      dir={isRTL ? 'rtl' : 'ltr'}
      className={`relative w-full overflow-hidden py-24 sm:py-28 md:py-36 border-t border-slate-200 dark:border-slate-800 ${className}`}
    >
      <img
        src={bgImage}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover object-center scale-105"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-blue-950/90 via-blue-950/82 to-slate-950/95 dark:from-[#030712]/92 dark:via-slate-950/85 dark:to-[#030712]/96"
      />

      <div
        aria-hidden="true"
        className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-sky-400/50 to-transparent"
      />

      <div className="container-custom relative z-10 px-4 sm:px-6 flex flex-col items-center text-center">
        <div className="flex items-center gap-4 mb-5">
          <span className="w-12 md:w-16 h-[1.5px] bg-gradient-to-r from-transparent via-blue-400 to-sky-400" />
          <span
            className={`text-xs md:text-sm font-bold uppercase text-sky-300 font-body ${
              isRTL ? 'tracking-[0.12em]' : 'tracking-[0.28em]'
            }`}
          >
            {tc.badge || (isRTL ? 'شروع گفتگو' : 'START THE CONVERSATION')}
          </span>
          <span className="w-12 md:w-16 h-[1.5px] bg-gradient-to-l from-transparent via-blue-400 to-sky-400" />
        </div>

        <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black font-heading tracking-tight text-white mb-5 max-w-4xl leading-tight">
          <span className="block">
            {tc.titleLine1 || (isRTL ? 'هر برندی داستانی دارد.' : 'Every brand has a story.')}
          </span>
          <span className="block mt-1.5 text-sky-300">
            {tc.titleLine2 || (isRTL ? 'داستان شما چیست؟' : "What's yours?")}
          </span>
        </h2>

        <p className="font-body text-slate-200/90 dark:text-slate-300 text-sm sm:text-base md:text-lg max-w-2xl mb-10 leading-relaxed">
          {tc.subtitle ||
            (isRTL
              ? 'یک تماس رایگان ۳۰ دقیقه‌ای رزرو کنید تا با پرسش‌های کلیدی که واقعاً اهمیت دارند شروع کنیم.'
              : "Book a free 30-minute call, and we'll start with the questions that matter.")}
        </p>

        {/* دکمه‌های اقدام */}
        <div className="flex flex-wrap items-center justify-center gap-3.5 sm:gap-4">
          {/* دکمه ۱: ثبت سفارش (اتصال به مودال فرم) */}
          <button
            type="button"
            onClick={handleOrder}
            className="alpha-glass-control group inline-flex items-center gap-2.5 px-8 py-4 rounded-full text-white font-body font-bold text-sm sm:text-base bg-white/15 hover:bg-white/25 !border !border-white/35 hover:!border-white/65 shadow-[0_0_24px_rgba(255,255,255,0.14),0_12px_32px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.35)] hover:shadow-[0_0_28px_rgba(56,189,248,0.28),0_14px_34px_rgba(0,0,0,0.5)] backdrop-blur-xl transition-all duration-300 hover:scale-[1.03] hover:-translate-y-0.5 cursor-pointer"
          >
            <span>{tc.orderButton || (isRTL ? 'ثبت سفارش' : 'Start a Project')}</span>
            <ActionArrow
              size={18}
              className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
            />
          </button>

          {/* دکمه ۲: رزرو تماس (اتصال به صفحه تماس) */}
          <Link
            to={resolvedContactPath}
            className="alpha-glass-control group inline-flex items-center gap-2.5 px-8 py-4 rounded-full text-white font-body font-bold text-sm sm:text-base bg-white/[0.08] hover:bg-white/[0.18] !border !border-white/25 hover:!border-white/55 shadow-[0_0_18px_rgba(255,255,255,0.08),0_10px_28px_rgba(0,0,0,0.35),inset_0_1px_1px_rgba(255,255,255,0.22)] hover:shadow-[0_0_24px_rgba(56,189,248,0.22),0_14px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl transition-all duration-300 hover:scale-[1.03] hover:-translate-y-0.5"
          >
            <PhoneCall
              size={17}
              className="text-sky-300 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110"
            />
            <span>{tc.callButton || (isRTL ? 'رزرو تماس رایگان' : 'Book a call')}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}