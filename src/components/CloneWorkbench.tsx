import {
  CheckCircle2,
  Copy,
  Download,
  FileUp,
  ImagePlus,
  Music,
  QrCode,
  RefreshCw,
  Smartphone,
  UserPlus,
  Users,
} from 'lucide-react';
import { useRef, useState } from 'react';
import {
  buildDeterministicMatrix,
  calculateBundleSizeKb,
  exportContactsAsVCard,
  formatStorageSize,
  generatePairingCode,
  mergeContactsUnique,
  parseCloneBundleJson,
  parseVCardText,
} from '../os/cloneEngine';
import { DEFAULT_SETTINGS } from '../os/seedData';
import type {
  CloneBundle,
  CloneSelection,
  ContactEntry,
  PhotoItem,
  TrackItem,
} from '../os/types';

interface CloneWorkbenchProps {
  sourceBundle: CloneBundle;
  selection: CloneSelection;
  onChangeSelection: (next: CloneSelection) => void;
  onUpdateSourceBundle: (updater: (prev: CloneBundle) => CloneBundle) => void;
  onCloneToDevice: () => void;
  onDownloadBackup: () => void;
  cloneProgress: number | null;
  lastSyncedLabel: string | null;
  pairingCode: string;
  onRegeneratePairingCode: (code: string) => void;
  onReceivePairedBundle: (codeInput: string) => boolean;
}

const SAMPLE_PROFILES: {
  id: string;
  deviceName: string;
  iosVersion: string;
  contacts: ContactEntry[];
}[] = [
  {
    id: 'iphone-15-pro',
    deviceName: 'iPhone 15 Pro · 256 GB',
    iosVersion: 'iOS 18.2',
    contacts: [
      { id: 'sp-1', name: 'Maya Lin', number: '(415) 555-0142', role: 'Product Designer' },
      { id: 'sp-2', name: 'Owen Mercer', number: '(415) 555-0188', role: 'Studio Engineer' },
      { id: 'sp-3', name: 'Clara Vance', number: '(212) 555-0119', role: 'Photo Editor' },
      { id: 'sp-4', name: 'Jonas Lindqvist', number: '(310) 555-0163', role: 'Sound Director' },
      { id: 'sp-5', name: 'Hannah Brooks', number: '(646) 555-0174', role: 'Travel Coordinator' },
    ],
  },
  {
    id: 'iphone-14-work',
    deviceName: 'iPhone 14 · Work Line',
    iosVersion: 'iOS 17.7',
    contacts: [
      { id: 'sp-6', name: 'Dr. Priya Patel', number: '(650) 555-0108', role: 'Family Clinic' },
      { id: 'sp-7', name: 'Marcus Chen', number: '(415) 555-0194', role: 'Operations Lead' },
      { id: 'sp-8', name: 'Sofia Alvarez', number: '(512) 555-0155', role: 'Legal Counsel' },
    ],
  },
];

