import { useCallback, useEffect, useRef, useState } from 'react';
import { Copy, MessageCircle, PhoneCall, Send, Siren } from 'lucide-react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HelplinesSection } from './components/HelplinesSection';
import { HeroSection } from './components/HeroSection';
import { HowItWorks } from './components/HowItWorks';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Modal } from './components/Modal';
import { ReportSection } from './components/ReportSection';
import { RightsSection } from './components/RightsSection';
import { SafetyActions } from './components/SafetyActions';
import { TripSection } from './components/TripSection';
import { TripViewer } from './components/TripViewer';
import { getCopyLocale } from './data/content';
import type { Coords, Lang, Theme, Trip } from './types';
import {
  clearActiveTripId,
  copyToClipboard,
  decodeTripSnapshot,
  loadActiveTrip,
  loadTripById,
  saveTrip,
  subscribeToTripUpdates,
} from './utils/trip';

type ModalState =
  | { kind: 'call'; num: string; name: string }
  | { kind: 'sos' }
  | { kind: 'location'; coords: Coords }
  | { kind: 'location-error'; reason: 'blocked' | 'unsupported' }
  | { kind: 'safe'; destination: string }
  | { kind: 'cancel-trip' }
  | null;

type LocStatus = 'idle' | 'checking' | 'active' | 'unavailable' | 'unsupported';

