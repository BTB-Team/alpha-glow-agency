import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function PageScrollTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    const targetId = hash.replace('#', '');
    let attempts = 0;
    let timerId = null;
    let verifyTimerId = null;

    const scrollToElement = (el) => {
      const headerOffset = 96; // معادل scroll-mt-24 برای هدر ثابت
      const top = el.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({
        top: Math.max(0, top),
        behavior: 'smooth',
      });
    };

    const tryScroll = () => {
      const el = document.getElementById(targetId);
      if (el) {
        scrollToElement(el);

        // چک مجدد پس از لود شدن انیمیشن‌ها و تثبیت ارتفاع سکشن‌های بالای صفحه
        verifyTimerId = setTimeout(() => {
          const updatedEl = document.getElementById(targetId);
          if (updatedEl) {
            const rect = updatedEl.getBoundingClientRect();
            if (Math.abs(rect.top - 96) > 80) {
              scrollToElement(updatedEl);
            }
          }
        }, 450);
        return;
      }

      attempts += 1;
      if (attempts < 25) {
        timerId = setTimeout(tryScroll, 80);
      }
    };

    // صبر کوتاه برای مونت شدن کامل صفحه جدید
    timerId = setTimeout(tryScroll, 150);

    return () => {
      if (timerId) clearTimeout(timerId);
      if (verifyTimerId) clearTimeout(verifyTimerId);
    };
  }, [pathname, hash]);

  return null;
}