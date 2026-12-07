// import { Link, useParams } from 'react-router-dom';
// import { useStore } from '../../store/useStore';
// import Header from '../Header';
// import fa from '../../locales/fa.json';
// import en from '../../locales/en.json';
// import { Sparkles, CheckCircle2 } from 'lucide-react';

// // ایمپورت ۸ تصویر اختصاصی هیرو با فرمت webp
// import heroDarkEn from '../../assets/images/home/hero-dark-en.webp';
// import heroLightEn from '../../assets/images/home/hero-light-en.webp';
// import heroDarkFa from '../../assets/images/home/hero-dark-fa.webp';
// import heroLightFa from '../../assets/images/home/hero-light-fa.webp';

// import heroMobileDarkEn from '../../assets/images/home/hero-mobile-dark-en.webp';
// import heroMobileLightEn from '../../assets/images/home/hero-mobile-light-en.webp';
// import heroMobileDarkFa from '../../assets/images/home/hero-mobile-dark-fa.webp';
// import heroMobileLightFa from '../../assets/images/home/hero-mobile-light-fa.webp';

// export default function Hero() {
//   const { lang } = useParams();
//   const { theme } = useStore();
//   const currentLang = lang === 'fa' ? 'fa' : 'en';
//   const isRTL = currentLang === 'fa';
//   const t = currentLang === 'en' ? en : fa;

//   // انتخاب تصویر دسکتاپ بر اساس زبان و تم
//   const getDesktopImage = () => {
//     if (isRTL) {
//       return theme === 'dark' ? heroDarkFa : heroLightFa;
//     } else {
//       return theme === 'dark' ? heroDarkEn : heroLightEn;
//     }
//   };

//   // انتخاب تصویر موبایل بر اساس زبان و تم
//   const getMobileImage = () => {
//     if (isRTL) {
//       return theme === 'dark' ? heroMobileDarkFa : heroMobileLightFa;
//     } else {
//       return theme === 'dark' ? heroMobileDarkEn : heroMobileLightEn;
//     }
//   };

//   return (
//     <section className="relative w-full h-screen flex flex-col justify-between overflow-hidden">
      
//       {/* پس‌زمینه سینمایی هیرو با ۸ تصویر اختصاصی */}
//       <div className="absolute inset-0 z-0 overflow-hidden">
//         <img
//           src={getDesktopImage()}
//           alt="Alpha Glow Agency Workspace Desktop"
//           className="hidden md:block w-full h-full object-cover object-center transition-transform duration-700"
//         />

//         <img
//           src={getMobileImage()}
//           alt="Alpha Glow Agency Workspace Mobile"
//           className="md:hidden w-full h-full object-cover object-center transition-transform duration-700"
//         />
        
//         {/* گرادیان هوشمند با وایب سرمه‌ای */}
//         <div 
//           className={`absolute inset-0 pointer-events-none transition-all duration-500 ${
//             isRTL 
//               ? 'bg-gradient-to-t from-slate-950/95 via-blue-950/60 to-transparent md:bg-gradient-to-l md:from-slate-950/90 md:via-blue-950/50 md:to-transparent' 
//               : 'bg-gradient-to-t from-slate-950/95 via-blue-950/60 to-transparent md:bg-gradient-to-r md:from-slate-950/90 md:via-blue-950/50 md:to-transparent'
//           }`} 
//         />
//       </div>

//       {/* هدر شناور در بالای صفحه */}
//       <Header />

//       {/* محتوای اصلی هیرو: پدینگ افقی یکسان با هدر (px-6 md:px-12) برای هماهنگی کامل تراز */}
//       <div className="w-full max-w-7xl mx-auto relative z-10 flex flex-col justify-center h-full pt-32 sm:pt-36 md:pt-28 px-6 md:px-12">
//         <div className="max-w-[310px] sm:max-w-md lg:max-w-2xl flex flex-col items-start text-start">
          
