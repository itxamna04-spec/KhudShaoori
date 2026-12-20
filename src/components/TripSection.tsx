import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  MapPin,
  MessageCircle,
  Plus,
  RefreshCw,
  Send,
  Siren,
  Trash2,
} from 'lucide-react';
import { getCopyLocale } from '../data/content';
import type { Coords, Lang, Trip, TrustedContact } from '../types';
import { IllustratedImage } from './IllustratedImage';

const TRIP_BANNER = '/src/assets/images/trip_viewer_modern_1797771804016.jpg';
import {
  buildShareLink,
  cleanPhoneForHref,
  cleanPhoneForWhatsApp,
  formatClockTime,
  formatMMSS,
  generateTripId,
  loadSavedContacts,
  saveContacts,
} from '../utils/trip';

interface TripSectionProps {
  lang: Lang;
  activeTrip: Trip | null;
  coords: Coords | null;
  locStatus: 'idle' | 'checking' | 'active' | 'unavailable' | 'unsupported';
  onStartTrip: (trip: Trip) => void;
  onExtendTrip: () => void;
  onMarkSafe: () => void;
  onRequestCancel: () => void;
  onRefreshLocation: () => void;
  onOpenSOS: () => void;
  onCopy: (text: string) => void;
  onPreviewViewer: (trip: Trip) => void;
  onShowToast: (msg: string) => void;
}

const ETA_PRESETS = [1, 15, 30, 60, 120] as const;

