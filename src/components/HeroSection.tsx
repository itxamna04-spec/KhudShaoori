import { ArrowDownRight, PhoneCall, ShieldCheck } from 'lucide-react';
import { getCopyLocale } from '../data/content';
import type { Lang } from '../types';
import { IllustratedImage } from './IllustratedImage';

interface HeroSectionProps {
  lang: Lang;
  hasActiveTrip: boolean;
  onCall: (num: string, name: string) => void;
}

const HERO_ILLUSTRATION = '/src/assets/images/hero_modern_commute_1797771800634.jpg';

export function HeroSection({ lang, hasActiveTrip, onCall }: HeroSectionProps) {
  const t = getCopyLocale(lang);

  return (
    <section
      id="top"
      className="pt-8 pb-10 sm:pt-12 sm:pb-14 lg:pt-16 lg:pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
    >
      <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Copy Column */}
        <div className="lg:col-span-6 space-y-5 sm:space-y-6">
          <p className="text-xs sm:text-sm font-bold text-ajrak-indigo/80 dark:text-ajrak-gold tracking-wide">
            {t.hero_eyebrow}
          </p>

          <h1
            className={`font-display font-extrabold text-ajrak-indigo dark:text-white tracking-tight ${
              lang === 'ur'
                ? 'text-3xl sm:text-4xl lg:text-5xl leading-[1.65]'
                : 'text-4xl sm:text-5xl lg:text-6xl leading-[1.08]'
            }`}
            style={{ textWrap: 'balance' }}
          >
            {t.hero_title}
          </h1>

          <p className="text-base sm:text-lg text-slate-700 dark:text-slate-300 max-w-2xl leading-relaxed">
            {t.hero_desc}
          </p>

          {/* Primary Actions */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 pt-1">
            <a
              href="#trip"
              className="min-h-[48px] inline-flex items-center justify-center px-6 py-3 rounded-xl bg-ajrak-indigo hover:bg-ajrak-indigoSoft text-white font-bold shadow-sm transition-colors duration-150 whitespace-nowrap"
            >
              {hasActiveTrip ? t.trip_active_pill : t.cta_trip}
            </a>
            <a
              href="#rights"
              className="min-h-[48px] inline-flex items-center justify-center px-6 py-3 rounded-xl bg-ajrak-gold hover:bg-ajrak-goldDark text-ajrak-dark font-bold shadow-sm transition-colors duration-150 whitespace-nowrap"
            >
              {t.cta_rights}
            </a>
            <a
              href="#how"
              className="min-h-[48px] inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl border border-ajrak-indigo/20 dark:border-white/25 text-ajrak-indigo dark:text-white font-bold hover:bg-ajrak-indigo/5 dark:hover:bg-white/10 transition-colors duration-150 whitespace-nowrap"
            >
              <span>{t.cta_how}</span>
              <ArrowDownRight className="w-4 h-4 shrink-0" />
            </a>
          </div>

          {/* Inline Emergency Strip */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-3 border-t border-ajrak-indigo/10 dark:border-white/10 text-sm">
            <span className="text-slate-600 dark:text-slate-400 font-medium">{t.quick_emerg}</span>
            <button
              type="button"
              onClick={() => onCall('15', lang === 'ur' ? 'پولیس ایمرجنسی' : 'Police Emergency')}
              className="min-h-[36px] inline-flex items-center gap-1.5 font-bold text-ajrak-red dark:text-red-300 hover:underline whitespace-nowrap tabular-nums"
            >
              <PhoneCall className="w-4 h-4 shrink-0" />
              <span>{t.call_15_short}</span>
            </button>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
              ·
            </span>
            <button
              type="button"
              onClick={() => onCall('1122', lang === 'ur' ? 'ریسکیو ایمرجنسی' : 'Rescue Emergency')}
              className="min-h-[36px] inline-flex items-center gap-1.5 font-bold text-ajrak-red dark:text-red-300 hover:underline whitespace-nowrap tabular-nums"
            >
              <PhoneCall className="w-4 h-4 shrink-0" />
              <span>{t.call_1122_short}</span>
            </button>
          </div>
        </div>

        {/* Hero Editorial Illustration */}
        <div className="lg:col-span-6">
          <div className="relative mx-auto max-w-xl lg:max-w-none">
            <div
              aria-hidden="true"
              className="absolute -inset-3 bg-ajrak-gold/20 dark:bg-ajrak-gold/10 rounded-[2rem] blur-2xl"
            />
            <div className="relative rounded-3xl overflow-hidden border border-ajrak-indigo/10 dark:border-white/15 shadow-xl bg-white dark:bg-ajrak-cardDark p-2 sm:p-2.5">
              <IllustratedImage
                src={HERO_ILLUSTRATION}
                alt={
                  lang === 'ur'
                    ? 'دو پُراعتماد خواتین جدید شہر کی روشن سڑک پر چلتے ہوئے فون پر محفوظ راستہ دیکھ رہی ہیں'
                    : 'Two confident young women in everyday modern clothes walking along a sunlit city street while checking a route pin'
                }
                aspectClass="aspect-[4/3]"
                className="rounded-2xl"
                imgClassName="object-center"
                priority
                fallbackIcon={<ShieldCheck className="w-12 h-12" />}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
