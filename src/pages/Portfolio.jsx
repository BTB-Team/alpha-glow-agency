import { useRef } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import { useStore } from '../store/useStore';
import fa from '../locales/fa.json';
import en from '../locales/en.json';
import Header from '../components/Header';
import PortfolioHero from '../components/portfolio/PortfolioHero';
import PortfolioCollageStage from '../components/portfolio/PortfolioCollageStage';
import BrandStoryCTA from '../components/BrandStoryCTA';

const CTA_BG_IMAGE =
  'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=2000&q=80';

export default function PortfolioPage() {
  const { lang } = useParams();
  const [searchParams] = useSearchParams();
  const openProjectModal = useStore((state) => state.openProjectModal);
  const worksSectionRef = useRef(null);

  const currentLang = lang === 'fa' ? 'fa' : 'en';
  const isRTL = currentLang === 'fa';
  const t = currentLang === 'en' ? en : fa;
  const tp = t.portfolioPage;

  const activeCategory = searchParams.get('category');
  const ActionArrow = isRTL ? ArrowUpLeft : ArrowUpRight;

  const handleOpenProjectModal = () => {
    openProjectModal(
      activeCategory && activeCategory !== 'all'
        ? { service: activeCategory }
        : {}
    );
  };

  const handleScrollToWorks = () => {
    worksSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative w-full min-h-screen overflow-x-clip bg-slate-100 dark:bg-[#030712] transition-colors duration-500 pb-0"
    >
      {/* هدر شناور (اگر Header در لایوت اصلی رندر می‌شود، این خط را حذف کن) */}
      <Header />

      {/* ۱. هیروی مینیمال و مدرن صفحه پورتفولیو */}
      <PortfolioHero onScrollToWorks={handleScrollToWorks} />

      {/* ۲. دراپ‌داون فیلتر + صفحه‌بندی + میز کلاژ تعاملی */}
      <div ref={worksSectionRef} className="pt-8 md:pt-10 scroll-mt-24">
        <PortfolioCollageStage />
      </div>

      {/* // حالت ساده (با تصویر پیش‌فرض و باز کردن خودکار مودال پروژه): */}
      <BrandStoryCTA />

      {/* // یا با تصویر پس‌زمینه دلخواه خودت:
      <BrandStoryCTA bgImage={CTA_BG_IMAGE} /> */}
    </main>
  );
}

