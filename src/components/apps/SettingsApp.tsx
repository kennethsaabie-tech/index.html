import { Bluetooth, Moon, Plane, RotateCcw, Sun, Volume2, Wifi } from 'lucide-react';
import { useState } from 'react';
import { WALLPAPERS } from '../../os/seedData';
import type { SystemSettings, WallpaperId } from '../../os/types';
import { AppShell } from './AppShell';

interface SettingsAppProps {
  settings: SystemSettings;
  onToggleWifi: () => void;
  onToggleBluetooth: () => void;
  onToggleAirplane: () => void;
  onToggleDarkMode: () => void;
  onChangeBrightness: (value: number) => void;
  onChangeVolume: (value: number) => void;
  onSelectWallpaper: (id: WallpaperId) => void;
  onChangeTempUnit: (unit: 'C' | 'F') => void;
  onResetAll: () => void;
  onClose: () => void;
}

export function SettingsApp({
  settings,
  onToggleWifi,
  onToggleBluetooth,
  onToggleAirplane,
  onToggleDarkMode,
  onChangeBrightness,
  onChangeVolume,
  onSelectWallpaper,
  onChangeTempUnit,
  onResetAll,
  onClose,
}: SettingsAppProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const toggleRows = [
    {
      label: 'Wi-Fi',
      value: settings.wifi,
      onToggle: onToggleWifi,
      icon: Wifi,
      color: 'bg-blue-500',
    },
    {
      label: 'Bluetooth',
      value: settings.bluetooth,
      onToggle: onToggleBluetooth,
      icon: Bluetooth,
      color: 'bg-indigo-500',
    },
    {
      label: 'Airplane Mode',
      value: settings.airplaneMode,
      onToggle: onToggleAirplane,
      icon: Plane,
      color: 'bg-amber-500',
    },
    {
      label: 'Dark Mode',
      value: settings.darkMode,
      onToggle: onToggleDarkMode,
      icon: Moon,
      color: 'bg-slate-700',
    },
  ];

  return (
    <AppShell title="Settings" onClose={onClose}>
      <div className="p-4 space-y-5 pb-8">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
          {toggleRows.map((row) => {
            const Icon = row.icon;
            return (
              <div key={row.label} className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`w-8 h-8 rounded-lg ${row.color} text-white flex items-center justify-center`}
                    aria-hidden="true"
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="text-sm font-medium">{row.label}</span>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={row.value}
                  aria-label={row.label}
                  onClick={row.onToggle}
                  className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer ${
                    row.value ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                      row.value ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-4">
          <div>
            <div className="flex items-center justify-between text-xs font-medium mb-2">
              <span className="flex items-center gap-2">
                <Sun className="w-4 h-4 text-amber-500" />
                Display Brightness
              </span>
              <span className="font-mono tabular-nums text-slate-500">{settings.brightness}%</span>
            </div>
            <input
              type="range"
              min={20}
              max={100}
              value={settings.brightness}
              aria-label="Settings Brightness"
              onChange={(e) => onChangeBrightness(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-medium mb-2">
              <span className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-blue-500" />
                System Volume
              </span>
              <span className="font-mono tabular-nums text-slate-500">{settings.volume}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={settings.volume}
              aria-label="Settings Volume"
              onChange={(e) => onChangeVolume(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Wallpaper</div>
          <div className="grid grid-cols-2 gap-2.5">
            {WALLPAPERS.map((wp) => (
              <button
                key={wp.id}
                type="button"
                onClick={() => onSelectWallpaper(wp.id)}
                className={`p-2 rounded-xl border text-left flex items-center gap-2.5 transition cursor-pointer ${
                  settings.wallpaperId === wp.id
                    ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span
                  className="w-7 h-7 rounded-lg shrink-0 shadow-xs"
                  style={{ background: wp.previewSwatch }}
                />
                <span className="text-xs font-medium truncate">{wp.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 flex items-center justify-between">
          <span className="text-sm font-medium">Temperature Scale</span>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
            {(['C', 'F'] as const).map((unit) => (
              <button
                key={unit}
                type="button"
                onClick={() => onChangeTempUnit(unit)}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition cursor-pointer ${
                  settings.tempUnit === unit
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                °{unit}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full min-h-[42px] rounded-xl text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Device Data
            </button>
          ) : (
            <div className="space-y-2 text-center">
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Restore default settings, messages, and photos?
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 min-h-[40px] rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetAll();
                    setConfirmReset(false);
                  }}
                  className="flex-1 min-h-[40px] rounded-xl bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Confirm Reset
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
