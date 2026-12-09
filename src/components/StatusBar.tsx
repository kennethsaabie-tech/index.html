import { BatteryCharging, Bluetooth, Plane, SlidersHorizontal, Wifi, WifiOff } from 'lucide-react';
import type { SystemSettings } from '../os/types';

interface StatusBarProps {
  clock: string;
  settings: SystemSettings;
  lightForeground: boolean;
  onOpenControlCentre: () => void;
}

export function StatusBar({
  clock,
  settings,
  lightForeground,
  onOpenControlCentre,
}: StatusBarProps) {
  const textClass = lightForeground ? 'text-white' : 'text-slate-900 dark:text-white';

  return (
    <header
      onDoubleClick={onOpenControlCentre}
      className={`relative z-30 flex items-center justify-between px-5 pt-3 pb-2 text-xs font-semibold select-none ${textClass}`}
    >
      <span className="font-mono tabular-nums tracking-tight text-[13px]" data-testid="status-clock">
        {clock}
      </span>

      <button
        type="button"
        onClick={onOpenControlCentre}
        aria-label="Open Control Centre"
        title="Open Control Centre (or double-click status bar)"
        className={`flex items-center gap-2 min-h-[32px] px-2.5 py-1 rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
          lightForeground
            ? 'hover:bg-white/15 active:bg-white/25'
            : 'hover:bg-slate-900/10 dark:hover:bg-white/15'
        }`}
      >
        {settings.airplaneMode ? (
          <Plane className="w-3.5 h-3.5" aria-label="Airplane Mode On" />
        ) : settings.wifi ? (
          <Wifi className="w-3.5 h-3.5" aria-label="Wi-Fi On" />
        ) : (
          <WifiOff className="w-3.5 h-3.5 opacity-60" aria-label="Wi-Fi Off" />
        )}
        {settings.bluetooth && !settings.airplaneMode && (
          <Bluetooth className="w-3.5 h-3.5 text-sky-300 dark:text-sky-400" aria-label="Bluetooth On" />
        )}
        <BatteryCharging className="w-4 h-4" aria-hidden="true" />
        <SlidersHorizontal className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
      </button>
    </header>
  );
}
