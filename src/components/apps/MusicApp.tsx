import { Disc3, Pause, Play, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { formatDuration } from '../../os/deviceLogic';
import type { TrackItem } from '../../os/types';
import { AppShell } from './AppShell';

interface MusicAppProps {
  tracks: TrackItem[];
  volume: number;
  onChangeVolume: (val: number) => void;
  onClose: () => void;
}

export function MusicApp({ tracks, volume, onChangeVolume, onClose }: MusicAppProps) {
  const [trackIdx, setTrackIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);

  const safeIdx = trackIdx < tracks.length ? trackIdx : 0;
  const track = tracks[safeIdx];

  useEffect(() => {
    const stopAll = () => {
      try {
        oscRef.current?.stop();
        oscRef.current?.disconnect();
      } catch {
        // Ignore
      }
      oscRef.current = null;
      if (htmlAudioRef.current) {
        htmlAudioRef.current.pause();
        htmlAudioRef.current = null;
      }
    };

    if (!playing || !track) {
      stopAll();
      return;
    }

    if (track.audioUrl) {
      try {
        const audio = new Audio(track.audioUrl);
        audio.volume = volume / 100;
        audio.currentTime = elapsed;
        void audio.play().catch(() => {});
        htmlAudioRef.current = audio;
      } catch {
        // Ignore playback restrictions
      }
      return stopAll;
    }

    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new Ctx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      stopAll();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(track.baseFreq, ctx.currentTime);
      gain.gain.setValueAtTime((volume / 100) * 0.035, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      oscRef.current = osc;
      gainRef.current = gain;
    } catch {
      // Ignore audio errors in headless environments
    }

    return stopAll;
  }, [playing, track, volume]);

  useEffect(() => {
    if (htmlAudioRef.current) {
      htmlAudioRef.current.volume = volume / 100;
    }
    if (gainRef.current && audioCtxRef.current) {
      try {
        gainRef.current.gain.setValueAtTime(
          (volume / 100) * 0.035,
          audioCtxRef.current.currentTime
        );
      } catch {
        // Ignore
      }
    }
  }, [volume]);

  useEffect(() => {
    return () => {
      try {
        oscRef.current?.stop();
        void audioCtxRef.current?.close();
      } catch {
        // Ignore
      }
      if (htmlAudioRef.current) {
        htmlAudioRef.current.pause();
      }
    };
  }, []);

  useEffect(() => {
    if (!playing || !track) return;
    const id = window.setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= track.durationSec) {
          setTrackIdx((i) => (i + 1) % tracks.length);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [playing, track, tracks.length]);

  if (!track) {
    return (
      <AppShell title="Music" onClose={onClose}>
        <div className="p-8 text-center text-sm text-slate-500">No tracks in library.</div>
      </AppShell>
    );
  }

  const selectTrack = (idx: number) => {
    setTrackIdx(idx);
    setElapsed(0);
    setPlaying(true);
  };

  const prevTrack = () => {
    setTrackIdx((i) => (i - 1 + tracks.length) % tracks.length);
    setElapsed(0);
  };

  const nextTrack = () => {
    setTrackIdx((i) => (i + 1) % tracks.length);
    setElapsed(0);
  };

  return (
    <AppShell title="Music" onClose={onClose}>
      <div className="p-4 space-y-5">
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
          <div
            className="w-36 h-36 mx-auto rounded-2xl shadow-lg flex items-center justify-center text-white mb-4"
            style={{
              background: `linear-gradient(135deg, ${track.accentFrom}, ${track.accentTo})`,
            }}
          >
            <Disc3
              className={`w-14 h-14 ${playing ? 'animate-spin' : ''}`}
              style={{ animationDuration: '6s' }}
            />
          </div>

          <div className="text-center">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white truncate">
              {track.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {track.artist} · {track.album}
            </p>
          </div>

          <div className="mt-4">
            <input
              type="range"
              min={0}
              max={track.durationSec}
              value={elapsed}
              aria-label="Track progress"
              onChange={(e) => {
                const next = Number(e.target.value);
                setElapsed(next);
                if (htmlAudioRef.current) {
                  htmlAudioRef.current.currentTime = next;
                }
              }}
              className="w-full accent-rose-500 cursor-pointer h-1.5"
            />
            <div className="flex justify-between text-[11px] font-mono tabular-nums text-slate-400 mt-1">
              <span>{formatDuration(elapsed)}</span>
              <span>{formatDuration(track.durationSec)}</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-5 mt-3">
            <button
              type="button"
              onClick={prevTrack}
              aria-label="Previous track"
              className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <SkipBack className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause track' : 'Play track'}
              className="w-14 h-14 rounded-full bg-rose-500 hover:bg-rose-600 active:scale-95 text-white flex items-center justify-center shadow-md shadow-rose-500/25 transition cursor-pointer"
            >
              {playing ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
            </button>

            <button
              type="button"
              onClick={nextTrack}
              aria-label="Next track"
              className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <SkipForward className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2.5">
            <Volume2 className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="range"
              min={0}
              max={100}
              value={volume}
              aria-label="Music volume"
              onChange={(e) => onChangeVolume(Number(e.target.value))}
              className="w-full accent-slate-700 dark:accent-slate-300 cursor-pointer h-1.5"
            />
            <span className="text-xs font-mono tabular-nums text-slate-500 w-9 text-right">
              {volume}%
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
          {tracks.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selectTrack(idx)}
              className={`w-full px-4 py-3 flex items-center justify-between text-left transition cursor-pointer ${
                idx === safeIdx
                  ? 'bg-rose-50/70 dark:bg-rose-950/30'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <div className="min-w-0 pr-3">
                <div
                  className={`text-sm font-semibold truncate ${
                    idx === safeIdx ? 'text-rose-600 dark:text-rose-400' : ''
                  }`}
                >
                  {item.title}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {item.artist}
                </div>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                {formatDuration(item.durationSec)}
              </span>
            </button>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
