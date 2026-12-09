import { AppIcon } from './AppIcon';
import { ControlCentre } from './ControlCentre';
import { LockScreen } from './LockScreen';
import { StatusBar } from './StatusBar';
import { BrowserApp } from './apps/BrowserApp';
import { CameraApp } from './apps/CameraApp';
import { MessagesApp } from './apps/MessagesApp';
import { MusicApp } from './apps/MusicApp';
import { PhoneApp } from './apps/PhoneApp';
import { PhotosApp } from './apps/PhotosApp';
import { SettingsApp } from './apps/SettingsApp';
import { WeatherApp } from './apps/WeatherApp';
import { DOCK_APPS, HOME_APPS, WALLPAPERS } from '../os/seedData';
import type {
  AppId,
  CallLogEntry,
  ContactEntry,
  MessageThread,
  PhotoItem,
  SystemSettings,
  TrackItem,
  WallpaperId,
} from '../os/types';

interface DeviceSimulatorProps {
  clockLabel: string;
  dateLabel: string;
  settings: SystemSettings;
  contacts: ContactEntry[];
  callLogs: CallLogEntry[];
  threads: MessageThread[];
  photos: PhotoItem[];
  tracks: TrackItem[];
  activeApp: AppId | null;
  controlOpen: boolean;
  locked: boolean;
  onOpenApp: (id: AppId) => void;
  onGoHome: () => void;
  onSetControlOpen: (open: boolean) => void;
  onSetLocked: (locked: boolean) => void;
  onToggleWifi: () => void;
  onToggleBluetooth: () => void;
  onToggleAirplane: () => void;
  onToggleDarkMode: () => void;
  onChangeBrightness: (val: number) => void;
  onChangeVolume: (val: number) => void;
  onSelectWallpaper: (id: WallpaperId) => void;
  onChangeTempUnit: (unit: 'C' | 'F') => void;
  onSendMessage: (threadId: string, text: string) => void;
  onMarkRead: (threadId: string) => void;
  onCapturePhoto: (photo: PhotoItem) => void;
  onToggleFavoritePhoto: (id: string) => void;
  onDeletePhoto: (id: string) => void;
  onLogCall: (entry: CallLogEntry) => void;
  onResetAll: () => void;
}

