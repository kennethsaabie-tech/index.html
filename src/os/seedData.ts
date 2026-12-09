import type {
  AppId,
  BrowserPage,
  CallLogEntry,
  CityWeather,
  ContactEntry,
  MessageThread,
  PhotoItem,
  SystemSettings,
  TrackItem,
  WallpaperId,
} from './types';

export const DEFAULT_SETTINGS: SystemSettings = {
  wifi: true,
  bluetooth: false,
  airplaneMode: false,
  darkMode: false,
  brightness: 95,
  volume: 55,
  wallpaperId: 'sky-lavender',
  tempUnit: 'C',
};

export const WALLPAPERS: {
  id: WallpaperId;
  name: string;
  gradientStyle: string;
  previewSwatch: string;
}[] = [
  {
    id: 'sky-lavender',
    name: 'Sky Lavender',
    gradientStyle: 'linear-gradient(160deg, #7cc8ff 0%, #8e9eff 52%, #d6a7ff 100%)',
    previewSwatch: 'linear-gradient(135deg, #7cc8ff, #d6a7ff)',
  },
  {
    id: 'midnight-slate',
    name: 'Midnight Ink',
    gradientStyle: 'linear-gradient(160deg, #0f172a 0%, #1e293b 55%, #312e81 100%)',
    previewSwatch: 'linear-gradient(135deg, #0f172a, #312e81)',
  },
  {
    id: 'alpine-dawn',
    name: 'Alpine Dawn',
    gradientStyle: 'linear-gradient(160deg, #60a5fa 0%, #a5b4fc 48%, #fbcfe8 100%)',
    previewSwatch: 'linear-gradient(135deg, #60a5fa, #fbcfe8)',
  },
  {
    id: 'emerald-mist',
    name: 'Coastal Mist',
    gradientStyle: 'linear-gradient(160deg, #0ea5e9 0%, #14b8a6 55%, #6ee7b7 100%)',
    previewSwatch: 'linear-gradient(135deg, #0ea5e9, #6ee7b7)',
  },
];

export const HOME_APPS: { id: AppId; label: string; subtitle: string }[] = [
  { id: 'phone', label: 'Phone', subtitle: 'Keypad & Contacts' },
  { id: 'messages', label: 'Messages', subtitle: 'Conversations' },
  { id: 'camera', label: 'Camera', subtitle: 'Lens & Capture' },
  { id: 'weather', label: 'Weather', subtitle: 'Forecasts' },
  { id: 'photos', label: 'Photos', subtitle: 'Gallery' },
  { id: 'music', label: 'Music', subtitle: 'Audio Player' },
  { id: 'settings', label: 'Settings', subtitle: 'Device Preferences' },
  { id: 'browser', label: 'Browser', subtitle: 'Web Explorer' },
];

export const DOCK_APPS: AppId[] = ['phone', 'messages', 'browser', 'music'];

export const INITIAL_CONTACTS: ContactEntry[] = [
  { id: 'c1', name: 'Maya Lin', number: '(415) 555-0142', role: 'Product Designer' },
  { id: 'c2', name: 'Owen Mercer', number: '(415) 555-0188', role: 'Studio Engineer' },
  { id: 'c3', name: 'Clara Vance', number: '(212) 555-0119', role: 'Photo Editor' },
  { id: 'c4', name: 'Jonas Lindqvist', number: '(310) 555-0163', role: 'Sound Director' },
];

export const INITIAL_CALL_LOGS: CallLogEntry[] = [
  { id: 'l1', name: 'Maya Lin', number: '(415) 555-0142', type: 'incoming', time: '2:15 PM' },
  { id: 'l2', name: 'Owen Mercer', number: '(415) 555-0188', type: 'outgoing', time: '11:40 AM' },
  { id: 'l3', name: 'Clara Vance', number: '(212) 555-0119', type: 'missed', time: 'Yesterday' },
];

