'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Clapperboard, Film, Play, Sparkles, Star, Ticket } from 'lucide-react';
import { api } from '@/lib/api';
import { AmbientBackdrop } from '@/components/layout/ambient-backdrop';
import {
  CinemaReelBackdrop,
  CornerCinemaCamera,
} from '@/components/auth/cinema-reel-backdrop';
import { cn } from '@/lib/utils';

interface TrendingReel {
  id: number;
  title: string;
  year: string;
  tagline: string;
  rating: string;
  backdropUrl: string;
}

const FALLBACK_REELS: TrendingReel[] = [
  {
    id: 693134,
    title: 'Dune: Part Two',
    year: '2024',
    tagline: 'Trending Now • Sci-Fi Adventure',
    rating: '8.3',
    backdropUrl: 'https://image.tmdb.org/t/p/original/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg',
  },
  {
    id: 872585,
    title: 'Oppenheimer',
    year: '2023',
    tagline: 'Trending Now • Biographical Drama',
    rating: '8.1',
    backdropUrl: 'https://image.tmdb.org/t/p/original/fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg',
  },
  {
    id: 157336,
    title: 'Interstellar',
    year: '2014',
    tagline: 'Trending Now • Space Odyssey',
    rating: '8.4',
    backdropUrl: 'https://image.tmdb.org/t/p/original/rAiYTfKGqDCRIIqo664sY9XZIvQ.jpg',
  },
];

