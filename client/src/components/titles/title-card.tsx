'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Bookmark, Check, Clapperboard, Star } from 'lucide-react';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';

export interface MediaTitle {
  id?: string;
  tmdbId: number;
  type: 'movie' | 'tv';
  name: string;
  synopsis?: string;
  releaseYear?: number | string;
  posterUrl?: string | null;
  backdropUrl?: string | null;
  tmdbRating?: number;
  reason?: string;
}

export function TitleCard({
  item,
  initialSaved = false,
  className,
}: {
  item: MediaTitle;
  initialSaved?: boolean;
  className?: string;
}) {
  const [saved, setSaved] = useState(initialSaved);
  const [saving, setSaving] = useState(false);

  const type = item.type === 'tv' ? 'tv' : 'movie';
  const rating = Number(item.tmdbRating ?? 0);

  const handleToggleWatchlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (saving) return;

    const nextState = !saved;
    setSaved(nextState);
    setSaving(true);
    try {
      if (nextState) {
        await api.post('/watchlist', {
          tmdbId: Number(item.tmdbId),
          type,
          status: 'want_to_watch',
        });
      } else {
        await api.delete(`/watchlist/${type}/${item.tmdbId}`);
      }
    } catch {
      setSaved(!nextState);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Link
      href={`/title/${type}/${item.tmdbId}`}
      className={cn(
        'group relative flex flex-col rounded-2xl transition-transform duration-300 hover:-translate-y-1.5',
        className,
      )}
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-[#141418] shadow-lg transition-colors duration-300 group-hover:border-[#E5A93B]/60 group-hover:shadow-[0_14px_36px_rgba(229,169,59,0.16)]">
        {item.posterUrl ? (
          <img
            src={item.posterUrl}
            alt={item.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-b from-[#18181D] to-[#101014] p-4 text-center text-zinc-500">
            <Clapperboard className="h-8 w-8 text-[#E5A93B]/40" />
            <span className="text-xs font-medium text-zinc-400">
              {item.name}
            </span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/75 to-transparent" />

        {rating > 0 && (
          <div className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#09090B]/80 px-2 py-0.5 font-mono-meta text-[11px] font-semibold text-[#E5A93B] backdrop-blur-md">
            <Star className="h-2.5 w-2.5 fill-[#E5A93B]" />
            {rating.toFixed(1)}
          </div>
        )}

        <button
          type="button"
          onClick={handleToggleWatchlist}
          title={saved ? 'Saved in Watchlist' : 'Add to Watchlist'}
          className={cn(
            'absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-all',
            saved
              ? 'border-[#E5A93B] bg-[#E5A93B] text-[#09090B] shadow-md'
              : 'border-white/15 bg-[#09090B]/75 text-white opacity-90 hover:border-[#E5A93B] hover:text-[#E5A93B] sm:opacity-0 sm:group-hover:opacity-100',
          )}
        >
          {saved ? (
            <Check className="h-3.5 w-3.5 stroke-[2.5]" />
          ) : (
            <Bookmark className="h-3.5 w-3.5" />
          )}
        </button>

        <div className="pointer-events-none absolute bottom-2.5 left-2.5">
          <span className="rounded-md bg-[#09090B]/80 px-2 py-0.5 font-mono-meta text-[10px] uppercase tracking-wider text-zinc-300 backdrop-blur-md">
            {type === 'tv' ? 'Series' : 'Film'}
          </span>
        </div>
      </div>

      <div className="mt-2.5 space-y-0.5 px-0.5">
        <h3 className="truncate text-sm font-medium text-zinc-100 transition-colors group-hover:text-[#E5A93B]">
          {item.name}
        </h3>
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          {item.releaseYear && (
            <span className="font-mono-meta text-[11px]">
              {item.releaseYear}
            </span>
          )}
          {item.reason && (
            <span className="truncate text-[11px] text-[#E5A93B]/85">
              • {item.reason}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}