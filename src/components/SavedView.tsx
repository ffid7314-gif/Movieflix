import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { MediaItem, WatchHistoryEntry } from '../types/media';
import { hapticImpact, hapticSelect } from '../lib/telegram';
import { getProviderLabel } from '../lib/providers';
import { MediaCard } from './MediaCard';

interface SavedViewProps {
  watchlist: MediaItem[];
  history: WatchHistoryEntry[];
  onSelectItem: (item: MediaItem) => void;
  onResumeEntry: (entry: WatchHistoryEntry) => void;
  onRemoveWatchlist: (key: string) => void;
  onClearHistory: () => void;
  onExplore: () => void;
}

export function SavedView({
  watchlist,
  history,
  onSelectItem,
  onResumeEntry,
  onRemoveWatchlist,
  onClearHistory,
  onExplore,
}: SavedViewProps) {
  const [tab, setTab] = useState<'watchlist' | 'history'>('watchlist');

  return (
    <div className="mx-auto w-full max-w-6xl pb-24 md:pb-12">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Library
          </h1>
          <p className="mt-1 text-[14px] text-[#a1a1aa]">
            Your saved watchlist and recent playback history stored on this device.
          </p>
        </div>

        {tab === 'history' && history.length > 0 && (
          <button
            type="button"
            onClick={() => {
              hapticImpact('light');
              onClearHistory();
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/10 bg-[#121215] px-3.5 text-[13px] font-medium text-[#d4d4d8] transition-colors hover:border-white/20 hover:text-white whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear history
          </button>
        )}
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Library sections"
        className="mb-6 inline-flex items-center gap-1 rounded-xl border border-white/[0.06] bg-[#121215] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'watchlist'}
          onClick={() => {
            hapticSelect();
            setTab('watchlist');
          }}
          className={`min-h-[40px] rounded-lg px-4 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
            tab === 'watchlist'
              ? 'bg-white text-[#09090b]'
              : 'text-[#a1a1aa] hover:text-white'
          }`}
        >
          Watchlist ({watchlist.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'history'}
          onClick={() => {
            hapticSelect();
            setTab('history');
          }}
          className={`min-h-[40px] rounded-lg px-4 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
            tab === 'history'
              ? 'bg-white text-[#09090b]'
              : 'text-[#a1a1aa] hover:text-white'
          }`}
        >
          History ({history.length})
        </button>
      </div>

      {tab === 'watchlist' ? (
        watchlist.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {watchlist.map((item) => (
              <div key={item.key} className="relative">
                <MediaCard item={item} onSelect={onSelectItem} />
                <button
                  type="button"
                  onClick={() => {
                    hapticImpact('light');
                    onRemoveWatchlist(item.key);
                  }}
                  aria-label={`Remove ${item.title} from watchlist`}
                  className="mt-1 text-[12px] text-[#71717a] transition-colors hover:text-[#f43f5e]"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/[0.08] bg-[#121215] px-6 py-14 text-center">
            <p className="font-display text-lg font-semibold text-white">
              Your watchlist is empty
            </p>
            <p className="mt-1.5 text-[13px] text-[#a1a1aa]">
              Save movies and TV series to find them quickly later.
            </p>
            <button
              type="button"
              onClick={onExplore}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#e11d48] px-5 text-[13px] font-semibold text-white transition-colors hover:bg-[#f43f5e]"
            >
              Browse catalog
            </button>
          </div>
        )
      ) : history.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {history.map((entry) => (
            <MediaCard
              key={entry.item.key}
              item={entry.item}
              onSelect={() => onResumeEntry(entry)}
              subtitleOverride={
                entry.item.type === 'movie'
                  ? `Played · ${getProviderLabel(entry.provider)}`
                  : `S${entry.season} E${entry.episode} · ${getProviderLabel(entry.provider)}`
              }
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-white/[0.08] bg-[#121215] px-6 py-14 text-center">
          <p className="font-display text-lg font-semibold text-white">
            No watch history yet
          </p>
          <p className="mt-1.5 text-[13px] text-[#a1a1aa]">
            Titles you open will appear here so you can resume in one tap.
          </p>
        </div>
      )}
    </div>
  );
}