export function CinemaAuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const [reels, setReels] = useState<TrendingReel[]>(FALLBACK_REELS);
  const [activeIndex, setActiveIndex] = useState(0);

  // Fetch live trending movies from backend (/api/titles/trending)
 // Fetch live trending movies from backend (/api/titles/trending)
  useEffect(() => {
    let mounted = true;
    api
      .get('/titles/trending')
      .then(({ data }) => {
        const list = Array.isArray(data) ? data : data?.results || [];
        const mapped: TrendingReel[] = list
          .filter((m: any) => m.backdropUrl || m.backdropPath || m.backdrop_path)
          .slice(0, 3)
          .map((m: any) => {
            const rawBackdrop = m.backdropUrl || m.backdropPath || m.backdrop_path;
            const backdropUrl = rawBackdrop.startsWith('http')
              ? rawBackdrop
              : `https://image.tmdb.org/t/p/original${rawBackdrop}`;
            const year =
              m.releaseYear ||
              (m.releaseDate || m.release_date || '').slice(0, 4) ||
              '2026';
            const vote = Number(m.tmdbRating ?? m.voteAverage ?? m.vote_average ?? 8.0);
            return {
              id: m.tmdbId || m.id,
              title: m.name || m.title || 'Featured Screening',
              year: String(year),
              tagline: `Trending Today • ${m.type === 'tv' ? 'Series' : 'Movie'}`,
              rating: vote > 0 ? vote.toFixed(1) : '8.2',
              backdropUrl,
            };
          });

        if (mounted && mapped.length > 0) {
          setReels(mapped);
        }
      })
      .catch(() => {
        // Keep verified fallback reels silently if backend is offline
      });

    return () => {
      mounted = false;
    };
  }, []);

  // Auto-cycle active trending backdrop every 6 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % reels.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [reels.length]);

  const activeReel = reels[activeIndex] || reels[0];

  return (
    <div className="relative min-h-screen bg-[#09090B] text-[#F4F4F6] flex flex-col lg:flex-row overflow-hidden">
      <AmbientBackdrop />

      {/* Left Editorial Cinema Panel */}
      <div className="relative hidden lg:flex lg:w-[49%] flex-col justify-between border-r border-white/[0.08] bg-[#0D0D10] p-12 overflow-hidden">
        {/* Cross-fading Live Trending Movie Backdrop */}
        <AnimatePresence mode="sync">
          <motion.div
            key={activeReel.backdropUrl}
            initial={{ opacity: 0, scale: 1.07 }}
            animate={{ opacity: 0.44, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-0 will-change-transform"
            style={{
              backgroundImage: `url("${activeReel.backdropUrl}")`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />
        </AnimatePresence>

        {/* Prominent Projector Light Beam Sweep */}
        <motion.div
          animate={{
            opacity: [0.35, 0.65, 0.35],
            rotate: [-18, -14, -18],
          }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -left-24 -top-28 h-[540px] w-[420px] origin-top-left bg-gradient-to-b from-[#E5A93B]/35 via-[#E5A93B]/10 to-transparent blur-3xl will-change-transform"
        />

        {/* Cinema Vignette Gradient */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/65 to-[#09090B]/40" />

        {/* Top Brand Mark */}
        <div className="relative z-10 flex items-center justify-between">
          <Link href="/login" className="flex items-center gap-3 group">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E5A93B] to-[#B87D1E] text-[#09090B] shadow-lg shadow-[#E5A93B]/30 transition-transform duration-300 group-hover:scale-105">
              <Clapperboard className="h-5 w-5 stroke-[2.2]" />
            </div>
            <span className="font-serif-editorial text-3xl tracking-tight text-white">
              Cine<span className="text-[#E5A93B]">Social</span>
            </span>
          </Link>

          {/* <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5A93B]/35 bg-[#E5A93B]/15 px-3.5 py-1.5 font-mono-meta text-[11px] uppercase tracking-wider text-[#E5A93B] backdrop-blur-md">
            <Sparkles className="h-3 w-3" /> Private Screening Club
          </span> */}
        </div>

        {/* Center Editorial Headline & Interactive Live Trending Cards */}
        <div className="relative z-10 my-auto space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-4"
          >
            <p className="font-mono-meta text-xs uppercase tracking-[0.22em] text-[#E5A93B]">
              Curated Cinema & Watch Parties
            </p>
            <h2 className="font-serif-editorial text-5xl leading-[1.08] text-white">
              Every great film deserves a{' '}
              <span className="italic text-[#E5A93B]">second screen</span> with
              friends.
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-zinc-300">
              Track your watchlist, write 5-star critiques, join film clubs,
              and jump into live watch rooms—all in one nocturnal screening
              space.
            </p>
          </motion.div>

          {/* Interactive Trending Film Selector Cards */}
          <div className="space-y-3 max-w-md">
            {reels.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <motion.button
                  key={`${item.id}-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    delay: 0.12 + idx * 0.1,
                    duration: 0.5,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ x: 6 }}
                  className={cn(
                    'relative w-full text-left overflow-hidden flex items-center justify-between rounded-2xl border px-4 py-3.5 backdrop-blur-md transition-all',
                    isSelected
                      ? 'border-[#E5A93B]/60 bg-[#18181C]/90 shadow-lg shadow-[#E5A93B]/10'
                      : 'border-white/[0.08] bg-[#141418]/70 hover:border-white/20',
                  )}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={cn(
                        'flex h-9 w-9 items-center justify-center rounded-xl transition-colors',
                        isSelected
                          ? 'bg-[#E5A93B] text-[#09090B]'
                          : 'bg-[#E5A93B]/15 text-[#E5A93B]',
                      )}
                    >
                      {isSelected ? (
                        <Play className="h-3.5 w-3.5 fill-current" />
                      ) : (
                        <Film className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">
                        {item.title}{' '}
                        <span className="font-mono-meta text-xs text-zinc-400">
                          ({item.year})
                        </span>
                      </p>
                      <p className="text-xs text-zinc-400">{item.tagline}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 rounded-full bg-[#E5A93B]/15 px-2.5 py-1 font-mono-meta text-xs font-semibold text-[#E5A93B]">
                    <Star className="h-3 w-3 fill-[#E5A93B]" />
                    {item.rating}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Authentic Production Footer */}
        <div className="relative z-10 flex items-center justify-between border-t border-white/[0.1] pt-5 text-xs text-zinc-400">
          <span>CineSocial © 2026 • Curated Cinema & Watch Rooms</span>
          <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[#E5A93B]/90">
            Now Screening
          </span>
        </div>
      </div>

      {/* Right Form Panel with Golden Projector + 35mm Film Ribbon + VIP Screening Pass Card */}
      <div className="relative flex flex-1 flex-col items-center justify-center px-6 py-12 sm:px-12 overflow-hidden">
        {/* Background Unspooling Golden Film Strip (z-0, never overlaps inputs) */}
        <CinemaReelBackdrop />

        {/* Mobile Brand Header */}
        <div className="relative z-10 mb-8 flex lg:hidden items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#E5A93B] text-[#09090B]">
            <Clapperboard className="h-5 w-5" />
          </div>
          <span className="font-serif-editorial text-3xl text-white">
            Cine<span className="text-[#E5A93B]">Social</span>
          </span>
        </div>

        {/* VIP Screening Pass Card (z-10) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full max-w-md rounded-3xl border border-[#E5A93B]/25 bg-[#111114]/92 p-8 backdrop-blur-2xl shadow-[0_28px_80px_rgba(0,0,0,0.78),0_0_40px_rgba(229,169,59,0.06)]"
        >
          {/* Full Golden Twin-Reel Camera perched on top-right corner */}
          <CornerCinemaCamera />

          {/* Cinema Ticket-Stub Side Notches */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-3 top-[104px] h-6 w-6 rounded-full border-r border-[#E5A93B]/25 bg-[#09090B]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-3 top-[104px] h-6 w-6 rounded-full border-l border-[#E5A93B]/25 bg-[#09090B]"
          />

          {/* Top Ticket Header with Crimson Live Dot */}
          <div className="mb-4 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 font-mono-meta text-[10px] uppercase tracking-[0.2em] text-[#E5A93B]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E11D48] animate-pulse" />
              Admit One • Screening Room
            </span>
            <span className="inline-flex items-center gap-1 font-mono-meta text-[10px] text-zinc-500">
              <Ticket className="h-3 w-3 text-[#E5A93B]/70" /> VIP-01
            </span>
          </div>

          {/* Title & Subtitle */}
          <div className="mb-5">
            <h1 className="font-serif-editorial text-4xl text-white">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-zinc-400">{subtitle}</p>
          </div>

          {/* Perforated Ticket Tear-Line Divider */}
          <div
            aria-hidden="true"
            className="mb-6 border-t border-dashed border-[#E5A93B]/25"
          />

          {/* Form Inputs & Submit Button */}
          {children}
        </motion.div>
      </div>
    </div>
  );
}