//           {/* برچسب بالا */}
//           <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full alpha-glass-control mb-3 md:mb-6 text-[11px] sm:text-sm font-semibold font-body text-white bg-blue-950/30 backdrop-blur-md border border-blue-400/30 shadow-sm">
//             <Sparkles size={14} className="text-blue-300" />
//             <span>{t.hero?.badge || (isRTL ? 'آژانس خلاق و دیجیتال مارکتینگ' : 'Creative & Digital Agency')}</span>
//           </div>

//           <h1 className="text-2xl sm:text-4xl lg:text-6xl font-black font-heading text-white leading-[1.15] tracking-tight mb-2.5 md:mb-6 drop-shadow-md">
//             {t.hero?.title || (isRTL ? 'محل درخشش برند ها' : 'Where Brands Start to Glow.')}
//           </h1>

//           {/* متن توضیحات با شکست خط کنترل‌شده در تبلت/موبایل از کلمه designs به بعد */}
//           <p className="text-xs sm:text-sm lg:text-xl text-slate-100 font-body leading-relaxed mb-4 md:mb-8 drop-shadow">
//             {isRTL ? (
//               'ما ایده‌ها را به برندهای قدرتمند، طراحی‌های خیره‌کننده و تجربه‌های دیجیتالی تأثیرگذار تبدیل می‌کنیم.'
//             ) : (
//               <>
//                 We turn ideas into powerful brands, stunning <span className="inline md:inline">designs,</span>
//                 <br className="hidden sm:inline md:hidden" /> and digital experiences that make an impact.
//               </>
//             )}
//           </p>

//           {/* دکمه اقدام */}
//           <div className="flex flex-wrap items-center gap-4">
//             <Link
//               to={`/${currentLang}/services`}
//               className="px-6 sm:px-7 py-3 sm:py-3.5 rounded-full alpha-glass-control text-white dark:text-white font-bold font-body text-xs sm:text-base bg-blue-900/30 dark:bg-blue-950/40 backdrop-blur-md border border-blue-400/30 hover:bg-blue-800/40 dark:hover:bg-blue-900/50 hover:border-blue-300 transition-all duration-300 shadow-sm"
//             >
//               {t.hero?.ctaSecondary || (isRTL ? 'مشاهده خدمات' : 'Explore Services')}
//             </Link>
//           </div>

//           {/* بخش ویژگی‌ها با فاصله متناسب تا کف موبایل */}
//           <div className="flex items-center gap-3 sm:gap-6 mt-5 sm:mt-8 pt-4 sm:pt-6 border-t border-white/20 text-[11px] sm:text-sm font-semibold font-body text-slate-200 flex-wrap">
//             <div className="flex items-center gap-2">
//               <CheckCircle2 size={15} className="text-blue-400 shrink-0" />
//               <span>{isRTL ? 'وبسایت • گرافیک • برندینگ • چاپ' : 'Website • Graphic • Branding • Print'}</span>
//             </div>
//           </div>

//         </div>
//       </div>

//     </section>
//   );
// }










import { Link, useParams } from 'react-router-dom';
import { useStore } from '../../store/useStore';
// اگر در Layout یا App.jsx هدر را رندر نمی‌کنی، کامنت خط زیر و تگ <Header /> را بردار
// import Header from '../Header';
import fa from '../../locales/fa.json';
import en from '../../locales/en.json';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';

// دو تصویر هم‌زاویه برای لایت‌مود و دارک‌مود
import heroStudioLight from '../../assets/images/home/hero-studio-light.jpg';
import heroStudioDark from '../../assets/images/home/hero-studio-dark.jpg';

