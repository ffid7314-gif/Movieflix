import type { IdPreference, MediaItem, StreamProviderId } from '../types/media';

export interface ProviderMeta {
  id: StreamProviderId;
  name: string;
  subtitle: string;
}

export const STREAM_PROVIDERS: ProviderMeta[] = [
  {
    id: 'beamcube',
    name: 'Server 1',
    subtitle: 'Movies & TV',
  },
  {
    id: 'bingeapi',
    name: 'Server 2',
    subtitle: 'Movies & TV',
  },
  {
    id: 'play4u',
    name: 'Server 3',
    subtitle: 'IMDb & TMDB',
  },
];

export function getProviderLabel(id: StreamProviderId): string {
  return STREAM_PROVIDERS.find((p) => p.id === id)?.name ?? 'Server 1';
}

export function resolvePreferredId(
  item: Pick<MediaItem, 'imdbId' | 'tmdbId'>,
  pref: IdPreference,
  overrideId?: string
): string | null {
  const trimmed = overrideId?.trim();
  if (trimmed) return trimmed;
  if (pref === 'imdb') {
    return item.imdbId?.trim() || item.tmdbId?.trim() || null;
  }
  return item.tmdbId?.trim() || item.imdbId?.trim() || null;
}

export function getAvailableProviders(item: MediaItem): ProviderMeta[] {
  const hasImdbOrTmdb = Boolean(item.imdbId || item.tmdbId);
  return hasImdbOrTmdb ? STREAM_PROVIDERS : [];
}

export function getDefaultProvider(): StreamProviderId {
  return 'beamcube';
}

export function buildStreamUrl(params: {
  provider: StreamProviderId;
  item: MediaItem;
  season: number;
  episode: number;
  idPref: IdPreference;
  overrideId?: string;
}): string | null {
  const { provider, item, season, episode, idPref, overrideId } = params;
  const safeSeason = Math.max(1, Math.floor(season) || 1);
  const safeEpisode = Math.max(1, Math.floor(episode) || 1);
  const mediaId = resolvePreferredId(item, idPref, overrideId);

  if (!mediaId) return null;

  if (provider === 'beamcube') {
    if (item.type === 'movie') {
      return `https://embed.beamcube.top/embed/movie/${encodeURIComponent(mediaId)}`;
    }
    return `https://embed.beamcube.top/embed/tv/${encodeURIComponent(mediaId)}/${safeSeason}/${safeEpisode}`;
  }

  if (provider === 'bingeapi') {
    if (item.type === 'movie') {
      return `https://bingeapi.st/embed/movie/${encodeURIComponent(mediaId)}`;
    }
    return `https://bingeapi.st/embed/tv/${encodeURIComponent(mediaId)}`;
  }

  if (provider === 'play4u') {
    const play4uId = /^\d+$/.test(mediaId) ? `tmdb-${mediaId}` : mediaId;
    return `https://play4u.org/watch/${encodeURIComponent(play4uId)}?embed=1`;
  }

  return null;
}
