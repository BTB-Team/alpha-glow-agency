import { useEffect, useId, useRef } from 'react';

export default function HexBackground({
  className = '',
  radius = 270,
}) {
  const layerRef = useRef(null);
  const patternId = useId();

  useEffect(() => {
    const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!hasFinePointer) return;

    const el = layerRef.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;

    let rafId = null;
    let posX = -999;
    let posY = -999;

    const update = () => {
      el.style.setProperty('--hx', `${posX}px`);
      el.style.setProperty('--hy', `${posY}px`);
      rafId = null;
    };

    const handleMove = (e) => {
      const rect = parent.getBoundingClientRect();
      posX = e.clientX - rect.left;
      posY = e.clientY - rect.top;
      el.style.opacity = '1';
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    const handleLeave = () => {
      el.style.opacity = '0';
    };

    parent.addEventListener('mousemove', handleMove, { passive: true });
    parent.addEventListener('mouseleave', handleLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      parent.removeEventListener('mousemove', handleMove);
      parent.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 ${className}`}
      style={{
        WebkitMaskImage: `radial-gradient(${radius}px circle at var(--hx, -999px) var(--hy, -999px), black 0%, rgba(0,0,0,0.5) 42%, transparent 100%)`,
        maskImage: `radial-gradient(${radius}px circle at var(--hx, -999px) var(--hy, -999px), black 0%, rgba(0,0,0,0.5) 42%, transparent 100%)`,
      }}
    >
      {/* هاله نوری ملایم زیر کرسر (هماهنگ با نور هیرو) */}
      <div
        className="absolute inset-0 bg-[#1e3a8a]/[0.06] dark:bg-sky-300/[0.08]"
      />

      {/* شبکه شش‌ضلعی با اندازه متعادل (R = 32) و درخشش مشابه درزهای هیرو */}
      <svg
        className="w-full h-full text-[#0c1836]/[0.32] dark:text-white/[0.55]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={patternId}
            width="55.426"
            height="96"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M27.713 0 L55.426 16 L55.426 48 L27.713 64 L0 48 L0 16 Z M27.713 64 L27.713 96"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}