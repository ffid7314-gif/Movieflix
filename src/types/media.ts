export type MediaType = 'movie' | 'tv';

export type StreamProviderId = 'beamcube' | 'bingeapi' | 'play4u';

export type IdPreference = 'imdb' | 'tmdb';

export interface EpisodeInfo {
  id: string;
  season: number;
  episode: number;
  title: string;
  overview?: string;
  thumbnail?: string;
  released?: string;
}

export interface SeasonInfo {
  season: number;
  episodes: EpisodeInfo[];
}

export interface MediaItem {
  /** Stable unique app key, e.g. "movie:tt15239678" or "tv:tt0903747" */
  key: string;
  type: MediaType;
  title: string;
  year: string;
  rating?: string;
  runtime?: string;
  genres: string[];
  overview: string;
  imdbId?: string;
  tmdbId?: string;
  poster?: string;
  posterFallbacks?: string[];
  backdrop?: string;
  cast?: string[];
  director?: string;
  episodeCount?: number;
  seasonCount?: number;
  status?: string;
}

export interface WatchHistoryEntry {
  item: MediaItem;
  season: number;
  episode: number;
  provider: StreamProviderId;
  idPref: IdPreference;
  watchedAt: number;
}
