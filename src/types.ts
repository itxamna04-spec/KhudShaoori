export type Lang = 'en' | 'ur';
export type Theme = 'light' | 'dark';

export type RightCategory = 'All' | 'Basic' | 'Safety' | 'Work' | 'Property' | 'Marriage';
export type IncidentType = 'public' | 'work' | 'online' | 'domestic';
export type Province = 'national' | 'sindh' | 'punjab' | 'kp' | 'balochistan';
export type TripStatus = 'active' | 'late' | 'sos' | 'safe';

export interface Coords {
  lat: string;
  lng: string;
  accuracy?: number;
  updatedAt?: number;
}

export interface TrustedContact {
  name: string;
  phone: string;
}

export interface Trip {
  id: string;
  name: string;
  phone?: string;
  destination: string;
  startedAt: number;
  endTime: number;
  status: TripStatus;
  contacts: TrustedContact[];
  coords: Coords | null;
}

export interface HelplineItem {
  num: string;
  region: 'national' | 'sindh' | 'punjab' | 'kp' | 'balochistan' | 'cyber';
  name: { en: string; ur: string };
  desc: { en: string; ur: string };
  availability: { en: string; ur: string };
}

export interface RightItem {
  id: string;
  cat: Exclude<RightCategory, 'All'>;
  title: { en: string; ur: string };
  law: { en: string; ur: string };
  text: { en: string; ur: string };
  url: string;
}

export interface AuthorityRecommendation {
  num: string;
  label: { en: string; ur: string };
  text: { en: string; ur: string };
}
