import { CheckCircle2, Link2, MapPin } from 'lucide-react';
import { getCopyLocale } from '../data/content';
import type { Lang } from '../types';
import { IllustratedImage } from './IllustratedImage';

interface HowItWorksProps {
  lang: Lang;
}

const STEP_IMAGES = {
  start: '/src/assets/images/step_start_trip_1797771527969.jpg',
  share: '/src/assets/images/step_share_link_1797771528537.jpg',
  arrive: '/src/assets/images/step_safe_arrival_1797771531517.jpg',
};

export function HowItWorks({ lang }: HowItWorksProps) {
  const t = getCopyLocale(lang);

  const steps = [
    {
      title: t.how_1_t,
      desc: t.how_1_d,
      src: STEP_IMAGES.start,
      alt:
        lang === 'ur'
          ? 'فون پر سفر کی منزل اور محفوظ راستے کی پن منتخب کرنا'
          : 'Hands holding a smartphone plotting a trip route and location pin',
      icon: <MapPin className="w-10 h-10" />,
    },
    {
      title: t.how_2_t,
      desc: t.how_2_d,
      src: STEP_IMAGES.share,
      alt:
        lang === 'ur'
          ? 'سنہری لنک کے ذریعے دو فونز کا محفوظ رابطہ'
          : 'Two smartphones connected by a golden link ribbon representing trusted trip sharing',
      icon: <Link2 className="w-10 h-10" />,
    },
    {
      title: t.how_3_t,
      desc: t.how_3_d,
      src: STEP_IMAGES.arrive,
      alt:
        lang === 'ur'
          ? 'شام کے وقت گھر بخیریت پہنچنے اور روشن لالٹین کا منظر'
          : 'A welcoming home doorway glowing at twilight with a safe arrival check emblem',
      icon: <CheckCircle2 className="w-10 h-10" />,
    },
  ];

  return (
    <section id="how" className="py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="mb-6 sm:mb-8">
        <h2
          className={`font-display font-bold text-ajrak-indigo dark:text-white ${
            lang === 'ur' ? 'text-2xl sm:text-3xl leading-[1.6]' : 'text-3xl sm:text-4xl'
          }`}
        >
          {t.how_heading}
        </h2>
        <p className="text-slate-600 dark:text-slate-300 mt-1.5">{t.how_sub}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 items-stretch">
        {steps.map((step) => (
          <article
            key={step.title}
            className="group overflow-hidden rounded-3xl bg-white dark:bg-ajrak-cardDark border border-ajrak-indigo/10 dark:border-white/10 shadow-sm flex flex-col"
          >
            <IllustratedImage
              src={step.src}
              alt={step.alt}
              aspectClass="aspect-[4/3]"
              imgClassName="group-hover:scale-[1.03]"
              fallbackIcon={step.icon}
            />
            <div className="p-5 sm:p-6 space-y-2 flex-1">
              <h3 className="font-display text-xl font-bold text-ajrak-indigo dark:text-white leading-snug">
                {step.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {step.desc}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
