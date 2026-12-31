import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Maximize2,
  Minimize2,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  IdPreference,
  MediaItem,
  SeasonInfo,
  StreamProviderId,
} from '../types/media';
import { fetchMediaDetails } from '../lib/catalog';
import {
  buildStreamUrl,
  getAvailableProviders,
  getDefaultProvider,
} from '../lib/providers';
import {
  bindTelegramBackButton,
  exitTelegramFullscreen,
  hapticImpact,
  hapticSelect,
  requestTelegramFullscreen,
} from '../lib/telegram';
import { PosterImage } from './PosterImage';

interface PlayerViewProps {
  item: MediaItem;
  initialSeason?: number;
  initialEpisode?: number;
  initialProvider?: StreamProviderId;
  initialIdPref?: IdPreference;
  isSaved: boolean;
  watchedCodes: string[];
  onBack: () => void;
  onToggleSave: (item: MediaItem) => void;
  onPlaybackChange: (
    item: MediaItem,
    season: number,
    episode: number,
    provider: StreamProviderId,
    idPref: IdPreference
  ) => void;
}

export function PlayerView({
  item,
  initialSeason = 1,
  initialEpisode = 1,
  initialProvider,
  initialIdPref,
  isSaved,
  watchedCodes,
  onBack,
  onToggleSave,
  onPlaybackChange,
}: PlayerViewProps) {
  const [details, setDetails] = useState<MediaItem>(item);
  const [seasons, setSeasons] = useState<SeasonInfo[]>([]);
  const [loadingDetails, setLoadingDetails] = useState(true);

  const [season, setSeason] = useState(initialSeason);
  const [episode, setEpisode] = useState(initialEpisode);
  const [provider, setProvider] = useState<StreamProviderId>(
    initialProvider ?? getDefaultProvider()
  );
  const [idPref, setIdPref] = useState<IdPreference>(
    initialIdPref ?? (item.imdbId ? 'imdb' : 'tmdb')
  );
  const [overrideId, setOverrideId] = useState('');
  const [showIdInput, setShowIdInput] = useState(false);

  const [reloadNonce, setReloadNonce] = useState(0);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const nativeFullscreenActiveRef = useRef(false);

  const enterFullscreen = useCallback(() => {
    hapticImpact('light');
    setIsFullscreen(true);
    requestTelegramFullscreen();

    const el = playerContainerRef.current as
      | (HTMLDivElement & {
          webkitRequestFullscreen?: () => Promise<void> | void;
        })
      | null;
    if (el) {
      try {
        if (el.requestFullscreen) {
          Promise.resolve(el.requestFullscreen()).catch(() => {});
        } else if (el.webkitRequestFullscreen) {
          Promise.resolve(el.webkitRequestFullscreen()).catch(() => {});
        }
      } catch {
        // CSS full-viewport fallback stays active
      }
    }

    try {
      const orientation = screen.orientation as ScreenOrientation & {
        lock?: (mode: string) => Promise<void>;
      };
      orientation?.lock?.('landscape')?.catch?.(() => {});
    } catch {
      // Orientation lock not supported on all devices
    }
  }, []);

  const exitFullscreen = useCallback(() => {
    hapticImpact('light');
    setIsFullscreen(false);
    nativeFullscreenActiveRef.current = false;
    exitTelegramFullscreen();

    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        Promise.resolve(document.exitFullscreen()).catch(() => {});
      } else if (doc.webkitFullscreenElement && doc.webkitExitFullscreen) {
        Promise.resolve(doc.webkitExitFullscreen()).catch(() => {});
      }
    } catch {
      // Ignore exit errors
    }

    try {
      screen.orientation?.unlock?.();
    } catch {
      // Ignore unlock errors
    }
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (isFullscreen) {
      exitFullscreen();
    } else {
      enterFullscreen();
    }
  }, [isFullscreen, enterFullscreen, exitFullscreen]);

  // Keep state in sync with Escape key or native fullscreen exit & lock body scroll
  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') exitFullscreen();
    };
    const onNativeChange = () => {
      const doc = document as Document & {
        webkitFullscreenElement?: Element | null;
      };
      const active = Boolean(document.fullscreenElement || doc.webkitFullscreenElement);
      if (active) {
        nativeFullscreenActiveRef.current = true;
      } else if (nativeFullscreenActiveRef.current) {
        nativeFullscreenActiveRef.current = false;
        setIsFullscreen(false);
        exitTelegramFullscreen();
        try {
          screen.orientation?.unlock?.();
        } catch {
          // Ignore unlock errors
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('fullscreenchange', onNativeChange);
    document.addEventListener('webkitfullscreenchange', onNativeChange);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('fullscreenchange', onNativeChange);
      document.removeEventListener('webkitfullscreenchange', onNativeChange);
    };
  }, [isFullscreen, exitFullscreen]);

  // Clean up Telegram fullscreen / orientation if leaving player while fullscreen
  useEffect(() => {
    return () => {
      exitTelegramFullscreen();
      try {
        screen.orientation?.unlock?.();
      } catch {
        // Ignore
      }
    };
  }, []);

  useEffect(() => {
    setDetails(item);
    setSeason(initialSeason);
    setEpisode(initialEpisode);
    setProvider(initialProvider ?? getDefaultProvider());
    setIdPref(initialIdPref ?? (item.imdbId ? 'imdb' : 'tmdb'));
    setOverrideId('');
    setIframeLoaded(false);

    const controller = new AbortController();
    setLoadingDetails(true);
    fetchMediaDetails(item, controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return;
        setDetails(res.item);
        setSeasons(res.seasons);
        if (res.seasons.length > 0 && !res.seasons.some((s) => s.season === initialSeason)) {
          setSeason(res.seasons[0].season);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingDetails(false);
      });

    return () => controller.abort();
  }, [item.key, initialSeason, initialEpisode, initialProvider, initialIdPref]);

  // Bind Telegram native BackButton (exits fullscreen first if active)
  useEffect(() => {
    return bindTelegramBackButton(true, () => {
      if (isFullscreen) {
        exitFullscreen();
      } else {
        onBack();
      }
    });
  }, [onBack, isFullscreen, exitFullscreen]);

  const availableProviders = useMemo(() => getAvailableProviders(details), [details]);

  // Keep selected provider valid if available list changes
  useEffect(() => {
    if (
      availableProviders.length > 0 &&
      !availableProviders.some((p) => p.id === provider)
    ) {
      setProvider(availableProviders[0].id);
    }
  }, [availableProviders, provider]);

  const streamUrl = useMemo(
    () =>
      buildStreamUrl({
        provider,
        item: details,
        season,
        episode,
        idPref,
        overrideId,
      }),
    [provider, details, season, episode, idPref, overrideId]
  );

  // Persist watch history & mark episode watched whenever stream changes
  useEffect(() => {
    if (!streamUrl) return;
    onPlaybackChange(details, season, episode, provider, idPref);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [details.key, season, episode, provider, idPref, Boolean(streamUrl)]);

  useEffect(() => {
    setIframeLoaded(false);
  }, [streamUrl, reloadNonce]);

  const activeSeasonInfo = useMemo(
    () => seasons.find((s) => s.season === season) ?? seasons[0] ?? null,
    [seasons, season]
  );

  const hasEpisodes = details.type === 'tv';

  return (
    <div className="mx-auto w-full max-w-6xl pb-24 md:pb-12">
      {/* Compact back bar */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            hapticImpact('light');
            onBack();
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-2 text-[14px] font-medium text-[#d4d4d8] transition-colors hover:text-white whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </button>

        <button
          type="button"
          onClick={() => {
            hapticImpact('medium');
            onToggleSave(details);
          }}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
            isSaved
              ? 'border-white/25 bg-white/15 text-white'
              : 'border-white/10 bg-[#121215] text-[#d4d4d8] hover:border-white/20 hover:text-white'
          }`}
        >
          {isSaved ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Bookmark className="h-4 w-4" aria-hidden="true" />
          )}
          {isSaved ? 'Saved' : 'Save'}
        </button>
      </div>

      {/* Embedded Player Frame */}
      <div
        ref={playerContainerRef}
        className={
          isFullscreen
            ? 'fixed inset-0 z-50 h-screen h-dvh w-screen bg-black'
            : 'relative aspect-video w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-black'
        }
      >
        {isFullscreen && (
          <button
            type="button"
            onClick={exitFullscreen}
            aria-label="Exit fullscreen"
            className="absolute right-3 top-[max(0.75rem,env(safe-area-inset-top))] z-30 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/20 bg-black/70 px-3 text-[13px] font-medium text-white backdrop-blur-md transition-colors hover:bg-black/90"
          >
            <Minimize2 className="h-4 w-4" aria-hidden="true" />
            Exit
          </button>
        )}

        {streamUrl ? (
          <>
            {!iframeLoaded && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#09090b] text-[#a1a1aa]">
                <div className="h-7 w-7 animate-spin rounded-full border-2 border-white/15 border-t-[#e11d48]" />
                <p className="text-[13px]">Loading player…</p>
              </div>
            )}
            <iframe
              key={`${streamUrl}:${reloadNonce}`}
              src={streamUrl}
              title={`${details.title} video player`}
              allow="autoplay; encrypted-media; fullscreen *; picture-in-picture; accelerometer; gyroscope; screen-wake-lock"
              allowFullScreen
              referrerPolicy="origin"
              onLoad={() => setIframeLoaded(true)}
              className="relative z-10 h-full w-full border-0"
            />
          </>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center">
            <p className="font-display text-lg font-semibold text-white">
              Missing stream ID
            </p>
            <p className="mt-1 max-w-md text-[13px] text-[#a1a1aa]">
              Add an IMDb or TMDB ID below to load this title on a streaming server.
            </p>
          </div>
        )}
      </div>

      {/* Controls Bar */}
      <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-[#121215] p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Server Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[12px] font-medium text-[#a1a1aa]">Server</span>
            <div
              role="group"
              aria-label="Streaming server"
              className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-[#09090b] p-1"
            >
              {availableProviders.map((p) => {
                const active = provider === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      hapticSelect();
                      setProvider(p.id);
                    }}
                    className={`min-h-[38px] rounded-lg px-3.5 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#e11d48] text-white'
                        : 'text-[#a1a1aa] hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    {p.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Utility Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleFullscreen}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white px-3.5 text-[13px] font-semibold text-[#09090b] transition-colors hover:bg-[#e4e4e7] whitespace-nowrap shrink-0"
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            </button>

            <button
              type="button"
              onClick={() => {
                hapticImpact('light');
                setReloadNonce((n) => n + 1);
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/10 bg-[#09090b] px-3.5 text-[13px] font-medium text-[#d4d4d8] transition-colors hover:border-white/20 hover:text-white whitespace-nowrap shrink-0"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Reload
            </button>

            <button
              type="button"
              onClick={() => setShowIdInput((v) => !v)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/10 bg-[#09090b] px-3.5 text-[13px] font-medium text-[#d4d4d8] transition-colors hover:border-white/20 hover:text-white whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Custom ID
            </button>
          </div>
        </div>

        {/* Optional Custom ID override */}
        {showIdInput && (
          <div className="flex flex-col gap-2 border-t border-white/[0.06] pt-3 sm:flex-row sm:items-center">
            <label htmlFor="override-stream-id" className="text-[12px] text-[#a1a1aa] shrink-0">
              Override ID (IMDb / TMDB)
            </label>
            <input
              id="override-stream-id"
              type="text"
              value={overrideId}
              onChange={(e) => setOverrideId(e.target.value)}
              placeholder={details.imdbId || details.tmdbId || 'e.g. tt1375666 or 27205'}
              className="min-h-[40px] flex-1 rounded-xl border border-white/10 bg-[#09090b] px-3 font-mono text-[13px] text-white placeholder:text-[#71717a]"
            />
            {overrideId && (
              <button
                type="button"
                onClick={() => setOverrideId('')}
                className="min-h-[40px] rounded-xl px-3 text-[12px] font-medium text-[#a1a1aa] hover:text-white whitespace-nowrap shrink-0"
              >
                Reset
              </button>
            )}
          </div>
        )}

      </div>

      {/* Season & Episode Picker for TV Series */}
      {hasEpisodes && (
        <section className="mt-6" aria-label="Episodes">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold text-white">
              {`Season ${season} Episodes`}
            </h2>

            {seasons.length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {seasons.map((s) => (
                  <button
                    key={s.season}
                    type="button"
                    onClick={() => {
                      hapticSelect();
                      setSeason(s.season);
                      setEpisode(s.episodes[0]?.episode ?? 1);
                    }}
                    className={`min-h-[38px] rounded-lg px-3 text-[13px] font-mono font-medium transition-colors whitespace-nowrap shrink-0 ${
                      season === s.season
                        ? 'bg-white text-[#09090b]'
                        : 'bg-[#121215] text-[#a1a1aa] border border-white/[0.06] hover:text-white'
                    }`}
                  >
                    S{String(s.season).padStart(2, '0')}
                  </button>
                ))}
              </div>
            )}
          </div>

          {loadingDetails && seasons.length === 0 ? (
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="h-12 animate-pulse rounded-xl bg-[#121215]"
                />
              ))}
            </div>
          ) : activeSeasonInfo ? (
            <div className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121215]">
              {activeSeasonInfo.episodes.map((ep) => {
                const isActive = ep.episode === episode;
                const watched = watchedCodes.includes(`S${season}E${ep.episode}`);
                return (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => {
                      hapticSelect();
                      setEpisode(ep.episode);
                    }}
                    className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors ${
                      isActive ? 'bg-[#e11d48]/12' : 'hover:bg-white/[0.04]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-10 shrink-0 font-mono text-[12px] font-medium tabular-nums ${
                        isActive ? 'text-[#f43f5e]' : 'text-[#71717a]'
                      }`}
                    >
                      E{String(ep.episode).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`truncate text-[14px] font-medium ${
                          isActive ? 'text-white' : 'text-[#e4e4e7]'
                        }`}
                      >
                        {ep.title}
                      </p>
                      {ep.overview && (
                        <p className="mt-0.5 line-clamp-1 text-[12px] text-[#a1a1aa]">
                          {ep.overview}
                        </p>
                      )}
                    </div>
                    <span className="mt-0.5 shrink-0 text-[11px] font-medium text-[#71717a]">
                      {isActive ? (
                        <span className="text-[#f43f5e]">Playing</span>
                      ) : watched ? (
                        'Watched'
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}
        </section>
      )}

      {/* About & Metadata */}
      <section className="mt-8 grid grid-cols-1 gap-6 border-t border-white/[0.08] pt-6 sm:grid-cols-[140px_1fr] md:grid-cols-[164px_1fr]">
        <div className="hidden sm:block">
          <PosterImage
            title={details.title}
            year={details.year}
            type={details.type}
            imdbId={details.imdbId}
            poster={details.poster}
            posterFallbacks={details.posterFallbacks}
          />
        </div>

        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold leading-tight text-white sm:text-3xl">
            {details.title}
          </h1>

          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-[#a1a1aa]">
            <span className="capitalize">
              {details.type === 'tv' ? 'TV Series' : details.type}
            </span>
            {details.year && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{details.year}</span>
              </>
            )}
            {details.runtime && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{details.runtime}</span>
              </>
            )}
            {details.rating && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-[#f4f4f5]">
                  IMDb {details.rating}
                </span>
              </>
            )}
            {details.genres.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>{details.genres.join(', ')}</span>
              </>
            )}
          </p>

          <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-[#d4d4d8]">
            {details.overview}
          </p>

          {(details.director || (details.cast && details.cast.length > 0)) && (
            <div className="mt-4 space-y-1.5 text-[13px]">
              {details.director && (
                <p className="text-[#a1a1aa]">
                  <span className="text-[#71717a]">Director: </span>
                  {details.director}
                </p>
              )}
              {details.cast && details.cast.length > 0 && (
                <p className="text-[#a1a1aa]">
                  <span className="text-[#71717a]">Cast: </span>
                  {details.cast.join(', ')}
                </p>
              )}
            </div>
          )}

        </div>
      </section>
    </div>
  );
}
