import { Grid3X3, Image as ImageIcon, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { PhotoItem } from '../../os/types';
import { AppShell } from './AppShell';

interface CameraAppProps {
  latestPhoto?: PhotoItem;
  onCapturePhoto: (photo: PhotoItem) => void;
  onOpenPhotos: () => void;
  onClose: () => void;
}

const LENS_PRESETS = [
  {
    id: 'natural',
    label: 'Natural',
    gradient: 'linear-gradient(145deg, #38bdf8 0%, #818cf8 55%, #f472b6 100%)',
    filterCss: 'none',
  },
  {
    id: 'warm',
    label: 'Warm Film',
    gradient: 'linear-gradient(145deg, #f59e0b 0%, #fb7185 55%, #7c3aed 100%)',
    filterCss: 'sepia(0.28) saturate(1.15)',
  },
  {
    id: 'mist',
    label: 'Cool Mist',
    gradient: 'linear-gradient(145deg, #0ea5e9 0%, #14b8a6 55%, #334155 100%)',
    filterCss: 'contrast(1.08) hue-rotate(-8deg)',
  },
  {
    id: 'mono',
    label: 'Mono',
    gradient: 'linear-gradient(145deg, #cbd5e1 0%, #64748b 55%, #0f172a 100%)',
    filterCss: 'grayscale(1) contrast(1.15)',
  },
] as const;

export function CameraApp({
  latestPhoto,
  onCapturePhoto,
  onOpenPhotos,
  onClose,
}: CameraAppProps) {
  const [presetIndex, setPresetIndex] = useState(0);
  const [showGrid, setShowGrid] = useState(true);
  const [flash, setFlash] = useState(false);
  const [captureCount, setCaptureCount] = useState(0);

  const activePreset = LENS_PRESETS[presetIndex];

  const handleShutter = () => {
    setFlash(true);
    window.setTimeout(() => setFlash(false), 180);

    const nextNum = captureCount + 1;
    setCaptureCount(nextNum);
    const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    onCapturePhoto({
      id: `cam-${Date.now()}`,
      title: `${activePreset.label} Capture ${nextNum}`,
      gradient: activePreset.gradient,
      filterCss: activePreset.filterCss,
      location: 'iClone Camera',
      dateLabel: `Today · ${timeLabel}`,
      favorite: false,
      capturedByCamera: true,
    });
  };

  return (
    <AppShell
      title="Camera"
      onClose={onClose}
      darkSurface
      rightAction={
        <button
          type="button"
          onClick={() => setShowGrid((g) => !g)}
          aria-pressed={showGrid}
          aria-label="Toggle framing grid"
          className={`min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center transition cursor-pointer ${
            showGrid ? 'text-amber-300 bg-white/10' : 'text-slate-400 hover:bg-white/10'
          }`}
        >
          <Grid3X3 className="w-4 h-4" />
        </button>
      }
    >
      <div className="h-full flex flex-col justify-between p-4 bg-black">
        <div
          className="relative flex-1 rounded-2xl overflow-hidden border border-white/15 flex items-center justify-center"
          style={{ background: activePreset.gradient, filter: activePreset.filterCss }}
        >
          {/* Architectural viewfinder horizon lines */}
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
          <div className="relative z-10 text-center px-4">
            <div className="w-14 h-14 rounded-full border-2 border-white/75 mx-auto flex items-center justify-center mb-2">
              <div className="w-2 h-2 rounded-full bg-white" />
            </div>
            <p className="text-xs font-medium text-white/90">{activePreset.label} Lens</p>
          </div>

          {showGrid && (
            <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
              {Array.from({ length: 9 }).map((_, idx) => (
                <div key={idx} className="border border-white/15" />
              ))}
            </div>
          )}

          {flash && <div className="absolute inset-0 bg-white/85 pointer-events-none" />}
        </div>

        <div className="pt-4 space-y-4">
          <div className="flex items-center justify-center gap-2">
            {LENS_PRESETS.map((preset, idx) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setPresetIndex(idx)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                  presetIndex === idx
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between px-4 pb-1">
            <button
              type="button"
              onClick={onOpenPhotos}
              aria-label="Open Photos gallery"
              className="w-12 h-12 rounded-xl overflow-hidden border border-white/25 bg-slate-800 flex items-center justify-center cursor-pointer hover:opacity-90 transition"
            >
              {latestPhoto?.src ? (
                <img
                  src={latestPhoto.src}
                  alt={latestPhoto.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : latestPhoto?.gradient ? (
                <div className="w-full h-full" style={{ background: latestPhoto.gradient }} />
              ) : (
                <ImageIcon className="w-5 h-5 text-slate-300" />
              )}
            </button>

            <button
              type="button"
              onClick={handleShutter}
              aria-label="Take Photo"
              className="w-18 h-18 rounded-full border-4 border-white p-1 flex items-center justify-center active:scale-90 transition cursor-pointer"
            >
              <span className="w-full h-full rounded-full bg-white block" />
            </button>

            <div className="w-12 text-right text-xs font-mono text-slate-400 flex items-center justify-end gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{captureCount}</span>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