export function TripSection({
  lang,
  activeTrip,
  coords,
  locStatus,
  onStartTrip,
  onExtendTrip,
  onMarkSafe,
  onRequestCancel,
  onRefreshLocation,
  onOpenSOS,
  onCopy,
  onPreviewViewer,
  onShowToast,
}: TripSectionProps) {
  const t = getCopyLocale(lang);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [destination, setDestination] = useState('');
  const [etaMinutes, setEtaMinutes] = useState<number>(30);
  const [contacts, setContacts] = useState<TrustedContact[]>(() => loadSavedContacts());
  const [formError, setFormError] = useState('');
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!activeTrip) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [activeTrip]);

  const handleContactChange = (index: number, field: keyof TrustedContact, value: string) => {
    const next = contacts.map((c, idx) => (idx === index ? { ...c, [field]: value } : c));
    setContacts(next);
    saveContacts(next);
    if (formError) setFormError('');
  };

  const handleAddContact = () => {
    if (contacts.length >= 3) return;
    const next = [...contacts, { name: '', phone: '' }];
    setContacts(next);
    saveContacts(next);
  };

  const handleRemoveContact = (index: number) => {
    if (contacts.length <= 1) return;
    const next = contacts.filter((_, idx) => idx !== index);
    setContacts(next);
    saveContacts(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validContacts = contacts
      .map((c) => ({ name: c.name.trim(), phone: c.phone.trim() }))
      .filter((c) => c.name && c.phone);

    if (validContacts.length === 0) {
      setFormError(t.trip_validation_contact);
      return;
    }

    setFormError('');
    const minutes = Math.min(720, Math.max(1, Number(etaMinutes) || 30));
    const startedAt = Date.now();
    const trip: Trip = {
      id: generateTripId(),
      name: name.trim(),
      phone: phone.trim() || undefined,
      destination: destination.trim(),
      startedAt,
      endTime: startedAt + minutes * 60 * 1000,
      status: 'active',
      contacts: validContacts,
      coords,
    };
    saveContacts(validContacts);
    onStartTrip(trip);
    onShowToast(t.trip_started_toast);
  };

  const secondsLeft = activeTrip ? (activeTrip.endTime - now) / 1000 : 0;
  const totalDurationSec = activeTrip
    ? Math.max(1, (activeTrip.endTime - activeTrip.startedAt) / 1000)
    : 1;
  const progressPct = activeTrip
    ? Math.min(100, Math.max(0, ((totalDurationSec - Math.max(0, secondsLeft)) / totalDurationSec) * 100))
    : 0;

  const isAlertState = activeTrip?.status === 'late' || activeTrip?.status === 'sos';
  const headerTone =
    activeTrip?.status === 'sos' || activeTrip?.status === 'late'
      ? 'bg-ajrak-red text-white'
      : 'bg-ajrak-indigo text-white';

  const statusLabel =
    activeTrip?.status === 'sos'
      ? t.trip_sos_pill
      : activeTrip?.status === 'late'
        ? t.trip_late_pill
        : activeTrip?.status === 'safe'
          ? t.trip_safe_pill
          : t.trip_active_pill;

  const locLabel = (() => {
    const activeCoords = activeTrip?.coords || coords;
    if (locStatus === 'unsupported') return t.loc_unsupported;
    if (locStatus === 'unavailable' && !activeCoords) return t.loc_unavailable;
    if (activeCoords) return `${t.loc_active} (${activeCoords.lat}, ${activeCoords.lng})`;
    return t.loc_checking;
  })();

  const shareLink = activeTrip ? buildShareLink(activeTrip) : '';

  return (
    <section id="trip" className="py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="bg-white dark:bg-ajrak-cardDark rounded-3xl shadow-sm border border-ajrak-indigo/10 dark:border-white/10 p-5 sm:p-8 lg:p-10">
        {/* Heading Row with Modern City Route Illustration */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center mb-6 sm:mb-8 pb-6 border-b border-ajrak-indigo/10 dark:border-white/10">
          <div className="lg:col-span-6 space-y-2">
            <h2
              className={`font-display font-bold text-ajrak-indigo dark:text-white ${
                lang === 'ur' ? 'text-2xl sm:text-3xl leading-[1.6]' : 'text-3xl sm:text-4xl'
              }`}
            >
              {t.trip_heading}
            </h2>
            <p className="text-slate-600 dark:text-slate-300">{t.trip_sub}</p>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 pt-1">
              {t.saved_locally}
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-ajrak-indigo/10 dark:border-white/10">
              <IllustratedImage
                src={TRIP_BANNER}
                alt={
                  lang === 'ur'
                    ? 'جدید شہر میں محفوظ سفر کے راستے اور منزل کی پن کا نقشہ'
                    : 'Modern city map illustrating a live shared route from start to safe arrival'
                }
                aspectClass="aspect-[16/9]"
                fallbackIcon={<MapPin className="w-10 h-10" />}
              />
            </div>
          </div>
        </div>

        {!activeTrip ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Traveller & Destination */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label htmlFor="tName" className="block text-sm font-bold text-ajrak-indigo dark:text-slate-100 mb-1.5">
                  {t.lbl_name}
                </label>
                <input
                  id="tName"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.ph_name}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-ajrak-ground dark:bg-ajrak-dark text-ajrak-dark dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-ajrak-indigo/15 dark:border-white/15 focus:outline-none focus:ring-2 focus:ring-ajrak-gold"
                />
              </div>

              <div>
                <label htmlFor="tPhone" className="block text-sm font-bold text-ajrak-indigo dark:text-slate-100 mb-1.5">
                  {t.lbl_phone}
                </label>
                <input
                  id="tPhone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t.ph_phone}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-ajrak-ground dark:bg-ajrak-dark text-ajrak-dark dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-ajrak-indigo/15 dark:border-white/15 focus:outline-none focus:ring-2 focus:ring-ajrak-gold tabular-nums"
                />
              </div>

              <div className="md:col-span-2 lg:col-span-1">
                <label htmlFor="tDest" className="block text-sm font-bold text-ajrak-indigo dark:text-slate-100 mb-1.5">
                  {t.lbl_destination}
                </label>
                <input
                  id="tDest"
                  type="text"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder={t.ph_destination}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-ajrak-ground dark:bg-ajrak-dark text-ajrak-dark dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-ajrak-indigo/15 dark:border-white/15 focus:outline-none focus:ring-2 focus:ring-ajrak-gold"
                />
              </div>
            </div>

            {/* ETA Presets */}
            <div>
              <label htmlFor="tEta" className="block text-sm font-bold text-ajrak-indigo dark:text-slate-100 mb-2">
                {t.lbl_eta}
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {ETA_PRESETS.map((preset) => {
                  const selected = Number(etaMinutes) === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setEtaMinutes(preset)}
                      className={`min-h-[44px] px-4 rounded-xl text-sm font-bold transition-colors duration-150 whitespace-nowrap tabular-nums ${
                        selected
                          ? 'bg-ajrak-indigo dark:bg-ajrak-gold text-white dark:text-ajrak-dark shadow-sm'
                          : 'bg-ajrak-ground dark:bg-ajrak-dark text-ajrak-indigo dark:text-slate-200 border border-ajrak-indigo/15 dark:border-white/15 hover:border-ajrak-gold'
                      }`}
                    >
                      {preset === 1 ? `${preset} ${t.eta_demo_suffix}` : `${preset} ${t.eta_unit}`}
                    </button>
                  );
                })}
                <input
                  id="tEta"
                  type="number"
                  min={1}
                  max={720}
                  value={etaMinutes}
                  onChange={(e) => setEtaMinutes(Number(e.target.value))}
                  aria-label={t.lbl_eta}
                  className="w-24 min-h-[44px] px-3 rounded-xl bg-ajrak-ground dark:bg-ajrak-dark text-ajrak-dark dark:text-white border border-ajrak-indigo/15 dark:border-white/15 text-sm font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-ajrak-gold"
                />
              </div>
            </div>

            {/* Trusted Contacts */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-ajrak-indigo dark:text-slate-100">
                  {t.lbl_contacts}
                </span>
                {contacts.length < 3 && (
                  <button
                    type="button"
                    onClick={handleAddContact}
                    className="min-h-[36px] inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-ajrak-indigo dark:text-ajrak-gold hover:underline whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{t.add_contact}</span>
                  </button>
                )}
              </div>

              <div className="space-y-2.5">
                {contacts.map((contact, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                    <input
                      type="text"
                      required={idx === 0}
                      value={contact.name}
                      onChange={(e) => handleContactChange(idx, 'name', e.target.value)}
                      placeholder={t.ph_contact_name}
                      className="sm:col-span-5 min-h-[46px] px-4 py-2.5 rounded-xl bg-ajrak-ground dark:bg-ajrak-dark text-ajrak-dark dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-ajrak-indigo/15 dark:border-white/15 text-sm focus:outline-none focus:ring-2 focus:ring-ajrak-gold"
                    />
                    <input
                      type="tel"
                      required={idx === 0}
                      value={contact.phone}
                      onChange={(e) => handleContactChange(idx, 'phone', e.target.value)}
                      placeholder={t.ph_contact_phone}
                      className={`${
                        contacts.length > 1 ? 'sm:col-span-6' : 'sm:col-span-7'
                      } min-h-[46px] px-4 py-2.5 rounded-xl bg-ajrak-ground dark:bg-ajrak-dark text-ajrak-dark dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-ajrak-indigo/15 dark:border-white/15 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-ajrak-gold`}
                    />
                    {contacts.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveContact(idx)}
                        aria-label={t.remove_contact}
                        className="sm:col-span-1 min-h-[44px] w-full flex items-center justify-center rounded-xl bg-ajrak-red/10 text-ajrak-red hover:bg-ajrak-red hover:text-white transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {formError && (
                <p role="alert" className="text-sm font-bold text-ajrak-red dark:text-red-300">
                  {formError}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full sm:w-auto min-h-[50px] px-8 py-3 rounded-xl bg-ajrak-gold hover:bg-ajrak-goldDark text-ajrak-dark font-bold text-base shadow-sm transition-colors duration-150"
            >
              {t.btn_start_trip}
            </button>
          </form>
        ) : (
          <div className="space-y-6">
            {/* Active Trip Status Header */}
            <div className={`p-5 sm:p-6 rounded-2xl ${headerTone} transition-colors duration-200 space-y-4`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-white/90">
                    {activeTrip.status === 'active' ? (
                      <Clock className="w-4 h-4 text-ajrak-gold" />
                    ) : (
                      <Siren className="w-4 h-4 text-white" />
                    )}
                    <span>{statusLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{activeTrip.id}</span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold leading-snug">
                    {activeTrip.destination}
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-white/85">
                    <span>
                      {t.trip_started_at}: <strong className="tabular-nums">{formatClockTime(activeTrip.startedAt)}</strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {t.trip_eta_at}: <strong className="tabular-nums">{formatClockTime(activeTrip.endTime)}</strong>
                    </span>
                  </div>
                </div>

                <div className="sm:text-end shrink-0">
                  <div className="text-xs font-semibold text-white/80">{t.time_left}</div>
                  <div className="font-display text-4xl sm:text-5xl font-extrabold tabular-nums tracking-tight leading-none mt-1">
                    {formatMMSS(secondsLeft)}
                  </div>
                </div>
              </div>

              {/* Journey Progress Track */}
              <div className="space-y-2">
                <div className="h-2 rounded-full bg-white/20 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isAlertState ? 'bg-white' : 'bg-ajrak-gold'
                    }`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/90">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span>{locLabel}</span>
                  </span>
                  <button
                    type="button"
                    onClick={onRefreshLocation}
                    className="inline-flex items-center gap-1 font-bold text-white hover:underline whitespace-nowrap min-h-[28px]"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{t.loc_refresh}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Missed Check-in / Alert Banner */}
            {isAlertState && (
              <div className="p-5 rounded-2xl bg-ajrak-red/10 dark:bg-ajrak-red/20 border border-ajrak-red/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h4 className="font-display text-xl sm:text-2xl font-bold text-ajrak-red dark:text-red-200">
                    {t.missed_title}
                  </h4>
                  <p className="text-sm text-ajrak-dark dark:text-slate-200 mt-1">{t.missed_sub}</p>
                </div>
                <button
                  type="button"
                  onClick={onOpenSOS}
                  className="min-h-[46px] px-5 rounded-xl bg-ajrak-red hover:bg-ajrak-redDark text-white font-bold shadow-sm transition-colors whitespace-nowrap shrink-0"
                >
                  {t.send_sos}
                </button>
              </div>
            )}

            {/* Contact Share List */}
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-slate-600 dark:text-slate-300">{t.share_with}</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {activeTrip.contacts.map((contact, idx) => {
                  const message = `${t.share_msg_prefix} ${activeTrip.destination}. ${t.share_msg_suffix} ${shareLink}`;
                  const encodedMsg = encodeURIComponent(message);
                  const waPhone = cleanPhoneForWhatsApp(contact.phone);
                  const smsPhone = cleanPhoneForHref(contact.phone);
                  return (
                    <div
                      key={`${contact.name}-${idx}`}
                      className="p-4 rounded-2xl bg-ajrak-ground dark:bg-ajrak-dark flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="font-bold text-ajrak-indigo dark:text-white truncate">
                          {contact.name}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                          {contact.phone}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <a
                          href={`https://wa.me/${waPhone}?text=${encodedMsg}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-ajrak-safe hover:bg-green-800 text-white text-xs font-bold transition-colors whitespace-nowrap"
                        >
                          <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{t.share_whatsapp}</span>
                        </a>
                        <a
                          href={`sms:${smsPhone}?body=${encodedMsg}`}
                          className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-ajrak-indigo hover:bg-ajrak-indigoSoft text-white text-xs font-bold transition-colors whitespace-nowrap"
                        >
                          <Send className="w-3.5 h-3.5 shrink-0" />
                          <span>{t.share_sms}</span>
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="button"
                onClick={onMarkSafe}
                className="min-h-[48px] flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 rounded-xl bg-ajrak-safe hover:bg-green-800 text-white font-bold shadow-sm transition-colors whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{t.btn_im_safe}</span>
              </button>

              <button
                type="button"
                onClick={onExtendTrip}
                className="min-h-[48px] inline-flex items-center justify-center px-5 rounded-xl border border-ajrak-indigo/20 dark:border-white/25 text-ajrak-indigo dark:text-white font-bold hover:bg-ajrak-indigo/5 dark:hover:bg-white/10 transition-colors whitespace-nowrap tabular-nums"
              >
                {t.btn_extend_10}
              </button>

              <button
                type="button"
                onClick={() => onCopy(shareLink)}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 rounded-xl bg-ajrak-gold hover:bg-ajrak-goldDark text-ajrak-dark font-bold shadow-sm transition-colors whitespace-nowrap"
              >
                <Copy className="w-4 h-4 shrink-0" />
                <span>{t.btn_copy_link}</span>
              </button>

              <button
                type="button"
                onClick={() => onPreviewViewer(activeTrip)}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 rounded-xl border border-ajrak-indigo/20 dark:border-white/25 text-ajrak-indigo dark:text-white font-bold hover:bg-ajrak-indigo/5 dark:hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                <Eye className="w-4 h-4 shrink-0" />
                <span>{t.btn_preview_link}</span>
              </button>

              <button
                type="button"
                onClick={onRequestCancel}
                className="min-h-[48px] inline-flex items-center justify-center px-5 rounded-xl text-slate-600 dark:text-slate-300 font-bold hover:text-ajrak-red dark:hover:text-red-300 hover:bg-ajrak-red/5 transition-colors whitespace-nowrap"
              >
                {t.btn_cancel_trip}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
