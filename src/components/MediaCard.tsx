import { Play } from 'lucide-react';
import type { MediaItem } from '../types/media';
import { PosterImage } from './PosterImage';

interface MediaCardProps {
  item: MediaItem;
  onSelect: (item: MediaItem) => void;
  subtitleOverride?: string;
  compact?: boolean;
}

const TYPE_LABEL: Record<MediaItem['type'], string> = {
  movie: 'Movie',
  tv: 'Series',
};

export function MediaCard({
  item,
  onSelect,
  subtitleOverride,
  compact = false,
}: MediaCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      className={`group flex w-full flex-col text-left focus-visible:rounded-xl ${
        compact ? 'w-[140px] shrink-0 sm:w-[158px] md:w-[172px]' : ''
      }`}
    >
      <div className="relative w-full">
        <PosterImage
          title={item.title}
          year={item.year}
          type={item.type}
          imdbId={item.imdbId}
          poster={item.poster}
          posterFallbacks={item.posterFallbacks}
        />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-xl bg-black/0 transition-colors duration-200 group-hover:bg-black/35">
          <div className="flex h-11 w-11 scale-90 items-center justify-center rounded-full bg-[#e11d48] text-white opacity-0 shadow-lg transition-all duration-200 group-hover:scale-100 group-hover:opacity-100">
            <Play className="h-5 w-5 fill-current pl-0.5" aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className="mt-2.5 px-0.5">
        <h3 className="truncate font-sans text-[14px] font-semibold leading-snug text-[#f4f4f5] transition-colors group-hover:text-white">
          {item.title}
        </h3>
        {subtitleOverride ? (
          <p className="mt-0.5 truncate font-mono text-[12px] tabular-nums text-[#a1a1aa]">
            {subtitleOverride}
          </p>
        ) : (
          <p className="mt-0.5 flex items-center gap-1.5 truncate text-[12px] text-[#a1a1aa]">
            {item.year && <span className="font-mono tabular-nums">{item.year}</span>}
            {item.year && <span aria-hidden="true">·</span>}
            <span>{TYPE_LABEL[item.type]}</span>
            {item.rating && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-[#d4d4d8]">{item.rating}</span>
              </>
            )}
          </p>
        )}
      </div>
    </button>
  );
}
