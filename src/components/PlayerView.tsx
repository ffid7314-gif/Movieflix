import { useCallback, useEffect, useMemo, useState } from 'react';
import { Bookmark, Compass, Home, Link2, Search, X } from 'lucide-react';
import type {
  IdPreference,
  MediaItem,
  StreamProviderId,
  WatchHistoryEntry,
} from './types/media';
import {
  HERO_FEATURED_KEYS,
  SEED_MEDIA,
  fetchLatestMovies,
  fetchTopRatedCatalog,
  fetchTrendingCatalog,
} from './lib/catalog';
import {
  loadHistory,
  loadWatchedEpisodes,
  loadWatchlist,
  markEpisodeWatched,
  recordWatchEntry,
  saveHistory,
  saveWatchlist,
} from './lib/storage';
import { hapticImpact, hapticSelect, initTelegramApp } from './lib/telegram';
import { getProviderLabel } from './lib/providers';
import { HeroBanner } from './components/HeroBanner';
import { MediaCard } from './components/MediaCard';
import { PlayerView } from './components/PlayerView';
import { SearchView } from './components/SearchView';
import { DirectStreamView } from './components/DirectStreamView';
import { SavedView } from './components/SavedView';
import { Pagination } from './components/Pagination';

const PAGE_SIZE = 10;

type AppRoute = 'discover' | 'movies' | 'tv' | 'search' | 'saved' | 'direct';

interface ActivePlayback {
  item: MediaItem;
  season: number;
  episode: number;
  provider?: StreamProviderId;
  idPref?: IdPreference;
}

function mergeCatalog(seed: MediaItem[], live: MediaItem[]): MediaItem[] {
  const map = new Map<string, MediaItem>();
  for (const item of seed) {
    const key = item.imdbId ? `${item.type}:${item.imdbId}` : item.key;
    map.set(key, item);
  }
  for (const item of live) {
    const key = item.imdbId ? `${item.type}:${item.imdbId}` : item.key;
    const prev = map.get(key);
    if (prev) {
      map.set(key, {
        ...prev,
        ...item,
        tmdbId: prev.tmdbId ?? item.tmdbId,
        backdrop: item.backdrop ?? prev.backdrop,
        overview:
          item.overview && item.overview !== 'No synopsis available yet.'
            ? item.overview
            : prev.overview,
      });
    } else {
      map.set(key, item);
    }
  }
  return Array.from(map.values());
}

const DISCLAIMER_TEXT =
  '⚠️ᴅɪsᴄʟᴀɪᴍᴇʀ:- ᴡᴇ ᴅᴏɴᴏᴛ ᴜᴘʟᴏᴀᴅ / ᴅᴏᴡɴʟᴏᴀᴅ ᴍᴏᴠɪᴇs / ᴅʀᴀᴍᴀ / sᴏɴɢs, ᴡᴇ ᴘᴏsᴛ ᴛʜᴇ sᴛᴜꜰꜰ ᴛʜᴀᴛ ᴀʀᴇ ᴀʟʀᴇᴀᴅʏ ᴀᴠᴀɪʟᴀʙʟᴇ ᴏɴ ɪɴᴛᴇʀɴᴇᴛ ᴏʀ ᴛᴇʟᴇɢʀᴀᴍ..';

