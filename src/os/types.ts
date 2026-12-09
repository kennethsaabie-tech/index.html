export type AppId =
  | 'phone'
  | 'messages'
  | 'camera'
  | 'weather'
  | 'photos'
  | 'music'
  | 'settings'
  | 'browser';

export type WallpaperId = 'sky-lavender' | 'midnight-slate' | 'alpine-dawn' | 'emerald-mist';

export interface SystemSettings {
  wifi: boolean;
  bluetooth: boolean;
  airplaneMode: boolean;
  darkMode: boolean;
  brightness: number; // 20 - 100
  volume: number; // 0 - 100
  wallpaperId: WallpaperId;
  tempUnit: 'C' | 'F';
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  text: string;
  time: string;
}

export interface MessageThread {
  id: string;
  contactName: string;
  initials: string;
  avatarColor: string;
  unread: boolean;
  messages: ChatMessage[];
}

export interface ContactEntry {
  id: string;
  name: string;
  number: string;
  role: string;
  email?: string;
}

export interface CallLogEntry {
  id: string;
  name: string;
  number: string;
  type: 'outgoing' | 'incoming' | 'missed';
  time: string;
}

export interface PhotoItem {
  id: string;
  title: string;
  src?: string;
  gradient?: string;
  filterCss?: string;
  location: string;
  dateLabel: string;
  favorite: boolean;
  capturedByCamera?: boolean;
  importedFromDevice?: boolean;
}

export interface TrackItem {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  accentFrom: string;
  accentTo: string;
  baseFreq: number;
  audioUrl?: string;
}

export interface CityWeather {
  id: string;
  city: string;
  condition: string;
  tempC: number;
  highC: number;
  lowC: number;
  humidity: number;
  windKmh: number;
  uvIndex: number;
  hourly: { hour: string; tempC: number; icon: 'sun' | 'cloud-sun' | 'rain' | 'cloud' }[];
  weekly: { day: string; lowC: number; highC: number; icon: 'sun' | 'cloud-sun' | 'rain' | 'cloud' }[];
}

export interface BrowserPage {
  url: string;
  title: string;
  domain: string;
  summary: string;
  highlights: { heading: string; body: string }[];
}

export interface CloneSelection {
  contacts: boolean;
  messages: boolean;
  photos: boolean;
  music: boolean;
  settings: boolean;
}

export interface CloneBundle {
  format: 'iclone-backup';
  version: 1;
  deviceName: string;
  iosVersion: string;
  exportedAt: string;
  contacts: ContactEntry[];
  callLogs: CallLogEntry[];
  threads: MessageThread[];
  photos: PhotoItem[];
  tracks: TrackItem[];
  settings: SystemSettings;
}

