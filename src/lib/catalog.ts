import type { EpisodeInfo, MediaItem, MediaType, SeasonInfo } from '../types/media';

const CINEMETA_BASE = 'https://v3-cinemeta.strem.io';
const IMDB_SEARCH_FALLBACK = 'https://imdb.iamidiotareyoutoo.com/search?q=';

export function buildImdbPosterChain(imdbId?: string, primary?: string): string[] {
  const urls: string[] = [];
  if (primary && primary.startsWith('http')) urls.push(primary);
  if (imdbId && /^tt\d+$/.test(imdbId)) {
    urls.push(`https://images.metahub.space/poster/medium/${imdbId}/img`);
    urls.push(`https://images.metahub.space/poster/small/${imdbId}/img`);
  }
  return Array.from(new Set(urls));
}

export function buildImdbBackdrop(imdbId?: string, primary?: string): string | undefined {
  if (primary && primary.startsWith('http')) return primary;
  if (imdbId && /^tt\d+$/.test(imdbId)) {
    return `https://images.metahub.space/background/medium/${imdbId}/img`;
  }
  return undefined;
}

export function getHeroFallbackAsset(): string {
  return '/src/assets/images/cinema_backdrop_fallback_1798654520764.jpg';
}

export const SEED_MEDIA: MediaItem[] = [
  // Featured Movies
  {
    key: 'movie:tt15239678',
    type: 'movie',
    title: 'Dune: Part Two',
    year: '2024',
    rating: '8.5',
    runtime: '2h 46m',
    genres: ['Sci-Fi', 'Adventure', 'Drama'],
    overview:
      'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family on Arrakis.',
    imdbId: 'tt15239678',
    tmdbId: '693134',
    poster: 'https://images.metahub.space/poster/medium/tt15239678/img',
    backdrop: 'https://images.metahub.space/background/medium/tt15239678/img',
    director: 'Denis Villeneuve',
    cast: ['Timothée Chalamet', 'Zendaya', 'Rebecca Ferguson'],
  },
  {
    key: 'movie:tt15398776',
    type: 'movie',
    title: 'Oppenheimer',
    year: '2023',
    rating: '8.3',
    runtime: '3h 00m',
    genres: ['Biography', 'Drama', 'History'],
    overview:
      'The story of American scientist J. Robert Oppenheimer and his pivotal role in developing the atomic bomb during World War II.',
    imdbId: 'tt15398776',
    tmdbId: '872585',
    poster: 'https://images.metahub.space/poster/medium/tt15398776/img',
    backdrop: 'https://images.metahub.space/background/medium/tt15398776/img',
    director: 'Christopher Nolan',
    cast: ['Cillian Murphy', 'Emily Blunt', 'Robert Downey Jr.'],
  },
  {
    key: 'movie:tt0816692',
    type: 'movie',
    title: 'Interstellar',
    year: '2014',
    rating: '8.7',
    runtime: '2h 49m',
    genres: ['Sci-Fi', 'Drama', 'Adventure'],
    overview:
      'When Earth becomes uninhabitable, a team of explorers travels through a wormhole near Saturn in search of a new home for humanity.',
    imdbId: 'tt0816692',
    tmdbId: '157336',
    poster: 'https://images.metahub.space/poster/medium/tt0816692/img',
    backdrop: 'https://images.metahub.space/background/medium/tt0816692/img',
    director: 'Christopher Nolan',
    cast: ['Matthew McConaughey', 'Anne Hathaway', 'Jessica Chastain'],
  },
  {
    key: 'movie:tt1375666',
    type: 'movie',
    title: 'Inception',
    year: '2010',
    rating: '8.8',
    runtime: '2h 28m',
    genres: ['Action', 'Sci-Fi', 'Thriller'],
    overview:
      'A thief who steals corporate secrets through dream-sharing technology is tasked with planting an idea into the mind of a CEO.',
    imdbId: 'tt1375666',
    tmdbId: '27205',
    poster: 'https://images.metahub.space/poster/medium/tt1375666/img',
    backdrop: 'https://images.metahub.space/background/medium/tt1375666/img',
    director: 'Christopher Nolan',
    cast: ['Leonardo DiCaprio', 'Joseph Gordon-Levitt', 'Elliot Page'],
  },
  {
    key: 'movie:tt1856101',
    type: 'movie',
    title: 'Blade Runner 2049',
    year: '2017',
    rating: '8.0',
    runtime: '2h 44m',
    genres: ['Sci-Fi', 'Mystery', 'Thriller'],
    overview:
      'A young blade runner unearths a long-buried secret that leads him to track down former officer Rick Deckard, missing for thirty years.',
    imdbId: 'tt1856101',
    tmdbId: '335984',
    poster: 'https://images.metahub.space/poster/medium/tt1856101/img',
    backdrop: 'https://images.metahub.space/background/medium/tt1856101/img',
    director: 'Denis Villeneuve',
    cast: ['Ryan Gosling', 'Harrison Ford', 'Ana de Armas'],
  },
  {
    key: 'movie:tt0468569',
    type: 'movie',
    title: 'The Dark Knight',
    year: '2008',
    rating: '9.0',
    runtime: '2h 32m',
    genres: ['Action', 'Crime', 'Drama'],
    overview:
      'Batman confronts the Joker, a criminal mastermind who plunges Gotham City into anarchy and pushes the hero to his ethical limit.',
    imdbId: 'tt0468569',
    tmdbId: '155',
    poster: 'https://images.metahub.space/poster/medium/tt0468569/img',
    backdrop: 'https://images.metahub.space/background/medium/tt0468569/img',
    director: 'Christopher Nolan',
    cast: ['Christian Bale', 'Heath Ledger', 'Aaron Eckhart'],
  },
  {
    key: 'movie:tt6751668',
    type: 'movie',
    title: 'Parasite',
    year: '2019',
    rating: '8.5',
    runtime: '2h 12m',
    genres: ['Drama', 'Thriller', 'Comedy'],
    overview:
      'Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.',
    imdbId: 'tt6751668',
    tmdbId: '496243',
    poster: 'https://images.metahub.space/poster/medium/tt6751668/img',
    backdrop: 'https://images.metahub.space/background/medium/tt6751668/img',
    director: 'Bong Joon Ho',
    cast: ['Song Kang-ho', 'Lee Sun-kyun', 'Cho Yeo-jeong'],
  },
  {
    key: 'movie:tt9362722',
    type: 'movie',
    title: 'Spider-Man: Across the Spider-Verse',
    year: '2023',
    rating: '8.6',
    runtime: '2h 20m',
    genres: ['Animation', 'Action', 'Adventure'],
    overview:
      'Miles Morales catapults across the Multiverse, encountering a team of Spider-People charged with protecting its very existence.',
    imdbId: 'tt9362722',
    tmdbId: '569094',
    poster: 'https://images.metahub.space/poster/medium/tt9362722/img',
    backdrop: 'https://images.metahub.space/background/medium/tt9362722/img',
    director: 'Joaquim Dos Santos',
    cast: ['Shameik Moore', 'Hailee Steinfeld', 'Oscar Isaac'],
  },
  {
    key: 'movie:tt2543164',
    type: 'movie',
    title: 'Arrival',
    year: '2016',
    rating: '7.9',
    runtime: '1h 56m',
    genres: ['Sci-Fi', 'Drama', 'Mystery'],
    overview:
      'A linguist works with the military to communicate with alien lifeforms after twelve mysterious spacecraft appear around the world.',
    imdbId: 'tt2543164',
    tmdbId: '329865',
    poster: 'https://images.metahub.space/poster/medium/tt2543164/img',
    backdrop: 'https://images.metahub.space/background/medium/tt2543164/img',
    director: 'Denis Villeneuve',
    cast: ['Amy Adams', 'Jeremy Renner', 'Forest Whitaker'],
  },
  {
    key: 'movie:tt2582802',
    type: 'movie',
    title: 'Whiplash',
    year: '2014',
    rating: '8.5',
    runtime: '1h 46m',
    genres: ['Drama', 'Music'],
    overview:
      'A promising young drummer enrolls at a cut-throat music conservatory where his dreams are mentored by a ruthless instructor.',
    imdbId: 'tt2582802',
    tmdbId: '244786',
    poster: 'https://images.metahub.space/poster/medium/tt2582802/img',
    backdrop: 'https://images.metahub.space/background/medium/tt2582802/img',
    director: 'Damien Chazelle',
    cast: ['Miles Teller', 'J.K. Simmons'],
  },

  // TV Series
  {
    key: 'tv:tt11280740',
    type: 'tv',
    title: 'Severance',
    year: '2022',
    rating: '8.7',
    runtime: '50m',
    genres: ['Drama', 'Mystery', 'Sci-Fi'],
    overview:
      'Mark leads a team of office workers whose memories have been surgically divided between their work and personal lives.',
    imdbId: 'tt11280740',
    tmdbId: '95396',
    poster: 'https://images.metahub.space/poster/medium/tt11280740/img',
    backdrop: 'https://images.metahub.space/background/medium/tt11280740/img',
    seasonCount: 2,
    episodeCount: 19,
  },
  {
    key: 'tv:tt0903747',
    type: 'tv',
    title: 'Breaking Bad',
    year: '2008',
    rating: '9.5',
    runtime: '47m',
    genres: ['Crime', 'Drama', 'Thriller'],
    overview:
      'A chemistry teacher diagnosed with terminal cancer turns to manufacturing and selling methamphetamine to secure his family’s future.',
    imdbId: 'tt0903747',
    tmdbId: '1396',
    poster: 'https://images.metahub.space/poster/medium/tt0903747/img',
    backdrop: 'https://images.metahub.space/background/medium/tt0903747/img',
    seasonCount: 5,
    episodeCount: 62,
  },
  {
    key: 'tv:tt2788316',
    type: 'tv',
    title: 'Shōgun',
    year: '2024',
    rating: '8.6',
    runtime: '60m',
    genres: ['Adventure', 'Drama', 'History'],
    overview:
      'In 1600s Japan, Lord Yoshii Toranaga fights for survival as enemies in the Council of Regents unite against him.',
    imdbId: 'tt2788316',
    tmdbId: '126308',
    poster: 'https://images.metahub.space/poster/medium/tt2788316/img',
    backdrop: 'https://images.metahub.space/background/medium/tt2788316/img',
    seasonCount: 1,
    episodeCount: 10,
  },
  {
    key: 'tv:tt3581920',
    type: 'tv',
    title: 'The Last of Us',
    year: '2023',
    rating: '8.7',
    runtime: '55m',
    genres: ['Action', 'Adventure', 'Drama'],
    overview:
      'After a global pandemic destroys civilization, a hardened survivor takes charge of a 14-year-old girl who may be humanity’s last hope.',
    imdbId: 'tt3581920',
    tmdbId: '100088',
    poster: 'https://images.metahub.space/poster/medium/tt3581920/img',
    backdrop: 'https://images.metahub.space/background/medium/tt3581920/img',
    seasonCount: 2,
    episodeCount: 16,
  },
  {
    key: 'tv:tt5753856',
    type: 'tv',
    title: 'Dark',
    year: '2017',
    rating: '8.7',
    runtime: '55m',
    genres: ['Crime', 'Drama', 'Mystery'],
    overview:
      'A missing child sets four families on a frantic hunt for answers as they unearth a mind-bending mystery spanning three generations.',
    imdbId: 'tt5753856',
    tmdbId: '70523',
    poster: 'https://images.metahub.space/poster/medium/tt5753856/img',
    backdrop: 'https://images.metahub.space/background/medium/tt5753856/img',
    seasonCount: 3,
    episodeCount: 26,
  },
  {
    key: 'tv:tt3032476',
    type: 'tv',
    title: 'Better Call Saul',
    year: '2015',
    rating: '9.0',
    runtime: '46m',
    genres: ['Crime', 'Drama'],
    overview:
      'The trials and tribulations of criminal lawyer Jimmy McGill in the years leading up to his fateful run-in with Walter White.',
    imdbId: 'tt3032476',
    tmdbId: '60059',
    poster: 'https://images.metahub.space/poster/medium/tt3032476/img',
    backdrop: 'https://images.metahub.space/background/medium/tt3032476/img',
    seasonCount: 6,
    episodeCount: 63,
  },
  {
    key: 'tv:tt7660850',
    type: 'tv',
    title: 'Succession',
    year: '2018',
    rating: '8.8',
    runtime: '60m',
    genres: ['Comedy', 'Drama'],
    overview:
      'The Roy family controls the biggest media and entertainment company in the world and prepares for a future when their patriarch steps back.',
    imdbId: 'tt7660850',
    tmdbId: '76331',
    poster: 'https://images.metahub.space/poster/medium/tt7660850/img',
    backdrop: 'https://images.metahub.space/background/medium/tt7660850/img',
    seasonCount: 4,
    episodeCount: 39,
  },
  {
    key: 'tv:tt4574334',
    type: 'tv',
    title: 'Stranger Things',
    year: '2016',
    rating: '8.7',
    runtime: '51m',
    genres: ['Drama', 'Fantasy', 'Horror'],
    overview:
      'When a young boy vanishes, a small town uncovers a mystery involving secret experiments, terrifying supernatural forces, and one strange girl.',
    imdbId: 'tt4574334',
    tmdbId: '66732',
    poster: 'https://images.metahub.space/poster/medium/tt4574334/img',
    backdrop: 'https://images.metahub.space/background/medium/tt4574334/img',
    seasonCount: 4,
    episodeCount: 34,
  },

];