function parseViewerFromUrl(): { tripId: string; trip: Trip | null } | null {
  const params = new URLSearchParams(window.location.search);
  const tripId = params.get('trip');
  if (!tripId) return null;

  const localTrip = loadTripById(tripId);
  if (localTrip) return { tripId, trip: localTrip };

  const hash = window.location.hash || '';
  const match = hash.match(/snap=([^&]+)/);
  if (match?.[1]) {
    const snapTrip = decodeTripSnapshot(match[1]);
    if (snapTrip) return { tripId, trip: snapTrip };
  }

  return { tripId, trip: null };
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return localStorage.getItem('ks_lang') === 'ur' ? 'ur' : 'en';
    } catch {
      return 'en';
    }
  });

  const [theme, setTheme] = useState<Theme>(() => {
    try {
      return localStorage.getItem('ks_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [activeSection, setActiveSection] = useState<string>('safety');
  const [activeTrip, setActiveTrip] = useState<Trip | null>(() => loadActiveTrip());
  const [viewerState, setViewerState] = useState<{ tripId: string; trip: Trip | null } | null>(() =>
    parseViewerFromUrl(),
  );
  const [coords, setCoords] = useState<Coords | null>(() => loadActiveTrip()?.coords || null);
  const [locStatus, setLocStatus] = useState<LocStatus>(() =>
    typeof navigator !== 'undefined' && 'geolocation' in navigator ? 'idle' : 'unsupported',
  );
  const [modal, setModal] = useState<ModalState>(null);
  const [toast, setToast] = useState<string | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const activeTripRef = useRef<Trip | null>(activeTrip);

  useEffect(() => {
    activeTripRef.current = activeTrip;
  }, [activeTrip]);

  const t = getCopyLocale(lang);

  // Sync theme on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('ks_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  // Sync lang & dir on <html>
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('ks_lang', lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  // Track visible section for active nav indicator
  useEffect(() => {
    if (viewerState) return;
    const ids = ['safety', 'trip', 'report', 'rights', 'help'];
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (els.length === 0 || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.25, 0.5] },
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [viewerState]);

  // Live sync viewer mode via BroadcastChannel / storage events
  useEffect(() => {
    if (!viewerState) return;
    return subscribeToTripUpdates(viewerState.tripId, (updated) => {
      setViewerState({ tripId: viewerState.tripId, trip: updated });
    });
  }, [viewerState?.tripId]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const handleCopy = useCallback(
    async (text: string, customToast?: string) => {
      const ok = await copyToClipboard(text);
      showToast(ok ? customToast || t.toast_copied : t.toast_copy_fail);
    },
    [showToast, t.toast_copied, t.toast_copy_fail],
  );

  // Monitor active trip deadline for automatic missed check-in flip
  useEffect(() => {
    if (!activeTrip || activeTrip.status !== 'active') return;
    const check = () => {
      if (Date.now() >= activeTrip.endTime) {
        const lateTrip: Trip = { ...activeTrip, status: 'late' };
        setActiveTrip(lateTrip);
        saveTrip(lateTrip);
        try {
          navigator.vibrate?.([200, 120, 200]);
        } catch {
          // ignore vibration unsupported
        }
      }
    };
    check();
    const id = window.setInterval(check, 1000);
    return () => window.clearInterval(id);
  }, [activeTrip]);

  // Geolocation watcher while a trip is active
  const requestSingleLocation = useCallback(
    (onSuccess?: (c: Coords) => void, onError?: () => void) => {
      if (!('geolocation' in navigator)) {
        setLocStatus('unsupported');
        onError?.();
        return;
      }
      setLocStatus('checking');
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const nextCoords: Coords = {
            lat: pos.coords.latitude.toFixed(5),
            lng: pos.coords.longitude.toFixed(5),
            accuracy: Math.round(pos.coords.accuracy),
            updatedAt: Date.now(),
          };
          setCoords(nextCoords);
          setLocStatus('active');
          const cur = activeTripRef.current;
          if (cur) {
            const updated: Trip = { ...cur, coords: nextCoords };
            setActiveTrip(updated);
            saveTrip(updated);
          }
          onSuccess?.(nextCoords);
        },
        () => {
          setLocStatus('unavailable');
          onError?.();
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 15000 },
      );
    },
    [],
  );

  useEffect(() => {
    if (!activeTrip || activeTrip.status === 'safe' || !('geolocation' in navigator)) {
      if (watchIdRef.current !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      return;
    }

    setLocStatus((prev) => (prev === 'active' ? prev : 'checking'));
    const wid = navigator.geolocation.watchPosition(
      (pos) => {
        const nextCoords: Coords = {
          lat: pos.coords.latitude.toFixed(5),
          lng: pos.coords.longitude.toFixed(5),
          accuracy: Math.round(pos.coords.accuracy),
          updatedAt: Date.now(),
        };
        setCoords(nextCoords);
        setLocStatus('active');
        const cur = activeTripRef.current;
        if (cur) {
          const updated: Trip = { ...cur, coords: nextCoords };
          setActiveTrip(updated);
          saveTrip(updated);
        }
      },
      () => {
        setLocStatus((prev) => (prev === 'active' ? prev : 'unavailable'));
      },
      { enableHighAccuracy: true, maximumAge: 15000, timeout: 15000 },
    );
    watchIdRef.current = wid;

    return () => {
      navigator.geolocation.clearWatch(wid);
      watchIdRef.current = null;
    };
  }, [activeTrip?.id, activeTrip?.status]);

  const handleStartTrip = useCallback(
    (trip: Trip) => {
      setActiveTrip(trip);
      saveTrip(trip);
      requestSingleLocation();
    },
    [requestSingleLocation],
  );

  const handleExtendTrip = useCallback(() => {
    setActiveTrip((prev) => {
      if (!prev) return prev;
      const base = Math.max(Date.now(), prev.endTime);
      const updated: Trip = {
        ...prev,
        endTime: base + 10 * 60 * 1000,
        status: prev.status === 'late' ? 'active' : prev.status,
      };
      saveTrip(updated);
      return updated;
    });
    showToast(t.trip_extended_toast);
  }, [showToast, t.trip_extended_toast]);

  const handleMarkSafe = useCallback(() => {
    if (!activeTrip) return;
    const dest = activeTrip.destination;
    const safeTrip: Trip = { ...activeTrip, status: 'safe' };
    saveTrip(safeTrip, false);
    clearActiveTripId();
    setActiveTrip(null);
    setModal({ kind: 'safe', destination: dest });
  }, [activeTrip]);

  const handleConfirmCancelTrip = useCallback(() => {
    clearActiveTripId();
    setActiveTrip(null);
    setModal(null);
  }, []);

  const handleOpenCall = useCallback((num: string, name: string) => {
    setModal({ kind: 'call', num, name });
  }, []);

  const handleOpenSOS = useCallback(() => {
    if (activeTripRef.current) {
      const sosTrip: Trip = { ...activeTripRef.current, status: 'sos' };
      setActiveTrip(sosTrip);
      saveTrip(sosTrip);
    }
    setModal({ kind: 'sos' });
  }, []);

  const handleSendLocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setModal({ kind: 'location-error', reason: 'unsupported' });
      return;
    }
    showToast(t.toast_getting_loc);
    requestSingleLocation(
      (c) => setModal({ kind: 'location', coords: c }),
      () => setModal({ kind: 'location-error', reason: 'blocked' }),
    );
  }, [requestSingleLocation, showToast, t.toast_getting_loc]);

  const handlePreviewViewer = useCallback((trip: Trip) => {
    setViewerState({ tripId: trip.id, trip });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleExitViewer = useCallback(() => {
    setViewerState(null);
    if (window.location.search.includes('trip=')) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  // Build modal content
  const renderModal = () => {
    if (!modal) return null;

    if (modal.kind === 'call') {
      return (
        <Modal
          open
          lang={lang}
          title={`${t.modal_call_title}: ${modal.num}`}
          onClose={() => setModal(null)}
          actions={
            <>
              <button
                type="button"
                onClick={() => handleCopy(modal.num)}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-xl bg-ajrak-gold hover:bg-ajrak-goldDark text-ajrak-dark font-bold text-sm"
              >
                <Copy className="w-4 h-4" />
                <span>
                  {t.modal_copy} {modal.num}
                </span>
              </button>
              <a
                href={`tel:${modal.num}`}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-xl bg-ajrak-indigo hover:bg-ajrak-indigoSoft text-white font-bold text-sm"
              >
                <PhoneCall className="w-4 h-4" />
                <span>{t.modal_dial_direct}</span>
              </a>
            </>
          }
        >
          <p className="leading-relaxed">
            {t.modal_call_prefix}{' '}
            <strong className="tabular-nums text-ajrak-indigo dark:text-white">{modal.num}</strong> (
            {modal.name}).
          </p>
          <div className="p-3.5 rounded-2xl bg-ajrak-gold/15 dark:bg-ajrak-gold/10 text-ajrak-dark dark:text-ajrak-gold text-xs font-bold leading-relaxed">
            {t.modal_call_demo}
          </div>
        </Modal>
      );
    }

    if (modal.kind === 'sos') {
      const mapsUrl = coords
        ? `https://maps.google.com/?q=${coords.lat},${coords.lng}`
        : lang === 'ur'
          ? 'لوکیشن ابھی دستیاب نہیں'
          : 'Location pending';
      const sosPlain =
        lang === 'ur'
          ? `SOS! مجھے ابھی فوری مدد چاہیے۔ میری آخری معلوم لوکیشن: ${mapsUrl}`
          : `SOS! I need help right now. My last known location: ${mapsUrl}`;
      const encoded = encodeURIComponent(sosPlain);

      return (
        <Modal
          open
          lang={lang}
          title={t.modal_sos_title}
          onClose={() => setModal(null)}
          actions={
            <button
              type="button"
              onClick={() => setModal(null)}
              className="min-h-[44px] px-5 rounded-xl border border-ajrak-indigo/20 dark:border-white/25 font-bold text-sm"
            >
              {t.modal_close}
            </button>
          }
        >
          <p className="font-bold text-ajrak-red dark:text-red-300 leading-relaxed">
            {t.modal_sos_lead}
          </p>
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() =>
                handleOpenCall('15', lang === 'ur' ? 'پولیس ایمرجنسی' : 'Police Emergency')
              }
              className="min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-ajrak-red hover:bg-ajrak-redDark text-white font-bold text-sm"
            >
              <PhoneCall className="w-4 h-4" />
              <span>{t.call_15_short}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                handleOpenCall('1122', lang === 'ur' ? 'ریسکیو ایمرجنسی' : 'Rescue Emergency')
              }
              className="min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-ajrak-indigo hover:bg-ajrak-indigoSoft text-white font-bold text-sm"
            >
              <PhoneCall className="w-4 h-4" />
              <span>{t.call_1122_short}</span>
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={`https://wa.me/?text=${encoded}`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-ajrak-safe hover:bg-green-800 text-white font-bold text-xs sm:text-sm"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>{t.modal_sos_wa}</span>
            </a>
            <a
              href={`sms:?body=${encoded}`}
              className="min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-ajrak-gold hover:bg-ajrak-goldDark text-ajrak-dark font-bold text-xs sm:text-sm"
            >
              <Send className="w-4 h-4 shrink-0" />
              <span>{t.modal_sos_sms}</span>
            </a>
          </div>
          <button
            type="button"
            onClick={() => handleCopy(sosPlain)}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-ajrak-ground dark:bg-ajrak-dark text-ajrak-indigo dark:text-white font-bold text-xs sm:text-sm hover:opacity-90"
          >
            <Copy className="w-4 h-4" />
            <span>{t.modal_sos_copy}</span>
          </button>
        </Modal>
      );
    }

    if (modal.kind === 'location') {
      const mapsUrl = `https://maps.google.com/?q=${modal.coords.lat},${modal.coords.lng}`;
      const msg =
        lang === 'ur'
          ? `میری لائیو لوکیشن یہ ہے: ${mapsUrl}`
          : `Here is my live location: ${mapsUrl}`;
      const encoded = encodeURIComponent(msg);

      return (
        <Modal
          open
          lang={lang}
          title={t.modal_loc_title}
          onClose={() => setModal(null)}
          actions={
            <>
              <button
                type="button"
                onClick={() => handleCopy(mapsUrl)}
                className="min-h-[44px] px-4 rounded-xl bg-ajrak-gold hover:bg-ajrak-goldDark text-ajrak-dark font-bold text-sm"
              >
                {t.btn_copy_link}
              </button>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="min-h-[44px] px-4 rounded-xl border border-ajrak-indigo/20 dark:border-white/25 font-bold text-sm"
              >
                {t.modal_close}
              </button>
            </>
          }
        >
          <p className="tabular-nums font-bold text-ajrak-indigo dark:text-white">
            {modal.coords.lat}, {modal.coords.lng}
          </p>
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <a
              href={`https://wa.me/?text=${encoded}`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-ajrak-safe hover:bg-green-800 text-white font-bold text-sm"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{t.share_whatsapp}</span>
            </a>
            <a
              href={`sms:?body=${encoded}`}
              className="min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-ajrak-indigo hover:bg-ajrak-indigoSoft text-white font-bold text-sm"
            >
              <Send className="w-4 h-4" />
              <span>{t.share_sms}</span>
            </a>
          </div>
        </Modal>
      );
    }

    if (modal.kind === 'location-error') {
      return (
        <Modal
          open
          lang={lang}
          title={t.modal_loc_blocked_title}
          onClose={() => setModal(null)}
          actions={
            <button
              type="button"
              onClick={() => setModal(null)}
              className="min-h-[44px] px-5 rounded-xl bg-ajrak-indigo text-white font-bold text-sm"
            >
              {t.modal_close}
            </button>
          }
        >
          <p className="leading-relaxed">
            {modal.reason === 'unsupported'
              ? t.modal_loc_unsupported_desc
              : t.modal_loc_blocked_desc}
          </p>
        </Modal>
      );
    }

    if (modal.kind === 'safe') {
      return (
        <Modal
          open
          lang={lang}
          title={t.trip_safe_title}
          onClose={() => setModal(null)}
          actions={
            <button
              type="button"
              onClick={() => setModal(null)}
              className="min-h-[44px] px-6 rounded-xl bg-ajrak-safe hover:bg-green-800 text-white font-bold text-sm"
            >
              {t.trip_done}
            </button>
          }
        >
          <p className="leading-relaxed">
            {t.trip_safe_body}{' '}
            <strong className="text-ajrak-indigo dark:text-white">{modal.destination}</strong>.
          </p>
        </Modal>
      );
    }

    return (
      <Modal
        open
        lang={lang}
        title={t.trip_cancel_title}
        onClose={() => setModal(null)}
        actions={
          <>
            <button
              type="button"
              onClick={() => setModal(null)}
              className="min-h-[44px] px-4 rounded-xl border border-ajrak-indigo/20 dark:border-white/25 font-bold text-sm"
            >
              {t.trip_keep}
            </button>
            <button
              type="button"
              onClick={handleConfirmCancelTrip}
              className="min-h-[44px] px-5 rounded-xl bg-ajrak-red hover:bg-ajrak-redDark text-white font-bold text-sm"
            >
              {t.trip_confirm_cancel}
            </button>
          </>
        }
      >
        <p className="leading-relaxed">{t.trip_cancel_body}</p>
      </Modal>
    );
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        lang={lang}
        theme={theme}
        activeSection={activeSection}
        isViewerMode={Boolean(viewerState)}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'ur' : 'en'))}
        onExitViewer={handleExitViewer}
      />

      {viewerState ? (
        <main className="flex-1 flex flex-col">
          <TripViewer
            lang={lang}
            trip={viewerState.trip}
            onExit={handleExitViewer}
            onCall={handleOpenCall}
          />
        </main>
      ) : (
        <main className="flex-1">
          <HeroSection lang={lang} hasActiveTrip={Boolean(activeTrip)} onCall={handleOpenCall} />
          <SafetyActions
            lang={lang}
            onOpenSOS={handleOpenSOS}
            onSendLocation={handleSendLocation}
          />
          <TripSection
            lang={lang}
            activeTrip={activeTrip}
            coords={coords}
            locStatus={locStatus}
            onStartTrip={handleStartTrip}
            onExtendTrip={handleExtendTrip}
            onMarkSafe={handleMarkSafe}
            onRequestCancel={() => setModal({ kind: 'cancel-trip' })}
            onRefreshLocation={() => requestSingleLocation()}
            onOpenSOS={handleOpenSOS}
            onCopy={handleCopy}
            onPreviewViewer={handlePreviewViewer}
            onShowToast={showToast}
          />
          <HowItWorks lang={lang} />
          <ReportSection
            lang={lang}
            onCall={handleOpenCall}
            onCopy={handleCopy}
            onShowToast={showToast}
          />
          <HelplinesSection lang={lang} onCall={handleOpenCall} />
          <RightsSection lang={lang} onCopy={handleCopy} />
        </main>
      )}

      <Footer lang={lang} />

      {/* Mobile Bottom Navigation (replaces floating SOS button on phones for thumb reach) */}
      {!viewerState && (
        <MobileBottomNav
          lang={lang}
          activeSection={activeSection}
          onOpenSOS={handleOpenSOS}
        />
      )}

      {/* Tablet & Desktop Floating SOS Button */}
      {!viewerState && (
        <button
          type="button"
          onClick={handleOpenSOS}
          aria-label={t.card_sos_t}
          className="sos-pulse hidden md:flex fixed bottom-6 end-6 z-40 w-16 h-16 rounded-full bg-ajrak-red hover:bg-ajrak-redDark text-white font-extrabold text-sm tracking-wider shadow-2xl border-4 border-white dark:border-ajrak-dark flex-col items-center justify-center gap-0.5 transition-transform duration-150 hover:scale-105 active:scale-95"
        >
          <Siren className="w-5 h-5" strokeWidth={2.4} />
          <span className="leading-none text-[10px]">SOS</span>
        </button>
      )}

      {/* Accessible Modal */}
      {renderModal()}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-ajrak-dark dark:bg-white text-white dark:text-ajrak-dark text-sm font-bold shadow-xl whitespace-nowrap max-w-[90vw] truncate"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
