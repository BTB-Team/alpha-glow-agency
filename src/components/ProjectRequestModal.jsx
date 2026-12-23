import { useState, useRef, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { useStore } from '../store/useStore';

const SERVICES = [
  {
    id: 'Graphic Design',
    label: { fa: 'طراحی گرافیک', en: 'Graphic Design' },
  },
  {
    id: 'Branding & Visual Identity',
    label: { fa: 'برندینگ و هویت بصری', en: 'Branding & Identity' },
  },
  {
    id: 'Website Design',
    label: { fa: 'طراحی وب‌سایت', en: 'Website Design' },
  },
  {
    id: 'Printing & Advertising',
    label: { fa: 'چاپ و تبلیغات', en: 'Print & Advertising' },
  },
];

// نگاشت خودکار دسته‌بندی‌های db.json به شناسه‌های فرم
const CATEGORY_TO_SERVICE_ID = {
  'graphic-design': 'Graphic Design',
  branding: 'Branding & Visual Identity',
  'website-design': 'Website Design',
  print: 'Printing & Advertising',
};

const resolveServiceId = (rawService) => {
  if (!rawService) return null;
  if (CATEGORY_TO_SERVICE_ID[rawService]) return CATEGORY_TO_SERVICE_ID[rawService];
  const directMatch = SERVICES.find((s) => s.id === rawService);
  return directMatch ? directMatch.id : null;
};

const BUDGET_RANGES = [
  { id: '$200 - $500', label: { fa: '۲۰۰ تا ۵۰۰ دالر', en: '$200 – $500' } },
  { id: '$500 - $1,500', label: { fa: '۵۰۰ تا ۱,۵۰۰ دالر', en: '$500 – $1,500' } },
  { id: '$1,500 - $3,000', label: { fa: '۱,۵۰۰ تا ۳,۰۰۰ دالر', en: '$1,500 – $3,000' } },
  { id: '$3,000+', label: { fa: 'بیشتر از ۳,۰۰۰ دالر', en: '$3,000+' } },
  { id: 'custom', label: { fa: 'مبلغ پیشنهادی دلخواه', en: 'Custom Amount' } },
];

const TIMELINES = [
  { id: 'Urgent (< 1 Week)', label: { fa: 'فوری (کمتر از ۱ هفته)', en: 'Urgent (< 1 Week)' } },
  { id: '1 - 2 Weeks', label: { fa: '۱ تا ۲ هفته', en: '1 – 2 Weeks' } },
  { id: '2 - 4 Weeks', label: { fa: '۲ تا ۴ هفته', en: '2 – 4 Weeks' } },
  { id: '1 - 2 Months', label: { fa: '۱ تا ۲ ماه', en: '1 – 2 Months' } },
  { id: 'Flexible', label: { fa: 'منعطف / توافقی', en: 'Flexible' } },
];

const sanitize = (val) =>
  String(val || '')
    .replace(/[<>]/g, '')
    .trim();

const toEnglishDigits = (val) =>
  String(val || '')
    .replace(/[۰-۹]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1728))
    .replace(/[٠-٩]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1584));

