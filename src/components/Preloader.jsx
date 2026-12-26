import { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';

export default function Preloader() {
  const [isLoading, setIsLoading] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);
  const setAppReady = useStore((state) => state.setAppReady);

  useEffect(() => {
    let removeTimer;

    // نمایش پرلودر به مدت ۳ ثانیه
    const timer = setTimeout(() => {
      setFadeOut(true); // شروع افکت محو شدن نرم
      setAppReady(true); // اعلام آماده بودن صفحه
      removeTimer = setTimeout(() => {
        setIsLoading(false);
      }, 700); // هماهنگ با duration-700 برای اتمام کامل fadeOut
    }, 3000);

    return () => {
      clearTimeout(timer);
      if (removeTimer) clearTimeout(removeTimer);
    };
  }, [setAppReady]);

  if (!isLoading) return null;

  return (
    <div
      className={`fixed inset-0 z-[999999] flex flex-col items-center justify-center bg-alpha-dark transition-opacity duration-700 select-none ${
        fadeOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <style>{`
        /* حرکت موجی آرام نقطه‌های پایانی */
        @keyframes caterpillar {
          0%, 100% {
            transform: translateY(0) scale(1);
            opacity: 0.3;
          }
          50% {
            transform: translateY(-8px) scale(1.1);
            opacity: 1;
          }
        }
        .dot-animate {
          animation: caterpillar 1.2s infinite ease-in-out;
        }
      `}</style>

      {/* بخش مرکزی: لوگوی اصلی و ثابت */}
      <div className="relative flex items-center justify-center mb-10">
        <img
          src={`${import.meta.env.BASE_URL}logo-white.webp`}
          alt="Alpha Glow Agency"
          draggable="false"
          className="w-48 sm:w-56 md:w-64 h-auto object-contain"
        />
      </div>

      {/* بخش پایینی: نقطه‌های متحرک */}
      <div className="flex items-center gap-2.5">
        <div
          className="w-2.5 h-2.5 bg-[#F6F8FA] rounded-full dot-animate"
          style={{ animationDelay: '0s' }}
        />
        <div
          className="w-2.5 h-2.5 bg-[#F6F8FA] rounded-full dot-animate"
          style={{ animationDelay: '0.10s' }}
        />
        <div
          className="w-2.5 h-2.5 bg-[#F6F8FA] rounded-full dot-animate"
          style={{ animationDelay: '0.3s' }}
        />
        <div
          className="w-2.5 h-2.5 bg-[#F6F8FA] rounded-full dot-animate"
          style={{ animationDelay: '0.10s' }}
        />
      </div>
    </div>
  );
}