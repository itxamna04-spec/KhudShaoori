import { Download } from 'lucide-react';
import { getCopyLocale } from '../data/content';
import type { Lang } from '../types';

interface FooterProps {
  lang: Lang;
}

export function Footer({ lang }: FooterProps) {
  const t = getCopyLocale(lang);

  return (
    <footer className="mt-10 bg-ajrak-dark text-slate-300 border-t border-white/10 pb-20 md:pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="font-display text-xl font-bold text-white">{t.brand}</div>
            <p className="text-sm text-slate-300">
              {t.footer_note} {t.footer_emergency}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="/khud-shaoori-app.zip"
              download="khud-shaoori-app.zip"
              className="min-h-[40px] inline-flex items-center gap-2 px-4 rounded-xl bg-white/10 hover:bg-ajrak-gold hover:text-ajrak-dark text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>{lang === 'ur' ? 'مکمل زپ فائل ڈاؤن لوڈ کریں' : 'Download project (.zip)'}</span>
            </a>
            <div className="text-xs text-slate-400 whitespace-nowrap">{t.footer_copyright}</div>
          </div>
        </div>

        <p className="text-xs text-slate-400 pt-4 border-t border-white/10 max-w-3xl leading-relaxed">
          {t.footer_disclaimer}
        </p>
      </div>
    </footer>
  );
}
