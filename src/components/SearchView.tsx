import { useEffect, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import type { MediaItem, MediaType } from '../types/media';
import { searchAllMedia } from '../lib/catalog';
import { hapticSelect } from '../lib/telegram';
import { MediaCard } from './MediaCard';
import { Pagination } from './Pagination';

const PAGE_SIZE = 10;

interface SearchViewProps {
  query?: string;
  onQueryChange?: (q: string) => void;
  hideInput?: boolean;
  onSelect: (item: MediaItem) => void;
  onOpenDirect: () => void;
}

const FILTERS: Array<{ id: 'all' | MediaType; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'movie', label: 'Movies' },
  { id: 'tv', label: 'Series' },
];

export function SearchView({
  query: controlledQuery,
  onQueryChange,
  hideInput = false,
  onSelect,
  onOpenDirect,
}: SearchViewProps) {
  const [internalQuery, setInternalQuery] = useState('');
  const query = controlledQuery ?? internalQuery;
  const setQuery = (next: string) => {
    if (onQueryChange) {
      onQueryChange(next);
    } else {
      setInternalQuery(next);
    }
  };
  const [filter, setFilter] = useState<'all' | MediaType>('all');
  const [results, setResults] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [query, filter]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setLoading(false);
      setSearched(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setSearched(true);
      const data = await searchAllMedia(trimmed, filter, controller.signal);
      if (!controller.signal.aborted) {
        setResults(data);
        setLoading(false);
      }
    }, 320);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, filter]);

  return (
    <div className="mx-auto w-full max-w-6xl pb-24 md:pb-12">
      <div className="mb-4">
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          Search
        </h1>
        {!hideInput && (
          <p className="mt-1 text-[14px] text-[#a1a1aa]">
            Search movies and TV series by title or paste an IMDb ID like tt1375666.
          </p>
        )}
      </div>

      {/* Search input (hidden when controlled by header search box) */}
      {!hideInput && (
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717a]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Title or IMDb ID (e.g. Inception, tt1375666)"
            aria-label="Search movies and TV series"
            autoFocus
            className="min-h-[48px] w-full rounded-2xl border border-white/[0.1] bg-[#121215] pl-11 pr-11 text-[15px] text-white placeholder:text-[#71717a] transition-colors focus:border-[#e11d48] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#a1a1aa] hover:bg-white/[0.06] hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {/* Type filter segmented buttons */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter results by type"
          className="inline-flex items-center gap-1 rounded-xl bg-[#121215] p-1 border border-white/[0.06]"
        >
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  hapticSelect();
                  setFilter(f.id);
                }}
                className={`min-h-[38px] rounded-lg px-3.5 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-[#09090b]'
                    : 'text-[#a1a1aa] hover:text-white'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onOpenDirect}
          className="inline-flex min-h-[40px] items-center gap-1.5 text-[13px] font-medium text-[#d4d4d8] transition-colors hover:text-white whitespace-nowrap shrink-0"
        >
          Stream by ID
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Results area */}
      <div className="mt-6">
        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="space-y-2.5">
                <div className="aspect-[2/3] w-full animate-pulse rounded-xl bg-[#121215]" />
                <div className="h-3.5 w-3/4 animate-pulse rounded bg-[#121215]" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-[#121215]" />
              </div>
            ))}
          </div>
        ) : results.length > 0 ? (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((item) => (
                <MediaCard key={item.key} item={item} onSelect={onSelect} />
              ))}
            </div>
            <Pagination
              currentPage={page}
              totalItems={results.length}
              pageSize={PAGE_SIZE}
              onPageChange={(next) => {
                setPage(next);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              label="Search results pagination"
            />
          </>
        ) : searched ? (
          <div className="rounded-2xl border border-white/[0.08] bg-[#121215] px-6 py-12 text-center">
            <p className="font-display text-lg font-semibold text-white">
              No titles found for “{query.trim()}”
            </p>
            <p className="mt-1.5 text-[13px] text-[#a1a1aa]">
              Try a shorter title or launch directly using an IMDb or TMDB ID.
            </p>
            <button
              type="button"
              onClick={onOpenDirect}
              className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#e11d48] px-5 text-[13px] font-semibold text-white transition-colors hover:bg-[#f43f5e]"
            >
              Open Direct Stream
            </button>
          </div>
        ) : (
          <div className="rounded-2xl border border-white/[0.06] bg-[#121215]/60 px-6 py-10">
            <p className="text-[13px] font-medium text-[#a1a1aa]">Quick searches</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {['Interstellar', 'Severance', 'Shogun', 'Breaking Bad', 'tt0468569', 'Inception'].map(
                (sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setQuery(sample)}
                    className="min-h-[40px] rounded-xl border border-white/[0.08] bg-[#09090b] px-4 text-[13px] text-[#d4d4d8] transition-colors hover:border-white/20 hover:text-white"
                  >
                    {sample}
                  </button>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
