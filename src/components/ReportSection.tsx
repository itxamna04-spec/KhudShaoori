import { useMemo, useState } from 'react';
import { Copy, FileText, PhoneCall, RotateCcw } from 'lucide-react';
import { getAuthorityRecommendation, getCopyLocale } from '../data/content';
import type { IncidentType, Lang, Province } from '../types';
import { IllustratedImage } from './IllustratedImage';

const REPORT_ILLUSTRATION = '/src/assets/images/report_support_illustration_1797771530061.jpg';

interface ReportSectionProps {
  lang: Lang;
  onCall: (num: string, name: string) => void;
  onCopy: (text: string) => void;
  onShowToast: (msg: string) => void;
}

const INCIDENT_KEYS: IncidentType[] = ['public', 'work', 'online', 'domestic'];
const PROVINCE_KEYS: Province[] = ['national', 'sindh', 'punjab', 'kp', 'balochistan'];

export function ReportSection({ lang, onCall, onCopy, onShowToast }: ReportSectionProps) {
  const t = getCopyLocale(lang);
  const [incidentType, setIncidentType] = useState<IncidentType>('public');
  const [province, setProvince] = useState<Province>('national');
  const [whereWhen, setWhereWhen] = useState('');
  const [description, setDescription] = useState('');

  const recommendation = useMemo(
    () => getAuthorityRecommendation(incidentType, province),
    [incidentType, province],
  );

  const summaryText = useMemo(() => {
    const typeLabel = t.rep_types[incidentType];
    const provLabel = t.provinces[province];
    const w = whereWhen.trim() || (lang === 'ur' ? 'درج نہیں کیا گیا' : 'Not specified');
    const d = description.trim() || (lang === 'ur' ? 'تفصیل درج نہیں کی گئی' : 'No details entered');
    return lang === 'ur'
      ? `شکایت کا خلاصہ\nقسم: ${typeLabel}\nعلاقہ: ${provLabel}\nکہاں اور کب: ${w}\nتفصیل: ${d}\nتجویز کردہ ہیلپ لائن: ${recommendation.num}`
      : `Complaint Summary\nType: ${typeLabel}\nRegion: ${provLabel}\nWhere & When: ${w}\nDetails: ${d}\nRecommended Helpline: ${recommendation.num}`;
  }, [incidentType, province, whereWhen, description, recommendation.num, lang, t.rep_types, t.provinces]);

  const handleClear = () => {
    setWhereWhen('');
    setDescription('');
    onShowToast(t.rep_cleared_toast);
  };

  return (
    <section id="report" className="py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="bg-white dark:bg-ajrak-cardDark rounded-3xl shadow-sm border border-ajrak-indigo/10 dark:border-white/10 p-5 sm:p-8 lg:p-10">
        <div className="mb-6 sm:mb-8 pb-5 border-b border-ajrak-indigo/10 dark:border-white/10">
          <h2
            className={`font-display font-bold text-ajrak-indigo dark:text-white ${
              lang === 'ur' ? 'text-2xl sm:text-3xl leading-[1.6]' : 'text-3xl sm:text-4xl'
            }`}
          >
            {t.rep_heading}
          </h2>
          <p className="text-slate-600 dark:text-slate-300 mt-1">{t.rep_sub}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* Form */}
          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="repType"
                  className="block text-sm font-bold text-ajrak-indigo dark:text-slate-100 mb-1.5"
                >
                  {t.rep_type_lbl}
                </label>
                <select
                  id="repType"
                  value={incidentType}
                  onChange={(e) => setIncidentType(e.target.value as IncidentType)}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-ajrak-ground dark:bg-ajrak-dark text-ajrak-dark dark:text-white border border-ajrak-indigo/15 dark:border-white/15 focus:outline-none focus:ring-2 focus:ring-ajrak-gold"
                >
                  {INCIDENT_KEYS.map((key) => (
                    <option key={key} value={key}>
                      {t.rep_types[key]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="repProv"
                  className="block text-sm font-bold text-ajrak-indigo dark:text-slate-100 mb-1.5"
                >
                  {t.rep_province_lbl}
                </label>
                <select
                  id="repProv"
                  value={province}
                  onChange={(e) => setProvince(e.target.value as Province)}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-ajrak-ground dark:bg-ajrak-dark text-ajrak-dark dark:text-white border border-ajrak-indigo/15 dark:border-white/15 focus:outline-none focus:ring-2 focus:ring-ajrak-gold"
                >
                  {PROVINCE_KEYS.map((key) => (
                    <option key={key} value={key}>
                      {t.provinces[key]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="repWhere"
                className="block text-sm font-bold text-ajrak-indigo dark:text-slate-100 mb-1.5"
              >
                {t.rep_where_lbl}
              </label>
              <input
                id="repWhere"
                type="text"
                value={whereWhen}
                onChange={(e) => setWhereWhen(e.target.value)}
                placeholder={t.ph_rep_where}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-ajrak-ground dark:bg-ajrak-dark text-ajrak-dark dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-ajrak-indigo/15 dark:border-white/15 focus:outline-none focus:ring-2 focus:ring-ajrak-gold"
              />
            </div>

            <div>
              <label
                htmlFor="repDesc"
                className="block text-sm font-bold text-ajrak-indigo dark:text-slate-100 mb-1.5"
              >
                {t.rep_desc_lbl}
              </label>
              <textarea
                id="repDesc"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t.ph_rep_desc}
                className="w-full px-4 py-3 rounded-xl bg-ajrak-ground dark:bg-ajrak-dark text-ajrak-dark dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-ajrak-indigo/15 dark:border-white/15 focus:outline-none focus:ring-2 focus:ring-ajrak-gold leading-relaxed"
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onCall(recommendation.num, recommendation.label[lang])}
                className="min-h-[48px] flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 rounded-xl bg-ajrak-indigo hover:bg-ajrak-indigoSoft text-white font-bold shadow-sm transition-colors whitespace-nowrap"
              >
                <PhoneCall className="w-4 h-4 shrink-0" />
                <span>{t.rep_call_btn}</span>
              </button>
              <button
                type="button"
                onClick={() => onCopy(summaryText)}
                className="min-h-[48px] flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 rounded-xl bg-ajrak-gold hover:bg-ajrak-goldDark text-ajrak-dark font-bold shadow-sm transition-colors whitespace-nowrap"
              >
                <Copy className="w-4 h-4 shrink-0" />
                <span>{t.rep_copy_btn}</span>
              </button>
              {(whereWhen || description) && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="min-h-[48px] inline-flex items-center justify-center gap-1.5 px-4 rounded-xl text-slate-600 dark:text-slate-300 font-bold hover:text-ajrak-red dark:hover:text-red-300 hover:bg-ajrak-red/5 transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" />
                  <span>{t.rep_clear_btn}</span>
                </button>
              )}
            </div>
          </div>

          {/* Authority Guidance & Live Summary Preview */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl overflow-hidden border border-ajrak-indigo/10 dark:border-white/10">
              <IllustratedImage
                src={REPORT_ILLUSTRATION}
                alt={
                  lang === 'ur'
                    ? 'ایک خاتون سکون اور رازداری سے ڈائری میں اپنی شکایت کی تفصیل لکھ رہی ہیں'
                    : 'A calm woman writing private notes in a journal beside a teacup and protective shield motif'
                }
                aspectClass="aspect-[4/3]"
                imgClassName="object-top"
                fallbackIcon={<FileText className="w-10 h-10" />}
              />
            </div>

            <div className="p-5 rounded-2xl bg-ajrak-gold/15 dark:bg-ajrak-gold/10 space-y-2">
              <p className="text-sm font-bold text-ajrak-dark dark:text-ajrak-gold leading-relaxed">
                {recommendation.text[lang]}
              </p>
              <div className="font-display text-2xl font-extrabold text-ajrak-indigo dark:text-white tabular-nums">
                {recommendation.num}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-ajrak-ground dark:bg-ajrak-dark space-y-2">
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                {t.rep_preview_lbl}
              </div>
              <pre className="whitespace-pre-wrap break-words font-sans text-xs sm:text-sm text-ajrak-dark dark:text-slate-200 leading-relaxed">
                {summaryText}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
