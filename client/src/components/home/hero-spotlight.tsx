'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  Check,
  Info,
  Radio,
  Sparkles,
  Star,
} from 'lucide-react';
import { api } from '@/lib/api';
import type { MediaTitle } from '@/components/titles/title-card';
import { cn } from '@/lib/utils';

export function HeroSpotlight({ items }: { items: MediaTitle[] }) {
  const featured = items.slice(0, 4);
  const [activeIndex, setActiveIndex] = useState(0);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (featured.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % featured.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [featured.length]);

  if (featured.length === 0) {
    return (
      <div className="mx-4 lg:mx-0 h-[490px] animate-pulse rounded-3xl border border-white/[0.07] bg-[#121216]" />
    );
  }

  const current = featured[activeIndex] || featured[0];
  const type = current.type === 'tv' ? 'tv' : 'movie';
  const key = `${type}-${current.tmdbId}`;
  const isSaved = !!savedIds[key];

  const handleToggleWatchlist = async () => {
    if (busy) return;
    const next = !isSaved;
    setSavedIds((prev) => ({ ...prev, [key]: next }));
    setBusy(true);
    try {
      if (next) {
        await api.post('/watchlist', {
          tmdbId: Number(current.tmdbId),
          type,
          status: 'want_to_watch',
        });
      } else {
        await api.delete(`/watchlist/${type}/${current.tmdbId}`);
      }
    } catch {
      setSavedIds((prev) => ({ ...prev, [key]: !next }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="relative mx-4 lg:mx-0 overflow-hidden rounded-3xl border border-white/[0.1] bg-[#111114] shadow-[0_24px_70px_rgba(0,0,0,0.75)]">
      {/* 🔧 HERO HEIGHT CONTROL: Fits full hero + buttons above fold without scrolling */}
      <div className="relative h-[calc(100vh-175px)] min-h-[450px] max-h-[535px] flex flex-col justify-end p-6 sm:p-8 lg:p-10">
        <AnimatePresence mode="sync">
          <motion.div
            key={current.backdropUrl || current.tmdbId}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 0.92, scale: 1 }} /* 🔧 BRIGHTNESS CONTROL (0.60 = darker, 1.0 = full bright) */
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-0 will-change-transform"
            style={{
              backgroundImage: current.backdropUrl
                ? `url("${current.backdropUrl}")`
                : undefined,
              backgroundSize: 'cover',
              backgroundPosition: 'center 15%', /* 🔧 IMAGE CROP CONTROL: 0% = top, 50% = center */
            }}
          />
        </AnimatePresence>

        {/* 🔧 DARK OVERLAY CONTROL: Lower /75 or /25 to make the photo even brighter */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09090B]/75 via-[#09090B]/25 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/85 via-transparent to-transparent" />

        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5A93B]/40 bg-[#E5A93B]/20 px-3 py-1 font-mono-meta text-[11px] uppercase tracking-wider text-[#E5A93B] backdrop-blur-md">
                <Sparkles className="h-3 w-3" /> Tonight&apos;s Spotlight
              </span>
              {Number(current.tmdbRating) > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-1 font-mono-meta text-xs font-semibold text-white backdrop-blur-md">
                  <Star className="h-3 w-3 fill-[#E5A93B] text-[#E5A93B]" />
                  {Number(current.tmdbRating).toFixed(1)}
                </span>
              )}
              {current.releaseYear && (
                <span className="font-mono-meta text-xs text-zinc-200 drop-shadow">
                  {current.releaseYear} • {type === 'tv' ? 'Series' : 'Feature Film'}
                </span>
              )}
            </div>

            <h1 className="font-serif-editorial text-3xl leading-[1.06] text-white drop-shadow-[0_3px_18px_rgba(0,0,0,0.85)] sm:text-5xl">
              {current.name}
            </h1>

            {current.synopsis && (
              <p className="line-clamp-2 max-w-xl text-sm leading-relaxed text-zinc-100 drop-shadow sm:text-base">
                {current.synopsis}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleToggleWatchlist}
                className={cn(
                  'inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all',
                  isSaved
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-[#E5A93B] text-[#09090B] shadow-lg shadow-[#E5A93B]/25 hover:bg-[#F2B84B]',
                )}
              >
                {isSaved ? (
                  <>
                    <Check className="h-4 w-4" /> In Watchlist
                  </>
                ) : (
                  <>
                    <Bookmark className="h-4 w-4" /> + Watchlist
                  </>
                )}
              </button>

              <Link
                href={`/rooms?hostTmdbId=${current.tmdbId}&type=${type}`}
                className="inline-flex items-center gap-2 rounded-full border border-[#E11D48]/50 bg-[#E11D48]/20 px-5 py-2.5 text-sm font-medium text-rose-100 backdrop-blur-md transition-colors hover:bg-[#E11D48]/30"
              >
                <Radio className="h-4 w-4 text-[#E11D48]" /> Host Watch Room
              </Link>

              <Link
                href={`/title/${type}/${current.tmdbId}`}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/40 px-5 py-2.5 text-sm font-medium text-white backdrop-blur-md transition-colors hover:border-white/40 hover:bg-black/60"
              >
                <Info className="h-4 w-4" /> Details & Reviews
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start lg:self-end">
            {featured.map((item, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={`${item.tmdbId}-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Spotlight ${item.name}`}
                  className={cn(
                    'group relative h-14 w-24 overflow-hidden rounded-xl border transition-all',
                    active
                      ? 'border-[#E5A93B] ring-2 ring-[#E5A93B]/35 scale-105'
                      : 'border-white/20 opacity-75 hover:opacity-100',
                  )}
                >
                  {item.backdropUrl ? (
                    <img
                      src={item.backdropUrl}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full bg-zinc-800" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}