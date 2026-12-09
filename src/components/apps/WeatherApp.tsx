import { Cloud, CloudRain, CloudSun, Droplets, Sun, Wind } from 'lucide-react';
import { useState } from 'react';
import { convertTemp } from '../../os/deviceLogic';
import { WEATHER_CITIES } from '../../os/seedData';
import { AppShell } from './AppShell';

interface WeatherAppProps {
  tempUnit: 'C' | 'F';
  onToggleUnit: (unit: 'C' | 'F') => void;
  onClose: () => void;
}

function WeatherGlyph({ icon, className }: { icon: 'sun' | 'cloud-sun' | 'rain' | 'cloud'; className?: string }) {
  switch (icon) {
    case 'sun':
      return <Sun className={className} />;
    case 'cloud-sun':
      return <CloudSun className={className} />;
    case 'rain':
      return <CloudRain className={className} />;
    case 'cloud':
      return <Cloud className={className} />;
  }
}

export function WeatherApp({ tempUnit, onToggleUnit, onClose }: WeatherAppProps) {
  const [cityId, setCityId] = useState(WEATHER_CITIES[0].id);
  const city = WEATHER_CITIES.find((c) => c.id === cityId) ?? WEATHER_CITIES[0];

  return (
    <AppShell
      title="Weather"
      onClose={onClose}
      rightAction={
        <div className="flex items-center rounded-lg bg-slate-200 dark:bg-slate-800 p-0.5">
          {(['C', 'F'] as const).map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => onToggleUnit(u)}
              aria-label={`Use ${u === 'C' ? 'Celsius' : 'Fahrenheit'}`}
              className={`px-2 py-1 text-xs font-semibold rounded-md transition cursor-pointer ${
                tempUnit === u
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              °{u}
            </button>
          ))}
        </div>
      }
    >
      <div className="p-4 space-y-5">
        <div className="flex items-center gap-2">
          {WEATHER_CITIES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCityId(item.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                city.id === item.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {item.city}
            </button>
          ))}
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white p-5 text-center shadow-md">
          <div className="text-sm font-medium text-white/90">{city.city}</div>
          <div
            className="font-display text-5xl font-bold tabular-nums my-1"
            data-testid="weather-current-temp"
          >
            {convertTemp(city.tempC, tempUnit)}°
          </div>
          <div className="text-sm font-medium text-white/90">{city.condition}</div>
          <div className="text-xs text-white/80 font-mono tabular-nums mt-1">
            H:{convertTemp(city.highC, tempUnit)}° · L:{convertTemp(city.lowC, tempUnit)}°
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5">
          <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">Hourly</h2>
          <div className="grid grid-cols-5 gap-2 text-center">
            {city.hourly.map((h) => (
              <div key={h.hour} className="space-y-1.5">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{h.hour}</div>
                <WeatherGlyph icon={h.icon} className="w-4 h-4 mx-auto text-sky-500" />
                <div className="text-xs font-mono font-semibold tabular-nums">
                  {convertTemp(h.tempC, tempUnit)}°
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5">
          <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
            5-Day Forecast
          </h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {city.weekly.map((d) => (
              <div key={d.day} className="flex items-center justify-between py-2.5 text-sm">
                <span className="w-14 font-medium">{d.day}</span>
                <WeatherGlyph icon={d.icon} className="w-4 h-4 text-sky-500" />
                <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                  {convertTemp(d.lowC, tempUnit)}° –{' '}
                  <strong className="text-slate-900 dark:text-white">
                    {convertTemp(d.highC, tempUnit)}°
                  </strong>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pb-4">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Droplets className="w-3.5 h-3.5 text-sky-500" />
              Humidity
            </div>
            <div className="font-mono tabular-nums text-xl font-bold mt-1">{city.humidity}%</div>
          </div>
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Wind className="w-3.5 h-3.5 text-sky-500" />
              Wind
            </div>
            <div className="font-mono tabular-nums text-xl font-bold mt-1">{city.windKmh} km/h</div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
