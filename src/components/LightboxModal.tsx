import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { FigureItem } from '../types/portfolio';

interface LightboxModalProps {
  figure: FigureItem | null;
  allFigures: FigureItem[];
  onClose: () => void;
  onSelect: (figure: FigureItem) => void;
}

export function LightboxModal({
  figure,
  allFigures,
  onClose,
  onSelect,
}: LightboxModalProps) {
  useEffect(() => {
    if (!figure) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && allFigures.length > 1) {
        const idx = allFigures.findIndex((f) => f.id === figure.id);
        const next = allFigures[(idx + 1) % allFigures.length];
        if (next) onSelect(next);
      } else if (e.key === 'ArrowLeft' && allFigures.length > 1) {
        const idx = allFigures.findIndex((f) => f.id === figure.id);
        const prev = allFigures[(idx - 1 + allFigures.length) % allFigures.length];
        if (prev) onSelect(prev);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [figure, allFigures, onClose, onSelect]);

  if (!figure) return null;

  const currentIdx = allFigures.findIndex((f) => f.id === figure.id);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={figure.caption}
      onClick={onClose}
    >
      <div
        className="flex items-center justify-between gap-4 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <div className="font-mono tabular-nums text-xs text-neutral-400">
            {currentIdx >= 0 ? `${currentIdx + 1} / ${allFigures.length}` : ''}
          </div>
          <h3 className="text-sm sm:text-base font-medium text-neutral-100 truncate mt-0.5">
            {figure.caption}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="h-10 w-10 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          aria-label="Close lightbox"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div
        className="flex-1 min-h-0 flex items-center justify-center relative my-4"
        onClick={(e) => e.stopPropagation()}
      >
        {allFigures.length > 1 && (
          <button
            type="button"
            onClick={() => {
              const prev = allFigures[(currentIdx - 1 + allFigures.length) % allFigures.length];
              if (prev) onSelect(prev);
            }}
            className="hidden sm:flex h-11 w-11 rounded-full bg-white/10 hover:bg-white/20 text-white items-center justify-center transition-colors mr-4 shrink-0 cursor-pointer"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div className="max-w-5xl max-h-full w-full h-full flex items-center justify-center overflow-hidden rounded-lg bg-[#161616] border border-white/10 p-2">
          <img
            src={figure.src}
            alt={figure.alt}
            referrerPolicy="no-referrer"
            className="max-w-full max-h-full object-contain rounded"
          />
        </div>

        {allFigures.length > 1 && (
          <button
            type="button"
            onClick={() => {
              const next = allFigures[(currentIdx + 1) % allFigures.length];
              if (next) onSelect(next);
            }}
            className="hidden sm:flex h-11 w-11 rounded-full bg-white/10 hover:bg-white/20 text-white items-center justify-center transition-colors ml-4 shrink-0 cursor-pointer"
            aria-label="Next image"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      <div
        className="text-center text-xs text-neutral-400 max-w-2xl mx-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {figure.alt}
      </div>
    </div>
  );
}