export function DeviceSimulator({
  clockLabel,
  dateLabel,
  settings,
  contacts,
  callLogs,
  threads,
  photos,
  tracks,
  activeApp,
  controlOpen,
  locked,
  onOpenApp,
  onGoHome,
  onSetControlOpen,
  onSetLocked,
  onToggleWifi,
  onToggleBluetooth,
  onToggleAirplane,
  onToggleDarkMode,
  onChangeBrightness,
  onChangeVolume,
  onSelectWallpaper,
  onChangeTempUnit,
  onSendMessage,
  onMarkRead,
  onCapturePhoto,
  onToggleFavoritePhoto,
  onDeletePhoto,
  onLogCall,
  onResetAll,
}: DeviceSimulatorProps) {
  const activeWallpaper =
    WALLPAPERS.find((w) => w.id === settings.wallpaperId) ?? WALLPAPERS[0];

  const unreadMessagesCount = threads.filter((t) => t.unread).length;

  const lightStatusForeground =
    locked || controlOpen || activeApp === null || activeApp === 'camera' || settings.darkMode;

  const activeAppDarkSurface = activeApp === 'camera';
  const screenSurfaceClass =
    activeApp && !locked
      ? activeAppDarkSurface
        ? 'bg-slate-950'
        : 'bg-white dark:bg-slate-900'
      : '';

  const renderActiveApp = () => {
    switch (activeApp) {
      case 'phone':
        return (
          <PhoneApp
            contacts={contacts}
            callLogs={callLogs}
            airplaneMode={settings.airplaneMode}
            onLogCall={onLogCall}
            onClose={onGoHome}
          />
        );
      case 'messages':
        return (
          <MessagesApp
            threads={threads}
            airplaneMode={settings.airplaneMode}
            onSendMessage={onSendMessage}
            onMarkRead={onMarkRead}
            onClose={onGoHome}
          />
        );
      case 'camera':
        return (
          <CameraApp
            latestPhoto={photos[0]}
            onCapturePhoto={onCapturePhoto}
            onOpenPhotos={() => onOpenApp('photos')}
            onClose={onGoHome}
          />
        );
      case 'weather':
        return (
          <WeatherApp
            tempUnit={settings.tempUnit}
            onToggleUnit={onChangeTempUnit}
            onClose={onGoHome}
          />
        );
      case 'photos':
        return (
          <PhotosApp
            photos={photos}
            onToggleFavorite={onToggleFavoritePhoto}
            onDeletePhoto={onDeletePhoto}
            onClose={onGoHome}
          />
        );
      case 'music':
        return (
          <MusicApp
            tracks={tracks}
            volume={settings.volume}
            onChangeVolume={onChangeVolume}
            onClose={onGoHome}
          />
        );
      case 'settings':
        return (
          <SettingsApp
            settings={settings}
            onToggleWifi={onToggleWifi}
            onToggleBluetooth={onToggleBluetooth}
            onToggleAirplane={onToggleAirplane}
            onToggleDarkMode={onToggleDarkMode}
            onChangeBrightness={onChangeBrightness}
            onChangeVolume={onChangeVolume}
            onSelectWallpaper={onSelectWallpaper}
            onChangeTempUnit={onChangeTempUnit}
            onResetAll={onResetAll}
            onClose={onGoHome}
          />
        );
      case 'browser':
        return (
          <BrowserApp
            wifi={settings.wifi}
            airplaneMode={settings.airplaneMode}
            onClose={onGoHome}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="relative mx-auto w-full max-w-[390px] h-[740px] sm:h-[780px] rounded-[46px] p-3 bg-slate-900 shadow-2xl ring-1 ring-black/15 dark:ring-white/15">
      {/* Tactile hardware side buttons */}
      <div className="hidden sm:flex flex-col gap-2.5 absolute -left-1.5 top-32">
        <button
          type="button"
          onClick={() => onChangeVolume(settings.volume + 10)}
          aria-label="Hardware Volume Up"
          title="Volume Up"
          className="w-1.5 h-10 rounded-l-md bg-slate-700 hover:bg-slate-500 cursor-pointer"
        />
        <button
          type="button"
          onClick={() => onChangeVolume(settings.volume - 10)}
          aria-label="Hardware Volume Down"
          title="Volume Down"
          className="w-1.5 h-10 rounded-l-md bg-slate-700 hover:bg-slate-500 cursor-pointer"
        />
      </div>
      <button
        type="button"
        onClick={() => onSetLocked(!locked)}
        aria-label={locked ? 'Wake Device' : 'Lock Device'}
        title={locked ? 'Wake Device' : 'Lock Device'}
        className="hidden sm:block absolute -right-1.5 top-40 w-1.5 h-14 rounded-r-md bg-slate-700 hover:bg-slate-500 cursor-pointer"
      />

      {/* Interactive OS Screen */}
      <main
        aria-label="iClone Device Screen"
        className={`relative w-full h-full overflow-hidden rounded-[36px] flex flex-col justify-between transition-[filter] duration-150 ${screenSurfaceClass}`}
        style={{
          background: activeApp && !locked ? undefined : activeWallpaper.gradientStyle,
          filter: `brightness(${settings.brightness / 100})`,
        }}
      >
        <div
          aria-hidden="true"
          className="absolute top-2.5 left-1/2 -translate-x-1/2 w-24 h-6 rounded-full bg-black z-50 pointer-events-none"
        />

        <StatusBar
          clock={clockLabel}
          settings={settings}
          lightForeground={lightStatusForeground}
          onOpenControlCentre={() => onSetControlOpen(true)}
        />

        {!activeApp && !locked && (
          <div className="flex-1 flex flex-col justify-between px-4 pt-6 pb-5 min-h-0">
            <div
              className="grid grid-cols-4 gap-x-2 gap-y-6 text-center"
              role="navigation"
              aria-label="Home Screen Apps"
            >
              {HOME_APPS.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => onOpenApp(app.id)}
                  aria-label={app.label}
                  className="group relative flex flex-col items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-white rounded-2xl py-1"
                >
                  <div className="relative">
                    <AppIcon appId={app.id} />
                    {app.id === 'messages' && unreadMessagesCount > 0 && (
                      <span
                        aria-label={`${unreadMessagesCount} unread messages`}
                        className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-rose-500 text-white text-[11px] font-mono font-bold flex items-center justify-center shadow-sm"
                      >
                        {unreadMessagesCount}
                      </span>
                    )}
                  </div>
                  <span className="mt-2 text-xs font-medium text-white drop-shadow-xs">
                    {app.label}
                  </span>
                </button>
              ))}
            </div>

            <nav
              aria-label="Dock"
              className="mx-1 px-3 py-3 rounded-[28px] bg-white/30 dark:bg-slate-900/45 backdrop-blur-2xl border border-white/30 dark:border-white/15 flex items-center justify-around shadow-lg"
            >
              {DOCK_APPS.map((appId) => {
                const meta = HOME_APPS.find((a) => a.id === appId)!;
                return (
                  <button
                    key={appId}
                    type="button"
                    onClick={() => onOpenApp(appId)}
                    aria-label={`Dock ${meta.label}`}
                    className="group cursor-pointer focus-visible:outline-2 focus-visible:outline-white rounded-2xl"
                  >
                    <AppIcon appId={appId} size="sm" />
                  </button>
                );
              })}
            </nav>
          </div>
        )}

        {activeApp && !locked && (
          <div className="flex-1 min-h-0 relative z-20 overflow-hidden">{renderActiveApp()}</div>
        )}

        {locked && (
          <LockScreen
            clock={clockLabel}
            dateLabel={dateLabel}
            settings={settings}
            unreadCount={unreadMessagesCount}
            onUnlock={() => onSetLocked(false)}
          />
        )}

        <ControlCentre
          open={controlOpen}
          settings={settings}
          onClose={() => onSetControlOpen(false)}
          onLock={() => {
            onSetControlOpen(false);
            onSetLocked(true);
          }}
          onToggleWifi={onToggleWifi}
          onToggleBluetooth={onToggleBluetooth}
          onToggleAirplane={onToggleAirplane}
          onToggleDarkMode={onToggleDarkMode}
          onChangeBrightness={onChangeBrightness}
          onChangeVolume={onChangeVolume}
        />

        <div
          className={`relative z-30 h-[22px] flex items-center justify-center shrink-0 ${
            activeApp && !locked
              ? activeAppDarkSurface
                ? 'bg-slate-950'
                : 'bg-slate-50 dark:bg-slate-950'
              : ''
          }`}
        >
          <button
            type="button"
            onClick={onGoHome}
            aria-label="Home Indicator"
            title="Return to Home Screen"
            className={`w-28 h-1.5 rounded-full transition cursor-pointer ${
              activeApp && !locked
                ? activeAppDarkSurface
                  ? 'bg-white/60 hover:bg-white'
                  : 'bg-slate-900/35 dark:bg-white/60 hover:bg-slate-900 dark:hover:bg-white'
                : 'bg-white/75 hover:bg-white'
            }`}
          />
        </div>
      </main>
    </div>
  );
}
