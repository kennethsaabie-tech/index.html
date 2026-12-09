import { Check, Info, Lock, SlidersHorizontal } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { CloneWorkbench } from './components/CloneWorkbench';
import { DeviceSimulator } from './components/DeviceSimulator';
import {
  createCloneBundle,
  generatePairingCode,
  mergeContactsUnique,
} from './os/cloneEngine';
import {
  addCapturedPhoto,
  appendMessageToThread,
  clampControlValue,
  deletePhotoById,
  toggleAirplaneModeState,
  togglePhotoFavorite,
} from './os/deviceLogic';
import {
  DEFAULT_SETTINGS,
  INITIAL_CALL_LOGS,
  INITIAL_CONTACTS,
  INITIAL_PHOTOS,
  INITIAL_THREADS,
  INITIAL_TRACKS,
} from './os/seedData';
import type {
  AppId,
  CallLogEntry,
  CloneBundle,
  CloneSelection,
  ContactEntry,
  MessageThread,
  PhotoItem,
  SystemSettings,
  TrackItem,
  WallpaperId,
} from './os/types';

const STORAGE_KEYS = {
  settings: 'iclone.settings.v1',
  threads: 'iclone.threads.v1',
  photos: 'iclone.photos.v1',
  callLogs: 'iclone.callLogs.v1',
  contacts: 'iclone.contacts.v1',
  tracks: 'iclone.tracks.v1',
};

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [settings, setSettings] = useState<SystemSettings>(() =>
    loadStored(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  );
  const [contacts, setContacts] = useState<ContactEntry[]>(() =>
    loadStored(STORAGE_KEYS.contacts, INITIAL_CONTACTS)
  );
  const [threads, setThreads] = useState<MessageThread[]>(() =>
    loadStored(STORAGE_KEYS.threads, INITIAL_THREADS)
  );
  const [photos, setPhotos] = useState<PhotoItem[]>(() =>
    loadStored(STORAGE_KEYS.photos, INITIAL_PHOTOS)
  );
  const [callLogs, setCallLogs] = useState<CallLogEntry[]>(() =>
    loadStored(STORAGE_KEYS.callLogs, INITIAL_CALL_LOGS)
  );
  const [tracks, setTracks] = useState<TrackItem[]>(() =>
    loadStored(STORAGE_KEYS.tracks, INITIAL_TRACKS)
  );

  // Source clone staging bundle
  const [sourceBundle, setSourceBundle] = useState<CloneBundle>(() =>
    createCloneBundle({
      deviceName: 'iPhone 15 Pro · 256 GB',
      iosVersion: 'iOS 18.2',
      contacts: loadStored(STORAGE_KEYS.contacts, INITIAL_CONTACTS),
      callLogs: loadStored(STORAGE_KEYS.callLogs, INITIAL_CALL_LOGS),
      threads: loadStored(STORAGE_KEYS.threads, INITIAL_THREADS),
      photos: loadStored(STORAGE_KEYS.photos, INITIAL_PHOTOS),
      tracks: loadStored(STORAGE_KEYS.tracks, INITIAL_TRACKS),
      settings: loadStored(STORAGE_KEYS.settings, DEFAULT_SETTINGS),
    })
  );

  const [selection, setSelection] = useState<CloneSelection>({
    contacts: true,
    messages: true,
    photos: true,
    music: true,
    settings: true,
  });

  const [cloneProgress, setCloneProgress] = useState<number | null>(null);
  const [lastSyncedLabel, setLastSyncedLabel] = useState<string | null>(null);
  const [pairingCode, setPairingCode] = useState<string>(() => generatePairingCode());

  const [activeApp, setActiveApp] = useState<AppId | null>(null);
  const [controlOpen, setControlOpen] = useState(false);
  const [locked, setLocked] = useState(false);
  const [now, setNow] = useState(() => new Date());

  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.darkMode);
  }, [settings.darkMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
      window.localStorage.setItem(STORAGE_KEYS.contacts, JSON.stringify(contacts));
      window.localStorage.setItem(STORAGE_KEYS.threads, JSON.stringify(threads));
      window.localStorage.setItem(STORAGE_KEYS.callLogs, JSON.stringify(callLogs));
      // Keep only serializable photos/tracks (skip ephemeral blob: URLs)
      const storablePhotos = photos.filter((p) => !p.src?.startsWith('blob:'));
      window.localStorage.setItem(STORAGE_KEYS.photos, JSON.stringify(storablePhotos));
      const storableTracks = tracks.filter((t) => !t.audioUrl?.startsWith('blob:'));
      window.localStorage.setItem(STORAGE_KEYS.tracks, JSON.stringify(storableTracks));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings, contacts, threads, photos, callLogs, tracks]);

  // Real cross-tab BroadcastChannel sync for pairing codes
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const ch = new BroadcastChannel('iclone-sync');
    channelRef.current = ch;

    ch.onmessage = (event: MessageEvent<{ type: string; code: string; bundle?: CloneBundle }>) => {
      const msg = event.data;
      if (msg?.type === 'pull-request' && msg.code === pairingCode) {
        ch.postMessage({ type: 'push-bundle', code: pairingCode, bundle: sourceBundle });
      }
    };

    return () => {
      ch.close();
      channelRef.current = null;
    };
  }, [pairingCode, sourceBundle]);

  // Publish active pairing bundle to localStorage under pairing key for same-browser transfer
  useEffect(() => {
    try {
      window.localStorage.setItem(
        `iclone.pair.${pairingCode}`,
        JSON.stringify({
          ...sourceBundle,
          photos: sourceBundle.photos.filter((p) => !p.src?.startsWith('blob:')),
          tracks: sourceBundle.tracks.filter((t) => !t.audioUrl?.startsWith('blob:')),
        })
      );
    } catch {
      // Ignore
    }
  }, [pairingCode, sourceBundle]);

  const handleReceivePairedBundle = (codeInput: string): boolean => {
    try {
      const raw = window.localStorage.getItem(`iclone.pair.${codeInput}`);
      if (raw) {
        const parsed = JSON.parse(raw) as CloneBundle;
        setSourceBundle(parsed);
        return true;
      }
    } catch {
      // Ignore
    }
    return false;
  };

  const handleCloneToDevice = () => {
    setCloneProgress(15);
    window.setTimeout(() => setCloneProgress(55), 140);
    window.setTimeout(() => setCloneProgress(88), 280);
    window.setTimeout(() => {
      if (selection.contacts) {
        setContacts((prev) => mergeContactsUnique(prev, sourceBundle.contacts));
      }
      if (selection.messages) {
        setThreads(sourceBundle.threads);
      }
      if (selection.photos) {
        setPhotos(sourceBundle.photos);
      }
      if (selection.music) {
        setTracks(sourceBundle.tracks);
      }
      if (selection.settings) {
        setSettings(sourceBundle.settings);
      }
      setCloneProgress(null);
      setLastSyncedLabel(
        `Cloned ${sourceBundle.deviceName} to live iClone device (${sourceBundle.contacts.length} contacts, ${sourceBundle.photos.length} photos).`
      );
    }, 420);
  };

  const handleDownloadBackup = () => {
    const bundle = createCloneBundle({
      deviceName: sourceBundle.deviceName,
      iosVersion: sourceBundle.iosVersion,
      contacts: selection.contacts ? sourceBundle.contacts : [],
      callLogs,
      threads: selection.messages ? sourceBundle.threads : [],
      photos: selection.photos ? sourceBundle.photos.filter((p) => !p.src?.startsWith('blob:')) : [],
      tracks: selection.music ? sourceBundle.tracks.filter((t) => !t.audioUrl?.startsWith('blob:')) : [],
      settings: selection.settings ? sourceBundle.settings : settings,
    });

    const blob = new Blob([JSON.stringify(bundle, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `iclone-backup-${new Date().toISOString().slice(0, 10)}.iclone-backup.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const clockLabel = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
  const dateLabel = now.toLocaleDateString([], {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const handleToggleWifi = () =>
    setSettings((s) => ({
      ...s,
      wifi: !s.wifi,
      airplaneMode: !s.wifi ? false : s.airplaneMode,
    }));

  const handleToggleBluetooth = () =>
    setSettings((s) => ({ ...s, bluetooth: !s.bluetooth }));

  const handleToggleAirplane = () =>
    setSettings((s) => toggleAirplaneModeState(s));

  const handleToggleDarkMode = () =>
    setSettings((s) => ({ ...s, darkMode: !s.darkMode }));

  const handleChangeBrightness = (val: number) =>
    setSettings((s) => ({ ...s, brightness: clampControlValue(val, 20, 100) }));

  const handleChangeVolume = (val: number) =>
    setSettings((s) => ({ ...s, volume: clampControlValue(val, 0, 100) }));

  const handleSelectWallpaper = (id: WallpaperId) =>
    setSettings((s) => ({ ...s, wallpaperId: id }));

  const handleChangeTempUnit = (unit: 'C' | 'F') =>
    setSettings((s) => ({ ...s, tempUnit: unit }));

  const handleSendMessage = (threadId: string, text: string) => {
    const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setThreads((prev) => appendMessageToThread(prev, threadId, text, timeLabel));
  };

  const handleMarkRead = (threadId: string) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, unread: false } : t))
    );
  };

  const handleCapturePhoto = (photo: PhotoItem) => {
    setPhotos((prev) => addCapturedPhoto(prev, photo));
  };

  const handleToggleFavoritePhoto = (id: string) => {
    setPhotos((prev) => togglePhotoFavorite(prev, id));
  };

  const handleDeletePhoto = (id: string) => {
    setPhotos((prev) => deletePhotoById(prev, id));
  };

  const handleLogCall = (entry: CallLogEntry) => {
    setCallLogs((prev) => [entry, ...prev]);
  };

  const handleResetAll = () => {
    setSettings(DEFAULT_SETTINGS);
    setContacts(INITIAL_CONTACTS);
    setThreads(INITIAL_THREADS);
    setPhotos(INITIAL_PHOTOS);
    setCallLogs(INITIAL_CALL_LOGS);
    setTracks(INITIAL_TRACKS);
    setActiveApp(null);
    setControlOpen(false);
    setLocked(false);
    setLastSyncedLabel(null);
  };

  const openApp = (appId: AppId) => {
    setLocked(false);
    setControlOpen(false);
    setActiveApp(appId);
  };

  const goHome = () => {
    setControlOpen(false);
    setActiveApp(null);
  };

  return (
    <div className="min-h-[100dvh] overflow-x-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Strict 3-Zone Top Bar */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            iClone
          </a>

          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            <a
              href="#transfer"
              className="hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0"
            >
              Transfer
            </a>
            <a
              href="#backup"
              className="hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0"
            >
              Backup
            </a>
            <a
              href="#simulator"
              className="hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0"
            >
              Simulator
            </a>
            <a
              href="#compatibility"
              className="hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0"
            >
              Compatibility
            </a>
          </nav>

          <a
            href="#transfer"
            className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 whitespace-nowrap shrink-0"
          >
            Start Clone
          </a>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-14">
        {/* Hero + Studio Workspace */}
        <section id="transfer" className="space-y-8">
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance">
              Clone your iPhone contacts, media, and preferences in the browser
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
              Import Apple vCard (.vcf) contacts, camera roll photos, and audio tracks locally on your device. Package a portable .iclone backup file or clone directly into the interactive iClone phone on the right.
            </p>
          </div>

          <div
            id="backup"
            className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_410px] gap-8 lg:gap-10 items-start"
          >
            <div className="min-w-0">
              <CloneWorkbench
                sourceBundle={sourceBundle}
                selection={selection}
                onChangeSelection={setSelection}
                onUpdateSourceBundle={setSourceBundle}
                onCloneToDevice={handleCloneToDevice}
                onDownloadBackup={handleDownloadBackup}
                cloneProgress={cloneProgress}
                lastSyncedLabel={lastSyncedLabel}
                pairingCode={pairingCode}
                onRegeneratePairingCode={setPairingCode}
                onReceivePairedBundle={handleReceivePairedBundle}
              />
            </div>

            {/* Live Target iClone Phone */}
            <div id="simulator" className="min-w-0 space-y-4">
              <div className="flex items-center justify-between px-1">
                <div>
                  <h2 className="font-display text-sm font-semibold">Live Target Device</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {contacts.length} contacts · {photos.length} photos · {tracks.length} tracks
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setControlOpen((prev) => !prev)}
                    className="min-h-[36px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    Control Centre
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocked((prev) => !prev)}
                    aria-label={locked ? 'Unlock Screen' : 'Lock Screen'}
                    className="min-h-[36px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    {locked ? 'Unlock' : 'Lock'}
                  </button>
                </div>
              </div>

              <DeviceSimulator
                clockLabel={clockLabel}
                dateLabel={dateLabel}
                settings={settings}
                contacts={contacts}
                callLogs={callLogs}
                threads={threads}
                photos={photos}
                tracks={tracks}
                activeApp={activeApp}
                controlOpen={controlOpen}
                locked={locked}
                onOpenApp={openApp}
                onGoHome={goHome}
                onSetControlOpen={setControlOpen}
                onSetLocked={setLocked}
                onToggleWifi={handleToggleWifi}
                onToggleBluetooth={handleToggleBluetooth}
                onToggleAirplane={handleToggleAirplane}
                onToggleDarkMode={handleToggleDarkMode}
                onChangeBrightness={handleChangeBrightness}
                onChangeVolume={handleChangeVolume}
                onSelectWallpaper={handleSelectWallpaper}
                onChangeTempUnit={handleChangeTempUnit}
                onSendMessage={handleSendMessage}
                onMarkRead={handleMarkRead}
                onCapturePhoto={handleCapturePhoto}
                onToggleFavoritePhoto={handleToggleFavoritePhoto}
                onDeletePhoto={handleDeletePhoto}
                onLogCall={handleLogCall}
                onResetAll={handleResetAll}
              />
            </div>
          </div>
        </section>

        {/* How it works & Honest Browser Compatibility Matrix */}
        <section
          id="compatibility"
          className="pt-8 border-t border-slate-200 dark:border-slate-800 space-y-6"
        >
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight">
              How iPhone Cloning Works in Your Browser
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
              All parsing and backup packaging runs locally in your browser memory—no files are uploaded to an external server.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2">
              <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                01. Export from Current iPhone
              </div>
              <h3 className="font-display text-base font-semibold">
                Save Contacts & Media Locally
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                In iCloud Contacts or the iOS Contacts app, export your address book as a .vcf file and pick any Camera Roll photos or audio files to include.
              </p>
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2">
              <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                02. Build & Inspect Clone
              </div>
              <h3 className="font-display text-base font-semibold">
                Verify Counts & Download Archive
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Select which data categories to migrate, test the cloned setup in the live iClone phone, or download a portable .iclone-backup.json snapshot.
              </p>
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2">
              <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                03. Restore to New iPhone
              </div>
              <h3 className="font-display text-base font-semibold">
                Import vCard or Pair Locally
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Download your merged iclone-contacts.vcf to AirDrop or import into a new iPhone, or restore your .iclone backup archive on another browser.
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-3 px-4 font-semibold">Data Category</th>
                  <th className="py-3 px-4 font-semibold">Browser Support</th>
                  <th className="py-3 px-4 font-semibold">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                <tr>
                  <td className="py-3 px-4 font-medium">Contacts (.vcf vCard)</td>
                  <td className="py-3 px-4 text-emerald-600 dark:text-emerald-400 font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5" /> Full Import & Export
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                    Parses Apple Contacts & iCloud vCard 3.0 exports and merges duplicates cleanly.
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">Photos & Audio Media</td>
                  <td className="py-3 px-4 text-emerald-600 dark:text-emerald-400 font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5" /> Local Library Preview
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                    Loads images and audio tracks locally into Photos and Music without server upload.
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-medium">iOS Keychain & Encrypted System Backup</td>
                  <td className="py-3 px-4 text-amber-600 dark:text-amber-400 font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5" /> Requires Apple Quick Start / Finder
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                    Web browsers cannot read encrypted Lightning/USB-C iOS system partitions; use Apple Finder or Quick Start for full OS keychain transfer.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-display font-semibold text-slate-900 dark:text-white">iClone</span>
          <div className="flex items-center gap-5">
            <a href="#transfer" className="hover:text-slate-900 dark:hover:text-white">
              Transfer
            </a>
            <a href="#backup" className="hover:text-slate-900 dark:hover:text-white">
              Backup
            </a>
            <a href="#simulator" className="hover:text-slate-900 dark:hover:text-white">
              Simulator
            </a>
            <a href="#compatibility" className="hover:text-slate-900 dark:hover:text-white">
              Compatibility
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
