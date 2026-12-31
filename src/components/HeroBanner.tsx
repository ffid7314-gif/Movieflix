import { useEffect, useState } from 'react';
import { Bookmark, Check, ChevronLeft, ChevronRight, Play } from 'lucide-react';
import type { MediaItem } from '../types/media';
import { getHeroFallbackAsset } from '../lib/catalog';

interface HeroBannerProps {
  items: MediaItem[];
  onWatch: (item: MediaItem) => void;
  onToggleSave: (item: MediaItem) => void;
  isSaved: (key: string) => boolean;
}

const TYPE_LABEL: Record<MediaItem['type'], string> = {
  movie: 'Movie',
  tv: 'Series',
};

export function HeroBanner({ items, onWatch, onToggleSave, isSaved }: HeroBannerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [backdropFailed, setBackdropFailed] = useState<Record<string, boolean>>({});

  const safeItems = items.length > 0 ? items : [];
  const current = safeItems[activeIndex % Math.max(1, safeItems.length)];

  useEffect(() => {
    if (safeItems.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % safeItems.length);
    }, 9000);
    return () => window.clearInterval(timer);
  }, [safeItems.length]);

  if (!current) return null;

  const fallback = getHeroFallbackAsset();
  const useFallback = !current.backdrop || backdropFailed[current.key];
  const src = useFallback ? fallback : current.backdrop!;
  const saved = isSaved(current.key);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + safeItems.length) % safeItems.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % safeItems.length);
  };

  return (
    <section
      aria-label="Featured title"
      className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121215]"
    >
      <div className="relative h-[360px] w-full sm:h-[410px] lg:h-[460px]">
        <img
          key={src}
          src={src}
          alt={current.title}
          referrerPolicy="no-referrer"
          onError={() =>
            setBackdropFailed((prev) => ({
              ...prev,
              [current.key]: true,
            }))
          }
          className="h-full w-full object-cover object-center transition-opacity duration-500"
        />

        {/* Measured cinema scrims for WCAG AA contrast */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/60 to-black/20"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#09090b]/95 via-[#09090b]/55 to-transparent"
          aria-hidden="true"
        />

        {/* Foreground content */}
        <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-8 lg:p-10">
          <div className="max-w-2xl">
            <p className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-medium text-[#d4d4d8]">
              <span>{TYPE_LABEL[current.type]}</span>
              {current.year && (
                <>
                  <span aria-hidden="true" className="text-[#71717a]">·</span>
                  <span className="font-mono tabular-nums">{current.year}</span>
                </>
              )}
              {current.runtime && (
                <>
                  <span aria-hidden="true" className="text-[#71717a]">·</span>
                  <span className="font-mono tabular-nums">{current.runtime}</span>
                </>
              )}
              {current.rating && (
                <>
                  <span aria-hidden="true" className="text-[#71717a]">·</span>
                  <span className="font-mono tabular-nums text-[#f4f4f5]">
                    IMDb {current.rating}
                  </span>
                </>
              )}
            </p>

            <h1 className="font-display text-3xl font-bold leading-[1.08] tracking-tight text-white sm:text-4xl lg:text-[46px]">
              {current.title}
            </h1>

            <p className="mt-3 line-clamp-2 max-w-xl text-[14px] leading-relaxed text-[#d4d4d8] sm:line-clamp-3 sm:text-[15px]">
              {current.overview}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onWatch(current)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#e11d48] px-6 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#f43f5e] active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                Watch Now
              </button>

              <button
                type="button"
                onClick={() => onToggleSave(current)}
                className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-5 py-2.5 text-[14px] font-medium transition-colors active:scale-[0.98] whitespace-nowrap shrink-0 ${
                  saved
                    ? 'border-white/25 bg-white/15 text-white'
                    : 'border-white/15 bg-white/[0.06] text-[#f4f4f5] hover:bg-white/[0.12]'
                }`}
              >
                {saved ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Bookmark className="h-4 w-4" aria-hidden="true" />
                )}
                {saved ? 'Saved' : 'Save'}
              </button>
            </div>
          </div>

          {/* Slide switcher */}
          {safeItems.length > 1 && (
            <div className="mt-6 flex items-center justify-between gap-4 sm:absolute sm:bottom-8 sm:right-8 sm:mt-0 lg:bottom-10 lg:right-10">
              <div className="flex items-center gap-1.5" role="tablist" aria-label="Featured slides">
                {safeItems.map((it, idx) => (
                  <button
                    key={it.key}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeIndex}
                    aria-label={`Show ${it.title}`}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-1.5 rounded-full transition-all duration-200 ${
                      idx === activeIndex
                        ? 'w-7 bg-[#e11d48]'
                        : 'w-2 bg-white/30 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
              <div className="hidden items-center gap-1.5 sm:flex">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous featured title"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-black/40 text-white backdrop-blur-sm transition-colors hover:bg-white/15"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next featured title"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-black/40 text-white backdrop-blur-sm transition-colors hover:bg-white/15"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