export const INITIAL_THREADS: MessageThread[] = [
  {
    id: 't1',
    contactName: 'Maya Lin',
    initials: 'ML',
    avatarColor: '#3b82f6',
    unread: true,
    messages: [
      { id: 'm1', sender: 'them', text: 'Did you check the new gallery shots from the coast?', time: '2:18 PM' },
      { id: 'm2', sender: 'me', text: 'Just opened them in Photos—the afternoon light turned out super crisp.', time: '2:20 PM' },
      { id: 'm3', sender: 'them', text: 'Awesome! Let me know when you head down to the studio.', time: '2:22 PM' },
    ],
  },
  {
    id: 't2',
    contactName: 'Owen Mercer',
    initials: 'OM',
    avatarColor: '#0d9488',
    unread: false,
    messages: [
      { id: 'm4', sender: 'them', text: 'Audio stems for the evening mix are ready in Music.', time: '10:05 AM' },
      { id: 'm5', sender: 'me', text: 'Listening on headphones now.', time: '10:12 AM' },
    ],
  },
  {
    id: 't3',
    contactName: 'Clara Vance',
    initials: 'CV',
    avatarColor: '#6366f1',
    unread: false,
    messages: [
      { id: 'm6', sender: 'them', text: 'Flight lands at 6:30 PM if the coastal fog clears.', time: 'Yesterday' },
    ],
  },
];

export const INITIAL_PHOTOS: PhotoItem[] = [
  {
    id: 'p1',
    title: 'Alpine Sunrise',
    src: '/src/assets/images/photo_alpine_sunrise_1796776684096.jpg',
    location: 'Engadin Ridge',
    dateLabel: 'Today · 6:42 AM',
    favorite: true,
  },
  {
    id: 'p2',
    title: 'Atlantic Cliffs',
    src: '/src/assets/images/photo_coastal_cliffs_1796776684186.jpg',
    location: 'Clare Coast',
    dateLabel: 'Yesterday · 4:18 PM',
    favorite: false,
  },
  {
    id: 'p3',
    title: 'Botanical Glasshouse',
    src: '/src/assets/images/photo_botanical_glasshouse_1796776684779.jpg',
    location: 'Kew Conservatory',
    dateLabel: 'Dec 6 · 1:10 PM',
    favorite: true,
  },
  {
    id: 'p4',
    title: 'Lantern Alley',
    src: '/src/assets/images/photo_evening_lanterns_1796776685293.jpg',
    location: 'Old Quarter',
    dateLabel: 'Dec 4 · 8:55 PM',
    favorite: false,
  },
];

export const INITIAL_TRACKS: TrackItem[] = [
  {
    id: 'tr1',
    title: 'Morning Glass',
    artist: 'Jonas Lindqvist',
    album: 'Quiet Horizons',
    durationSec: 214,
    accentFrom: '#38bdf8',
    accentTo: '#6366f1',
    baseFreq: 220,
  },
  {
    id: 'tr2',
    title: 'Driftwood & Tide',
    artist: 'Nora Halvorsen',
    album: 'North Atlantic',
    durationSec: 186,
    accentFrom: '#14b8a6',
    accentTo: '#0284c7',
    baseFreq: 261.63,
  },
  {
    id: 'tr3',
    title: 'Lantern Rain',
    artist: 'Kaito Mori',
    album: 'Night Walk',
    durationSec: 242,
    accentFrom: '#f59e0b',
    accentTo: '#e11d48',
    baseFreq: 196,
  },
  {
    id: 'tr4',
    title: 'Periwinkle Dusk',
    artist: 'Studio Analog',
    album: 'Sky Studies',
    durationSec: 198,
    accentFrom: '#818cf8',
    accentTo: '#c084fc',
    baseFreq: 293.66,
  },
];

