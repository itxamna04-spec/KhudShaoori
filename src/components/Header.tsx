import { Moon, ShieldCheck, Sun } from 'lucide-react';
import { getCopyLocale } from '../data/content';
import type { Lang, Theme } from '../types';

interface HeaderProps {
  lang: Lang;
  theme: Theme;
  activeSection: string;
  isViewerMode: boolean;
  onToggleTheme: () => void;
  onToggleLang: () => void;
  onExitViewer?: () => void;
}

const NAV_ITEMS = [
  { id: 'safety', key: 'nav_safety' },
  { id: 'trip', key: 'nav_trip' },
  { id: 'report', key: 'nav_report' },
  { id: 'rights', key: 'nav_rights' },
  { id: 'help', key: 'nav_help' },
] as const;

export function Header({
  lang,
  theme,
  activeSection,
  isViewerMode,
  onToggleTheme,
  onToggleLang,
  onExitViewer,
}: HeaderProps) {
  const t = getCopyLocale(lang);

  return (
    <header className="sticky top-0 z-40 h-14 md:h-16 bg-white/95 dark:bg-ajrak-dark/95 backdrop-blur-md border-b border-ajrak-indigo/10 dark:border-white/10">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Brand */}
        <a
          href={isViewerMode ? '#top' : '#top'}
          onClick={(e) => {
            if (isViewerMode && onExitViewer) {
              e.preventDefault();
              onExitViewer();
            }
          }}
          className="flex items-center gap-2.5 shrink-0 whitespace-nowrap group min-h-[40px]"
        >
          <span className="w-8 h-8 md:w-9 md:h-9 rounded-xl bg-ajrak-indigo dark:bg-ajrak-gold flex items-center justify-center shadow-sm transition-transform duration-150 group-hover:scale-105 shrink-0">
            <ShieldCheck className="w-5 h-5 text-ajrak-gold dark:text-ajrak-dark" strokeWidth={2.2} />
          </span>
          <span className="font-display font-bold text-lg md:text-xl tracking-tight text-ajrak-indigo dark:text-white whitespace-nowrap shrink-0">
            {t.brand}
          </span>
        </a>

        {/* Desktop & Tablet Nav Links */}
        {!isViewerMode && (
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-semibold text-ajrak-indigo/80 dark:text-slate-200"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-ajrak-indigo dark:hover:text-ajrak-gold ${
                    isActive
                      ? 'text-ajrak-indigo dark:text-ajrak-gold font-bold'
                      : ''
                  }`}
                >
                  {t[item.key]}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-ajrak-gold"
                    />
                  )}
                </a>
              );
            })}
          </nav>
        )}

        {/* Utility & Quick Exit Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? t.toggle_theme_light : t.toggle_theme_dark}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl border border-ajrak-indigo/15 dark:border-white/20 text-ajrak-indigo dark:text-ajrak-gold hover:bg-ajrak-indigo/5 dark:hover:bg-white/10 transition-colors duration-150 shrink-0"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleLang}
            className="min-h-[40px] px-3 rounded-xl border border-ajrak-indigo/15 dark:border-white/20 text-xs sm:text-sm font-bold text-ajrak-indigo dark:text-white hover:bg-ajrak-indigo/5 dark:hover:bg-white/10 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            {t.lang_switch}
          </button>

          <a
            href="https://www.google.com"
            rel="noopener noreferrer"
            className="min-h-[40px] inline-flex items-center px-3 sm:px-3.5 rounded-xl bg-ajrak-red hover:bg-ajrak-redDark text-white text-xs sm:text-sm font-bold shadow-sm transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            {t.quick_exit}
          </a>
        </div>
      </div>
    </header>
  );
}
