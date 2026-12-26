import { useState, useEffect, useLayoutEffect, useMemo, useRef, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Layers,
} from 'lucide-react';
import db from '../../../db.json';
import fa from '../../locales/fa.json';
import en from '../../locales/en.json';
import HexBackground from '../HexBackground';

gsap.registerPlugin(ScrollTrigger);

const MAX_HOME_ITEMS = 7;

const portfolioAssetImages = import.meta.glob(
  '../../assets/**/*.{webp,png,jpg,jpeg,avif,svg}',
  { eager: true, import: 'default' }
);

const resolvePortfolioImage = (imgName) => {
  if (!imgName) return '';
  if (imgName.startsWith('http') || imgName.startsWith('/')) return imgName;

  const fileName = imgName.split('/').pop();
  const matchedKey = Object.keys(portfolioAssetImages).find((path) =>
    path.endsWith(`/${fileName}`)
  );
  if (matchedKey) return portfolioAssetImages[matchedKey];

  return `/images/portfolio/${fileName}`;
};

function HomeDeckCard({
  item,
  slotIndex,
  isCentered,
  currentLang,
  isRTL,
  categoryLabel,
  getLocalized,
  onSelectCard,
  setCardRef,
}) {
  const isWebsiteProject = item?.category === 'website-design' && Boolean(item?.slug);
  const projectHref = isWebsiteProject ? `/${currentLang}/portfolio/${item.slug}` : '';

  const title = getLocalized(item.title);
  const client = getLocalized(item.client);
  const shortDesc = getLocalized(item.shortDescription);
  const imageSrc = resolvePortfolioImage(item.mainImage);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const handleCardClick = (e) => {
    if (!isCentered) {
      e.preventDefault();
      onSelectCard(slotIndex);
    }
  };

  const ActionArrow = isRTL ? ArrowUpLeft : ArrowUpRight;

  const mediaInner = (
    <>
      <img
        src={imageSrc}
        alt={title}
        loading="lazy"
        draggable={false}
        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-slate-950/15 pointer-events-none"
      />
    </>
  );

  return (
    <div
      ref={(el) => setCardRef(slotIndex, el)}
      className="absolute left-1/2 top-1/2 w-[248px] sm:w-[290px] lg:w-[318px] h-[410px] sm:h-[450px] lg:h-[478px] will-change-transform"
    >
      <div
        dir={isRTL ? 'rtl' : 'ltr'}
        onClick={handleCardClick}
        onMouseMove={handleMouseMove}
        className={`alpha-glass-bar group w-full h-full rounded-[30px] p-3.5 sm:p-4 bg-white/95 dark:bg-[#091229]/85 border border-[#0c1836]/12 dark:border-white/15 flex flex-col justify-between overflow-hidden ${
          isCentered
            ? 'shadow-[0_30px_80px_-20px_rgba(12,24,54,0.24)] dark:shadow-[0_34px_90px_-18px_rgba(2,6,23,0.92)]'
            : 'cursor-pointer shadow-xl'
        }`}
      >
        {/* هدر مینیمال بالای کارت */}
        <div className="relative z-10 flex items-center justify-between gap-2 px-1.5 pb-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#0c1836] text-white dark:bg-white dark:text-[#0c1836] flex items-center justify-center shrink-0 shadow-sm">
              <Layers size={15} />
            </div>
            <div className="min-w-0 text-start">
              <span className="block text-xs font-bold text-[#0c1836] dark:text-white truncate">
                {client || categoryLabel}
              </span>
              <span className="block text-[11px] font-semibold text-[#213668]/80 dark:text-sky-300/90 truncate">
                {categoryLabel}
              </span>
            </div>
          </div>

          {item.createdAt && (
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-[#0c1836]/8 text-[#0c1836] dark:bg-white/10 dark:text-white/85 border border-[#0c1836]/10 dark:border-white/15 shrink-0">
              {String(item.createdAt).slice(0, 4)}
            </span>
          )}
        </div>

        {/* پنجره تصویر (فقط عکس، بدون ویدیو) */}
        {isWebsiteProject && isCentered ? (
          <Link
            to={projectHref}
            className="relative z-10 flex-1 w-full rounded-[22px] overflow-hidden bg-slate-900 border border-slate-200/80 dark:border-white/10 block"
          >
            {mediaInner}
          </Link>
        ) : (
          <div className="relative z-10 flex-1 w-full rounded-[22px] overflow-hidden bg-slate-900 border border-slate-200/80 dark:border-white/10">
            {mediaInner}
          </div>
        )}

        {/* فوتر کارت */}
        <div className="relative z-10 pt-3 px-1.5 flex items-end justify-between gap-3">
          <div className="min-w-0 text-start">
            {isWebsiteProject && isCentered ? (
              <Link
                to={projectHref}
                className="block font-body font-bold text-[#0c1836] dark:text-white group-hover:text-blue-900 dark:group-hover:text-sky-300 transition-colors truncate"
              >
                {title}
              </Link>
            ) : (
              <span className="block font-body font-bold text-[#0c1836] dark:text-white truncate">
                {title}
              </span>
            )}
            {shortDesc && (
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-1 mt-0.5">
                {shortDesc}
              </p>
            )}
          </div>

          {isWebsiteProject && (
            <Link
              to={projectHref}
              onClick={handleCardClick}
              aria-label={title}
              className={`w-10 h-10 rounded-full shrink-0 bg-[#0c1836] hover:bg-[#213668] text-white dark:bg-white dark:hover:bg-sky-200 dark:text-[#0c1836] flex items-center justify-center shadow-md transition-all duration-300 ${
                isCentered ? 'opacity-100 scale-100 group-hover:scale-105' : 'opacity-60 scale-90'
              }`}
            >
              <ActionArrow size={17} />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default function HomePortfolio() {
  const { lang } = useParams();
  const currentLang = lang === 'fa' ? 'fa' : 'en';
  const isRTL = currentLang === 'fa';
  const t = currentLang === 'en' ? en : fa;
  const tp = t.homePortfolio || {};

  const getLocalized = useCallback(
    (field) => {
      if (!field) return '';
      return typeof field === 'object' ? field[currentLang] || field.en || '' : field;
    },
    [currentLang]
  );

  // انتخاب هوشمند: اولویت با featured: true، در غیر این صورت توزیع متعادل از همه دسته‌ها
  const items = useMemo(() => {
    const all = Array.isArray(db?.portfolio) ? [...db.portfolio] : [];
    if (!all.length) return [];

    const sortByNewest = (list) =>
      [...list].sort((a, b) =>
        String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
      );

    const featured = sortByNewest(all.filter((item) => item.featured === true));
    if (featured.length > 0) {
      return featured.slice(0, MAX_HOME_ITEMS);
    }

    // Fallback متعادل بین دسته‌بندی‌ها
    const byCategory = new Map();
    sortByNewest(all).forEach((item) => {
      const cat = item.category || 'other';
      if (!byCategory.has(cat)) byCategory.set(cat, []);
      byCategory.get(cat).push(item);
    });

    const balanced = [];
    const queues = Array.from(byCategory.values());
    let round = 0;
    while (balanced.length < MAX_HOME_ITEMS) {
      let addedInRound = false;
      for (const q of queues) {
        if (q[round] && balanced.length < MAX_HOME_ITEMS) {
          balanced.push(q[round]);
          addedInRound = true;
        }
      }
      if (!addedInRound) break;
      round += 1;
    }

    return balanced;
  }, []);

  const deckLen = items.length;
  const [centeredIdx, setCenteredIdx] = useState(0);

  const pinWrapRef = useRef(null);
  const progressBarRef = useRef(null);
  const cardRefs = useRef([]);
  const scrollPosRef = useRef({ value: 0 });
  const manualPosRef = useRef({ value: 0 });
  const manualTweenRef = useRef(null);
  const lastCenteredRef = useRef(0);
  const touchStartX = useRef(null);

  const setCardRef = useCallback((idx, el) => {
    cardRefs.current[idx] = el;
  }, []);

  // رندر ۶۰ فریم مستقیم روی GPU بدون ری‌رندر اضافی
  const renderTrack = useCallback(() => {
    const N = deckLen;
    if (N === 0) return;

    const currentPos = scrollPosRef.current.value + manualPosRef.current.value;
    const firstCard = cardRefs.current[0];
    const cardW =
      firstCard?.offsetWidth ||
      (window.innerWidth >= 1024 ? 318 : window.innerWidth >= 640 ? 290 : 248);
    const dirSign = isRTL ? -1 : 1;
    const halfN = N / 2;
    const fadeStart = Math.max(2.05, halfN - 0.35);
    const fadeEnd = halfN - 0.02;

    let closestIdx = 0;
    let closestDist = Infinity;

    for (let i = 0; i < N; i += 1) {
      const el = cardRefs.current[i];
      if (!el) continue;

      let offset = (((i - currentPos) % N) + N) % N;
      if (offset > halfN) offset -= N;

      const absT = Math.abs(offset);
      const sign = offset >= 0 ? 1 : -1;

      if (absT < closestDist) {
        closestDist = absT;
        closestIdx = i;
      }

      const x = sign * dirSign * cardW * (1.03 * absT - 0.082 * absT * absT);
      const scale = 0.34 + 0.66 / (1 + 0.72 * Math.pow(absT, 1.3));
      const y = Math.min(absT, 2.4) * 7;

      let opacity = Math.max(0.48, 1 - absT * 0.15);
      if (absT > fadeStart) {
        const tFade = Math.min(
          1,
          (absT - fadeStart) / Math.max(0.05, fadeEnd - fadeStart)
        );
        opacity *= 1 - tFade;
      }

      el.style.transform = `translate3d(calc(-50% + ${x.toFixed(2)}px), calc(-50% + ${y.toFixed(2)}px), 0) scale(${scale.toFixed(4)})`;
      el.style.opacity = opacity.toFixed(3);
      el.style.zIndex = String(Math.round(50 - absT * 10));
      el.style.pointerEvents = opacity < 0.08 ? 'none' : 'auto';
    }

    if (closestIdx !== lastCenteredRef.current) {
      lastCenteredRef.current = closestIdx;
      setCenteredIdx(closestIdx);
    }
  }, [deckLen, isRTL]);

  const renderTrackRef = useRef(renderTrack);
  renderTrackRef.current = renderTrack;

  useEffect(() => {
    if (manualTweenRef.current) manualTweenRef.current.kill();
    manualPosRef.current.value = 0;
    lastCenteredRef.current = 0;
    setCenteredIdx(0);
    cardRefs.current = cardRefs.current.slice(0, deckLen);
    requestAnimationFrame(() => renderTrack());
  }, [deckLen, renderTrack]);

  // قفل کردن نرم سکشن روی اسکرول تا عبور تمام کارت‌ها
  useLayoutEffect(() => {
    if (!pinWrapRef.current || deckLen === 0) return;

    scrollPosRef.current.value = 0;
    const totalSteps = Math.max(1, deckLen - 1);

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      const setupPinnedTrain = (pxPerStep) => {
        const totalScrollDistance = Math.round(totalSteps * pxPerStep);

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: pinWrapRef.current,
            start: 'center center',
            end: () => `+=${totalScrollDistance}`,
            pin: true,
            pinSpacing: true,
            scrub: 0.9,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${self.progress.toFixed(4)})`;
              }
            },
            onRefresh: () => renderTrackRef.current(),
          },
        });

        tl.to({}, { duration: 0.08 });
        tl.to(scrollPosRef.current, {
          value: totalSteps,
          duration: 1,
          ease: 'none',
          onUpdate: () => renderTrackRef.current(),
        });
        tl.to({}, { duration: 0.12 });
      };

      mm.add('(min-width: 1024px)', () => setupPinnedTrain(480));
      mm.add('(max-width: 1023px)', () => setupPinnedTrain(340));
    }, pinWrapRef);

    const handleResize = () => renderTrackRef.current();
    window.addEventListener('resize', handleResize);
    renderTrackRef.current();

    const refreshTimer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 180);

    return () => {
      clearTimeout(refreshTimer);
      window.removeEventListener('resize', handleResize);
      ctx.revert();
    };
  }, [deckLen, isRTL]);

  const glideManualBy = useCallback(
    (delta) => {
      if (Math.abs(delta) < 0.005) return;
      if (manualTweenRef.current) manualTweenRef.current.kill();

      const targetManual = manualPosRef.current.value + delta;
      manualTweenRef.current = gsap.to(manualPosRef.current, {
        value: targetManual,
        duration: 0.78,
        ease: 'power3.out',
        onUpdate: renderTrack,
      });
    },
    [renderTrack]
  );

  const handleSelectCard = useCallback(
    (targetIdx) => {
      const N = deckLen;
      const currentPos = scrollPosRef.current.value + manualPosRef.current.value;
      let offset = (((targetIdx - currentPos) % N) + N) % N;
      if (offset > N / 2) offset -= N;
      glideManualBy(offset);
    },
    [deckLen, glideManualBy]
  );

  const handleStep = useCallback(
    (direction) => {
      const currentPos = scrollPosRef.current.value + manualPosRef.current.value;
      const targetPos =
        direction > 0
          ? Math.floor(currentPos + 0.08) + 1
          : Math.ceil(currentPos - 0.08) - 1;
      glideManualBy(targetPos - currentPos);
    },
    [glideManualBy]
  );

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 42) return;

    if (dx < 0) handleStep(isRTL ? -1 : 1);
    else handleStep(isRTL ? 1 : -1);
  };

  if (deckLen === 0) return null;

  const PrevIcon = isRTL ? ChevronRight : ChevronLeft;
  const NextIcon = isRTL ? ChevronLeft : ChevronRight;
  const ArrowDir = isRTL ? ArrowLeft : ArrowRight;

  return (
    <section
      dir={isRTL ? 'rtl' : 'ltr'}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full bg-white dark:bg-alpha-dark border-t border-[#0c1836]/10 dark:border-white/10 transition-colors duration-500 select-none"
    >
      {/* هاله نوری ملایم پس‌زمینه */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[420px] rounded-full bg-[#213668]/8 dark:bg-[#213668]/35 blur-[140px]" />
      </div>

      {/* قاب قفل‌شونده (Pin Wrapper) */}
      <div
        ref={pinWrapRef}
        className="relative z-10 w-full py-14 md:py-20 flex flex-col justify-center overflow-hidden"
      >
        {/* پس‌زمینه شش‌ضلعی تعاملی (پشت کارت‌ها) */}
        <HexBackground />

        {/* هدر سکشن + کنترل‌های دستی و نوار پیشرفت */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 md:px-12 mb-6 md:mb-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="text-start">
              {tp.badge && (
                <div className="flex items-center gap-3.5 mb-2.5">
                  <span
                    aria-hidden="true"
                    className={`w-10 sm:w-14 h-[1.5px] ${
                      isRTL
                        ? 'bg-gradient-to-l from-transparent via-blue-500 to-sky-400'
                        : 'bg-gradient-to-r from-transparent via-blue-500 to-sky-400'
                    }`}
                  />
                  <span
                    className={`text-xs md:text-sm font-bold uppercase text-blue-900 dark:text-sky-300 font-body ${
                      isRTL ? 'tracking-[0.12em]' : 'tracking-[0.28em]'
                    }`}
                  >
                    {tp.badge}
                  </span>
                </div>
              )}

              {(tp.titlePart1 || tp.titleHighlight) && (
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black font-heading tracking-tight text-[#0c1836] dark:text-white mb-2">
                  {tp.titlePart1 && <span>{tp.titlePart1} </span>}
                  {tp.titleHighlight && (
                    <span className="bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-950 dark:from-white dark:via-sky-200 dark:to-sky-400 bg-clip-text text-transparent">
                      {tp.titleHighlight}
                    </span>
                  )}
                </h2>
              )}

              {tp.subtitle && (
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 font-body max-w-xl">
                  {tp.subtitle}
                </p>
              )}
            </div>

            {/* شمارنده + کنترل قبلی/بعدی + نوار پیشرفت */}
            <div className="flex flex-col items-start md:items-end gap-2">
              <div className="flex items-center gap-3">
                <span dir="ltr" className="text-xs sm:text-sm font-bold tracking-[0.2em] text-slate-500 dark:text-slate-400">
                  <strong className="text-[#0c1836] dark:text-white">
                    {String(centeredIdx + 1).padStart(2, '0')}
                  </strong>{' '}
                  / {String(deckLen).padStart(2, '0')}
                </span>

                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleStep(-1)}
                    aria-label="Previous"
                    className="w-10 h-10 rounded-full bg-white hover:bg-[#0c1836] text-[#0c1836] hover:text-white border border-[#0c1836]/25 hover:border-[#0c1836] dark:bg-white/5 dark:hover:bg-white dark:text-white dark:hover:text-[#0c1836] dark:border-white/20 dark:hover:border-white flex items-center justify-center shadow-sm transition-all duration-200 cursor-pointer active:scale-95"
                  >
                    <PrevIcon size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStep(1)}
                    aria-label="Next"
                    className="w-10 h-10 rounded-full bg-white hover:bg-[#0c1836] text-[#0c1836] hover:text-white border border-[#0c1836]/25 hover:border-[#0c1836] dark:bg-white/5 dark:hover:bg-white dark:text-white dark:hover:text-[#0c1836] dark:border-white/20 dark:hover:border-white flex items-center justify-center shadow-sm transition-all duration-200 cursor-pointer active:scale-95"
                  >
                    <NextIcon size={18} />
                  </button>
                </div>
              </div>

              <div className="w-36 h-[3px] rounded-full bg-[#0c1836]/12 dark:bg-white/12 overflow-hidden">
                <div
                  ref={progressBarRef}
                  style={{
                    transform: 'scaleX(0)',
                    transformOrigin: isRTL ? 'right center' : 'left center',
                  }}
                  className="w-full h-full rounded-full bg-gradient-to-r from-[#0c1836] via-blue-800 to-sky-400 dark:from-white dark:to-sky-400"
                />
              </div>
            </div>
          </div>
        </div>

        {/* صحنه اصلی ریل پیوسته */}
        <div className="relative z-10 w-full max-w-[1480px] mx-auto overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 lg:w-32 bg-gradient-to-r from-white dark:from-alpha-dark to-transparent z-[60]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 lg:w-32 bg-gradient-to-l from-white dark:from-alpha-dark to-transparent z-[60]"
          />

          <div className="relative w-full h-[435px] sm:h-[478px] lg:h-[510px]">
            {items.map((item, idx) => {
              const serviceObj = db?.services?.find((s) => s.slug === item.category);
              const categoryLabel =
                tp.categories?.[item.category] ||
                getLocalized(serviceObj?.title) ||
                item.category;

              return (
                <HomeDeckCard
                  key={item.id || idx}
                  item={item}
                  slotIndex={idx}
                  isCentered={centeredIdx === idx}
                  currentLang={currentLang}
                  isRTL={isRTL}
                  categoryLabel={categoryLabel}
                  getLocalized={getLocalized}
                  onSelectCard={handleSelectCard}
                  setCardRef={setCardRef}
                />
              );
            })}
          </div>
        </div>

        {/* دکمه شیشه‌ای مشاهده همه پروژه‌ها */}
        {tp.ctaAll && (
          <div className="relative z-10 mt-6 md:mt-8 flex justify-center px-4">
            <Link
              to={`/${currentLang}/portfolio`}
              className="alpha-glass-control group inline-flex items-center justify-center gap-2.5 px-7 sm:px-8 py-3.5 rounded-full font-bold font-body text-xs sm:text-base bg-white/80 hover:bg-white text-[#0c1836] !border !border-[#0c1836]/45 hover:!border-[#0c1836] ring-1 ring-[#213668]/15 shadow-[0_0_20px_rgba(12,24,54,0.18),0_8px_24px_rgba(12,24,54,0.10),inset_0_1px_2px_rgba(255,255,255,1)] dark:bg-white/10 dark:hover:bg-white/20 dark:text-white dark:!border-white/30 dark:hover:!border-white/60 dark:ring-white/10 dark:shadow-[0_0_22px_rgba(255,255,255,0.12),0_12px_32px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.3)] backdrop-blur-xl transition-all duration-300 hover:scale-[1.03]"
            >
              <span>{tp.ctaAll}</span>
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