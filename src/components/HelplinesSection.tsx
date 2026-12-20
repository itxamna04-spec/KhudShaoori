import { useState } from 'react';
import { PhoneCall } from 'lucide-react';
import { getCopyLocale, HELPLINES } from '../data/content';
import type { Lang } from '../types';
import { IllustratedImage } from './IllustratedImage';

const HELPLINES_BANNER = '/src/assets/images/helplines_support_banner_1797771802345.jpg';

interface HelplinesSectionProps {
  lang: Lang;
  onCall: (num: string, name: string) => void;
}

type HelpFilter = 'all' | 'national' | 'provincial' | 'cyber';

export function HelplinesSection({ lang, onCall }: HelplinesSectionProps) {
  const t = getCopyLocale(lang);
  const [filter, setFilter] = useState<HelpFilter>('all');

  const items = HELPLINES.filter((h) => {
    if (filter === 'all') return true;
    if (filter === 'national') return h.region === 'national';
    if (filter === 'cyber') return h.region === 'cyber';
    return h.region === 'sindh' || h.region === 'punjab' || h.region === 'kp' || h.region === 'balochistan';
  });

  const filters: { id: HelpFilter; label: string }[] = [
    { id: 'all', label: t.help_filter_all },
    { id: 'national', label: t.help_filter_national },
    { id: 'provincial', label: t.help_filter_provincial },
    { id: 'cyber', label: t.help_filter_cyber },
  ];

  return (
    <section id="help" className="py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center mb-6 sm:mb-8">
        <div className="lg:col-span-5 space-y-4">
          <div>
            <h2
              className={`font-display font-bold text-ajrak-indigo dark:text-white ${
                lang === 'ur' ? 'text-2xl sm:text-3xl leading-[1.6]' : 'text-3xl sm:text-4xl'
              }`}
            >
              {t.help_heading}
            </h2>
            <p className="text-slate-600 dark:text-slate-300 mt-1.5">{t.help_sub}</p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-ajrak-cardDark border border-ajrak-indigo/10 dark:border-white/10 overflow-x-auto no-scrollbar max-w-full">
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`min-h-[38px] px-3.5 rounded-lg text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${
                  filter === f.id
                    ? 'bg-ajrak-indigo dark:bg-ajrak-gold text-white dark:text-ajrak-dark shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-ajrak-indigo dark:hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-3xl overflow-hidden border border-ajrak-indigo/10 dark:border-white/15 shadow-md bg-white dark:bg-ajrak-cardDark p-2">
            <IllustratedImage
              src={HELPLINES_BANNER}
              alt={
                lang === 'ur'
                  ? 'ہیلپ لائن مشیر اور خاتون فون پر پرسکون انداز میں بات کر رہی ہیں'
                  : 'A calm helpline counselor with a headset connected by phone to a woman seeking support'
              }
              aspectClass="aspect-[16/9]"
              className="rounded-2xl"
              imgClassName="object-top"
              fallbackIcon={<PhoneCall className="w-12 h-12" />}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
        {items.map((h) => (
          <button
            key={h.num}
            type="button"
            onClick={() => onCall(h.num, h.name[lang])}
            className="text-start p-5 rounded-2xl bg-white dark:bg-ajrak-cardDark border border-ajrak-indigo/10 dark:border-white/10 hover:border-ajrak-gold shadow-sm hover:shadow-md transition-all duration-150 flex flex-col justify-between gap-4 min-h-[132px] active:scale-[0.99]"
          >
            <div className="flex items-baseline justify-between gap-3 w-full">
              <span
                className={`font-display text-2xl sm:text-[26px] font-extrabold tabular-nums leading-none ${
                  h.region === 'national'
                    ? 'text-ajrak-red dark:text-red-300'
                    : 'text-ajrak-indigo dark:text-ajrak-gold'
                }`}
              >
                {h.num}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0">
                <PhoneCall className="w-3.5 h-3.5" />
                <span>{t.help_call_action}</span>
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="font-bold text-ajrak-indigo dark:text-white">{h.name[lang]}</span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600 text-xs">
                  ·
                </span>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {h.availability[lang]}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {h.desc[lang]}
              </p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