export function CloneWorkbench({
  sourceBundle,
  selection,
  onChangeSelection,
  onUpdateSourceBundle,
  onCloneToDevice,
  onDownloadBackup,
  cloneProgress,
  lastSyncedLabel,
  pairingCode,
  onRegeneratePairingCode,
  onReceivePairedBundle,
}: CloneWorkbenchProps) {
  const [sourceTab, setSourceTab] = useState<'files' | 'pairing' | 'profiles'>('files');
  const [showVcfPaste, setShowVcfPaste] = useState(false);
  const [vcfDraft, setVcfDraft] = useState('');
  const [pairInput, setPairInput] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [copiedLink, setCopiedLink] = useState(false);

  const vcfInputRef = useRef<HTMLInputElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const backupInputRef = useRef<HTMLInputElement | null>(null);

  const selectedSizeKb = calculateBundleSizeKb(sourceBundle, selection);
  const selectedCategoryCount = Object.values(selection).filter(Boolean).length;

  const qrMatrix = buildDeterministicMatrix(`iclone:${pairingCode}`);

  const handleVcfFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    let totalImported = 0;
    for (const file of Array.from(files)) {
      const text = await file.text();
      const parsed = parseVCardText(text);
      if (parsed.length > 0) {
        totalImported += parsed.length;
        onUpdateSourceBundle((prev) => ({
          ...prev,
          contacts: mergeContactsUnique(prev.contacts, parsed),
        }));
      }
    }
    if (totalImported === 0) {
      setFeedback({
        type: 'error',
        text: 'No valid vCard entries found. Export contacts as .vcf from Apple Contacts or iCloud.',
      });
    } else {
      setFeedback({
        type: 'success',
        text: `Imported ${totalImported} contact${totalImported === 1 ? '' : 's'} into your clone queue.`,
      });
    }
  };

  const handlePasteVcfSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseVCardText(vcfDraft);
    if (parsed.length === 0) {
      setFeedback({
        type: 'error',
        text: 'Paste valid vCard text (BEGIN:VCARD ... FN:Name ... TEL:Number ... END:VCARD).',
      });
      return;
    }
    onUpdateSourceBundle((prev) => ({
      ...prev,
      contacts: mergeContactsUnique(prev.contacts, parsed),
    }));
    setVcfDraft('');
    setShowVcfPaste(false);
    setFeedback({
      type: 'success',
      text: `Added ${parsed.length} contact${parsed.length === 1 ? '' : 's'} from vCard text.`,
    });
  };

  const handlePhotoFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const added: PhotoItem[] = [];
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) continue;
      const url = URL.createObjectURL(file);
      added.push({
        id: `imp-photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: file.name.replace(/\.[^.]+$/, ''),
        src: url,
        location: 'Imported Camera Roll',
        dateLabel: new Date(file.lastModified || Date.now()).toLocaleDateString(),
        favorite: false,
        importedFromDevice: true,
      });
    }
    if (added.length === 0) {
      setFeedback({ type: 'error', text: 'Select image files (.jpg, .png, .webp, .heic).' });
      return;
    }
    onUpdateSourceBundle((prev) => ({
      ...prev,
      photos: [...added, ...prev.photos],
    }));
    setFeedback({
      type: 'success',
      text: `Queued ${added.length} photo${added.length === 1 ? '' : 's'} for cloning.`,
    });
  };

  const handleAudioFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const added: TrackItem[] = [];
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('audio/')) continue;
      const url = URL.createObjectURL(file);
      added.push({
        id: `imp-track-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: file.name.replace(/\.[^.]+$/, ''),
        artist: 'Imported Audio',
        album: sourceBundle.deviceName,
        durationSec: 180,
        accentFrom: '#3b82f6',
        accentTo: '#6366f1',
        baseFreq: 220,
        audioUrl: url,
      });
    }
    if (added.length === 0) {
      setFeedback({ type: 'error', text: 'Select audio files (.mp3, .m4a, .wav).' });
      return;
    }
    onUpdateSourceBundle((prev) => ({
      ...prev,
      tracks: [...added, ...prev.tracks],
    }));
    setFeedback({
      type: 'success',
      text: `Queued ${added.length} audio track${added.length === 1 ? '' : 's'} for cloning.`,
    });
  };

  const handleRestoreBackupFile = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const text = await files[0].text();
    const res = parseCloneBundleJson(text);
    if (!res.ok) {
      setFeedback({ type: 'error', text: res.error });
      return;
    }
    onUpdateSourceBundle(() => res.bundle);
    setFeedback({
      type: 'success',
      text: `Loaded backup "${res.bundle.deviceName}" (${res.bundle.contacts.length} contacts, ${res.bundle.photos.length} photos).`,
    });
  };

  const handleExportVCard = () => {
    const vcf = exportContactsAsVCard(sourceBundle.contacts);
    const blob = new Blob([vcf], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'iclone-contacts.vcf';
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({
      type: 'success',
      text: `Exported ${sourceBundle.contacts.length} contacts to iclone-contacts.vcf.`,
    });
  };

  const handleCopyPairUrl = () => {
    const url = `${window.location.origin}${window.location.pathname}?pair=${pairingCode}`;
    void navigator.clipboard?.writeText(url);
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  };

  const handleConnectPairCode = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = pairInput.trim().toUpperCase();
    if (clean.length !== 6) {
      setFeedback({ type: 'error', text: 'Enter a 6-character pairing code from another window.' });
      return;
    }
    const ok = onReceivePairedBundle(clean);
    if (ok) {
      setFeedback({ type: 'success', text: `Synced clone bundle from paired device ${clean}.` });
      setPairInput('');
    } else {
      setFeedback({
        type: 'error',
        text: `No active broadcast found for code ${clean}. Keep the source tab open on this browser and try again.`,
      });
    }
  };

  const handleCloneClick = () => {
    if (selectedCategoryCount === 0) {
      setFeedback({
        type: 'error',
        text: 'Select at least one data category before cloning.',
      });
      return;
    }
    setFeedback(null);
    onCloneToDevice();
  };

  const manifestRows: {
    key: keyof CloneSelection;
    label: string;
    detail: string;
  }[] = [
    {
      key: 'contacts',
      label: 'Contacts & Address Book',
      detail: `${sourceBundle.contacts.length} contacts · vCard 3.0 compatible`,
    },
    {
      key: 'messages',
      label: 'Messages & Threads',
      detail: `${sourceBundle.threads.length} conversations · ${sourceBundle.threads.reduce(
        (sum, t) => sum + t.messages.length,
        0
      )} messages`,
    },
    {
      key: 'photos',
      label: 'Camera Roll & Photos',
      detail: `${sourceBundle.photos.length} photos`,
    },
    {
      key: 'music',
      label: 'Music & Audio Library',
      detail: `${sourceBundle.tracks.length} tracks`,
    },
    {
      key: 'settings',
      label: 'Device Settings & Wallpaper',
      detail: `${sourceBundle.settings.darkMode ? 'Dark' : 'Light'} appearance · ${
        sourceBundle.settings.wallpaperId
      }`,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Source Input Card */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold tracking-tight">
              01. Prepare Source iPhone Data
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Active source: {sourceBundle.deviceName} · {sourceBundle.iosVersion}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Source import mode"
            className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800"
          >
            {([
              { id: 'files', label: 'Import Files' },
              { id: 'pairing', label: 'Device Pairing' },
              { id: 'profiles', label: 'Sample iPhones' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={sourceTab === tab.id}
                onClick={() => setSourceTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition cursor-pointer ${
                  sourceTab === tab.id
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {sourceTab === 'files' && (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                ref={vcfInputRef}
                type="file"
                accept=".vcf,text/vcard"
                multiple
                className="hidden"
                onChange={(e) => void handleVcfFiles(e.target.files)}
              />
              <button
                type="button"
                onClick={() => vcfInputRef.current?.click()}
                className="min-h-[56px] px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-950/30 flex items-center gap-3 text-left transition cursor-pointer"
              >
                <Users className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
                <div>
                  <div className="text-sm font-semibold">Import Contacts (.vcf)</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Apple Contacts / iCloud export
                  </div>
                </div>
              </button>

              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => void handlePhotoFiles(e.target.files)}
              />
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="min-h-[56px] px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-950/30 flex items-center gap-3 text-left transition cursor-pointer"
              >
                <ImagePlus className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <div>
                  <div className="text-sm font-semibold">Import Camera Roll Photos</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    JPG, PNG, HEIC image files
                  </div>
                </div>
              </button>

              <input
                ref={audioInputRef}
                type="file"
                accept="audio/*"
                multiple
                className="hidden"
                onChange={(e) => handleAudioFiles(e.target.files)}
              />
              <button
                type="button"
                onClick={() => audioInputRef.current?.click()}
                className="min-h-[56px] px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-950/30 flex items-center gap-3 text-left transition cursor-pointer"
              >
                <Music className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                <div>
                  <div className="text-sm font-semibold">Import Music & Audio</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    MP3, M4A, WAV tracks
                  </div>
                </div>
              </button>

              <input
                ref={backupInputRef}
                type="file"
                accept=".json,.iclone-backup.json,application/json"
                className="hidden"
                onChange={(e) => void handleRestoreBackupFile(e.target.files)}
              />
              <button
                type="button"
                onClick={() => backupInputRef.current?.click()}
                className="min-h-[56px] px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-950/30 flex items-center gap-3 text-left transition cursor-pointer"
              >
                <FileUp className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <div>
                  <div className="text-sm font-semibold">Restore .iclone Backup</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Load saved .iclone-backup.json
                  </div>
                </div>
              </button>
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowVcfPaste((s) => !s)}
                aria-expanded={showVcfPaste}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1.5 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                {showVcfPaste ? 'Hide vCard text input' : 'Or paste vCard (.vcf) contact text'}
              </button>

              {showVcfPaste && (
                <form onSubmit={handlePasteVcfSubmit} className="mt-3 space-y-2.5">
                  <label htmlFor="vcf-paste-input" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Paste vCard 3.0 block
                  </label>
                  <textarea
                    id="vcf-paste-input"
                    rows={4}
                    value={vcfDraft}
                    onChange={(e) => setVcfDraft(e.target.value)}
                    placeholder={`BEGIN:VCARD\nFN:Alex Rivera\nTEL:+1 415-555-0190\nEND:VCARD`}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="submit"
                    className="min-h-[40px] px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold cursor-pointer"
                  >
                    Parse & Add Contacts
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {sourceTab === 'pairing' && (
          <div className="grid sm:grid-cols-[156px_1fr] gap-5 items-center">
            <div className="p-3 rounded-2xl bg-white border border-slate-200 mx-auto">
              <svg
                viewBox={`0 0 ${qrMatrix.length} ${qrMatrix.length}`}
                className="w-32 h-32 text-slate-900"
                role="img"
                aria-label={`Pairing QR code for ${pairingCode}`}
              >
                {qrMatrix.map((row, rIdx) =>
                  row.map((cell, cIdx) =>
                    cell ? (
                      <rect
                        key={`${rIdx}-${cIdx}`}
                        x={cIdx}
                        y={rIdx}
                        width={1}
                        height={1}
                        fill="currentColor"
                      />
                    ) : null
                  )
                )}
              </svg>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Browser-to-Browser Pairing Code</span>
                </div>
                <div className="flex items-center gap-3 mt-1">
                  <span
                    className="font-mono text-2xl font-bold tracking-widest tabular-nums"
                    data-testid="pairing-code-display"
                  >
                    {pairingCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRegeneratePairingCode(generatePairingCode())}
                    aria-label="Generate new pairing code"
                    className="min-w-[36px] min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyPairUrl}
                    className="min-h-[36px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copiedLink ? 'Copied' : 'Copy Link'}
                  </button>
                </div>
              </div>

              <form onSubmit={handleConnectPairCode} className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={pairInput}
                  onChange={(e) => setPairInput(e.target.value.toUpperCase())}
                  placeholder="Enter 6-char code"
                  aria-label="Enter pairing code from source tab"
                  className="flex-1 min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  className="min-h-[40px] px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                >
                  Pull Bundle
                </button>
              </form>
            </div>
          </div>
        )}

        {sourceTab === 'profiles' && (
          <div className="grid sm:grid-cols-2 gap-3">
            {SAMPLE_PROFILES.map((profile) => (
              <button
                key={profile.id}
                type="button"
                onClick={() => {
                  onUpdateSourceBundle((prev) => ({
                    ...prev,
                    deviceName: profile.deviceName,
                    iosVersion: profile.iosVersion,
                    contacts: profile.contacts,
                    settings:
                      profile.id === 'iphone-14-work'
                        ? { ...DEFAULT_SETTINGS, darkMode: true, wallpaperId: 'midnight-slate' }
                        : DEFAULT_SETTINGS,
                  }));
                  setFeedback({
                    type: 'success',
                    text: `Loaded ${profile.deviceName} (${profile.contacts.length} contacts).`,
                  });
                }}
                className={`p-4 rounded-xl border text-left flex items-start gap-3 transition cursor-pointer ${
                  sourceBundle.deviceName === profile.deviceName
                    ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/35'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Smartphone className="w-5 h-5 text-slate-700 dark:text-slate-300 mt-0.5 shrink-0" />
                <div>
                  <div className="text-sm font-semibold">{profile.deviceName}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {profile.iosVersion} · {profile.contacts.length} contacts
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Selective Manifest & Migration Controls */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold tracking-tight">
              02. Select Data & Execute Clone
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Choose which categories migrate to your backup file or live iClone device.
            </p>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-500 dark:text-slate-400">Clone Payload</div>
            <div className="font-mono tabular-nums text-base font-bold" data-testid="clone-payload-size">
              {formatStorageSize(selectedSizeKb)}
            </div>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800 border-y border-slate-100 dark:border-slate-800">
          {manifestRows.map((row) => (
            <label
              key={row.key}
              className="flex items-center justify-between py-3 gap-3 cursor-pointer hover:bg-slate-50/60 dark:hover:bg-slate-800/40 px-1 rounded-lg"
            >
              <div className="flex items-center gap-3 min-w-0">
                <input
                  type="checkbox"
                  checked={selection[row.key]}
                  onChange={(e) =>
                    onChangeSelection({ ...selection, [row.key]: e.target.checked })
                  }
                  className="w-4.5 h-4.5 rounded accent-blue-600 cursor-pointer shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">{row.label}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {row.detail}
                  </div>
                </div>
              </div>
            </label>
          ))}
        </div>

        {cloneProgress !== null && (
          <div className="space-y-1.5" aria-live="polite">
            <div className="flex justify-between text-xs font-medium">
              <span>Cloning data to live iClone device...</span>
              <span className="font-mono tabular-nums">{cloneProgress}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-blue-600 transition-all duration-150"
                style={{ width: `${cloneProgress}%` }}
              />
            </div>
          </div>
        )}

        {feedback && (
          <div
            role={feedback.type === 'error' ? 'alert' : 'status'}
            className={`rounded-xl px-3.5 py-2.5 text-xs font-medium flex items-center gap-2 ${
              feedback.type === 'error'
                ? 'bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                : 'bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
            }`}
          >
            {feedback.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
            <span>{feedback.text}</span>
          </div>
        )}

        {lastSyncedLabel && !feedback && cloneProgress === null && (
          <div className="rounded-xl px-3.5 py-2.5 text-xs font-medium bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{lastSyncedLabel}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleCloneClick}
            disabled={cloneProgress !== null}
            className="min-h-[46px] px-5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold whitespace-nowrap shrink-0 transition cursor-pointer"
          >
            Clone to Live Device
          </button>

          <button
            type="button"
            onClick={onDownloadBackup}
            className="min-h-[46px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Download .iclone Backup
          </button>

          <button
            type="button"
            onClick={handleExportVCard}
            className="min-h-[46px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold whitespace-nowrap shrink-0 transition cursor-pointer"
          >
            Export Contacts (.vcf)
          </button>
        </div>
      </section>
    </div>
  );
}
