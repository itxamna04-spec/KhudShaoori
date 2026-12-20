import { FileText, MapPin, Siren } from 'lucide-react';
import { getCopyLocale } from '../data/content';
import type { Lang } from '../types';
import { IllustratedImage } from './IllustratedImage';

interface SafetyActionsProps {
  lang: Lang;
  onOpenSOS: () => void;
  onSendLocation: () => void;
}

const SAFETY_IMAGES = {
  sos: '/src/assets/images/safety_sos_modern_1797771800168.jpg',
  location: '/src/assets/images/safety_location_modern_1797771802925.jpg',
  report: '/src/assets/images/safety_report_modern_1797771802516.jpg',
};

export function SafetyActions({ lang, onOpenSOS, onSendLocation }: SafetyActionsProps) {
  const t = getCopyLocale(lang);

  return (
    <section id="safety" className="py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="mb-6 sm:mb-8">
        <h2
          className={`font-display font-bold text-ajrak-indigo dark:text-white ${
            lang === 'ur' ? 'text-2xl sm:text-3xl leading-[1.6]' : 'text-3xl sm:text-4xl'
          }`}
        >
          {t.safety_heading}
        </h2>
        <p className="text-slate-600 dark:text-slate-300 mt-1.5">{t.safety_sub}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 items-stretch">
        {/* SOS Alert */}
        <button
          type="button"
          onClick={onOpenSOS}
          className="group text-start overflow-hidden rounded-3xl bg-ajrak-red hover:bg-ajrak-redDark text-white shadow-md hover:shadow-lg transition-all duration-150 flex flex-col active:scale-[0.99]"
        >
          <div className="w-full p-2.5 pb-0">
            <IllustratedImage
              src={SAFETY_IMAGES.sos}
              alt={lang === 'ur' ? 'ایمرجنسی الرٹ فون آئیکون' : 'Smartphone radiating an emergency alert signal'}
              aspectClass="aspect-[4/3]"
              className="rounded-2xl"
              imgClassName="group-hover:scale-[1.03]"
              fallbackIcon={<Siren className="w-10 h-10" />}
            />
          </div>
          <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-2">
            <div>
              <h3 className="font-display text-2xl font-bold leading-snug">{t.card_sos_t}</h3>
              <p className="text-white/90 text-sm mt-1.5 leading-relaxed">{t.card_sos_d}</p>
            </div>
          </div>
        </button>

        {/* Send My Location */}
        <button
          type="button"
          onClick={onSendLocation}
          className="group text-start overflow-hidden rounded-3xl bg-white dark:bg-ajrak-cardDark border border-ajrak-indigo/10 dark:border-white/10 hover:border-ajrak-gold shadow-sm hover:shadow-md transition-all duration-150 flex flex-col active:scale-[0.99]"
        >
          <div className="w-full p-2.5 pb-0">
            <IllustratedImage
              src={SAFETY_IMAGES.location}
              alt={lang === 'ur' ? 'شہری نقشے پر سنہری لوکیشن پن' : 'Isometric modern city block with a glowing location pin'}
              aspectClass="aspect-[4/3]"
              className="rounded-2xl"
              imgClassName="group-hover:scale-[1.03]"
              fallbackIcon={<MapPin className="w-10 h-10" />}
            />
          </div>
          <div className="p-5 sm:p-6 flex-1">
            <h3 className="font-display text-2xl font-bold text-ajrak-indigo dark:text-white leading-snug">
              {t.card_loc_t}
            </h3>
            <p className="text-slate-600 dark:text-slate-300 text-sm mt-1.5 leading-relaxed">
              {t.card_loc_d}
            </p>
          </div>
        </button>

        {/* Report It */}
        <a
          href="#report"
          className="group text-start overflow-hidden rounded-3xl bg-white dark:bg-ajrak-cardDark border border-ajrak-indigo/10 dark:border-white/10 hover:border-ajrak-indigo/35 dark:hover:border-ajrak-gold shadow-sm hover:shadow-md transition-all duration-150 flex flex-col active:scale-[0.99]"
        >
          <div className="w-full p-2.5 pb-0">
            <IllustratedImage
              src={SAFETY_IMAGES.report}
              alt={lang === 'ur' ? 'نجی شکایت لکھنے کے لیے نوٹ پیڈ اور تالا' : 'Notepad, pencil, magnifying glass, and privacy padlock'}
              aspectClass="aspect-[4/3]"
              className="rounded-2xl"
              imgClassName="group-hover:scale-[1.03]"
              fallbackIcon={<FileText className="w-10 h-10" />}
            />
          </div>
          <div className="p-5 sm:p-6 flex-1">
            <h3 className="font-display text-2xl font-bold text-ajrak-indigo dark:text-white leading-snug">
              {t.card_rep_t}
            </h3>
            <p className="text-slate-600 dark:text-slate-300 text-sm mt-1.5 leading-relaxed">
              {t.card_rep_d}
            </p>
          </div>
        </a>
      </div>
    </section>
  );
}
