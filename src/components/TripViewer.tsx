import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  PhoneCall,
  Siren,
} from 'lucide-react';
import { getCopyLocale } from '../data/content';
import type { Lang, Trip } from '../types';
import { formatClockTime, formatMMSS } from '../utils/trip';
import { IllustratedImage } from './IllustratedImage';

const TRIP_BANNER = '/src/assets/images/trip_viewer_modern_1797771804016.jpg';

interface TripViewerProps {
  lang: Lang;
  trip: Trip | null;
  onExit: () => void;
  onCall: (num: string, name: string) => void;
}

export function TripViewer({ lang, trip, onExit, onCall }: TripViewerProps) {
  const t = getCopyLocale(lang);
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!trip || trip.status === 'safe') return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [trip]);

  if (!trip) {
    return (
      <section className="flex-1 py-12 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-2xl mx-auto w-full">
        <div className="bg-white dark:bg-ajrak-cardDark rounded-3xl shadow-md border border-ajrak-indigo/10 dark:border-white/10 p-6 sm:p-10 space-y-5 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-ajrak-indigo/10 dark:bg-white/10 flex items-center justify-center text-ajrak-indigo dark:text-ajrak-gold">
            <MapPin className="w-7 h-7" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ajrak-indigo dark:text-white">
            {t.viewer_not_found_title}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.viewer_not_found_desc}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={() => onCall('15', lang === 'ur' ? 'پولیس ایمرجنسی' : 'Police Emergency')}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-ajrak-red hover:bg-ajrak-redDark text-white font-bold text-sm transition-colors"
            >
              <PhoneCall className="w-4 h-4" />
              <span>{t.call_15}</span>
            </button>
            <button
              type="button"
              onClick={() => onCall('1122', lang === 'ur' ? 'ریسکیو ایمرجنسی' : 'Rescue Emergency')}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-ajrak-gold hover:bg-ajrak-goldDark text-ajrak-dark font-bold text-sm transition-colors"
            >
              <PhoneCall className="w-4 h-4" />
              <span>{t.call_1122}</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onExit}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 text-sm font-bold text-ajrak-indigo dark:text-ajrak-gold hover:underline pt-1"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.viewer_exit}</span>
          </button>
        </div>
      </section>
    );
  }

  const secondsLeft = (trip.endTime - now) / 1000;
  const effectiveStatus =
    trip.status === 'safe'
      ? 'safe'
      : trip.status === 'sos'
        ? 'sos'
        : trip.status === 'late' || secondsLeft <= 0
          ? 'late'
          : 'active';

  const bannerBg =
    effectiveStatus === 'safe'
      ? 'bg-ajrak-safe'
      : effectiveStatus === 'sos' || effectiveStatus === 'late'
        ? 'bg-ajrak-red'
        : 'bg-ajrak-indigo';

  const statusBadgeText =
    effectiveStatus === 'safe'
      ? t.viewer_safe_label
      : effectiveStatus === 'sos'
        ? t.viewer_sos_label
        : effectiveStatus === 'late'
          ? t.viewer_late_label
          : t.viewer_live;

  const heading =
    effectiveStatus === 'safe'
      ? `${trip.name} ${t.viewer_title_safe}`
      : effectiveStatus === 'sos'
        ? `${trip.name} ${t.viewer_title_sos}`
        : effectiveStatus === 'late'
          ? `${trip.name} ${t.viewer_title_late}`
          : `${trip.name} ${t.viewer_title_active}`;

  const subtitle =
    effectiveStatus === 'safe'
      ? t.viewer_sub_safe
      : effectiveStatus === 'sos'
        ? t.viewer_sub_sos
        : effectiveStatus === 'late'
          ? t.viewer_sub_late
          : t.viewer_sub_active;

  const mapsUrl = trip.coords
    ? `https://maps.google.com/?q=${trip.coords.lat},${trip.coords.lng}`
    : null;

  return (
    <section className="flex-1 py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto w-full">
      <div className="bg-white dark:bg-ajrak-cardDark rounded-3xl shadow-lg border border-ajrak-indigo/10 dark:border-white/10 overflow-hidden">
        {/* Status Banner */}
        <div className={`px-6 py-4 ${bannerBg} text-white flex items-center justify-between gap-3`}>
          <div className="flex items-center gap-2 font-bold text-sm tracking-wide">
            {effectiveStatus === 'safe' ? (
              <CheckCircle2 className="w-5 h-5 shrink-0" />
            ) : effectiveStatus === 'active' ? (
              <Clock className="w-5 h-5 text-ajrak-gold shrink-0" />
            ) : (
              <Siren className="w-5 h-5 shrink-0" />
            )}
            <span>{statusBadgeText}</span>
            <span aria-hidden="true" className="text-white/60">
              ·
            </span>
            <span className="tabular-nums text-white/90">{trip.id}</span>
          </div>
          <button
            type="button"
            onClick={onExit}
            className="min-h-[36px] text-xs sm:text-sm font-bold text-white/95 hover:text-white underline whitespace-nowrap shrink-0"
          >
            {t.viewer_exit}
          </button>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="rounded-2xl overflow-hidden border border-ajrak-indigo/10 dark:border-white/10">
            <IllustratedImage
              src={TRIP_BANNER}
              alt={
                lang === 'ur'
                  ? 'لائیو سفر کا شہری نقشہ اور منزل کی پن'
                  : 'Modern city map showing a shared live trip route'
              }
              aspectClass="aspect-[16/9]"
              fallbackIcon={<MapPin className="w-10 h-10" />}
            />
          </div>

          <div>
            <h1
              className={`font-display font-bold text-ajrak-indigo dark:text-white ${
                lang === 'ur' ? 'text-2xl sm:text-3xl leading-[1.6]' : 'text-3xl sm:text-4xl'
              }`}
            >
              {heading}
            </h1>
            <p className="text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">{subtitle}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 sm:p-5 rounded-2xl bg-ajrak-ground dark:bg-ajrak-dark">
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                {t.lbl_destination}
              </div>
              <div className="text-lg font-bold text-ajrak-indigo dark:text-white mt-1 break-words">
                {trip.destination}
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-ajrak-ground dark:bg-ajrak-dark">
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                {t.viewer_eta}
              </div>
              <div
                className={`font-display text-3xl font-extrabold mt-1 tabular-nums ${
                  effectiveStatus === 'safe'
                    ? 'text-ajrak-safe dark:text-green-400'
                    : effectiveStatus === 'late' || effectiveStatus === 'sos'
                      ? 'text-ajrak-red dark:text-red-300'
                      : 'text-ajrak-indigo dark:text-ajrak-gold'
                }`}
              >
                {effectiveStatus === 'safe' ? t.viewer_safe_label : formatMMSS(secondsLeft)}
              </div>
            </div>
          </div>

          {/* Last Known Location */}
          <div className="p-4 sm:p-5 rounded-2xl bg-ajrak-ground dark:bg-ajrak-dark flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                {t.viewer_loc}
              </div>
              {trip.coords ? (
                <>
                  <div className="text-sm font-bold text-ajrak-indigo dark:text-white tabular-nums">
                    {trip.coords.lat}, {trip.coords.lng}
                  </div>
                  {trip.coords.updatedAt && (
                    <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {t.viewer_updated} {formatClockTime(trip.coords.updatedAt)}
                    </div>
                  )}
                </>
              ) : (
                <div className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  {t.viewer_loc_waiting}
                </div>
              )}
            </div>

            {mapsUrl && (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 rounded-xl bg-ajrak-indigo hover:bg-ajrak-indigoSoft text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t.open_maps}</span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>
            )}
          </div>

          {/* Emergency Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => onCall('15', lang === 'ur' ? 'پولیس ایمرجنسی' : 'Police Emergency')}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 rounded-xl bg-ajrak-red hover:bg-ajrak-redDark text-white font-bold text-sm transition-colors"
            >
              <PhoneCall className="w-4 h-4" />
              <span>{t.call_15}</span>
            </button>
            <button
              type="button"
              onClick={() => onCall('1122', lang === 'ur' ? 'ریسکیو ایمرجنسی' : 'Rescue Emergency')}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 rounded-xl bg-ajrak-gold hover:bg-ajrak-goldDark text-ajrak-dark font-bold text-sm transition-colors"
            >
              <PhoneCall className="w-4 h-4" />
              <span>{t.call_1122}</span>
            </button>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-ajrak-indigo/10 dark:border-white/10 leading-relaxed">
            {t.viewer_sync_note}
          </p>
        </div>
      </div>
    </section>
  );
}
