import { Heart, Image as ImageIcon, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import type { PhotoItem } from '../../os/types';
import { AppShell } from './AppShell';

interface PhotosAppProps {
  photos: PhotoItem[];
  onToggleFavorite: (id: string) => void;
  onDeletePhoto: (id: string) => void;
  onClose: () => void;
}

export function PhotosApp({
  photos,
  onToggleFavorite,
  onDeletePhoto,
  onClose,
}: PhotosAppProps) {
  const [filter, setFilter] = useState<'all' | 'favorites' | 'camera'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filtered = photos.filter((p) => {
    if (filter === 'favorites') return p.favorite;
    if (filter === 'camera') return Boolean(p.capturedByCamera);
    return true;
  });

  const selectedPhoto = photos.find((p) => p.id === selectedId) ?? null;

  return (
    <AppShell title="Photos" onClose={onClose}>
      <div className="p-4 space-y-4">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/80 dark:bg-slate-800">
          {([
            { id: 'all', label: `All (${photos.length})` },
            { id: 'favorites', label: 'Favorites' },
            { id: 'camera', label: 'Camera' },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`flex-1 min-h-[34px] rounded-lg text-xs font-semibold transition cursor-pointer ${
                filter === tab.id
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">
            <ImageIcon className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p>No photos in this album yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {filtered.map((photo) => {
              const showFallback = !photo.src || failedImages[photo.id];
              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setSelectedId(photo.id)}
                  aria-label={`View ${photo.title}`}
                  className="group relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-200 dark:bg-slate-800 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-500"
                >
                  {!showFallback && photo.src ? (
                    <img
                      src={photo.src}
                      alt={photo.title}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImages((prev) => ({ ...prev, [photo.id]: true }))}
                      className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                  ) : (
                    <div
                      className="w-full h-full flex items-end p-2.5"
                      style={{
                        background:
                          photo.gradient ?? 'linear-gradient(135deg, #38bdf8, #818cf8)',
                        filter: photo.filterCss,
                      }}
                    >
                      <span className="text-[11px] font-medium text-white drop-shadow-xs truncate">
                        {photo.title}
                      </span>
                    </div>
                  )}

                  {photo.favorite && (
                    <span
                      aria-label="Favorited"
                      className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/45 backdrop-blur-sm flex items-center justify-center text-rose-400"
                    >
                      <Heart className="w-3.5 h-3.5 fill-current" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {selectedPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedPhoto.title}
          className="absolute inset-0 z-30 bg-slate-950/95 text-white flex flex-col justify-between p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold">{selectedPhoto.title}</div>
              <div className="text-xs text-slate-400">
                {selectedPhoto.location} · {selectedPhoto.dateLabel}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label="Close photo"
              className="min-w-[44px] min-h-[44px] rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="my-4 rounded-2xl overflow-hidden bg-slate-900 aspect-[4/3] flex items-center justify-center">
            {selectedPhoto.src && !failedImages[selectedPhoto.id] ? (
              <img
                src={selectedPhoto.src}
                alt={selectedPhoto.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center"
                style={{
                  background:
                    selectedPhoto.gradient ?? 'linear-gradient(135deg, #38bdf8, #818cf8)',
                  filter: selectedPhoto.filterCss,
                }}
              >
                <span className="text-sm font-medium text-white/90">{selectedPhoto.title}</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-center gap-4 pb-2">
            <button
              type="button"
              onClick={() => onToggleFavorite(selectedPhoto.id)}
              className={`min-h-[44px] px-5 rounded-full flex items-center gap-2 text-sm font-medium transition cursor-pointer ${
                selectedPhoto.favorite
                  ? 'bg-rose-500 text-white'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              <Heart className={`w-4 h-4 ${selectedPhoto.favorite ? 'fill-current' : ''}`} />
              {selectedPhoto.favorite ? 'Favorited' : 'Favorite'}
            </button>
            <button
              type="button"
              onClick={() => {
                onDeletePhoto(selectedPhoto.id);
                setSelectedId(null);
              }}
              aria-label={`Delete ${selectedPhoto.title}`}
              className="min-h-[44px] px-5 rounded-full bg-white/10 hover:bg-rose-600/80 text-sm font-medium flex items-center gap-2 transition cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          </div>
        </div>
      )}
    </AppShell>
  );
}