// کامپوننت Select اختصاصی با رنگ‌بندی کاملاً سفید و سرمه‌ای (بدون آبی پیش‌فرض مرورگر)
function CustomSelect({ value, options, onChange, detectedLang, hasError }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [open]);

  const selectedOption = options.find((opt) => opt.id === value) || options[0];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2 rounded-xl px-4 py-3 text-sm font-body bg-white dark:bg-white/[0.04] text-[#0c1836] dark:text-white border transition-all duration-200 outline-none cursor-pointer ${
          hasError
            ? 'border-rose-500/80'
            : open
            ? 'border-[#0c1836] dark:border-white'
            : 'border-[#0c1836]/20 hover:border-[#0c1836]/50 dark:border-white/15 dark:hover:border-white/40'
        }`}
      >
        <span className="truncate">{selectedOption?.label[detectedLang]}</span>
        <svg
          className={`w-4 h-4 shrink-0 text-[#0c1836]/70 dark:text-white/70 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="absolute z-30 mt-1.5 w-full rounded-xl p-1.5 bg-white dark:bg-[#081229] border border-[#0c1836]/20 dark:border-white/20 shadow-[0_16px_40px_-10px_rgba(12,24,54,0.28)] dark:shadow-[0_20px_50px_-10px_rgba(0,0,0,0.85)] space-y-1">
          {options.map((item) => {
            const isSelected = item.id === value;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onChange(item.id);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-body transition-colors duration-150 cursor-pointer text-start ${
                  isSelected
                    ? 'bg-[#0c1836] text-white font-bold dark:bg-white dark:text-[#0c1836]'
                    : 'text-[#0c1836] hover:bg-[#0c1836]/[0.08] dark:text-white/90 dark:hover:bg-white/[0.12]'
                }`}
              >
                <span>{item.label[detectedLang]}</span>
                {isSelected && (
                  <svg
                    className="w-3.5 h-3.5 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ProjectRequestModal({
  isOpen: controlledOpen,
  onClose,
  defaultService = '',
}) {
  const { lang } = useParams();
  const detectedLang =
    lang === 'fa' || document.documentElement.dir === 'rtl' ? 'fa' : 'en';
  const isRTL = detectedLang === 'fa';

  const isStoreModalOpen = useStore((state) => state.isProjectModalOpen);
  const projectModalContext = useStore((state) => state.projectModalContext);
  const closeStoreModal = useStore((state) => state.closeProjectModal);

  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen =
    controlledOpen !== undefined
      ? controlledOpen
      : internalOpen || isStoreModalOpen;

  const mountedAt = useRef(Date.now());
  const initialServiceId = resolveServiceId(defaultService);

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    country: '',
    services: initialServiceId ? [initialServiceId] : [],
    budgetRange: '$500 - $1,500',
    customBudget: '',
    timeline: '2 - 4 Weeks',
    description: '',
    honeypot: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  const handleClose = useCallback(() => {
    setInternalOpen(false);
    closeStoreModal();
    if (onClose) onClose();
  }, [closeStoreModal, onClose]);

  // پر کردن خودکار خدمت و پروژه مرجع هنگام باز شدن از استور
  useEffect(() => {
    if (!isStoreModalOpen) return;

    mountedAt.current = Date.now();
    setSubmittedData(null);
    setErrors({});
    setStep(1);

    const mappedService = resolveServiceId(projectModalContext?.service);
    const refProject = projectModalContext?.referenceProject;

    if (mappedService || refProject) {
      setFormData((prev) => {
        const nextServices = mappedService ? [mappedService] : prev.services;
        const refNote = refProject
          ? isRTL
            ? `درخواست پروژه مشابه با: ${refProject}\n`
            : `Similar project request to: ${refProject}\n`
          : '';

        return {
          ...prev,
          services: nextServices,
          description:
            refNote && !prev.description.includes(refProject)
              ? `${refNote}${prev.description}`
              : prev.description,
        };
      });
    }
  }, [isStoreModalOpen, projectModalContext, isRTL]);

  // سازگاری با رویداد سراسری open-project-modal
  useEffect(() => {
    const handleGlobalOpen = (e) => {
      const preselected = resolveServiceId(e?.detail?.service);
      if (preselected) {
        setFormData((prev) => ({
          ...prev,
          services: prev.services.includes(preselected)
            ? prev.services
            : [preselected],
        }));
      }
      mountedAt.current = Date.now();
      setSubmittedData(null);
      setErrors({});
      setStep(1);
      setInternalOpen(true);
    };

    const handleGlobalClose = () => handleClose();

    window.addEventListener('open-project-modal', handleGlobalOpen);
    window.addEventListener('close-project-modal', handleGlobalClose);
    return () => {
      window.removeEventListener('open-project-modal', handleGlobalOpen);
      window.removeEventListener('close-project-modal', handleGlobalClose);
    };
  }, [handleClose]);

  // قفل کردن اسکرول صفحه پشت مودال و بستن با Escape
  useEffect(() => {
    if (!isOpen) return;
    mountedAt.current = Date.now();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  const validateStep1 = () => {
    const errs = {};
    if (!formData.services.length) {
      errs.services = isRTL
        ? 'لطفاً حداقل یک خدمت را انتخاب کنید.'
        : 'Please select at least one service.';
    }
    if (
      formData.budgetRange === 'custom' &&
      sanitize(formData.customBudget).length < 1
    ) {
      errs.budget = isRTL
        ? 'لطفاً مبلغ پیشنهادی خود را وارد کنید.'
        : 'Please enter your proposed budget.';
    }
    if (sanitize(formData.description).length < 15) {
      errs.description = isRTL
        ? 'لطفاً توضیح کوتاهی درباره پروژه بنویسید (حداقل ۱۵ کاراکتر).'
        : 'Please briefly describe your project (min 15 characters).';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep2 = () => {
    const errs = {};
    if (sanitize(formData.fullName).length < 3) {
      errs.fullName = isRTL
        ? 'لطفاً نام و نام خانوادگی را وارد کنید.'
        : 'Please enter your full name.';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(sanitize(formData.email))) {
      errs.email = isRTL
        ? 'لطفاً یک ایمیل معتبر وارد کنید.'
        : 'Please enter a valid email address.';
    }
    const normalizedPhone = toEnglishDigits(sanitize(formData.phone));
    const phonePattern = /^[+\d\s()-]{7,20}$/;
    if (!phonePattern.test(normalizedPhone)) {
      errs.phone = isRTL
        ? 'لطفاً شماره تماس یا واتساپ معتبر وارد کنید.'
        : 'Please enter a valid phone or WhatsApp number.';
    }
    if (sanitize(formData.country).length < 2) {
      errs.country = isRTL
        ? 'لطفاً کشور محل فعالیت خود را بنویسید.'
        : 'Please enter your country.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNextStep = () => {
    if (validateStep1()) {
      setErrors({});
      setStep(2);
    }
  };

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field] || (field === 'customBudget' && errors.budget)) {
      setErrors((prev) => ({ ...prev, [field]: undefined, budget: undefined }));
    }
  };

  const toggleService = (serviceId) => {
    setFormData((prev) => {
      const exists = prev.services.includes(serviceId);
      const updated = exists
        ? prev.services.filter((item) => item !== serviceId)
        : [...prev.services, serviceId];
      return { ...prev, services: updated };
    });
    if (errors.services) {
      setErrors((prev) => ({ ...prev, services: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.honeypot) return;
    if (Date.now() - mountedAt.current < 1500) return;

    const lastSent = localStorage.getItem('ag_last_order_time');
    if (lastSent && Date.now() - Number(lastSent) < 40000) {
      setErrors({
        global: isRTL
          ? 'درخواست قبلی شما ثبت شده است. لطفاً چند لحظه صبر کنید.'
          : 'Your previous request was just sent. Please wait a moment.',
      });
      return;
    }

    if (!validateStep2()) return;

    setIsSubmitting(true);

    const resolvedBudget =
      formData.budgetRange === 'custom'
        ? sanitize(formData.customBudget)
        : formData.budgetRange;

    const requestCode = `AG-${Math.floor(100000 + Math.random() * 900000)}`;

    const orderRecord = {
      id: requestCode,
      fullName: sanitize(formData.fullName),
      email: sanitize(formData.email),
      phone: toEnglishDigits(sanitize(formData.phone)),
      country: sanitize(formData.country),
      service: formData.services.join(', '),
      services: formData.services,
      budget: resolvedBudget,
      timeline: formData.timeline,
      description: sanitize(formData.description),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    try {
      const savedOrders = JSON.parse(
        localStorage.getItem('alpha_glow_project_requests') || '[]'
      );
      localStorage.setItem(
        'alpha_glow_project_requests',
        JSON.stringify([orderRecord, ...savedOrders])
      );
      localStorage.setItem('ag_last_order_time', String(Date.now()));

      try {
        await fetch('http://localhost:3001/projectRequests', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(orderRecord),
        });
      } catch {
        // در حالت استاتیک، دیتا در localStorage ذخیره شده است
      }

      setTimeout(() => {
        setIsSubmitting(false);
        setSubmittedData(orderRecord);
        setStep(1);
        setFormData({
          fullName: '',
          email: '',
          phone: '',
          country: '',
          services: [],
          budgetRange: '$500 - $1,500',
          customBudget: '',
          timeline: '2 - 4 Weeks',
          description: '',
          honeypot: '',
        });
        setErrors({});
      }, 450);
    } catch {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedData(null);
    setStep(1);
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      country: '',
      services: [],
      budgetRange: '$500 - $1,500',
      customBudget: '',
      timeline: '2 - 4 Weeks',
      description: '',
      honeypot: '',
    });
    setErrors({});
    mountedAt.current = Date.now();
  };

  const inputClass = (hasErr) =>
    `w-full rounded-xl px-4 py-3 text-sm font-body bg-white dark:bg-white/[0.04] text-[#0c1836] dark:text-white placeholder:text-[#0c1836]/40 dark:placeholder:text-white/40 border transition-all duration-200 outline-none ${
      hasErr
        ? 'border-rose-500/80 focus:border-rose-500'
        : 'border-[#0c1836]/20 hover:border-[#0c1836]/45 focus:border-[#0c1836] dark:border-white/15 dark:hover:border-white/35 dark:focus:border-white'
    }`;

  const labelClass =
    'block text-xs sm:text-[13px] font-bold font-body text-[#0c1836]/90 dark:text-white/90 mb-2';

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-[999] flex items-center justify-center p-3 sm:p-5 overflow-y-auto alpha-no-scrollbar"
    >
      {/* پس‌زمینه تار شیشه‌ای */}
      <div
        onClick={handleClose}
        className="fixed inset-0 bg-[#030712]/70 dark:bg-[#020617]/85 backdrop-blur-md transition-opacity duration-300"
      />

      {/* بدنه اصلی مودال با پالت کاملاً سفید و سرمه‌ای */}
      <div className="alpha-glass-control relative z-10 w-full max-w-2xl max-h-[92vh] overflow-y-auto overscroll-contain alpha-no-scrollbar !rounded-3xl p-6 sm:p-8 !bg-white dark:!bg-[#081229]/95 !border !border-[#0c1836]/15 dark:!border-white/15 backdrop-blur-2xl shadow-[0_30px_90px_-20px_rgba(12,24,54,0.28)] dark:shadow-[0_35px_95px_-20px_rgba(0,0,0,0.85)]">
        {/* خط ظریف لبه بالایی مودال */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#0c1836]/25 dark:via-white/35 to-transparent"
        />

        {/* هدر مودال + دکمه بستن */}
        <div className="flex items-start justify-between gap-4 pb-5 mb-6 border-b border-[#0c1836]/12 dark:border-white/12">
          <div>
            <span
              className={`inline-block text-[11px] font-bold uppercase text-[#0c1836]/65 dark:text-white/70 font-body mb-1 ${
                isRTL ? 'tracking-[0.1em]' : 'tracking-[0.22em]'
              }`}
            >
              {isRTL ? 'شروع همکاری با الفاگلو' : 'START YOUR PROJECT'}
            </span>
            <h3 className="text-xl sm:text-2xl font-black font-heading text-[#0c1836] dark:text-white">
              {isRTL ? 'ثبت درخواست پروژه' : 'Submit Project Request'}
            </h3>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full flex items-center justify-center bg-[#0c1836]/[0.07] hover:bg-[#0c1836] text-[#0c1836] hover:text-white dark:bg-white/[0.08] dark:hover:bg-white dark:text-white dark:hover:text-[#0c1836] transition-all duration-200 cursor-pointer shrink-0"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        {/* نوار نشانگر ۲ مرحله (فقط قبل از ارسال) */}
        {!submittedData && (
          <div className="flex items-center gap-3 mb-6">
            {[
              { num: 1, label: isRTL ? 'جزئیات پروژه' : 'Project Scope' },
              { num: 2, label: isRTL ? 'اطلاعات تماس' : 'Contact Info' },
            ].map((item) => {
              const isActive = step === item.num;
              const isDone = step > item.num;
              return (
                <button
                  key={item.num}
                  type="button"
                  onClick={() => {
                    if (item.num === 1) setStep(1);
                    else if (item.num === 2 && validateStep1()) setStep(2);
                  }}
                  className="flex-1 flex flex-col gap-1.5 text-start cursor-pointer group"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center transition-colors ${
                        isActive || isDone
                          ? 'bg-[#0c1836] text-white dark:bg-white dark:text-[#0c1836]'
                          : 'bg-[#0c1836]/10 text-[#0c1836]/55 dark:bg-white/10 dark:text-white/50'
                      }`}
                    >
                      {item.num}
                    </span>
                    <span
                      className={`text-xs font-bold font-body transition-colors ${
                        isActive
                          ? 'text-[#0c1836] dark:text-white'
                          : 'text-[#0c1836]/45 dark:text-white/45'
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>
                  <div className="w-full h-1 rounded-full bg-[#0c1836]/12 dark:bg-white/12 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isActive || isDone
                          ? 'w-full bg-[#0c1836] dark:bg-white'
                          : 'w-0'
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {submittedData ? (
          /* پیام تأیید پس از ثبت موفق سفارش (فونت ۱۶ پیکسل بدون font-body) */
          <div className="py-4 text-center flex flex-col items-center justify-center space-y-4">
            <div className="w-14 h-14 rounded-full flex items-center justify-center bg-[#0c1836] text-white dark:bg-white dark:text-[#0c1836] shadow-lg">
              <svg
                className="w-7 h-7"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </div>

            <span className="px-3.5 py-1 rounded-full text-[16px] font-bold bg-[#0c1836]/[0.07] text-[#0c1836] dark:bg-white/10 dark:text-white border border-[#0c1836]/15 dark:border-white/25">
              {isRTL
                ? `شماره پیگیری: ${submittedData.id}`
                : `Request ID: ${submittedData.id}`}
            </span>

            <h4 className="text-[16px] font-bold text-[#0c1836] dark:text-white">
              {isRTL
                ? 'درخواست پروژه شما با موفقیت ثبت شد!'
                : 'Your Project Request Has Been Received!'}
            </h4>

            <p className="text-[16px] text-[#0c1836]/75 dark:text-white/75 max-w-md leading-relaxed">
              {isRTL
                ? `${submittedData.fullName} عزیز، جزئیات سفارش شما ثبت شد. تیم الفاگلو در کوتاه‌ترین زمان از طریق ایمیل یا واتساپ با شما تماس می‌گیرد.`
                : `Thank you, ${submittedData.fullName}. Your request is logged and our team will reach out via Email or WhatsApp shortly.`}
            </p>

            {/* خلاصه فشرده سفارش */}
            <div className="w-full rounded-2xl p-4 bg-[#0c1836]/[0.04] dark:bg-white/[0.04] border border-[#0c1836]/12 dark:border-white/12 text-[16px] space-y-2.5 text-start">
              <div className="flex justify-between gap-4">
                <span className="text-[#0c1836]/60 dark:text-white/60 shrink-0">
                  {isRTL ? 'خدمات:' : 'Services:'}
                </span>
                <span className="font-bold text-[#0c1836] dark:text-white text-end">
                  {submittedData.service}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#0c1836]/60 dark:text-white/60 shrink-0">
                  {isRTL ? 'بودجه و زمان:' : 'Budget & Timeline:'}
                </span>
                <span dir="ltr" className="font-bold text-[#0c1836] dark:text-white">
                  {submittedData.budget} • {submittedData.timeline}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#0c1836]/60 dark:text-white/60 shrink-0">
                  {isRTL ? 'تماس:' : 'Contact:'}
                </span>
                <span dir="ltr" className="font-semibold text-[#0c1836]/85 dark:text-white/85">
                  {submittedData.country} ({submittedData.phone})
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <a
                href="https://wa.me/message/5YJKPWGRTLRHD1"
                target="_blank"
                rel="noreferrer"
                className="px-5 py-2.5 rounded-full text-[16px] font-bold bg-[#0c1836] hover:bg-[#172b5c] text-white dark:bg-white dark:hover:bg-white/85 dark:text-[#0c1836] transition-all"
              >
                {isRTL ? 'پیگیری در واتساپ' : 'Message on WhatsApp'}
              </a>

              <button
                type="button"
                onClick={handleReset}
                className="px-5 py-2.5 rounded-full text-[16px] font-semibold border border-[#0c1836]/25 dark:border-white/25 text-[#0c1836] dark:text-white hover:bg-[#0c1836]/[0.07] dark:hover:bg-white/10 transition-all cursor-pointer"
              >
                {isRTL ? 'ثبت درخواست جدید' : 'Submit Another'}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div className="hidden" aria-hidden="true">
              <input
                type="text"
                tabIndex="-1"
                autoComplete="off"
                value={formData.honeypot}
                onChange={(e) => handleFieldChange('honeypot', e.target.value)}
              />
            </div>

            {errors.global && (
              <div className="p-3 rounded-xl text-xs sm:text-sm font-body bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300">
                {errors.global}
              </div>
            )}

            {step === 1 ? (
              /* مرحله اول: جزئیات پروژه */
              <div className="space-y-5">
                {/* انتخاب خدمات با پالت کاملاً سفید و سرمه‌ای */}
                <div>
                  <label className={labelClass}>
                    {isRTL ? 'خدمات موردنیاز *' : 'Required Services *'}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {SERVICES.map((srv) => {
                      const isChecked = formData.services.includes(srv.id);
                      return (
                        <button
                          key={srv.id}
                          type="button"
                          onClick={() => toggleService(srv.id)}
                          className={`flex items-center justify-between px-4 py-3 rounded-xl text-xs sm:text-sm font-bold font-body border transition-all duration-200 cursor-pointer text-start ${
                            isChecked
                              ? 'bg-[#0c1836] text-white border-[#0c1836] hover:bg-[#172b5c] dark:bg-white dark:text-[#0c1836] dark:border-white dark:hover:bg-white/90 shadow-sm'
                              : 'bg-white text-[#0c1836] border-[#0c1836]/20 hover:bg-[#0c1836]/[0.07] hover:border-[#0c1836]/50 dark:bg-white/[0.04] dark:text-white/90 dark:border-white/15 dark:hover:bg-white/[0.12] dark:hover:border-white/40'
                          }`}
                        >
                          <span>{srv.label[detectedLang]}</span>
                          <span
                            className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                              isChecked
                                ? 'border-white dark:border-[#0c1836] bg-white/20 dark:bg-[#0c1836]/15'
                                : 'border-[#0c1836]/35 dark:border-white/35'
                            }`}
                          >
                            {isChecked && (
                              <svg
                                className="w-2.5 h-2.5"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M20 6 9 17l-5-5" />
                              </svg>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {errors.services && (
                    <p className="mt-1.5 text-xs text-rose-500 font-body">{errors.services}</p>
                  )}
                </div>

                {/* بودجه و زمان با Dropdown اختصاصی سفید و سرمه‌ای */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>
                      {isRTL ? 'بودجه تقریبی *' : 'Estimated Budget *'}
                    </label>
                    <CustomSelect
                      value={formData.budgetRange}
                      options={BUDGET_RANGES}
                      onChange={(val) => handleFieldChange('budgetRange', val)}
                      detectedLang={detectedLang}
                      hasError={Boolean(errors.budget)}
                    />

                    {formData.budgetRange === 'custom' && (
                      <input
                        type="text"
                        placeholder={isRTL ? 'مثلاً ۹۵۰ دالر' : 'e.g. $950'}
                        value={formData.customBudget}
                        onChange={(e) => handleFieldChange('customBudget', e.target.value)}
                        className={`${inputClass(errors.budget)} mt-2`}
                      />
                    )}
                    {errors.budget && (
                      <p className="mt-1.5 text-xs text-rose-500 font-body">{errors.budget}</p>
                    )}
                  </div>

                  <div>
                    <label className={labelClass}>
                      {isRTL ? 'زمان‌بندی موردنظر *' : 'Preferred Timeline *'}
                    </label>
                    <CustomSelect
                      value={formData.timeline}
                      options={TIMELINES}
                      onChange={(val) => handleFieldChange('timeline', val)}
                      detectedLang={detectedLang}
                      hasError={Boolean(errors.timeline)}
                    />
                  </div>
                </div>

                {/* توضیحات کوتاه پروژه */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs sm:text-[13px] font-bold font-body text-[#0c1836]/90 dark:text-white/90">
                      {isRTL ? 'توضیحات پروژه *' : 'Project Brief *'}
                    </label>
                    <span className="text-[11px] font-body text-[#0c1836]/45 dark:text-white/45 tabular-nums">
                      {formData.description.length}/1000
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    maxLength={1000}
                    required
                    placeholder={
                      isRTL
                        ? 'ایده، هدف یا ویژگی‌های مهم پروژه را به اختصار بنویسید...'
                        : 'Briefly share your goals, ideas, and key requirements...'
                    }
                    value={formData.description}
                    onChange={(e) => handleFieldChange('description', e.target.value)}
                    className={`${inputClass(errors.description)} resize-none leading-relaxed`}
                  />
                  {errors.description && (
                    <p className="mt-1.5 text-xs text-rose-500 font-body">
                      {errors.description}
                    </p>
                  )}
                </div>

                {/* دکمه مرحله بعد */}
                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#0c1836] hover:bg-[#172b5c] text-white dark:bg-white dark:hover:bg-white/85 dark:text-[#0c1836] text-xs sm:text-sm font-bold font-body shadow-md transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
                  >
                    <span>{isRTL ? 'مرحله بعد' : 'Continue'}</span>
                    <svg
                      className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            ) : (
              /* مرحله دوم: اطلاعات تماس */
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>
                      {isRTL ? 'نام و نام خانوادگی *' : 'Full Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={isRTL ? 'مثال: علی احمدی' : 'e.g. Alex Morgan'}
                      value={formData.fullName}
                      onChange={(e) => handleFieldChange('fullName', e.target.value)}
                      className={inputClass(errors.fullName)}
                    />
                    {errors.fullName && (
                      <p className="mt-1.5 text-xs text-rose-500 font-body">{errors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label className={labelClass}>
                      {isRTL ? 'آدرس ایمیل *' : 'Email Address *'}
                    </label>
                    <input
                      type="email"
                      dir="ltr"
                      required
                      placeholder="client@company.com"
                      value={formData.email}
                      onChange={(e) => handleFieldChange('email', e.target.value)}
                      className={inputClass(errors.email)}
                    />
                    {errors.email && (
                      <p className="mt-1.5 text-xs text-rose-500 font-body">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>
                      {isRTL ? 'شماره تماس یا واتساپ *' : 'Phone / WhatsApp *'}
                    </label>
                    <input
                      type="tel"
                      dir="ltr"
                      required
                      placeholder="+93 79 430 0565"
                      value={formData.phone}
                      onChange={(e) => handleFieldChange('phone', e.target.value)}
                      className={inputClass(errors.phone)}
                    />
                    {errors.phone && (
                      <p className="mt-1.5 text-xs text-rose-500 font-body">{errors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label className={labelClass}>
                      {isRTL ? 'کشور محل فعالیت *' : 'Country *'}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={isRTL ? 'مثال: افغانستان، امارات...' : 'e.g. UAE, UK, USA...'}
                      value={formData.country}
                      onChange={(e) => handleFieldChange('country', e.target.value)}
                      className={inputClass(errors.country)}
                    />
                    {errors.country && (
                      <p className="mt-1.5 text-xs text-rose-500 font-body">{errors.country}</p>
                    )}
                  </div>
                </div>

                {/* فوتر مرحله دوم: بازگشت + ثبت نهایی */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#0c1836]/12 dark:border-white/12">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold font-body text-[#0c1836] dark:text-white hover:bg-[#0c1836]/[0.07] dark:hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <svg
                      className={`w-4 h-4 ${isRTL ? '' : 'rotate-180'}`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                    <span>{isRTL ? 'مرحله قبل' : 'Back'}</span>
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="group inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#0c1836] hover:bg-[#172b5c] text-white dark:bg-white dark:hover:bg-white/85 dark:text-[#0c1836] text-xs sm:text-sm font-bold font-body shadow-md transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-60 cursor-pointer"
                  >
                    <span>
                      {isSubmitting
                        ? isRTL
                          ? 'در حال ارسال...'
                          : 'Submitting...'
                        : isRTL
                        ? 'ثبت درخواست پروژه'
                        : 'Submit Request'}
                    </span>
                    <svg
                      className={`w-4 h-4 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 ${
                        isRTL ? '-scale-x-100' : ''
                      }`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M7 17 17 7" />
                      <path d="M7 7h10v10" />
                    </svg>
                  </button>
                </div>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}