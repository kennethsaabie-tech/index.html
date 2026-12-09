import { Delete, Mic, MicOff, Phone, PhoneOff, Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatDialNumber, formatDuration } from '../../os/deviceLogic';
import type { CallLogEntry, ContactEntry } from '../../os/types';
import { AppShell } from './AppShell';

interface PhoneAppProps {
  contacts: ContactEntry[];
  callLogs: CallLogEntry[];
  airplaneMode: boolean;
  onLogCall: (entry: CallLogEntry) => void;
  onClose: () => void;
}

const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

export function PhoneApp({
  contacts,
  callLogs,
  airplaneMode,
  onLogCall,
  onClose,
}: PhoneAppProps) {
  const [tab, setTab] = useState<'keypad' | 'recents' | 'contacts'>('keypad');
  const [digits, setDigits] = useState('');
  const [activeCall, setActiveCall] = useState<{ name: string; number: string } | null>(null);
  const [callSeconds, setCallSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!activeCall) {
      setCallSeconds(0);
      return;
    }
    const timer = window.setInterval(() => {
      setCallSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeCall]);

  const startCall = (name: string, number: string) => {
    if (airplaneMode) {
      setErrorMsg('Turn off Airplane Mode in Control Centre to place a call.');
      return;
    }
    if (!number.trim()) return;
    setErrorMsg('');
    setMuted(false);
    setSpeaker(false);
    setActiveCall({ name, number });
    const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    onLogCall({
      id: `call-${Date.now()}`,
      name,
      number,
      type: 'outgoing',
      time: timeLabel,
    });
  };

  const formatted = formatDialNumber(digits);

  if (activeCall) {
    return (
      <AppShell title="Active Call" onClose={() => setActiveCall(null)} darkSurface>
        <div className="h-full flex flex-col items-center justify-between p-6 text-center bg-gradient-to-b from-slate-900 to-slate-950">
          <div className="mt-8">
            <div className="w-20 h-20 rounded-full bg-slate-800 border border-white/10 mx-auto flex items-center justify-center text-2xl font-display font-semibold text-white mb-4">
              {activeCall.name.slice(0, 2).toUpperCase()}
            </div>
            <h2 className="font-display text-2xl font-semibold text-white">{activeCall.name}</h2>
            <p className="text-sm text-slate-400 font-mono mt-1">{activeCall.number}</p>
            <p className="text-sm font-mono tabular-nums text-emerald-400 mt-3">
              {callSeconds === 0 ? 'Calling...' : formatDuration(callSeconds)}
            </p>
          </div>

          <div className="w-full max-w-[260px] space-y-6 mb-4">
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-pressed={muted}
                className={`min-h-[60px] rounded-2xl flex flex-col items-center justify-center gap-1 text-xs font-medium transition cursor-pointer ${
                  muted ? 'bg-white text-slate-900' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                {muted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                {muted ? 'Muted' : 'Mute'}
              </button>
              <button
                type="button"
                onClick={() => setSpeaker((s) => !s)}
                aria-pressed={speaker}
                className={`min-h-[60px] rounded-2xl flex flex-col items-center justify-center gap-1 text-xs font-medium transition cursor-pointer ${
                  speaker
                    ? 'bg-white text-slate-900'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                <Volume2 className="w-5 h-5" />
                Speaker
              </button>
            </div>

            <button
              type="button"
              onClick={() => setActiveCall(null)}
              aria-label="End Call"
              className="w-full min-h-[52px] rounded-full bg-rose-600 hover:bg-rose-500 active:scale-95 text-white font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <PhoneOff className="w-5 h-5" />
              End Call
            </button>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell title="Phone" onClose={onClose}>
      <div className="flex flex-col h-full">
        <div className="px-4 pt-3 pb-2">
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-200/80 dark:bg-slate-800">
            {(['keypad', 'recents', 'contacts'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setTab(t);
                  setErrorMsg('');
                }}
                className={`min-h-[36px] rounded-lg text-xs font-semibold capitalize transition cursor-pointer ${
                  tab === t
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mx-4 mt-1 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs text-amber-800 dark:text-amber-200"
          >
            {errorMsg}
          </div>
        )}

        {tab === 'keypad' && (
          <div className="flex-1 flex flex-col justify-between p-4 pb-5">
            <div className="min-h-[56px] flex items-center justify-center px-2">
              <span
                className="font-mono tabular-nums text-2xl font-semibold tracking-tight text-slate-900 dark:text-white truncate"
                data-testid="phone-dial-display"
              >
                {formatted || 'Enter number'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 max-w-[260px] mx-auto w-full my-2">
              {KEYPAD_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setDigits((prev) => (prev.length < 15 ? prev + key : prev))}
                  className="h-14 rounded-full bg-slate-200/80 dark:bg-slate-800 hover:bg-slate-300/80 dark:hover:bg-slate-700 active:scale-95 text-lg font-mono font-semibold text-slate-900 dark:text-white transition cursor-pointer"
                >
                  {key}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-center gap-5 pt-2">
              <div className="w-12" />
              <button
                type="button"
                disabled={!digits}
                onClick={() => startCall(formatted, formatted)}
                aria-label="Place Call"
                className="w-16 h-16 rounded-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 text-white flex items-center justify-center shadow-lg shadow-emerald-500/25 transition cursor-pointer"
              >
                <Phone className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={() => setDigits((prev) => prev.slice(0, -1))}
                disabled={!digits}
                aria-label="Delete digit"
                className="w-12 h-12 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30 transition cursor-pointer"
              >
                <Delete className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {tab === 'recents' && (
          <div className="divide-y divide-slate-200 dark:divide-slate-800 px-4">
            {callLogs.map((log) => (
              <div key={log.id} className="flex items-center justify-between py-3">
                <div>
                  <div
                    className={`text-sm font-semibold ${
                      log.type === 'missed'
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {log.name}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <span className="capitalize">{log.type}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{log.time}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => startCall(log.name, log.number)}
                  aria-label={`Call ${log.name}`}
                  className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition cursor-pointer"
                >
                  <Phone className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'contacts' && (
          <div className="divide-y divide-slate-200 dark:divide-slate-800 px-4">
            {contacts.map((contact) => (
              <div key={contact.id} className="flex items-center justify-between py-3">
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {contact.name}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {contact.role} · <span className="font-mono">{contact.number}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => startCall(contact.name, contact.number)}
                  aria-label={`Call ${contact.name}`}
                  className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition cursor-pointer"
                >
                  <Phone className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
