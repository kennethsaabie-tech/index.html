import { ArrowLeft, Globe, Search, WifiOff } from 'lucide-react';
import { useState } from 'react';
import { resolveBrowserQuery } from '../../os/deviceLogic';
import { BROWSER_PAGES } from '../../os/seedData';
import type { BrowserPage } from '../../os/types';
import { AppShell } from './AppShell';

interface BrowserAppProps {
  wifi: boolean;
  airplaneMode: boolean;
  onClose: () => void;
}

export function BrowserApp({ wifi, airplaneMode, onClose }: BrowserAppProps) {
  const [history, setHistory] = useState<BrowserPage[]>([BROWSER_PAGES[0]]);
  const [addressInput, setAddressInput] = useState(BROWSER_PAGES[0].url);

  const currentPage = history[history.length - 1];
  const isOffline = airplaneMode || !wifi;

  const navigateTo = (target: string) => {
    const resolved = resolveBrowserQuery(target);
    setHistory((prev) => [...prev, resolved]);
    setAddressInput(resolved.url);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateTo(addressInput);
  };

  const goBack = () => {
    if (history.length <= 1) return;
    const next = history.slice(0, -1);
    setHistory(next);
    setAddressInput(next[next.length - 1].url);
  };

  return (
    <AppShell
      title="Browser"
      onClose={onClose}
      rightAction={
        <button
          type="button"
          onClick={goBack}
          disabled={history.length <= 1}
          aria-label="Browser Back"
          className="min-h-[36px] px-2 flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 disabled:opacity-35 rounded-lg cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back
        </button>
      }
    >
      <div className="p-4 space-y-4">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={addressInput}
              onChange={(e) => setAddressInput(e.target.value)}
              aria-label="Address or search query"
              placeholder="Search or enter URL..."
              className="w-full min-h-[42px] pl-9 pr-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            type="submit"
            className="min-h-[42px] px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
          >
            Go
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {BROWSER_PAGES.map((bm) => (
            <button
              key={bm.url}
              type="button"
              onClick={() => {
                setHistory((prev) => [...prev, bm]);
                setAddressInput(bm.url);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                currentPage.url === bm.url
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {bm.title}
            </button>
          ))}
        </div>

        {isOffline && (
          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2">
            <WifiOff className="w-4 h-4 shrink-0" />
            <span>
              {airplaneMode ? 'Airplane Mode is on.' : 'Wi-Fi is off.'} Viewing cached offline reading pages.
            </span>
          </div>
        )}

        <article className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Globe className="w-3.5 h-3.5" />
              <span>{currentPage.domain}</span>
            </div>
            <h2 className="font-display text-lg font-bold mt-1">{currentPage.title}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              {currentPage.summary}
            </p>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {currentPage.highlights.map((item) => (
              <div key={item.heading} className="py-3 first:pt-0 last:pb-0">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {item.heading}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </article>
      </div>
    </AppShell>
  );
}
