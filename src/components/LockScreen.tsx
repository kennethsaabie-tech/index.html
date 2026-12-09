import { CloudSun, LockOpen } from 'lucide-react';
import { convertTemp } from '../os/deviceLogic';
import type { SystemSettings } from '../os/types';

interface LockScreenProps {
  clock: string;
  dateLabel: string;
  settings: SystemSettings;
  unreadCount: number;
  onUnlock: () => void;
}

export function LockScreen({
  clock,
  dateLabel,
  settings,
  unreadCount,
  onUnlock,
}: LockScreenProps) {
  return (
    <div className="absolute inset-0 z-30 flex flex-col justify-between p-6 pt-14 pb-10 text-white bg-black/20 backdrop-blur-[2px]">
      <div className="text-center mt-4">
        <p className="text-sm font-medium text-white/90">{dateLabel}</p>
        <div className="font-display text-6xl font-bold tracking-tight tabular-nums mt-1 drop-shadow-sm">
          {clock}
        </div>
        <div className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-white/95">
          <CloudSun className="w-4 h-4" />
          <span>San Francisco</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            {convertTemp(17, settings.tempUnit)}°{settings.tempUnit}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {unreadCount > 0 && (
          <div className="rounded-2xl bg-white/20 backdrop-blur-xl border border-white/25 p-3.5 text-left">
            <div className="text-xs font-semibold text-white/80">Messages</div>
            <div className="text-sm font-medium mt-0.5">
              {unreadCount} unread conversation{unreadCount === 1 ? '' : 's'} waiting
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onUnlock}
          className="w-full min-h-[48px] rounded-2xl bg-white/25 hover:bg-white/35 active:scale-[0.98] backdrop-blur-xl border border-white/30 flex items-center justify-center gap-2 text-sm font-semibold transition cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
        >
          <LockOpen className="w-4 h-4" />
          Unlock iClone
        </button>
      </div>
    </div>
  );
}