export default function Hero() {
  const { lang } = useParams();
  const { theme } = useStore();
  const currentLang = lang === 'fa' ? 'fa' : 'en';
  const isRTL = currentLang === 'fa';
  const t = currentLang === 'en' ? en : fa;

  const isDark = theme === 'dark';
  const ArrowDir = isRTL ? ArrowLeft : ArrowRight;

  // برچسب بالای تیتر (Eyebrow)
  const eyebrowText =
    t.hero?.eyebrow || (isRTL ? 'آلفا گلو' : 'ALPHA GLOW');

  // زیرتیتر بالایی (Kicker)
  const badgeText =
    t.hero?.badge ||
    (isRTL
      ? 'آژانس طراحی خلاق و استراتژی بصری'
      : 'CREATIVE DESIGN & VISUAL STRATEGY AGENCY');

  // تیتر دو-تُنه هماهنگ با سایر صفحات
  const titlePart1 =
    t.hero?.titlePart1 || (isRTL ? 'محل درخشش' : 'Where Brands');
  const titleHighlight =
    t.hero?.titleHighlight || (isRTL ? 'برندهای ماندگار' : 'Start to Glow.');

  // توضیحات زیر تیتر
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
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative w-full min-h-[100svh] flex flex-col justify-between overflow-hidden bg-white dark:bg-[#07122e] text-slate-900 dark:text-white transition-colors duration-700"
    >
      {/* پس‌زمینه استودیویی سه‌بعدی با تغییر نرم (Crossfade) بین لایت و دارک‌مود */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {/* تصویر لایت‌مود */}
        <img
          src={heroStudioLight}
          alt=""
          className={`absolute inset-0 w-full h-full object-cover object-[78%_center] sm:object-[72%_center] lg:object-center transition-opacity duration-700 ease-out ${
            isRTL ? 'scale-x-[-1]' : ''
          } ${isDark ? 'opacity-0' : 'opacity-100'}`}
        />

        {/* تصویر دارک‌مود */}
        <img
          src={heroStudioDark}
          alt=""
          className={`absolute inset-0 w-full h-full object-cover object-[78%_center] sm:object-[72%_center] lg:object-center transition-opacity duration-700 ease-out ${
            isRTL ? 'scale-x-[-1]' : ''
          } ${isDark ? 'opacity-100' : 'opacity-0'}`}
        />

        {/* لایه خوانایی هوشمند برای موبایل، تبلت و سمت متن */}
        <div
          className={`absolute inset-0 transition-colors duration-700 ${
            isRTL
              ? 'bg-gradient-to-l from-white/95 via-white/80 to-white/25 md:from-white/75 md:via-white/25 md:to-transparent dark:from-[#07122e]/95 dark:via-[#07122e]/75 dark:to-[#07122e]/25 dark:md:from-[#07122e]/70 dark:md:via-[#07122e]/25 dark:md:to-transparent'
              : 'bg-gradient-to-r from-white/95 via-white/80 to-white/25 md:from-white/75 md:via-white/25 md:to-transparent dark:from-[#07122e]/95 dark:via-[#07122e]/75 dark:to-[#07122e]/25 dark:md:from-[#07122e]/70 dark:md:via-[#07122e]/25 dark:md:to-transparent'
          }`}
        />

        {/* گرادیان سرمه‌ای بالای صفحه (فقط لایت‌مود) برای خوانایی کامل هدر شیشه‌ای سفید */}
        <div
          className="dark:hidden absolute inset-x-0 top-0 h-32 sm:h-36 md:h-40"
          style={{
            background:
              'linear-gradient(180deg, rgba(12, 24, 54, 0.92) 0%, rgba(22, 40, 84, 0.58) 46%, rgba(33, 54, 104, 0.16) 76%, rgba(33, 54, 104, 0) 100%)',
          }}
        />

        {/* محوشدگی بسیار ظریف لبه پایینی برای اتصال نرم به بخش بعدی صفحه */}
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white/80 via-white/25 to-transparent dark:from-[#07122e]/90 dark:via-[#07122e]/35 dark:to-transparent" />
      </div>

      {/* اگر در Layout هدر نداری، خط زیر را از کامنت درآور */}
      {/* <Header /> */}

      {/* محتوای اصلی هیرو — کاملاً ریسپانسیو و تراز با هدر */}
      <div className="relative z-10 w-full max-w-7xl mx-auto flex-1 flex flex-col justify-center px-5 sm:px-8 md:px-12 pt-32 sm:pt-36 md:pt-40 pb-12 sm:pb-16">
        <div className="w-full max-w-md sm:max-w-xl lg:max-w-[600px] flex flex-col items-start text-start">
          {/* ردیف ۱: خط گرادیانی + برچسب با فاصله‌گذاری حروف (دقیقاً هماهنگ با سایر صفحات) */}
          <div className="flex items-center gap-3.5 sm:gap-4 mb-3">
            <span
              aria-hidden="true"
              className={`w-10 sm:w-14 h-[1.5px] ${
                isRTL
                  ? 'bg-gradient-to-l from-transparent via-blue-500 to-sky-400'
                  : 'bg-gradient-to-r from-transparent via-blue-500 to-sky-400'
              }`}
            />
            <span
              className={`text-[11px] sm:text-xs md:text-sm font-bold uppercase text-blue-900 dark:text-sky-300 font-body ${
                isRTL ? 'tracking-[0.12em]' : 'tracking-[0.28em]'
              }`}
            >
              {eyebrowText}
            </span>
          </div>

          {/* ردیف ۲: زیرتیتر بالایی آبی زنده (هماهنگ با استایل صفحات داخلی) */}
          <p
            className={`text-[11px] sm:text-xs md:text-[13px] font-semibold uppercase text-blue-600 dark:text-sky-400/90 font-body mb-3 sm:mb-4 ${
              isRTL ? 'tracking-normal' : 'tracking-[0.14em]'
            }`}
          >
            {badgeText}
          </p>

          {/* ردیف ۳: تیتر اصلی دو-تُنه با گرادیان دقیق برند */}
          <h1 className="text-3xl sm:text-5xl lg:text-[62px] font-black font-heading tracking-tight leading-[1.12] text-slate-900 dark:text-white mb-4 sm:mb-5">
            <span>{titlePart1} </span>
            <span className="bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-950 dark:from-white dark:via-sky-200 dark:to-sky-400 bg-clip-text text-transparent font-heading">
              {titleHighlight}
            </span>
          </h1>

          {/* ردیف ۴: توضیحات کوتاه و خوانا */}
          <p className="text-xs sm:text-base lg:text-lg text-slate-600 dark:text-slate-300 font-body leading-relaxed max-w-lg mb-7 sm:mb-9">
            {subtitleText}
          </p>

          {/* دکمه‌های اقدام (سرمه‌ای و سفید، کاملاً ریسپانسیو) */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-3.5 w-full sm:w-auto">
            <Link
              to={`/${currentLang}/contact#contact-form`}
              className="group inline-flex items-center justify-center gap-2.5 px-6 sm:px-8 py-3 sm:py-3.5 rounded-full font-bold font-body text-xs sm:text-base bg-[#0c1836] text-white hover:bg-[#213668] dark:bg-white dark:text-[#0c1836] dark:hover:bg-white/90 transition-all duration-300 shadow-[0_14px_32px_rgba(12,24,54,0.22)] dark:shadow-[0_14px_32px_rgba(0,0,0,0.45)]"
            >
              <span>{primaryCta}</span>
              <ArrowDir
                size={16}
                className="transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
              />
            </Link>

            <Link
              to={`/${currentLang}/services`}
              className="inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full font-semibold font-body text-xs sm:text-base border border-[#213668]/30 text-[#0c1836] hover:bg-[#213668]/[0.07] hover:border-[#213668]/55 dark:border-white/25 dark:text-white dark:hover:bg-white/10 dark:hover:border-white/50 transition-all duration-300 backdrop-blur-sm"
            >
              <span>{secondaryCta}</span>
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </div>

      {/* نوار خدمات مینیمال در پایین هیرو */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 md:px-12 pb-6 sm:pb-8">
        <div className="pt-4 sm:pt-5 border-t border-[#213668]/15 dark:border-white/12 flex flex-wrap items-center gap-x-4 sm:gap-x-6 gap-y-2 text-[11px] sm:text-sm font-semibold text-[#213668]/80 dark:text-white/65 font-body">
          {servicesList.map((item, idx) => (
            <div key={item} className="inline-flex items-center gap-4 sm:gap-6">
              {idx > 0 && (
                <span
                  aria-hidden="true"
                  className="w-1 h-1 rounded-full bg-[#213668]/40 dark:bg-white/35"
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