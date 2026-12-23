import { useEffect } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import ContactSocialCards from '../components/contact/ContactSocialCards';
import ContactSimpleForm from '../components/contact/ContactSimpleForm';

export default function Contact() {
  const { lang } = useParams();
  const { hash, key } = useLocation();
  const currentLang = lang === 'fa' ? 'fa' : 'en';
  const isRTL = currentLang === 'fa';

  useEffect(() => {
    if (hash) {
      const targetId = hash.replace('#', '');
      const timer = setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 150);

      return () => clearTimeout(timer);
    }

    window.scrollTo(0, 0);
  }, [currentLang, hash, key]);

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative min-h-screen w-full bg-slate-50 dark:bg-[#030712] transition-colors duration-500 overflow-x-hidden"
    >
      {/* گرادیان سرمه‌ای زیر هدر در لایت‌مود برای خوانایی لوگو و آیکون‌های سفید */}
      <div
        aria-hidden="true"
        className="dark:hidden pointer-events-none absolute inset-x-0 top-0 h-36 sm:h-40 md:h-44 z-30"
        style={{
          background:
            'linear-gradient(180deg, rgba(15, 29, 64, 0.94) 0%, rgba(23, 37, 84, 0.84) 46%, rgba(33, 54, 104, 0.42) 70%, rgba(33, 54, 104, 0.1) 86%, rgba(33, 54, 104, 0) 100%)',
        }}
      />

      <Header />

      <main className="w-full block pt-24 sm:pt-28">
        <div className="w-full relative z-20 isolate">
          <ContactSocialCards />
        </div>

        <div
          id="contact-form"
          className="w-full relative z-20 isolate scroll-mt-24"
        >
          <ContactSimpleForm />
        </div>
      </main>
    </div>
  );
}