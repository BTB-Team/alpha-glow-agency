import { useState, useLayoutEffect, useRef, useMemo, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import db from '../../../db.json';
import fa from '../../locales/fa.json';
import en from '../../locales/en.json';

gsap.registerPlugin(ScrollTrigger);
export const CLIENTS_STACK_LIMITS = {
  maxFeatured: 8,
};

const clientAssets = import.meta.glob(
  '../../assets/**/*.{webp,png,jpg,jpeg,avif,svg}',
  { eager: true, import: 'default' }
);

const resolveClientLogo = (fileName) => {
  if (!fileName) return '';
  if (fileName.startsWith('http') || fileName.startsWith('/')) return fileName;

  const lower = fileName.toLowerCase();
  const matchedKey = Object.keys(clientAssets).find((path) =>
    path.toLowerCase().endsWith(`/${lower}`)
  );
  if (matchedKey) return clientAssets[matchedKey];

  return `/clients/${fileName}`;
};

// چیدمان نامنظم و طبیعی برای دیده‌شدن لبه‌های کارت‌های زیرین
const MESSY_STACK_POSES = [
  { rotation: -1.2, x: 0, y: 0 },
  { rotation: 4.8, x: 18, y: 10 },
  { rotation: -5.4, x: -20, y: 14 },
  { rotation: 3.4, x: 14, y: -12 },
  { rotation: -3.9, x: -14, y: 18 },
  { rotation: 5.8, x: 22, y: 6 },
  { rotation: -2.8, x: -16, y: -10 },
  { rotation: 4.2, x: 12, y: 16 },
];

function LogoImg({ fileName, name, className = '' }) {
  const [src, setSrc] = useState(() => resolveClientLogo(fileName));
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setSrc(resolveClientLogo(fileName));
    setFailed(false);
  }, [fileName]);

  if (!src || failed) {
    return (
      <span className="font-heading font-semibold text-xs text-[#0c1836]/75 dark:text-white/80 text-center px-2 select-none">
        {name}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      loading="lazy"
      draggable={false}
      onError={(e) => {
        if (!e.currentTarget.dataset.tryImages) {
          e.currentTarget.dataset.tryImages = 'true';
          setSrc(`/images/clients/${fileName}`);
        } else {
          setFailed(true);
        }
      }}
      className={className}
    />
  );
}

