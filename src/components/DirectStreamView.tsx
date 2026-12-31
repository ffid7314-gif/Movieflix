import { useEffect, useState } from 'react';
import { Play } from 'lucide-react';
import type { MediaItem, MediaType, StreamProviderId } from '../types/media';
import { lookupByImdbId } from '../lib/catalog';
import { STREAM_PROVIDERS } from '../lib/providers';
import { hapticImpact, hapticSelect } from '../lib/telegram';
import { PosterImage } from './PosterImage';

interface DirectStreamViewProps {
  onLaunch: (
    item: MediaItem,
    season: number,
    episode: number,
    provider: StreamProviderId
  ) => void;
}

const EXAMPLES: Array<{
  label: string;
  type: MediaType;
  id: string;
  season?: number;
  episode?: number;
  provider: StreamProviderId;
}> = [
  { label: 'Dune: Part Two (IMDb)', type: 'movie', id: 'tt15239678', provider: 'beamcube' },
  { label: 'Inception (TMDB)', type: 'movie', id: '27205', provider: 'play4u' },
  { label: 'Severance S1E1 (TMDB)', type: 'tv', id: '95396', season: 1, episode: 1, provider: 'beamcube' },
];

export function DirectStreamView({ onLaunch }: DirectStreamViewProps) {
  const [type, setType] = useState<MediaType>('movie');
  const [rawId, setRawId] = useState('');
  const [season, setSeason] = useState(1);
  const [episode, setEpisode] = useState(1);
  const [provider, setProvider] = useState<StreamProviderId>('beamcube');
  const [preview, setPreview] = useState<MediaItem | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmed = rawId.trim();
  const isImdb = /^tt\d{5,}$/.test(trimmed);
  const isNumeric = /^\d+$/.test(trimmed);

  useEffect(() => {
    setError(null);
    if (!trimmed) {
      setPreview(null);
      setLoadingPreview(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      if (isImdb) {
        setLoadingPreview(true);
        const found = await lookupByImdbId(
          trimmed,
          type === 'tv' ? 'tv' : 'movie',
          controller.signal
        );
        if (!controller.signal.aborted) {
          setPreview(found);
          setLoadingPreview(false);
        }
      } else {
        setPreview(null);
        setLoadingPreview(false);
      }
    }, 350);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed, type, isImdb, isNumeric]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmed) {
      setError('Enter an IMDb ID (tt...) or TMDB ID.');
      return;
    }
    if (!isImdb && !isNumeric) {
      setError('Use a valid IMDb ID like tt1375666 or a numeric TMDB ID.');
      return;
    }

    hapticImpact('medium');

    const item: MediaItem =
      preview ?? {
        key: `${type}:${trimmed}`,
        type,
        title: isImdb ? `IMDb ${trimmed}` : `TMDB ${trimmed}`,
        year: '',
        genres: [],
        overview: 'Direct stream launched by ID.',
        imdbId: isImdb ? trimmed : undefined,
        tmdbId: isNumeric ? trimmed : undefined,
        seasonCount: Math.max(1, season),
        episodeCount: Math.max(12, episode),
      };

    onLaunch(item, season, episode, provider);
  };

  return (
    <div className="mx-auto w-full max-w-4xl pb-24 md:pb-12">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          Direct Stream
        </h1>
        <p className="mt-1 text-[14px] text-[#a1a1aa]">
          Paste any IMDb or TMDB ID to fetch its poster and play immediately across Server 1, Server 2, or Server 3.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_240px]">
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-white/[0.08] bg-[#121215] p-5 sm:p-6"
        >
          {/* Type selector */}
          <div>
            <span className="mb-2 block text-[12px] font-medium text-[#a1a1aa]">
              Content type
            </span>
            <div className="inline-flex w-full rounded-xl bg-[#09090b] p-1 sm:w-auto">
              {(
                [
                  { id: 'movie', label: 'Movie' },
                  { id: 'tv', label: 'TV Series' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    hapticSelect();
                    setType(opt.id);
                  }}
                  className={`min-h-[40px] flex-1 rounded-lg px-4 text-[13px] font-medium transition-colors whitespace-nowrap sm:flex-none ${
                    type === opt.id
                      ? 'bg-white text-[#09090b]'
                      : 'text-[#a1a1aa] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* ID Input */}
          <div>
            <label
              htmlFor="direct-media-id"
              className="mb-2 block text-[12px] font-medium text-[#a1a1aa]"
            >
              IMDb ID or TMDB ID
            </label>
            <input
              id="direct-media-id"
              type="text"
              value={rawId}
              onChange={(e) => setRawId(e.target.value)}
              placeholder={
                type === 'tv'
                  ? 'e.g. tt0903747 or 1396'
                  : 'e.g. tt1375666 or 27205'
              }
              className="min-h-[48px] w-full rounded-xl border border-white/10 bg-[#09090b] px-4 font-mono text-[14px] text-white placeholder:text-[#71717a] focus:border-[#e11d48] focus:outline-none"
            />
            {error && <p className="mt-2 text-[12px] text-[#f43f5e]">{error}</p>}
          </div>

          {/* Season / Episode */}
          {type === 'tv' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="direct-season"
                  className="mb-2 block text-[12px] font-medium text-[#a1a1aa]"
                >
                  Season
                </label>
                <input
                  id="direct-season"
                  type="number"
                  min={1}
                  max={99}
                  value={season}
                  onChange={(e) => setSeason(Math.max(1, Number(e.target.value) || 1))}
                  className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#09090b] px-4 font-mono text-[14px] tabular-nums text-white"
                />
              </div>
              <div>
                <label
                  htmlFor="direct-episode"
                  className="mb-2 block text-[12px] font-medium text-[#a1a1aa]"
                >
                  Episode
                </label>
                <input
                  id="direct-episode"
                  type="number"
                  min={1}
                  max={2000}
                  value={episode}
                  onChange={(e) => setEpisode(Math.max(1, Number(e.target.value) || 1))}
                  className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#09090b] px-4 font-mono text-[14px] tabular-nums text-white"
                />
              </div>
            </div>
          )}

          {/* Server Choice */}
          <div>
            <span className="mb-2 block text-[12px] font-medium text-[#a1a1aa]">
              Streaming server
            </span>
            <div className="grid grid-cols-3 gap-2">
              {STREAM_PROVIDERS.map((p) => {
                const active = provider === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      hapticSelect();
                      setProvider(p.id);
                    }}
                    className={`min-h-[44px] rounded-xl border px-3 text-[13px] font-medium transition-colors ${
                      active
                        ? 'border-[#e11d48] bg-[#e11d48] text-white'
                        : 'border-white/[0.08] bg-[#09090b] text-[#d4d4d8] hover:border-white/20'
                    }`}
                  >
                    {p.name}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#e11d48] px-6 text-[14px] font-semibold text-white transition-colors hover:bg-[#f43f5e] active:scale-[0.99]"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            Launch Player
          </button>

          {/* Supported Endpoints Reference */}
          <div className="border-t border-white/[0.06] pt-4">
            <p className="mb-2 text-[12px] font-medium text-[#71717a]">Quick examples</p>
            <div className="flex flex-wrap gap-2">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex.label}
                  type="button"
                  onClick={() => {
                    hapticSelect();
                    setType(ex.type);
                    setRawId(ex.id);
                    setSeason(ex.season ?? 1);
                    setEpisode(ex.episode ?? 1);
                    setProvider(ex.provider);
                  }}
                  className="min-h-[36px] rounded-lg border border-white/[0.08] bg-[#09090b] px-3 text-[12px] text-[#d4d4d8] transition-colors hover:border-white/20 hover:text-white"
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </div>
        </form>

        {/* Poster Preview Panel */}
        <aside className="rounded-2xl border border-white/[0.08] bg-[#121215] p-4">
          <p className="mb-3 text-[12px] font-medium text-[#a1a1aa]">Poster preview</p>
          {loadingPreview ? (
            <div className="aspect-[2/3] w-full animate-pulse rounded-xl bg-[#09090b]" />
          ) : preview ? (
            <div>
              <PosterImage
                title={preview.title}
                year={preview.year}
                type={preview.type}
                imdbId={preview.imdbId}
                poster={preview.poster}
                posterFallbacks={preview.posterFallbacks}
              />
              <h3 className="mt-3 truncate text-[14px] font-semibold text-white">
                {preview.title}
              </h3>
              <p className="mt-0.5 text-[12px] text-[#a1a1aa]">
                {[preview.year, preview.rating ? `IMDb ${preview.rating}` : null]
                  .filter(Boolean)
                  .join(' · ') || preview.key}
              </p>
            </div>
          ) : (
            <div className="flex aspect-[2/3] w-full flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.1] bg-[#09090b]/60 p-4 text-center">
              <p className="text-[13px] font-medium text-[#d4d4d8]">
                {trimmed && isNumeric ? `TMDB ${trimmed}` : 'Enter an ID'}
              </p>
              <p className="mt-1 text-[12px] text-[#71717a]">
                {trimmed && isNumeric
                  ? 'Ready to stream directly.'
                  : 'IMDb IDs load poster art automatically.'}
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