export const HERO_FEATURED_KEYS = [
  'movie:tt15239678',
  'tv:tt11280740',
  'movie:tt0816692',
  'movie:tt15398776',
  'tv:tt2788316',
];

function parseYear(raw?: string | number | null): string {
  if (!raw) return '';
  const str = String(raw);
  const match = str.match(/\b(19|20)\d{2}\b/);
  return match ? match[0] : str.slice(0, 4);
}

interface CinemetaMeta {
  id: string;
  imdb_id?: string;
  type: 'movie' | 'series';
  name: string;
  poster?: string;
  background?: string;
  description?: string;
  releaseInfo?: string;
  year?: string;
  imdbRating?: string;
  runtime?: string;
  genres?: string[];
  cast?: string[];
  director?: string[];
  videos?: Array<{
    id: string;
    title?: string;
    name?: string;
    season?: number;
    episode?: number;
    overview?: string;
    thumbnail?: string;
    released?: string;
  }>;
}

function mapCinemetaToMedia(meta: CinemetaMeta, fallbackType?: MediaType): MediaItem {
  const imdbId = meta.imdb_id || (meta.id?.startsWith('tt') ? meta.id : undefined);
  const type: MediaType = fallbackType ?? (meta.type === 'series' ? 'tv' : 'movie');
  const posterChain = buildImdbPosterChain(imdbId, meta.poster);
  return {
    key: `${type}:${imdbId || meta.id}`,
    type,
    title: meta.name || 'Untitled',
    year: parseYear(meta.releaseInfo || meta.year),
    rating: meta.imdbRating ? String(meta.imdbRating) : undefined,
    runtime: meta.runtime || undefined,
    genres: Array.isArray(meta.genres) ? meta.genres.slice(0, 4) : [],
    overview: meta.description || 'No synopsis available yet.',
    imdbId,
    poster: posterChain[0],
    posterFallbacks: posterChain.slice(1),
    backdrop: buildImdbBackdrop(imdbId, meta.background),
    cast: Array.isArray(meta.cast) ? meta.cast.slice(0, 5) : undefined,
    director: Array.isArray(meta.director) ? meta.director[0] : undefined,
  };
}