export default function App() {
  const [route, setRoute] = useState<AppRoute>('discover');
  const [activePlayback, setActivePlayback] = useState<ActivePlayback | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [latestMovies, setLatestMovies] = useState<MediaItem[]>(() =>
    [...SEED_MEDIA.filter((m) => m.type === 'movie')].sort(
      (a, b) => Number(b.year || 0) - Number(a.year || 0)
    )
  );
  const [movies, setMovies] = useState<MediaItem[]>(() =>
    SEED_MEDIA.filter((m) => m.type === 'movie')
  );
  const [topRatedMovies, setTopRatedMovies] = useState<MediaItem[]>(() =>
    [...SEED_MEDIA.filter((m) => m.type === 'movie')].sort(
      (a, b) => Number(b.rating ?? 0) - Number(a.rating ?? 0)
    )
  );
  const [series, setSeries] = useState<MediaItem[]>(() =>
    SEED_MEDIA.filter((m) => m.type === 'tv')
  );
  const [topRatedSeries, setTopRatedSeries] = useState<MediaItem[]>(() =>
    [...SEED_MEDIA.filter((m) => m.type === 'tv')].sort(
      (a, b) => Number(b.rating ?? 0) - Number(a.rating ?? 0)
    )
  );

  const [watchlist, setWatchlist] = useState<MediaItem[]>(() => loadWatchlist());
  const [history, setHistory] = useState<WatchHistoryEntry[]>(() => loadHistory());
  const [watchedMap, setWatchedMap] = useState<Record<string, string[]>>(() =>
    loadWatchedEpisodes()
  );

  const [sortMode, setSortMode] = useState<'trending' | 'rating' | 'newest'>('trending');
  const [latestPage, setLatestPage] = useState(1);
  const [trendingPage, setTrendingPage] = useState(1);
  const [topRatedPage, setTopRatedPage] = useState(1);
  const [topSeriesPage, setTopSeriesPage] = useState(1);
  const [categoryPage, setCategoryPage] = useState(1);

  useEffect(() => {
    setCategoryPage(1);
  }, [route, sortMode]);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  // Initialize Telegram Mini App SDK once on mount and support browser deep-links
  useEffect(() => {
    initTelegramApp();

    const params = new URLSearchParams(window.location.search);
    const typeParam = params.get('t');
    const idParam = params.get('id')?.trim() ?? '';
    if ((typeParam !== 'movie' && typeParam !== 'tv') || !/^(tt\d{5,12}|\d{1,12})$/.test(idParam)) {
      return;
    }

    const isImdb = idParam.startsWith('tt');
    const rawSeason = Number.parseInt(params.get('s') ?? '1', 10);
    const rawEpisode = Number.parseInt(params.get('e') ?? '1', 10);
    const season = Number.isFinite(rawSeason) && rawSeason >= 1 && rawSeason <= 999 ? rawSeason : 1;
    const episode =
      Number.isFinite(rawEpisode) && rawEpisode >= 1 && rawEpisode <= 999 ? rawEpisode : 1;
    const providerParam = params.get('p');
    const provider: StreamProviderId | undefined =
      providerParam === 'beamcube' || providerParam === 'bingeapi' || providerParam === 'play4u'
        ? providerParam
        : undefined;

    const deepLinkItem: MediaItem = {
      key: `${typeParam}:${idParam}`,
      type: typeParam,
      title: idParam,
      year: '',
      overview: 'Loading title details…',
      genres: [],
      imdbId: isImdb ? idParam : undefined,
      tmdbId: isImdb ? undefined : idParam,
    };

    setActivePlayback({
      item: deepLinkItem,
      season,
      episode,
      provider,
      idPref: isImdb ? 'imdb' : 'tmdb',
    });
    window.history.replaceState({}, '', window.location.pathname);
  }, []);

  // Hydrate live IMDb catalogs directly preserving IMDb order
  useEffect(() => {
    const controller = new AbortController();

    fetchLatestMovies(controller.signal).then((live) => {
      if (!controller.signal.aborted && live.length > 0) {
        setLatestMovies(live);
      }
    });

    fetchTrendingCatalog('movie', controller.signal).then((live) => {
      if (!controller.signal.aborted && live.length > 0) {
        setMovies(live);
      }
    });

    fetchTopRatedCatalog('movie', controller.signal).then((live) => {
      if (!controller.signal.aborted && live.length > 0) {
        setTopRatedMovies(live);
      }
    });

    fetchTrendingCatalog('tv', controller.signal).then((live) => {
      if (!controller.signal.aborted && live.length > 0) {
        setSeries(live);
      }
    });

    fetchTopRatedCatalog('tv', controller.signal).then((live) => {
      if (!controller.signal.aborted && live.length > 0) {
        setTopRatedSeries(live);
      }
    });

    return () => controller.abort();
  }, []);

  const heroItems = useMemo(() => {
    const all = mergeCatalog(SEED_MEDIA, [...movies, ...series]);
    const picked = HERO_FEATURED_KEYS.map((key) => all.find((i) => i.key === key)).filter(
      (i): i is MediaItem => Boolean(i)
    );
    return picked.length > 0 ? picked : movies.slice(0, 5);
  }, [movies, series]);

  const savedKeySet = useMemo(
    () => new Set(watchlist.map((w) => w.key)),
    [watchlist]
  );

  const isSaved = useCallback((key: string) => savedKeySet.has(key), [savedKeySet]);

  const toggleSave = useCallback((item: MediaItem) => {
    setWatchlist((prev) => {
      const exists = prev.some((x) => x.key === item.key);
      const next = exists ? prev.filter((x) => x.key !== item.key) : [item, ...prev];
      saveWatchlist(next);
      return next;
    });
  }, []);

  const removeWatchlist = useCallback((key: string) => {
    setWatchlist((prev) => {
      const next = prev.filter((x) => x.key !== key);
      saveWatchlist(next);
      return next;
    });
  }, []);

  const openPlayer = useCallback(
    (
      item: MediaItem,
      season = 1,
      episode = 1,
      provider?: StreamProviderId,
      idPref?: IdPreference
    ) => {
      hapticImpact('light');
      setActivePlayback({ item, season, episode, provider, idPref });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const resumeEntry = useCallback(
    (entry: WatchHistoryEntry) => {
      openPlayer(entry.item, entry.season, entry.episode, entry.provider, entry.idPref);
    },
    [openPlayer]
  );

  const handlePlaybackChange = useCallback(
    (
      item: MediaItem,
      season: number,
      episode: number,
      provider: StreamProviderId,
      idPref: IdPreference
    ) => {
      setHistory((prev) => recordWatchEntry(prev, item, season, episode, provider, idPref));
      setWatchedMap((prev) => markEpisodeWatched(prev, item.key, season, episode));
    },
    []
  );

  const handleClearHistory = useCallback(() => {
    setHistory([]);
    saveHistory([]);
  }, []);

  const navigateTo = useCallback((next: AppRoute) => {
    hapticSelect();
    setActivePlayback(null);
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const sortItems = useCallback(
    (items: MediaItem[]) => {
      const copy = [...items];
      if (sortMode === 'rating') {
        return copy.sort((a, b) => Number(b.rating ?? 0) - Number(a.rating ?? 0));
      }
      if (sortMode === 'newest') {
        return copy.sort((a, b) => Number(b.year || 0) - Number(a.year || 0));
      }
      return copy;
    },
    [sortMode]
  );

  const categoryTitle: Record<'movies' | 'tv', string> = {
    movies: 'Movies',
    tv: 'TV Series',
  };

  const activeCategoryItems = useMemo(() => {
    if (route === 'movies') {
      if (sortMode === 'rating') return topRatedMovies;
      if (sortMode === 'newest') return sortItems(mergeCatalog(latestMovies, movies));
      return movies;
    }
    if (route === 'tv') {
      if (sortMode === 'rating') return topRatedSeries;
      if (sortMode === 'newest') return sortItems(series);
      return series;
    }
    return [];
  }, [route, sortMode, movies, topRatedMovies, latestMovies, series, topRatedSeries, sortItems]);

  const desktopLinks: Array<{ id: AppRoute; label: string }> = [
    { id: 'discover', label: 'Discover' },
    { id: 'movies', label: 'Movies' },
    { id: 'tv', label: 'Series' },
    { id: 'saved', label: 'Saved' },
  ];

  const mobileTabs: Array<{
    id: AppRoute;
    label: string;
    icon: typeof Home;
  }> = [
    { id: 'discover', label: 'Home', icon: Home },
    { id: 'search', label: 'Search', icon: Search },
    { id: 'saved', label: 'Saved', icon: Bookmark },
    { id: 'direct', label: 'Direct', icon: Link2 },
  ];

  return (
    <div className="min-h-screen min-h-dvh bg-[#09090b] text-[#f4f4f5] flex flex-col">
      {/* Desktop Top Navigation */}
      <header className="sticky top-0 z-30 hidden border-b border-white/[0.07] bg-[#09090b]/90 backdrop-blur-md lg:block">
        <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-6 px-6 lg:px-10">
          <nav aria-label="Main navigation" className="flex items-center gap-5 xl:gap-7">
            {desktopLinks.map((link) => {
              const active = !activePlayback && route === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => navigateTo(link.id)}
                  className={`relative py-1 text-[14px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'text-white' : 'text-[#a1a1aa] hover:text-white'
                  }`}
                >
                  {link.label}
                  {active && (
                    <span className="absolute -bottom-[21px] left-0 right-0 h-[2px] bg-[#e11d48]" />
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => navigateTo('discover')}
            className="cinevault-wordmark justify-self-center font-display text-[24px] font-bold tracking-[0.16em] transition-opacity hover:opacity-85 whitespace-nowrap shrink-0"
          >
            CINEVAULT
          </button>

          <div className="flex items-center justify-self-end gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('direct')}
              className="min-h-[40px] rounded-xl bg-[#e11d48] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#f43f5e] whitespace-nowrap shrink-0"
            >
              Quick Stream
            </button>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Compact Top Bar (48px) */}
      <header className="sticky top-0 z-30 flex h-12 items-center justify-center border-b border-white/[0.07] bg-[#09090b]/92 px-4 backdrop-blur-md pt-safe lg:hidden">
        <button
          type="button"
          onClick={() => navigateTo('discover')}
          className="cinevault-wordmark font-display text-[20px] font-bold tracking-[0.14em] transition-opacity hover:opacity-85 whitespace-nowrap shrink-0"
        >
          CINEVAULT
        </button>
      </header>

      {/* Global Search Box + Scrolling Disclaimer Announcement */}
      {!activePlayback && (
        <div className="border-b border-white/[0.06] bg-[#09090b]">
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              if (route !== 'search') setRoute('search');
            }}
            className="mx-auto max-w-7xl px-4 py-2.5 sm:px-6 lg:px-10"
          >
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717a]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  const next = e.target.value;
                  setSearchQuery(next);
                  if (next.trim() && route !== 'search') {
                    setRoute('search');
                  }
                }}
                placeholder="Search movies, TV series, or IMDb ID…"
                aria-label="Search movies and TV series"
                className="min-h-[42px] w-full rounded-xl border border-white/[0.1] bg-[#121215] pl-10 pr-10 text-[14px] text-white placeholder:text-[#71717a] transition-colors focus:border-[#e11d48] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#a1a1aa] hover:bg-white/[0.08] hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </form>

          <div
            className="marquee-wrapper overflow-hidden border-t border-white/[0.05] bg-[#121215] py-1.5"
            aria-label="Announcement disclaimer"
          >
            <div className="marquee-track text-[12px] text-[#e4e4e7]">
              <span className="shrink-0 whitespace-nowrap pr-14">{DISCLAIMER_TEXT}</span>
              <span aria-hidden="true" className="shrink-0 whitespace-nowrap pr-14">
                {DISCLAIMER_TEXT}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-5 sm:px-6 lg:px-10 md:pt-7">
        {activePlayback ? (
          <PlayerView
            item={activePlayback.item}
            initialSeason={activePlayback.season}
            initialEpisode={activePlayback.episode}
            initialProvider={activePlayback.provider}
            initialIdPref={activePlayback.idPref}
            isSaved={isSaved(activePlayback.item.key)}
            watchedCodes={watchedMap[activePlayback.item.key] ?? []}
            onBack={() => setActivePlayback(null)}
            onToggleSave={toggleSave}
            onPlaybackChange={handlePlaybackChange}
          />
        ) : route === 'discover' ? (
          <div className="space-y-9 pb-24 md:pb-14">
            <HeroBanner
              items={heroItems}
              onWatch={(item) => openPlayer(item)}
              onToggleSave={toggleSave}
              isSaved={isSaved}
            />

            {/* Quick category filter row */}
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
              {(
                [
                  { id: 'discover', label: 'All' },
                  { id: 'movies', label: 'Movies' },
                  { id: 'tv', label: 'Series' },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => navigateTo(cat.id)}
                  className={`min-h-[38px] rounded-lg px-3.5 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    route === cat.id
                      ? 'bg-white text-[#09090b]'
                      : 'bg-[#121215] text-[#a1a1aa] border border-white/[0.06] hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Continue Watching Strip */}
            {history.length > 0 && (
              <section aria-label="Continue watching">
                <div className="mb-3.5 flex items-baseline justify-between gap-4">
                  <h2 className="font-display text-xl font-semibold text-white">
                    Continue Watching
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigateTo('saved')}
                    className="text-[13px] font-medium text-[#a1a1aa] transition-colors hover:text-white whitespace-nowrap shrink-0"
                  >
                    View all
                  </button>
                </div>
                <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
                  {history.slice(0, 10).map((entry) => (
                    <MediaCard
                      key={entry.item.key}
                      item={entry.item}
                      compact
                      onSelect={() => resumeEntry(entry)}
                      subtitleOverride={
                        entry.item.type === 'movie'
                          ? getProviderLabel(entry.provider)
                          : `S${entry.season} E${entry.episode} · ${getProviderLabel(entry.provider)}`
                      }
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Latest Movies */}
            <section id="section-latest" aria-label="Latest movies" className="scroll-mt-20">
              <div className="mb-3.5 flex items-baseline justify-between gap-4">
                <h2 className="font-display text-xl font-semibold text-white">
                  Latest Movies
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setSortMode('newest');
                    navigateTo('movies');
                  }}
                  className="text-[13px] font-medium text-[#a1a1aa] transition-colors hover:text-white whitespace-nowrap shrink-0"
                >
                  See all
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {latestMovies
                  .slice((latestPage - 1) * PAGE_SIZE, latestPage * PAGE_SIZE)
                  .map((item) => (
                    <MediaCard key={item.key} item={item} onSelect={(m) => openPlayer(m)} />
                  ))}
              </div>
              <Pagination
                currentPage={latestPage}
                totalItems={latestMovies.length}
                pageSize={PAGE_SIZE}
                onPageChange={(next) => {
                  setLatestPage(next);
                  scrollToSection('section-latest');
                }}
                label="Latest movies pagination"
              />
            </section>

            {/* Trending Movies */}
            <section id="section-trending" aria-label="Trending movies" className="scroll-mt-20">
              <div className="mb-3.5 flex items-baseline justify-between gap-4">
                <h2 className="font-display text-xl font-semibold text-white">
                  Trending Movies
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setSortMode('trending');
                    navigateTo('movies');
                  }}
                  className="text-[13px] font-medium text-[#a1a1aa] transition-colors hover:text-white whitespace-nowrap shrink-0"
                >
                  See all
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {movies
                  .slice((trendingPage - 1) * PAGE_SIZE, trendingPage * PAGE_SIZE)
                  .map((item) => (
                    <MediaCard key={item.key} item={item} onSelect={(m) => openPlayer(m)} />
                  ))}
              </div>
              <Pagination
                currentPage={trendingPage}
                totalItems={movies.length}
                pageSize={PAGE_SIZE}
                onPageChange={(next) => {
                  setTrendingPage(next);
                  scrollToSection('section-trending');
                }}
                label="Trending movies pagination"
              />
            </section>

            {/* Top Rated Movies */}
            <section id="section-top-rated" aria-label="Top rated movies" className="scroll-mt-20">
              <div className="mb-3.5 flex items-baseline justify-between gap-4">
                <h2 className="font-display text-xl font-semibold text-white">
                  Top Rated Movies
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setSortMode('rating');
                    navigateTo('movies');
                  }}
                  className="text-[13px] font-medium text-[#a1a1aa] transition-colors hover:text-white whitespace-nowrap shrink-0"
                >
                  See all
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {topRatedMovies
                  .slice((topRatedPage - 1) * PAGE_SIZE, topRatedPage * PAGE_SIZE)
                  .map((item) => (
                    <MediaCard key={item.key} item={item} onSelect={(m) => openPlayer(m)} />
                  ))}
              </div>
              <Pagination
                currentPage={topRatedPage}
                totalItems={topRatedMovies.length}
                pageSize={PAGE_SIZE}
                onPageChange={(next) => {
                  setTopRatedPage(next);
                  scrollToSection('section-top-rated');
                }}
                label="Top rated movies pagination"
              />
            </section>

            {/* Top TV Series */}
            <section id="section-top-series" aria-label="Top TV series" className="scroll-mt-20">
              <div className="mb-3.5 flex items-baseline justify-between gap-4">
                <h2 className="font-display text-xl font-semibold text-white">
                  Top TV Series
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setSortMode('rating');
                    navigateTo('tv');
                  }}
                  className="text-[13px] font-medium text-[#a1a1aa] transition-colors hover:text-white whitespace-nowrap shrink-0"
                >
                  See all
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {topRatedSeries
                  .slice((topSeriesPage - 1) * PAGE_SIZE, topSeriesPage * PAGE_SIZE)
                  .map((item) => (
                    <MediaCard key={item.key} item={item} onSelect={(m) => openPlayer(m)} />
                  ))}
              </div>
              <Pagination
                currentPage={topSeriesPage}
                totalItems={topRatedSeries.length}
                pageSize={PAGE_SIZE}
                onPageChange={(next) => {
                  setTopSeriesPage(next);
                  scrollToSection('section-top-series');
                }}
                label="Top TV series pagination"
              />
            </section>
          </div>
        ) : route === 'movies' || route === 'tv' ? (
          <div className="pb-24 md:pb-14">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                  {categoryTitle[route]}
                </h1>
              </div>

              <div
                role="tablist"
                aria-label="Sort titles"
                className="inline-flex items-center gap-1 rounded-xl border border-white/[0.06] bg-[#121215] p-1"
              >
                {(
                  [
                    { id: 'trending', label: 'Trending' },
                    { id: 'rating', label: 'Top Rated' },
                    { id: 'newest', label: 'Newest' },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={sortMode === s.id}
                    onClick={() => {
                      hapticSelect();
                      setSortMode(s.id);
                    }}
                    className={`min-h-[36px] rounded-lg px-3 text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                      sortMode === s.id
                        ? 'bg-white text-[#09090b]'
                        : 'text-[#a1a1aa] hover:text-white'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {activeCategoryItems
                .slice((categoryPage - 1) * PAGE_SIZE, categoryPage * PAGE_SIZE)
                .map((item) => (
                  <MediaCard key={item.key} item={item} onSelect={(m) => openPlayer(m)} />
                ))}
            </div>
            <Pagination
              currentPage={categoryPage}
              totalItems={activeCategoryItems.length}
              pageSize={PAGE_SIZE}
              onPageChange={(next) => {
                setCategoryPage(next);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              label={`${categoryTitle[route]} pagination`}
            />
          </div>
        ) : route === 'search' ? (
          <SearchView
            query={searchQuery}
            onQueryChange={setSearchQuery}
            hideInput
            onSelect={(item) => openPlayer(item)}
            onOpenDirect={() => navigateTo('direct')}
          />
        ) : route === 'direct' ? (
          <DirectStreamView
            onLaunch={(item, season, episode, provider) =>
              openPlayer(item, season, episode, provider)
            }
          />
        ) : (
          <SavedView
            watchlist={watchlist}
            history={history}
            onSelectItem={(item) => openPlayer(item)}
            onResumeEntry={resumeEntry}
            onRemoveWatchlist={removeWatchlist}
            onClearHistory={handleClearHistory}
            onExplore={() => navigateTo('discover')}
          />
        )}
      </main>

      {/* Quiet Desktop Footer */}
      <footer className="mt-auto hidden border-t border-white/[0.06] py-6 lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 text-[12px] text-[#71717a] lg:px-10">
          <span>CINEVAULT</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => navigateTo('search')}
              className="hover:text-[#d4d4d8]"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => navigateTo('direct')}
              className="hover:text-[#d4d4d8]"
            >
              Direct Stream
            </button>
            <button
              type="button"
              onClick={() => navigateTo('saved')}
              className="hover:text-[#d4d4d8]"
            >
              Saved
            </button>
            <span className="inline-flex items-center gap-1.5 text-[#52525b]">
              <Compass className="h-3 w-3" aria-hidden="true" />
              Server 1 · Server 2 · Server 3
            </span>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar (56px + safe area) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/[0.08] bg-[#09090b]/95 backdrop-blur-md pb-safe lg:hidden"
      >
        <div className="grid h-14 grid-cols-4 items-center">
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            const active =
              !activePlayback &&
              (tab.id === 'discover'
                ? route === 'discover' ||
                  route === 'movies' ||
                  route === 'tv'
                : route === tab.id);
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigateTo(tab.id)}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors ${
                  active ? 'text-[#f43f5e]' : 'text-[#a1a1aa] hover:text-white'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="text-[11px] font-medium leading-none">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
