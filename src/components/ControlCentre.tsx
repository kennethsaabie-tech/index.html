import { Bluetooth, Lock, Moon, Plane, Sun, Volume2, Wifi, X } from 'lucide-react';
import type { SystemSettings } from '../os/types';

interface ControlCentreProps {
  open: boolean;
  settings: SystemSettings;
  onClose: () => void;
  onLock: () => void;
  onToggleWifi: () => void;
  onToggleBluetooth: () => void;
  onToggleAirplane: () => void;
  onToggleDarkMode: () => void;
  onChangeBrightness: (value: number) => void;
  onChangeVolume: (value: number) => void;
}

export function ControlCentre({
  open,
  settings,
  onClose,
  onLock,
  onToggleWifi,
  onToggleBluetooth,
  onToggleAirplane,
  onToggleDarkMode,
  onChangeBrightness,
  onChangeVolume,
}: ControlCentreProps) {
  if (!open) return null;

  return (
    <section
      aria-label="Control Centre"
      role="dialog"
      aria-modal="true"
      className="absolute inset-0 z-40 flex flex-col justify-between bg-slate-900/94 text-white backdrop-blur-2xl p-6 pt-12"
    >
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-xl font-semibold tracking-tight">Control Centre</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Control Centre"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3.5 mb-7">
          <button
            type="button"
            onClick={onToggleWifi}
            aria-pressed={settings.wifi}
            className={`min-h-[84px] rounded-2xl p-4 flex flex-col items-start justify-between text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-white ${
              settings.wifi
                ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25'
                : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700/90'
            }`}
          >
            <Wifi className="w-5 h-5" />
            <div>
              <div className="text-sm font-semibold leading-tight">Wi-Fi</div>
              <div className="text-xs opacity-80">{settings.wifi ? 'Connected' : 'Off'}</div>
            </div>
          </button>

          <button
            type="button"
            onClick={onToggleBluetooth}
            aria-pressed={settings.bluetooth}
            className={`min-h-[84px] rounded-2xl p-4 flex flex-col items-start justify-between text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-white ${
              settings.bluetooth
                ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25'
                : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700/90'
            }`}
          >
            <Bluetooth className="w-5 h-5" />
            <div>
              <div className="text-sm font-semibold leading-tight">Bluetooth</div>
              <div className="text-xs opacity-80">{settings.bluetooth ? 'On' : 'Off'}</div>
            </div>
          </button>

          <button
            type="button"
            onClick={onToggleAirplane}
            aria-pressed={settings.airplaneMode}
            className={`min-h-[84px] rounded-2xl p-4 flex flex-col items-start justify-between text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-white ${
              settings.airplaneMode
                ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/25'
                : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700/90'
            }`}
          >
            <Plane className="w-5 h-5" />
            <div>
              <div className="text-sm font-semibold leading-tight">Airplane Mode</div>
              <div className="text-xs opacity-80">{settings.airplaneMode ? 'Enabled' : 'Off'}</div>
            </div>
          </button>

          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-pressed={settings.darkMode}
            className={`min-h-[84px] rounded-2xl p-4 flex flex-col items-start justify-between text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-white ${
              settings.darkMode
                ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/25'
                : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700/90'
            }`}
          >
            <Moon className="w-5 h-5" />
            <div>
              <div className="text-sm font-semibold leading-tight">Dark Mode</div>
              <div className="text-xs opacity-80">{settings.darkMode ? 'On' : 'Light'}</div>
            </div>
          </button>
        </div>

        <div className="space-y-5 rounded-2xl bg-slate-800/80 p-4 border border-white/10">
          <div>
            <div className="flex items-center justify-between text-xs font-medium mb-2">
              <span className="flex items-center gap-2 text-slate-200">
                <Sun className="w-4 h-4 text-amber-300" />
                Brightness
              </span>
              <span className="font-mono tabular-nums text-slate-300">{settings.brightness}%</span>
            </div>
            <input
              type="range"
              min={20}
              max={100}
              value={settings.brightness}
              aria-label="Brightness"
              onChange={(e) => onChangeBrightness(Number(e.target.value))}
              className="w-full accent-blue-400 cursor-pointer h-2 rounded-lg"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-medium mb-2">
              <span className="flex items-center gap-2 text-slate-200">
                <Volume2 className="w-4 h-4 text-sky-300" />
                Volume
              </span>
              <span className="font-mono tabular-nums text-slate-300">{settings.volume}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={settings.volume}
              aria-label="Volume"
              onChange={(e) => onChangeVolume(Number(e.target.value))}
              className="w-full accent-blue-400 cursor-pointer h-2 rounded-lg"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onLock}
          className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
        >
          <Lock className="w-4 h-4" />
          Lock
        </button>
        <button
          type="button"
          onClick={onClose}
          className="flex-1 min-h-[44px] rounded-xl bg-white/15 hover:bg-white/25 text-sm font-medium cursor-pointer"
        >
          Done
        </button>
      </div>
    </section>
  );
}
