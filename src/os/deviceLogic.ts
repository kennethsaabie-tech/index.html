import type { BrowserPage, MessageThread, PhotoItem, SystemSettings } from './types';
import { BROWSER_PAGES } from './seedData';

export function clampControlValue(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function toggleAirplaneModeState(settings: SystemSettings): SystemSettings {
  const nextAirplane = !settings.airplaneMode;
  if (nextAirplane) {
    return {
      ...settings,
      airplaneMode: true,
      wifi: false,
      bluetooth: false,
    };
  }
  return {
    ...settings,
    airplaneMode: false,
    wifi: true,
  };
}

export function convertTemp(tempC: number, unit: 'C' | 'F'): number {
  if (unit === 'F') {
    return Math.round((tempC * 9) / 5 + 32);
  }
  return Math.round(tempC);
}

export function formatDialNumber(rawDigits: string): string {
  const digits = rawDigits.replace(/[^\d+*#]/g, '');
  if (!digits) return '';
  if (digits.includes('*') || digits.includes('#') || digits.startsWith('+')) {
    return digits;
  }
  if (digits.length <= 3) return digits;
  if (digits.length <= 7) {
    return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  }
  if (digits.length <= 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return digits;
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function appendMessageToThread(
  threads: MessageThread[],
  threadId: string,
  text: string,
  timeLabel: string
): MessageThread[] {
  const trimmed = text.trim();
  if (!trimmed) return threads;

  return threads.map((thread) => {
    if (thread.id !== threadId) return thread;
    return {
      ...thread,
      unread: false,
      messages: [
        ...thread.messages,
        {
          id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          sender: 'me',
          text: trimmed,
          time: timeLabel,
        },
      ],
    };
  });
}

export function addCapturedPhoto(photos: PhotoItem[], photo: PhotoItem): PhotoItem[] {
  return [photo, ...photos];
}

export function togglePhotoFavorite(photos: PhotoItem[], photoId: string): PhotoItem[] {
  return photos.map((p) => (p.id === photoId ? { ...p, favorite: !p.favorite } : p));
}

export function deletePhotoById(photos: PhotoItem[], photoId: string): PhotoItem[] {
  return photos.filter((p) => p.id !== photoId);
}

export function resolveBrowserQuery(rawInput: string): BrowserPage {
  const query = rawInput.trim().toLowerCase();
  if (!query) {
    return BROWSER_PAGES[0];
  }
  const exact = BROWSER_PAGES.find(
    (p) =>
      p.url.toLowerCase() === query ||
      p.domain.toLowerCase() === query ||
      p.title.toLowerCase().includes(query)
  );
  if (exact) return exact;

  const matched = BROWSER_PAGES.filter(
    (p) =>
      p.summary.toLowerCase().includes(query) ||
      p.highlights.some(
        (h) => h.heading.toLowerCase().includes(query) || h.body.toLowerCase().includes(query)
      )
  );

  return {
    url: `https://iclone.guide/search?q=${encodeURIComponent(rawInput.trim())}`,
    title: `Search: ${rawInput.trim()}`,
    domain: 'iclone.guide',
    summary:
      matched.length > 0
        ? `Found ${matched.length} matching article${matched.length === 1 ? '' : 's'} in your offline reading library.`
        : `No saved pages matched "${rawInput.trim()}". Try searching "alpine", "glasshouse", or "audio".`,
    highlights:
      matched.length > 0
        ? matched.map((m) => ({ heading: m.title, body: m.summary }))
        : [
            {
              heading: 'Quick Tips',
              body: 'Use the bookmark chips below the address bar to jump between saved articles.',
            },
          ],
  };
}
