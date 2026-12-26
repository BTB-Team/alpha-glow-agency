import { useParams } from 'react-router-dom';
import { Target, Eye } from 'lucide-react';
import HexBackground from '../HexBackground';
import fa from '../../locales/fa.json';
import en from '../../locales/en.json';
import AboutStats from '../home/AboutStats';

export default function AboutMissionVision() {
  const { lang } = useParams();
  const currentLang = lang === 'fa' ? 'fa' : 'en';
  const isRTL = currentLang === 'fa';
  const t = currentLang === 'en' ? en : fa;

  const data = t.aboutMissionVision;
  if (!data) return null;

  const cards = [
    {
      id: 'mission',
      icon: Target,
      title: data.mission.title,
      tag: data.mission.tag,
      description: data.mission.description,
    },
    {
      id: 'vision',
      icon: Eye,
      title: data.vision.title,
      tag: data.vision.tag,
      description: data.vision.description,
    },
  ];

  return (
    <section
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative w-full py-20 md:py-28 overflow-hidden bg-white dark:bg-alpha-dark border-t border-[#0c1836]/10 dark:border-white/10 transition-colors duration-500"
    >
      {/* پس‌زمینه شش‌ضلعی تعاملی (پشت کارت‌ها) */}
      <HexBackground />

      {/* هاله نوری ملایم و سبک در پس‌زمینه */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 55% 42% at 50% 50%, rgba(33, 54, 104, 0.22) 0%, transparent 72%)',
        }}
      />

      <div className="container-custom relative z-10 max-w-6xl mx-auto px-5 sm:px-6">
        {/* هدر سکشن */}
        <div className="flex flex-col items-center text-center mb-14 md:mb-16">
          <div className="flex items-center gap-4 mb-3">
            <span className="w-12 md:w-16 h-[1.5px] bg-gradient-to-r from-transparent via-blue-500 to-sky-400" />
            <span
              className={`text-xs md:text-sm font-bold uppercase text-blue-900 dark:text-sky-300 font-body ${
                isRTL ? 'tracking-[0.12em]' : 'tracking-[0.28em]'
              }`}
            >
              {data.badge}
            </span>
            <span className="w-12 md:w-16 h-[1.5px] bg-gradient-to-l from-transparent via-blue-500 to-sky-400" />
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black font-heading tracking-tight text-[#0c1836] dark:text-white">
            <span>{data.titlePart1} </span>
            <span className="bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-950 dark:from-white dark:via-sky-200 dark:to-sky-400 bg-clip-text text-transparent font-heading">
              {data.titleHighlight}
            </span>
          </h2>
        </div>

        {/* شبکه دو ستونه کارت‌ها با گلس اصلی پروژه */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {cards.map((card) => {
            const IconComponent = card.icon;
            return (
              <div
                key={card.id}
                className="alpha-glass-control !rounded-2xl group relative p-7 sm:p-9 bg-white/80 dark:bg-white/[0.05] !border !border-[#0c1836]/15 dark:!border-white/15 hover:!border-[#0c1836]/35 dark:hover:!border-white/30 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between overflow-hidden"
              >
                <div>
                  {/* هدر کارت: آیکون هماهنگ با پالت اصلی + عنوان */}
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-[#0c1836]/[0.06] dark:bg-white/[0.08] border border-[#0c1836]/12 dark:border-white/15 flex items-center justify-center text-[#0c1836] dark:text-white shrink-0 transition-transform duration-300 group-hover:scale-105">
                      <IconComponent size={28} strokeWidth={2} />
                    </div>

                    <div className="flex flex-col items-start text-start">
                      <span
                        className={`text-[11px] sm:text-xs font-bold uppercase text-[#0c1836]/60 dark:text-sky-300 font-body mb-0.5 ${
                          isRTL ? 'tracking-[0.08em]' : 'tracking-[0.2em]'
                        }`}
                      >
                        {card.tag}
                      </span>
                      <h3 className="text-xl sm:text-2xl font-black font-heading text-[#0c1836] dark:text-white tracking-tight">
                        {card.title}
                      </h3>
                    </div>
                  </div>

                  {/* متن کارت */}
                  <p className="font-body text-slate-600 dark:text-slate-300 text-sm sm:text-[15px] leading-7 sm:leading-8 text-justify">
                    {card.description}
                  </p>
                </div>

                {/* خط ظریف پایین کارت هم‌رنگ پالت */}
                <div className="w-10 h-[2px] rounded-full bg-[#0c1836]/25 dark:bg-white/25 group-hover:w-16 group-hover:bg-[#0c1836] dark:group-hover:bg-white mt-7 transition-all duration-300" />
              </div>
            );
          })}
        </div>

        <AboutStats embedded />
      </div>
    </section>
  );
}