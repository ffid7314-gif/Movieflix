import type { MediaItem, StreamProviderId, WatchHistoryEntry } from '../types/media';

const WATCHLIST_KEY = 'reeldrop_watchlist_v1';
const HISTORY_KEY = 'reeldrop_history_v1';
const WATCHED_EPS_KEY = 'reeldrop_watched_eps_v1';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function loadWatchlist(): MediaItem[] {
  const list = readJson<MediaItem[]>(WATCHLIST_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function saveWatchlist(list: MediaItem[]): void {
  writeJson(WATCHLIST_KEY, list);
}

export function loadHistory(): WatchHistoryEntry[] {
  const list = readJson<WatchHistoryEntry[]>(HISTORY_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function saveHistory(list: WatchHistoryEntry[]): void {
  writeJson(HISTORY_KEY, list.slice(0, 30));
}

export function recordWatchEntry(
  history: WatchHistoryEntry[],
  item: MediaItem,
  season: number,
  episode: number,
  provider: StreamProviderId,
  idPref: 'imdb' | 'tmdb'
): WatchHistoryEntry[] {
  const next: WatchHistoryEntry = {
    item,
    season,
    episode,
    provider,
    idPref,
    watchedAt: Date.now(),
  };
  const filtered = history.filter((entry) => entry.item.key !== item.key);
  const updated = [next, ...filtered].slice(0, 30);
  saveHistory(updated);
  return updated;
}

export function loadWatchedEpisodes(): Record<string, string[]> {
  return readJson<Record<string, string[]>>(WATCHED_EPS_KEY, {});
}

export function markEpisodeWatched(
  map: Record<string, string[]>,
  mediaKey: string,
  season: number,
  episode: number
): Record<string, string[]> {
  const code = `S${season}E${episode}`;
  const existing = map[mediaKey] ?? [];
  if (existing.includes(code)) return map;
  const updated = {
    ...map,
    [mediaKey]: [...existing, code],
  };
  writeJson(WATCHED_EPS_KEY, updated);
  return updated;
}
