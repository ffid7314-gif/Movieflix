import { useEffect, useMemo, useState } from 'react';
import { Film, Tv } from 'lucide-react';
import type { MediaType } from '../types/media';
import { buildImdbPosterChain } from '../lib/catalog';

interface PosterImageProps {
  title: string;
  year?: string;
  type: MediaType;
  imdbId?: string;
  poster?: string;
  posterFallbacks?: string[];
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}

export function PosterImage({
  title,
  year,
  type,
  imdbId,
  poster,
  posterFallbacks,
  className = '',
  imgClassName = '',
  priority = false,
}: PosterImageProps) {
  const candidates = useMemo(() => {
    const base = buildImdbPosterChain(imdbId, poster);
    const extra = posterFallbacks ?? [];
    return Array.from(new Set([...base, ...extra].filter(Boolean)));
  }, [imdbId, poster, posterFallbacks]);

  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
  }, [candidates]);

  const currentSrc = candidates[index];
  const Icon = type === 'tv' ? Tv : Film;

  return (
    <div
      className={`relative aspect-[2/3] w-full overflow-hidden rounded-xl bg-[#121215] border border-white/[0.06] ${className}`}
    >
      {currentSrc ? (
        <img
          src={currentSrc}
          alt={`${title}${year ? ` (${year})` : ''} poster`}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setIndex((prev) => prev + 1)}
          className={`h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] ${imgClassName}`}
        />
      ) : (
        <div className="flex h-full w-full flex-col justify-between bg-gradient-to-b from-[#1b1b22] via-[#121216] to-[#0b0b0e] p-4">
          <div className="flex items-center justify-between text-[#a1a1aa]">
            <Icon className="h-4 w-4 opacity-70" aria-hidden="true" />
            {year && (
              <span className="font-mono text-[11px] tabular-nums text-[#71717a]">
                {year}
              </span>
            )}
          </div>
          <div>
            <p className="font-display text-base font-semibold leading-snug text-[#e4e4e7] line-clamp-3">
              {title}
            </p>
            <p className="mt-1.5 text-[11px] text-[#71717a] capitalize">
              {type === 'tv' ? 'TV Series' : type}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
