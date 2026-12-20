import { useMemo, useState } from 'react';
import { Copy, ExternalLink, Scale, Search, X } from 'lucide-react';
import { getCopyLocale, RIGHTS_DATA } from '../data/content';
import type { Lang, RightCategory } from '../types';
import { IllustratedImage } from './IllustratedImage';

const RIGHTS_BANNER = '/src/assets/images/rights_justice_banner_1797771530493.jpg';

interface RightsSectionProps {
  lang: Lang;
  onCopy: (text: string, toastMsg?: string) => void;
}

const CATEGORIES: RightCategory[] = ['All', 'Basic', 'Safety', 'Work', 'Property', 'Marriage'];

export function RightsSection({ lang, onCopy }: RightsSectionProps) {
  const t = getCopyLocale(lang);
  const [selectedCat, setSelectedCat] = useState<RightCategory>('All');
  const [query, setQuery] = useState('');

  const filteredRights = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RIGHTS_DATA.filter((item) => {
      if (selectedCat !== 'All' && item.cat !== selectedCat) return false;
      if (!q) return true;
      return (
        item.title.en.toLowerCase().includes(q) ||
        item.title.ur.includes(q) ||
        item.law.en.toLowerCase().includes(q) ||
        item.law.ur.includes(q) ||
        item.text.en.toLowerCase().includes(q) ||
        item.text.ur.includes(q) ||
        item.cat.toLowerCase().includes(q)
      );
    });
  }, [selectedCat, query]);

  return (
    <section id="rights" className="py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center mb-8">
        <div className="lg:col-span-5 space-y-3">
          <h2
            className={`font-display font-bold text-ajrak-indigo dark:text-white ${
              lang === 'ur' ? 'text-2xl sm:text-4xl leading-[1.6]' : 'text-3xl sm:text-5xl leading-[1.08]'
            }`}
            style={{ textWrap: 'balance' }}
          >
            {t.rights_heading}
          </h2>
          <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg leading-relaxed">
            {t.rights_sub}
          </p>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-3xl overflow-hidden border border-ajrak-indigo/10 dark:border-white/15 shadow-md bg-white dark:bg-ajrak-cardDark p-2">
            <IllustratedImage
              src={RIGHTS_BANNER}
              alt={
                lang === 'ur'
                  ? 'مختلف شعبوں سے تعلق رکھنے والی پُراعتماد پاکستانی خواتین انصاف کے ترازو اور محرابوں کے سامنے کھڑی ہیں'
                  : 'Four confident Pakistani women standing together before geometric archways and golden scales of justice'
              }
              aspectClass="aspect-[16/9]"
              className="rounded-2xl"
              imgClassName="object-top"
              fallbackIcon={<Scale className="w-12 h-12" />}
            />
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 sm:mb-8">
        <div
          role="tablist"
          aria-label="Legal right categories"
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0"
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCat === cat;
            return (
              <button
                key={cat}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`min-h-[42px] px-4 rounded-xl text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-ajrak-gold text-ajrak-dark shadow-sm'
                    : 'bg-white dark:bg-ajrak-cardDark text-ajrak-indigo dark:text-slate-200 border border-ajrak-indigo/15 dark:border-white/15 hover:border-ajrak-gold'
                }`}
              >
                {t.categories[cat]}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-80 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.rights_search_ph}
            aria-label={t.rights_search_ph}
            className="w-full min-h-[44px] ps-10 pe-9 py-2 rounded-xl bg-white dark:bg-ajrak-cardDark text-ajrak-dark dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-ajrak-indigo/15 dark:border-white/15 text-sm focus:outline-none focus:ring-2 focus:ring-ajrak-gold"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute top-1/2 -translate-y-1/2 end-2.5 p-1 text-slate-400 hover:text-ajrak-indigo dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Count Meta */}
      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-4 tabular-nums">
        {filteredRights.length} / {RIGHTS_DATA.length} {t.rights_count_label}
      </p>

      {/* Grid or Empty State */}
      {filteredRights.length === 0 ? (
        <div className="p-8 rounded-3xl bg-white dark:bg-ajrak-cardDark border border-ajrak-indigo/10 dark:border-white/10 text-center space-y-3">
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">{t.rights_empty}</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCat('All');
              setQuery('');
            }}
            className="min-h-[42px] px-5 rounded-xl bg-ajrak-indigo dark:bg-ajrak-gold text-white dark:text-ajrak-dark text-sm font-bold"
          >
            {t.categories.All}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 items-stretch">
          {filteredRights.map((r) => (
            <article
              key={r.id}
              className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-ajrak-cardDark border border-ajrak-indigo/10 dark:border-white/10 shadow-sm flex flex-col justify-between gap-5"
            >
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="text-ajrak-indigo dark:text-ajrak-gold font-bold">
                    {t.categories[r.cat]}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{r.law[lang]}</span>
                </p>
                <h3 className="font-display text-xl font-bold text-ajrak-indigo dark:text-white leading-snug">
                  {r.title[lang]}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {r.text[lang]}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 pt-3 border-t border-ajrak-indigo/10 dark:border-white/10">
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-ajrak-indigo dark:text-ajrak-gold hover:underline min-h-[32px] whitespace-nowrap"
                >
                  <span>{t.rights_source}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
                <button
                  type="button"
                  onClick={() =>
                    onCopy(
                      `${r.title[lang]} (${r.law[lang]})\n${r.text[lang]}\n${r.url}`,
                      t.rights_copied,
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-ajrak-indigo dark:hover:text-white min-h-[32px] px-2 rounded-lg hover:bg-ajrak-indigo/5 dark:hover:bg-white/10 transition-colors whitespace-nowrap"
                >
                  <Copy className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.rights_copy}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