/* نوار روان دو ردیفه از تمام لوگوهای مشتریان */
function ClientsMarquee({ clients, currentLang }) {
  const half = Math.ceil(clients.length / 2);
  const row1 = clients.slice(0, half);
  const row2 = clients.slice(half);

  const getLocalized = (field) =>
    typeof field === 'object' ? field[currentLang] || field.en || '' : field || '';

  return (
    <div
      dir="ltr"
      className="w-full py-10 space-y-4 overflow-hidden border-t border-slate-200/80 dark:border-white/10"
    >
      <style>{`
        @keyframes ag-marquee-left {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes ag-marquee-right {
          0% { transform: translateX(-50%); }
          100% { transform: translateX(0); }
        }
      `}</style>

      {/* ردیف اول */}
      <div
        className="flex w-max gap-4"
        style={{ animation: 'ag-marquee-left 48s linear infinite' }}
      >
        {[...row1, ...row1].map((c, idx) => (
          <div
            key={`r1-${c.id}-${idx}`}
            className="w-28 h-20 sm:w-32 sm:h-24 rounded-xl bg-white dark:bg-[#0b1326] border border-slate-200/80 dark:border-white/10 flex items-center justify-center p-3 shrink-0 shadow-[0_4px_12px_-4px_rgba(12,24,54,0.06)] dark:shadow-none"
          >
            <LogoImg
              fileName={c.logo}
              name={getLocalized(c.name)}
              className="max-w-full max-h-full object-contain rounded-md"
            />
          </div>
        ))}
      </div>

      {/* ردیف دوم */}
      <div
        className="flex w-max gap-4"
        style={{ animation: 'ag-marquee-right 52s linear infinite' }}
      >
        {[...row2, ...row2].map((c, idx) => (
          <div
            key={`r2-${c.id}-${idx}`}
            className="w-28 h-20 sm:w-32 sm:h-24 rounded-xl bg-white dark:bg-[#0b1326] border border-slate-200/80 dark:border-white/10 flex items-center justify-center p-3 shrink-0 shadow-[0_4px_12px_-4px_rgba(12,24,54,0.06)] dark:shadow-none"
          >
            <LogoImg
              fileName={c.logo}
              name={getLocalized(c.name)}
              className="max-w-full max-h-full object-contain rounded-md"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ClientsLogoStack() {
  const { lang } = useParams();
  const currentLang = lang === 'fa' ? 'fa' : 'en';
  const isRTL = currentLang === 'fa';
  const t = currentLang === 'en' ? en : fa;
  const tc = t.clientsStack || {};

  const clients = Array.isArray(db?.clientLogos) ? db.clientLogos : [];

// انتخاب لوگوهای ویژه توسط ادمین (حداکثر ۸ کارت) + فال‌بک به ۶ مورد اول
  const featuredClients = useMemo(() => {
    const selected = clients.filter((c) => Boolean(c.isFeatured));
    if (selected.length) {
      return selected.slice(0, CLIENTS_STACK_LIMITS.maxFeatured);
    }
    return clients.slice(0, 6);
  }, [clients]);

  const [activeIndex, setActiveIndex] = useState(0);
  const stageRef = useRef(null);
  const cardRefs = useRef([]);

  const getLocalized = (field) => {
    if (!field) return '';
    return typeof field === 'object' ? field[currentLang] || field.en || '' : field;
  };

  useLayoutEffect(() => {
    if (!stageRef.current || featuredClients.length <= 1) return;

    const totalTransitions = featuredClients.length - 1;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      const setupStack = (scrollPerCard) => {
        // اعمال چیدمان نامنظم اولیه روی پشته کارت‌ها
        cardRefs.current.forEach((card, idx) => {
          if (!card) return;
          const pose = MESSY_STACK_POSES[idx % MESSY_STACK_POSES.length];
          gsap.set(card, {
            x: pose.x,
            y: pose.y,
            yPercent: 0,
            rotation: pose.rotation,
            scale: 1 - Math.min(idx, 4) * 0.012,
            opacity: 1,
          });
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stageRef.current,
            start: 'top top',
            end: () => `+=${totalTransitions * scrollPerCard}`,
            pin: true,
            pinSpacing: true,
            scrub: 0.7,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const idx = Math.min(
                featuredClients.length - 1,
                Math.round(self.progress * totalTransitions)
              );
              setActiveIndex(idx);
            },
          },
        });

        // برداشتن دانه به دانه کارت‌ها از روی پشته
        for (let i = 0; i < totalTransitions; i += 1) {
          const currentCard = cardRefs.current[i];
          const nextCard = cardRefs.current[i + 1];

          if (currentCard) {
            tl.to(
              currentCard,
              {
                yPercent: -145,
                rotation: i % 2 === 0 ? -6 : 6,
                opacity: 0.15,
                duration: 1,
                ease: 'power2.inOut',
              },
              i
            );
          }

          if (nextCard) {
            tl.to(
              nextCard,
              {
                x: 0,
                y: 0,
                rotation: 0,
                scale: 1,
                duration: 0.9,
                ease: 'power2.out',
              },
              i + 0.1
            );
          }
        }
      };

      mm.add('(min-width: 1024px)', () => setupStack(440));
      mm.add('(max-width: 1023px)', () => setupStack(340));
    }, stageRef);

    const timer = setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => {
      clearTimeout(timer);
      ctx.revert();
    };
  }, [featuredClients.length]);

  if (!clients.length) return null;

  return (
    <section
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative w-full bg-slate-100 dark:bg-[#030712] border-t border-slate-200/80 dark:border-white/10 transition-colors duration-500 select-none"
    >
      {/* بخش ۱: پشته نامنظم کارت‌های پولاروید برای برندهای منتخب (isFeatured) */}
      <div
        ref={stageRef}
        className="relative w-full h-[88vh] min-h-[580px] flex flex-col justify-between overflow-hidden"
      >
        {/* هدر مینیمال */}
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24 flex items-center justify-between gap-4 relative z-20">
          <div>
            <span
              className={`block text-[11px] font-bold uppercase text-blue-900 dark:text-sky-300 font-body mb-1 ${
                isRTL ? 'tracking-[0.12em]' : 'tracking-[0.25em]'
              }`}
            >
              {tc.eyebrow || (isRTL ? 'مشتریان الفاگلو' : 'ALPHA GLOW CLIENTS')}
            </span>
            <h2 className="text-lg sm:text-2xl font-black font-body text-[#0c1836] dark:text-white">
              {tc.title || (isRTL ? 'برندهایی که به ما اعتماد کردند' : 'Brands That Trust Us')}
            </h2>
          </div>

          <span className="text-xs sm:text-sm font-bold font-body tracking-[0.2em] text-slate-500 dark:text-slate-400 tabular-nums">
            <strong className="text-[#0c1836] dark:text-sky-300">
              {String(activeIndex + 1).padStart(2, '0')}
            </strong>{' '}
            / {String(featuredClients.length).padStart(2, '0')}
          </span>
        </div>

        {/* پشته کارت‌ها */}
        <div className="relative flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center">
          <div className="relative w-[290px] sm:w-[370px] md:w-[410px] h-[350px] sm:h-[420px] md:h-[450px]">
            {featuredClients.map((client, idx) => {
              const name = getLocalized(client.name);
              return (
                <div
                    key={client.id}
                    ref={(el) => {
                        cardRefs.current[idx] = el;
                    }}
                    style={{ zIndex: featuredClients.length - idx }}
                    className="absolute inset-0 will-change-transform p-4 sm:p-5 !bg-white dark:!bg-[#0b1326] border border-slate-200 dark:border-white/12 shadow-[0_12px_24px_-6px_rgba(12,24,54,0.09),0_4px_10px_-2px_rgba(12,24,54,0.05)] dark:shadow-[0_22px_50px_-14px_rgba(0,0,0,0.65)] flex flex-col justify-between"
                    >
                    {/* قاب لوگو (کاملاً غیرشفاف در لایت‌مود) */}
                    <div className="w-full flex-1  bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.06] flex items-center justify-center p-5 overflow-hidden">
                        <LogoImg
                        fileName={client.logo}
                        name={name}
                        className="max-w-[78%] max-h-[78%] object-contain rounded-xl"
                        />
                  </div>

                  {/* فوتر مینیمال با فونت کوچک و تمیز */}
                  <div className="pt-3.5 px-1 flex items-center justify-between gap-3">
                    <span className="text-xs sm:text-[13px] font-semibold font-body text-[#0c1836]/90 dark:text-white/90 truncate">
                      {name}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400 font-body shrink-0">
                      ALPHA GLOW
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="h-6 sm:h-8" />
      </div>

      {/* بخش ۲: نوار روان دو ردیفه شامل تمام لوگوهای مشتریان */}
      <ClientsMarquee clients={clients} currentLang={currentLang} />
    </section>
  );
}