import type { Coords, Trip, TripStatus, TrustedContact } from '../types';

const TRIP_PREFIX = 'ks_trip_';
const ACTIVE_TRIP_KEY = 'ks_active_trip_id';
const CONTACTS_KEY = 'ks_contacts';
const CHANNEL_NAME = 'khud-shaoori-trips';

interface TripSnapshot {
  id: string;
  n: string;
  d: string;
  s: number;
  e: number;
  st: TripStatus;
  c: Coords | null;
}

export function formatMMSS(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function formatClockTime(timestamp: number): string {
  try {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export function cleanPhoneForHref(phone: string): string {
  return (phone || '').replace(/[^0-9+]/g, '');
}

export function cleanPhoneForWhatsApp(phone: string): string {
  const digits = (phone || '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.startsWith('03') && digits.length === 11) {
    return `92${digits.slice(1)}`;
  }
  return digits;
}

export function generateTripId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return `KS-${out}`;
}

export function encodeTripSnapshot(trip: Trip): string {
  const payload: TripSnapshot = {
    id: trip.id,
    n: trip.name,
    d: trip.destination,
    s: trip.startedAt,
    e: trip.endTime,
    st: trip.status,
    c: trip.coords,
  };
  try {
    const bytes = new TextEncoder().encode(JSON.stringify(payload));
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return '';
  }
}

export function decodeTripSnapshot(encoded: string): Trip | null {
  try {
    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const pad = base64.length % 4 ? '='.repeat(4 - (base64.length % 4)) : '';
    const binary = atob(base64 + pad);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as TripSnapshot;
    if (!parsed || !parsed.id || !parsed.d) return null;
    return {
      id: parsed.id,
      name: parsed.n || 'Traveller',
      destination: parsed.d,
      startedAt: parsed.s || Date.now(),
      endTime: parsed.e || Date.now(),
      status: parsed.st || 'active',
      contacts: [],
      coords: parsed.c || null,
    };
  } catch {
    return null;
  }
}

export function buildShareLink(trip: Trip): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  const snap = encodeTripSnapshot(trip);
  return snap ? `${base}?trip=${encodeURIComponent(trip.id)}#snap=${snap}` : `${base}?trip=${encodeURIComponent(trip.id)}`;
}

export function loadSavedContacts(): TrustedContact[] {
  try {
    const raw = localStorage.getItem(CONTACTS_KEY);
    if (!raw) return [{ name: '', phone: '' }];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.slice(0, 3).map((c) => ({
        name: typeof c?.name === 'string' ? c.name : '',
        phone: typeof c?.phone === 'string' ? c.phone : '',
      }));
    }
  } catch {
    // ignore storage errors
  }
  return [{ name: '', phone: '' }];
}

export function saveContacts(contacts: TrustedContact[]): void {
  try {
    localStorage.setItem(CONTACTS_KEY, JSON.stringify(contacts));
  } catch {
    // ignore storage errors
  }
}

function broadcastTrip(trip: Trip): void {
  try {
    if ('BroadcastChannel' in window) {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      ch.postMessage(trip);
      ch.close();
    }
  } catch {
    // ignore unsupported BroadcastChannel
  }
}

export function subscribeToTripUpdates(tripId: string, onUpdate: (trip: Trip) => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === `${TRIP_PREFIX}${tripId}` && e.newValue) {
      try {
        onUpdate(JSON.parse(e.newValue) as Trip);
      } catch {
        // ignore parse errors
      }
    }
  };
  window.addEventListener('storage', onStorage);

  let ch: BroadcastChannel | null = null;
  try {
    if ('BroadcastChannel' in window) {
      ch = new BroadcastChannel(CHANNEL_NAME);
      ch.onmessage = (ev) => {
        const msg = ev.data as Trip | undefined;
        if (msg && msg.id === tripId) {
          onUpdate(msg);
        }
      };
    }
  } catch {
    // ignore unsupported BroadcastChannel
  }

  return () => {
    window.removeEventListener('storage', onStorage);
    ch?.close();
  };
}

export function saveTrip(trip: Trip, setAsActive = true): void {
  try {
    localStorage.setItem(`${TRIP_PREFIX}${trip.id}`, JSON.stringify(trip));
    if (setAsActive) {
      localStorage.setItem(ACTIVE_TRIP_KEY, trip.id);
    }
  } catch {
    // ignore storage errors
  }
  broadcastTrip(trip);
}

export function loadTripById(tripId: string): Trip | null {
  try {
    const raw = localStorage.getItem(`${TRIP_PREFIX}${tripId}`);
    if (!raw) return null;
    return JSON.parse(raw) as Trip;
  } catch {
    return null;
  }
}

export function loadActiveTrip(): Trip | null {
  try {
    const id = localStorage.getItem(ACTIVE_TRIP_KEY);
    if (!id) return null;
    const trip = loadTripById(id);
    if (!trip || trip.status === 'safe') return null;
    return trip;
  } catch {
    return null;
  }
}

export function clearActiveTripId(): void {
  try {
    localStorage.removeItem(ACTIVE_TRIP_KEY);
  } catch {
    // ignore storage errors
  }
}

export function copyToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => legacyCopy(text));
  }
  return Promise.resolve(legacyCopy(text));
}

function legacyCopy(text: string): boolean {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}
