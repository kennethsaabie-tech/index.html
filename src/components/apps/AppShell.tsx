import { ChevronLeft } from 'lucide-react';
import type { ReactNode } from 'react';

interface AppShellProps {
  title: string;
  onClose: () => void;
  rightAction?: ReactNode;
  darkSurface?: boolean;
  children: ReactNode;
}

export function AppShell({
  title,
  onClose,
  rightAction,
  darkSurface = false,
  children,
}: AppShellProps) {
  return (
    <div
      className={`flex flex-col h-full ${
        darkSurface
          ? 'bg-slate-950 text-white'
          : 'bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100'
      }`}
    >
      <div
        className={`flex items-center justify-between px-3 py-2 border-b shrink-0 ${
          darkSurface
            ? 'border-white/10 bg-slate-900/90'
            : 'border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Back to Home"
          className="min-h-[40px] px-2.5 flex items-center gap-1 rounded-xl text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 active:scale-95 transition cursor-pointer whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4" />
          Home
        </button>

        <h1 className="font-display text-sm font-semibold truncate px-2">{title}</h1>

        <div className="min-w-[68px] flex items-center justify-end">{rightAction}</div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto iclone-scroll">{children}</div>
    </div>
  );
}
