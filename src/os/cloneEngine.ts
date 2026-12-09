import { DEFAULT_SETTINGS } from './seedData';
import type {
  CloneBundle,
  CloneSelection,
  ContactEntry,
  PhotoItem,
  SystemSettings,
  TrackItem,
} from './types';

export function parseVCardText(vcfText: string): ContactEntry[] {
  const blocks = vcfText.split(/BEGIN:VCARD/i).slice(1);
  const parsed: ContactEntry[] = [];

  for (let i = 0; i < blocks.length; i++) {
    const raw = blocks[i];
    if (!/END:VCARD/i.test(raw)) continue;

    const lines = raw.split(/\r?\n/);
    let fullName = '';
    let phone = '';
    let email = '';
    let org = '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (/^FN[:;]/i.test(trimmed)) {
        fullName = trimmed.replace(/^FN[^:]*:/i, '').trim();
      } else if (/^N[:;]/i.test(trimmed) && !fullName) {
        const parts = trimmed
          .replace(/^N[^:]*:/i, '')
          .split(';')
          .map((s) => s.trim())
          .filter(Boolean);
        if (parts.length > 0) {
          fullName = parts.reverse().join(' ');
        }
      } else if (/^TEL[;:]/i.test(trimmed) && !phone) {
        phone = trimmed.replace(/^TEL[^:]*:/i, '').trim();
      } else if (/^EMAIL[;:]/i.test(trimmed) && !email) {
        email = trimmed.replace(/^EMAIL[^:]*:/i, '').trim();
      } else if (/^ORG[:;]/i.test(trimmed) && !org) {
        org = trimmed.replace(/^ORG[^:]*:/i, '').replace(/;/g, ' ').trim();
      }
    }

    if (fullName && phone) {
      parsed.push({
        id: `vcf-${Date.now()}-${i}`,
        name: fullName,
        number: phone,
        role: org || 'Imported Contact',
        ...(email ? { email } : {}),
      });
    }
  }

  return parsed;
}

export function exportContactsAsVCard(contacts: ContactEntry[]): string {
  return contacts
    .map((c) => {
      const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `FN:${c.name}`,
        `TEL;TYPE=CELL:${c.number}`,
      ];
      if (c.email) lines.push(`EMAIL:${c.email}`);
      if (c.role) lines.push(`ORG:${c.role}`);
      lines.push('END:VCARD');
      return lines.join('\r\n');
    })
    .join('\r\n');
}

export function createCloneBundle(params: {
  deviceName: string;
  iosVersion: string;
  contacts: ContactEntry[];
  callLogs: CloneBundle['callLogs'];
  threads: CloneBundle['threads'];
  photos: PhotoItem[];
  tracks: TrackItem[];
  settings: SystemSettings;
}): CloneBundle {
  return {
    format: 'iclone-backup',
    version: 1,
    deviceName: params.deviceName,
    iosVersion: params.iosVersion,
    exportedAt: new Date().toISOString(),
    contacts: params.contacts,
    callLogs: params.callLogs,
    threads: params.threads,
    photos: params.photos,
    tracks: params.tracks,
    settings: params.settings,
  };
}

export function parseCloneBundleJson(
  jsonText: string
): { ok: true; bundle: CloneBundle } | { ok: false; error: string } {
  try {
    const data = JSON.parse(jsonText) as Partial<CloneBundle>;
    if (!data || data.format !== 'iclone-backup' || data.version !== 1) {
      return {
        ok: false,
        error: 'Unsupported file format. Please select a valid .iclone-backup.json file.',
      };
    }
    if (!Array.isArray(data.contacts) || !Array.isArray(data.threads) || !Array.isArray(data.photos)) {
      return {
        ok: false,
        error: 'Backup file is missing required contacts, messages, or photos records.',
      };
    }

    const safeSettings: SystemSettings = {
      ...DEFAULT_SETTINGS,
      ...(data.settings && typeof data.settings === 'object' ? data.settings : {}),
    };

    return {
      ok: true,
      bundle: {
        format: 'iclone-backup',
        version: 1,
        deviceName: typeof data.deviceName === 'string' && data.deviceName.trim() ? data.deviceName : 'Restored iPhone',
        iosVersion: typeof data.iosVersion === 'string' ? data.iosVersion : 'iOS 18',
        exportedAt: typeof data.exportedAt === 'string' ? data.exportedAt : new Date().toISOString(),
        contacts: data.contacts,
        callLogs: Array.isArray(data.callLogs) ? data.callLogs : [],
        threads: data.threads,
        photos: data.photos,
        tracks: Array.isArray(data.tracks) ? data.tracks : [],
        settings: safeSettings,
      },
    };
  } catch {
    return {
      ok: false,
      error: 'Could not parse backup file. Ensure it is valid JSON.',
    };
  }
}

export function mergeContactsUnique(
  existing: ContactEntry[],
  incoming: ContactEntry[]
): ContactEntry[] {
  const seen = new Set(
    existing.map((c) => `${c.name.toLowerCase()}::${c.number.replace(/\D/g, '')}`)
  );
  const merged = [...existing];
  for (const item of incoming) {
    const key = `${item.name.toLowerCase()}::${item.number.replace(/\D/g, '')}`;
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(item);
    }
  }
  return merged;
}

export function calculateBundleSizeKb(
  bundle: Pick<CloneBundle, 'contacts' | 'threads' | 'photos' | 'tracks'>,
  selection: CloneSelection
): number {
  let total = selection.settings ? 12 : 0;
  if (selection.contacts) total += bundle.contacts.length * 4;
  if (selection.messages) {
    const msgCount = bundle.threads.reduce((sum, t) => sum + t.messages.length, 0);
    total += msgCount * 6;
  }
  if (selection.photos) total += bundle.photos.length * 420;
  if (selection.music) total += bundle.tracks.length * 3800;
  return total;
}

export function formatStorageSize(kb: number): string {
  if (kb < 1024) return `${kb} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export function generatePairingCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function buildDeterministicMatrix(seedText: string, size = 13): boolean[][] {
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const matrix: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const border = r === 0 || r === 4 || c === 0 || c === 4;
        const center = r === 2 && c === 2;
        matrix[r0 + r][c0 + c] = border || center;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 5);
  drawFinder(size - 5, 0);

  let state = hash >>> 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 6 && c < 6;
      const inTopRight = r < 6 && c >= size - 6;
      const inBottomLeft = r >= size - 6 && c < 6;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      matrix[r][c] = (state & 1) === 1;
    }
  }

  return matrix;
}