export async function fetchTrendingCatalog(
  kind: 'movie' | 'tv',
  signal?: AbortSignal
): Promise<MediaItem[]> {
  const cinemetaType = kind === 'tv' ? 'series' : 'movie';
  try {
    const res = await fetch(`${CINEMETA_BASE}/catalog/${cinemetaType}/top.json`, {
      signal,
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { metas?: CinemetaMeta[] };
    const metas = Array.isArray(data.metas) ? data.metas.slice(0, 48) : [];
    const seedByImdb = new Map(
      SEED_MEDIA.filter((s) => s.imdbId).map((s) => [s.imdbId!, s])
    );
    return metas
      .filter((m) => m && m.id && m.id.startsWith('tt'))
      .map((m) => {
        const mapped = mapCinemetaToMedia(m, kind);
        const existing = mapped.imdbId ? seedByImdb.get(mapped.imdbId) : undefined;
        return existing
          ? {
              ...mapped,
              tmdbId: existing.tmdbId ?? mapped.tmdbId,
              overview: mapped.overview !== 'No synopsis available yet.' ? mapped.overview : existing.overview,
              backdrop: mapped.backdrop ?? existing.backdrop,
            }
          : mapped;
      });
  } catch {
    return [];
  }
}

export async function fetchTopRatedCatalog(
  kind: 'movie' | 'tv',
  signal?: AbortSignal
): Promise<MediaItem[]> {
  const cinemetaType = kind === 'tv' ? 'series' : 'movie';
  try {
    const res = await fetch(
      `${CINEMETA_BASE}/catalog/${cinemetaType}/imdbRating.json`,
      { signal }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as { metas?: CinemetaMeta[] };
    const metas = Array.isArray(data.metas) ? data.metas : [];
    const seedByImdb = new Map(
      SEED_MEDIA.filter((s) => s.imdbId).map((s) => [s.imdbId!, s])
    );
    const items = metas
      .filter((m) => m && m.id && m.id.startsWith('tt') && Number(m.imdbRating) > 0)
      .map((m) => {
        const mapped = mapCinemetaToMedia(m, kind);
        const existing = mapped.imdbId ? seedByImdb.get(mapped.imdbId) : undefined;
        return existing
          ? {
              ...mapped,
              tmdbId: existing.tmdbId ?? mapped.tmdbId,
              overview:
                mapped.overview !== 'No synopsis available yet.'
                  ? mapped.overview
                  : existing.overview,
              backdrop: mapped.backdrop ?? existing.backdrop,
            }
          : mapped;
      });

    return items
      .sort((a, b) => Number(b.rating ?? 0) - Number(a.rating ?? 0))
      .slice(0, 48);
  } catch {
    return [];
  }
}

export async function fetchLatestMovies(signal?: AbortSignal): Promise<MediaItem[]> {
  const currentYear = new Date().getFullYear();
  const yearsToTry = [currentYear, currentYear - 1];
  const seedByImdb = new Map(
    SEED_MEDIA.filter((s) => s.imdbId).map((s) => [s.imdbId!, s])
  );
  const collected: MediaItem[] = [];
  const seen = new Set<string>();

  for (const yr of yearsToTry) {
    if (collected.length >= 40) break;
    try {
      const res = await fetch(
        `${CINEMETA_BASE}/catalog/movie/year/genre=${yr}.json`,
        { signal }
      );
      if (!res.ok) continue;
      const data = (await res.json()) as { metas?: CinemetaMeta[] };
      const metas = Array.isArray(data.metas) ? data.metas : [];
      for (const m of metas) {
        if (!m || !m.id || !m.id.startsWith('tt')) continue;
        if (seen.has(m.id)) continue;
        seen.add(m.id);
        const mapped = mapCinemetaToMedia(m, 'movie');
        const existing = mapped.imdbId ? seedByImdb.get(mapped.imdbId) : undefined;
        collected.push(
          existing
            ? {
                ...mapped,
                tmdbId: existing.tmdbId ?? mapped.tmdbId,
                overview:
                  mapped.overview !== 'No synopsis available yet.'
                    ? mapped.overview
                    : existing.overview,
                backdrop: mapped.backdrop ?? existing.backdrop,
              }
            : mapped
        );
        if (collected.length >= 40) break;
      }
    } catch {
      // Continue to fallback year if current year request fails
    }
  }

  return collected;
}



async function searchCinemeta(
  query: string,
  kind: 'movie' | 'tv',
  signal?: AbortSignal
): Promise<MediaItem[]> {
  const cinemetaType = kind === 'tv' ? 'series' : 'movie';
  try {
    const encoded = encodeURIComponent(query);
    const res = await fetch(
      `${CINEMETA_BASE}/catalog/${cinemetaType}/top/search=${encoded}.json`,
      { signal }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as { metas?: CinemetaMeta[] };
    const seedByImdb = new Map(
      SEED_MEDIA.filter((s) => s.imdbId).map((s) => [s.imdbId!, s])
    );
    return (data.metas ?? [])
      .filter((m) => m && m.id && m.id.startsWith('tt'))
      .slice(0, 12)
      .map((m) => {
        const mapped = mapCinemetaToMedia(m, kind);
        const existing = mapped.imdbId ? seedByImdb.get(mapped.imdbId) : undefined;
        return existing ? { ...mapped, tmdbId: existing.tmdbId } : mapped;
      });
  } catch {
    return [];
  }
}

async function searchImdbFallback(query: string, signal?: AbortSignal): Promise<MediaItem[]> {
  try {
    const res = await fetch(`${IMDB_SEARCH_FALLBACK}${encodeURIComponent(query)}`, { signal });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      description?: Array<{
        '#IMDB_ID'?: string;
        '#TITLE'?: string;
        '#YEAR'?: number;
        '#IMG_POSTER'?: string;
        '#ACTORS'?: string;
      }>;
    };
    return (data.description ?? [])
      .filter((d) => d['#IMDB_ID'] && d['#TITLE'])
      .slice(0, 10)
      .map((d) => {
        const imdbId = d['#IMDB_ID']!;
        const posterChain = buildImdbPosterChain(imdbId, d['#IMG_POSTER']);
        return {
          key: `movie:${imdbId}`,
          type: 'movie' as const,
          title: d['#TITLE']!,
          year: d['#YEAR'] ? String(d['#YEAR']) : '',
          genres: [],
          overview: d['#ACTORS'] ? `Starring ${d['#ACTORS']}.` : 'IMDb search result.',
          imdbId,
          poster: posterChain[0],
          posterFallbacks: posterChain.slice(1),
          backdrop: buildImdbBackdrop(imdbId),
        };
      });
  } catch {
    return [];
  }
}



export async function searchAllMedia(
  query: string,
  filter: 'all' | MediaType,
  signal?: AbortSignal
): Promise<MediaItem[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  // Raw IMDb ID lookup
  if (/^tt\d{6,}$/.test(trimmed)) {
    const found = await lookupByImdbId(trimmed, filter === 'tv' ? 'tv' : undefined, signal);
    return found ? [found] : [];
  }

  // Instant local seed matches
  const qLower = trimmed.toLowerCase();
  const localMatches = SEED_MEDIA.filter(
    (item) =>
      (filter === 'all' || item.type === filter) &&
      (item.title.toLowerCase().includes(qLower) ||
        item.genres.some((g) => g.toLowerCase().includes(qLower)) ||
        item.imdbId?.toLowerCase() === qLower ||
        item.tmdbId === trimmed)
  );

  const tasks: Promise<MediaItem[]>[] = [];
  if (filter === 'all' || filter === 'movie') {
    tasks.push(searchCinemeta(trimmed, 'movie', signal));
  }
  if (filter === 'all' || filter === 'tv') {
    tasks.push(searchCinemeta(trimmed, 'tv', signal));
  }

  const settled = await Promise.all(tasks);
  let merged = [...localMatches, ...settled.flat()];

  // Fallback to secondary IMDb search if Cinemeta returned nothing for movie/all
  if (merged.length === 0 && (filter === 'all' || filter === 'movie')) {
    const fallback = await searchImdbFallback(trimmed, signal);
    merged = [...fallback];
  }

  // Deduplicate by key (and imdbId if same type)
  const seen = new Set<string>();
  return merged.filter((item) => {
    const dedupeKey = item.imdbId ? `${item.type}:${item.imdbId}` : item.key;
    if (seen.has(dedupeKey)) return false;
    seen.add(dedupeKey);
    return true;
  });
}

export async function lookupByImdbId(
  imdbId: string,
  preferredType?: 'movie' | 'tv',
  signal?: AbortSignal
): Promise<MediaItem | null> {
  const clean = imdbId.trim();
  if (!/^tt\d{5,}$/.test(clean)) return null;

  const seed = SEED_MEDIA.find((s) => s.imdbId === clean);
  if (seed) return seed;

  const order: Array<'movie' | 'series'> =
    preferredType === 'tv' ? ['series', 'movie'] : ['movie', 'series'];

  for (const t of order) {
    try {
      const res = await fetch(`${CINEMETA_BASE}/meta/${t}/${clean}.json`, { signal });
      if (!res.ok) continue;
      const data = (await res.json()) as { meta?: CinemetaMeta };
      if (data.meta && data.meta.name) {
        return mapCinemetaToMedia(data.meta, t === 'series' ? 'tv' : 'movie');
      }
    } catch {
      // Try next type
    }
  }

  // Return basic IMDb-backed item with Metahub poster so streaming still works
  const posterChain = buildImdbPosterChain(clean);
  return {
    key: `${preferredType ?? 'movie'}:${clean}`,
    type: preferredType ?? 'movie',
    title: `IMDb Title (${clean})`,
    year: '',
    genres: [],
    overview: 'Loaded directly from IMDb ID. Select a server below to start playback.',
    imdbId: clean,
    poster: posterChain[0],
    posterFallbacks: posterChain.slice(1),
    backdrop: buildImdbBackdrop(clean),
  };
}

export interface MediaDetailsResult {
  item: MediaItem;
  seasons: SeasonInfo[];
}

export async function fetchMediaDetails(
  item: MediaItem,
  signal?: AbortSignal
): Promise<MediaDetailsResult> {

  // Cinemeta details & episodes for Movies and TV Series keyed by IMDb ID
  if (item.imdbId && /^tt\d{5,}$/.test(item.imdbId)) {
    const cinemetaType = item.type === 'tv' ? 'series' : 'movie';
    try {
      const res = await fetch(`${CINEMETA_BASE}/meta/${cinemetaType}/${item.imdbId}.json`, {
        signal,
      });
      if (res.ok) {
        const data = (await res.json()) as { meta?: CinemetaMeta };
        if (data.meta) {
          const mapped = mapCinemetaToMedia(data.meta, item.type);
          const merged: MediaItem = {
            ...item,
            ...mapped,
            tmdbId: item.tmdbId ?? mapped.tmdbId,
            poster: mapped.poster ?? item.poster,
            backdrop: mapped.backdrop ?? item.backdrop,
            overview:
              mapped.overview && mapped.overview !== 'No synopsis available yet.'
                ? mapped.overview
                : item.overview,
          };

          if (item.type === 'tv' && Array.isArray(data.meta.videos) && data.meta.videos.length > 0) {
            const seasonMap = new Map<number, EpisodeInfo[]>();
            for (const v of data.meta.videos) {
              const s = typeof v.season === 'number' ? v.season : 1;
              const e = typeof v.episode === 'number' ? v.episode : 1;
              if (s <= 0) continue; // skip specials
              const list = seasonMap.get(s) ?? [];
              list.push({
                id: v.id || `${merged.key}:${s}:${e}`,
                season: s,
                episode: e,
                title: v.title || v.name || `Episode ${e}`,
                overview: v.overview,
                thumbnail: v.thumbnail,
                released: v.released,
              });
              seasonMap.set(s, list);
            }
            const seasons: SeasonInfo[] = Array.from(seasonMap.entries())
              .sort(([a], [b]) => a - b)
              .map(([season, eps]) => ({
                season,
                episodes: eps.sort((a, b) => a.episode - b.episode),
              }));

            if (seasons.length > 0) {
              return { item: merged, seasons };
            }
          }

          return {
            item: merged,
            seasons: item.type === 'tv' ? buildFallbackSeasons(item) : [],
          };
        }
      }
    } catch {
      // Fallback to local metadata below
    }
  }

  return {
    item,
    seasons: item.type === 'tv' ? buildFallbackSeasons(item) : [],
  };
}

function buildFallbackSeasons(item: MediaItem): SeasonInfo[] {
  const seasonCount = Math.max(1, item.seasonCount ?? 1);
  const perSeason = Math.max(1, Math.min(24, Math.ceil((item.episodeCount ?? 10) / seasonCount)));
  return Array.from({ length: seasonCount }, (_, sIdx) => ({
    season: sIdx + 1,
    episodes: Array.from({ length: perSeason }, (_, eIdx) => ({
      id: `${item.key}:${sIdx + 1}:${eIdx + 1}`,
      season: sIdx + 1,
      episode: eIdx + 1,
      title: `Episode ${eIdx + 1}`,
    })),
  }));
}