export const WEATHER_CITIES: CityWeather[] = [
  {
    id: 'sf',
    city: 'San Francisco',
    condition: 'Partly Cloudy',
    tempC: 17,
    highC: 19,
    lowC: 11,
    humidity: 64,
    windKmh: 18,
    uvIndex: 4,
    hourly: [
      { hour: 'Now', tempC: 17, icon: 'cloud-sun' },
      { hour: '5 PM', tempC: 16, icon: 'cloud-sun' },
      { hour: '6 PM', tempC: 14, icon: 'cloud' },
      { hour: '7 PM', tempC: 13, icon: 'cloud' },
      { hour: '8 PM', tempC: 12, icon: 'cloud' },
    ],
    weekly: [
      { day: 'Today', lowC: 11, highC: 19, icon: 'cloud-sun' },
      { day: 'Wed', lowC: 10, highC: 18, icon: 'sun' },
      { day: 'Thu', lowC: 11, highC: 20, icon: 'sun' },
      { day: 'Fri', lowC: 12, highC: 17, icon: 'rain' },
      { day: 'Sat', lowC: 10, highC: 16, icon: 'cloud-sun' },
    ],
  },
  {
    id: 'ldn',
    city: 'London',
    condition: 'Light Showers',
    tempC: 11,
    highC: 13,
    lowC: 7,
    humidity: 82,
    windKmh: 22,
    uvIndex: 2,
    hourly: [
      { hour: 'Now', tempC: 11, icon: 'rain' },
      { hour: '1 AM', tempC: 10, icon: 'rain' },
      { hour: '2 AM', tempC: 9, icon: 'cloud' },
      { hour: '3 AM', tempC: 9, icon: 'cloud' },
      { hour: '4 AM', tempC: 8, icon: 'cloud' },
    ],
    weekly: [
      { day: 'Today', lowC: 7, highC: 13, icon: 'rain' },
      { day: 'Wed', lowC: 6, highC: 12, icon: 'cloud' },
      { day: 'Thu', lowC: 8, highC: 14, icon: 'cloud-sun' },
      { day: 'Fri', lowC: 7, highC: 13, icon: 'sun' },
      { day: 'Sat', lowC: 6, highC: 11, icon: 'rain' },
    ],
  },
  {
    id: 'tyo',
    city: 'Tokyo',
    condition: 'Clear Sky',
    tempC: 15,
    highC: 18,
    lowC: 9,
    humidity: 48,
    windKmh: 11,
    uvIndex: 5,
    hourly: [
      { hour: 'Now', tempC: 15, icon: 'sun' },
      { hour: '10 AM', tempC: 16, icon: 'sun' },
      { hour: '11 AM', tempC: 17, icon: 'sun' },
      { hour: '12 PM', tempC: 18, icon: 'sun' },
      { hour: '1 PM', tempC: 18, icon: 'cloud-sun' },
    ],
    weekly: [
      { day: 'Today', lowC: 9, highC: 18, icon: 'sun' },
      { day: 'Wed', lowC: 10, highC: 19, icon: 'sun' },
      { day: 'Thu', lowC: 11, highC: 17, icon: 'cloud-sun' },
      { day: 'Fri', lowC: 9, highC: 16, icon: 'cloud' },
      { day: 'Sat', lowC: 8, highC: 17, icon: 'sun' },
    ],
  },
];

export const BROWSER_PAGES: BrowserPage[] = [
  {
    url: 'https://iclone.guide/start',
    title: 'iClone Start Page',
    domain: 'iclone.guide',
    summary: 'Quick directory of built-in web reading cards and interactive bookmarks.',
    highlights: [
      {
        heading: 'Coastal Architecture Journal',
        body: 'How salt-tolerant timber and stone walkways withstand Atlantic winter swells.',
      },
      {
        heading: 'Glasshouse Light Studies',
        body: 'Measuring morning shadow geometry inside Victorian cast-iron conservatories.',
      },
      {
        heading: 'Minimalist Audio Synthesis',
        body: 'Designing warm harmonic pads using pure sine and low-pass filtered oscillators.',
      },
    ],
  },
  {
    url: 'https://fieldnotes.press/alpine',
    title: 'Alpine Ridge Field Notes',
    domain: 'fieldnotes.press',
    summary: 'High-altitude dawn dispatches and atmospheric visibility logs.',
    highlights: [
      {
        heading: 'First Light at 2,800m',
        body: 'Pre-sunrise lavender scattering transitions to crisp cobalt within twenty minutes.',
      },
      {
        heading: 'Equipment Checklist',
        body: '35mm prime lens, insulated battery pack, and windproof shell.',
      },
    ],
  },
  {
    url: 'https://soundcraft.fm/analog',
    title: 'Soundcraft Weekly',
    domain: 'soundcraft.fm',
    summary: 'Curated listening notes and acoustic room acoustics experiments.',
    highlights: [
      {
        heading: 'Warmth in Digital Synthesis',
        body: 'Detuning paired oscillators by 3 cents creates gentle spatial movement.',
      },
      {
        heading: 'Listening Session Picks',
        body: 'Four instrumental tracks mastered for low-volume late-evening focus.',
      },
    ],
  },
];
