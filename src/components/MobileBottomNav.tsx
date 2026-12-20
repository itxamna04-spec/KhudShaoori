import { BookOpen, MapPin, Phone, ShieldAlert, Siren } from 'lucide-react';
import { getCopyLocale } from '../data/content';
import type { Lang } from '../types';

interface MobileBottomNavProps {
  lang: Lang;
  activeSection: string;
  onOpenSOS: () => void;
}

export function MobileBottomNav({ lang, activeSection, onOpenSOS }: MobileBottomNavProps) {
  const t = getCopyLocale(lang);

  const linkClass = (id: string) =>
    `flex flex-col items-center justify-center min-h-[48px] gap-0.5 text-[11px] font-bold transition-colors duration-150 whitespace-nowrap ${
      activeSection === id
        ? 'text-ajrak-indigo dark:text-ajrak-gold'
        : 'text-slate-500 dark:text-slate-400 hover:text-ajrak-indigo dark:hover:text-white'
    }`;

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-ajrak-dark/95 backdrop-blur-md border-t border-ajrak-indigo/10 dark:border-white/10 pb-safe"
    >
      <div className="grid grid-cols-5 items-center h-14 px-1">
        <a href="#safety" className={linkClass('safety')}>
          <ShieldAlert className="w-5 h-5" strokeWidth={activeSection === 'safety' ? 2.4 : 1.9} />
          <span className="leading-none">{t.nav_safety}</span>
        </a>

        <a href="#trip" className={linkClass('trip')}>
          <MapPin className="w-5 h-5" strokeWidth={activeSection === 'trip' ? 2.4 : 1.9} />
          <span className="leading-none">{t.nav_trip}</span>
        </a>

        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={onOpenSOS}
            aria-label={t.card_sos_t}
            className="w-12 h-11 rounded-2xl bg-ajrak-red hover:bg-ajrak-redDark text-white font-extrabold text-xs tracking-wide shadow-md flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-transform duration-150"
          >
            <Siren className="w-4 h-4" strokeWidth={2.4} />
            <span className="leading-none text-[10px]">{t.bottom_sos}</span>
          </button>
        </div>

        <a href="#rights" className={linkClass('rights')}>
          <BookOpen className="w-5 h-5" strokeWidth={activeSection === 'rights' ? 2.4 : 1.9} />
          <span className="leading-none">{t.nav_rights}</span>
        </a>

        <a href="#help" className={linkClass('help')}>
          <Phone className="w-5 h-5" strokeWidth={activeSection === 'help' ? 2.4 : 1.9} />
          <span className="leading-none">{t.bottom_help}</span>
        </a>
      </div>
    </nav>
  );
}
