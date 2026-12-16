'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Clapperboard,
  Compass,
  Film,
  Play,
  Users,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/auth-context';

const FALLBACK_POSTERS = [
  'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
  'https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg',
  'https://image.tmdb.org/t/p/w500/gKkl37BQuKTanygYQG1pyYgLVgf.jpg',
  'https://image.tmdb.org/t/p/w500/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg',
  'https://image.tmdb.org/t/p/w500/qhb1qOilapbapxWQn9jtRCMwXJF.jpg',
  'https://image.tmdb.org/t/p/w500/t6HIqrRAclMCA60NsSmeqe9RmNV.jpg',
  'https://image.tmdb.org/t/p/w500/A4j8S6moJS2zNtRR8oWF08gRnL5.jpg',
  'https://image.tmdb.org/t/p/w500/kDp1vUBnMpe8ak4rjgl3cLELqjU.jpg',
  'https://image.tmdb.org/t/p/w500/b0Ej6fnXAP8fK75hlyi2jKqdhHz.jpg',
  'https://image.tmdb.org/t/p/w500/rktDFPbfHfUbArZ6OOOKsXcv0Bm.jpg',
  'https://image.tmdb.org/t/p/w500/4m1Au3YkjqsxF8iwQy0fPYSxE0h.jpg',
  'https://image.tmdb.org/t/p/w500/fiVW06jE7z9YnO4trhaMEdclSiC.jpg',
];

export default function WelcomeIntroPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [posters, setPosters] = useState<string[]>(FALLBACK_POSTERS);

  useEffect(() => {
    if (!loading && user) {
      router.replace('/');
    }
  }, [loading, user, router]);

  useEffect(() => {
    let mounted = true;
    api
      .get('/titles/trending', { params: { type: 'all', window: 'week' } })
      .then((res) => {
        if (!mounted) return;
        const list = res.data?.results || [];
        const urls = list
          .map((item: any) => item.posterUrl)
          .filter(Boolean)
          .slice(0, 16);
        if (urls.length >= 8) {
          setPosters(urls);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const rows = [0, 1, 2, 3].map((rowIndex) => {
    const shifted = [
      ...posters.slice(rowIndex * 3),
      ...posters.slice(0, rowIndex * 3),
    ];
    return [...shifted, ...shifted];
  });

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#09090B] text-[#F4F4F6] selection:bg-[#E5A93B] selection:text-[#09090B]">
      {/* Minimal Brand Header (No Redundant Buttons) */}
      <header className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between border-b border-white/[0.06] bg-[#09090B]/55 px-5 py-4 backdrop-blur-xl sm:px-10">
        <Link href="/welcome" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#E5A93B] to-[#B87D1E] text-[#09090B] shadow-lg shadow-[#E5A93B]/25">
            <Clapperboard className="h-4 w-4 stroke-[2.3]" />
          </div>
          <span className="font-serif-editorial text-2xl tracking-tight text-white">
            Cine<span className="text-[#E5A93B]">Social</span>
          </span>
        </Link>
      </header>

      {/* Hero Section with Animated Angled 3D Poster Wall */}
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden pt-16">
        {/* 🔧 ADJUST POSTER BRIGHTNESS HERE: Change opacity-75 (e.g. opacity-60 to opacity-90) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col justify-center gap-5 overflow-hidden opacity-75"
        >
          <div className="-rotate-12 scale-125 space-y-5">
            {rows.map((rowPosters, rowIdx) => (
              <motion.div
                key={rowIdx}
                animate={{
                  x: rowIdx % 2 === 0 ? ['0%', '-35%'] : ['-35%', '0%'],
                }}
                transition={{
                  duration: 38 + rowIdx * 5,
                  repeat: Infinity,
                  repeatType: 'mirror',
                  ease: 'linear',
                }}
                className="flex gap-5 will-change-transform"
              >
                {rowPosters.map((src, idx) => (
                  <div
                    key={`${rowIdx}-${idx}`}
                    className="h-52 w-36 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-[#141418] shadow-2xl sm:h-64 sm:w-44"
                  >
                    <img
                      src={src}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </motion.div>
            ))}
          </div>
        </div>

        {/* 🔧 ADJUST OVERLAY DARKNESS HERE: Lower /55 or /70 if you want the edges even brighter */}
        <div className="pointer-events-none absolute inset-0 bg-[#09090B]/55" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B] via-transparent to-[#09090B]/70" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(9,9,11,0.72)_0%,rgba(9,9,11,0.25)_75%,rgba(9,9,11,0.65)_100%)]" />

        {/* Center Staggered Editorial Hero */}
        <div className="relative z-10 mx-auto max-w-4xl px-5 text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-[#E5A93B]/35 bg-[#121216]/90 px-4 py-1.5 font-mono-meta text-[11px] uppercase tracking-[0.2em] text-[#E5A93B] backdrop-blur-md"
          >
            <Film className="h-3.5 w-3.5" />
            Watch • Rate • Discuss With Friends
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif-editorial text-4xl leading-[1.08] tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)] sm:text-6xl md:text-7xl"
          >
            Every film deserves a{' '}
            <span className="italic text-[#E5A93B]">front-row</span>{' '}
            conversation.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.2 }}
            className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-zinc-200 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] sm:text-lg"
          >
            Discover global films and series tailored to your taste, build
            collaborative watchlists, follow what friends are rating, and host
            synchronized watch rooms.
          </motion.p>

          {/* Single Focused CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.3 }}
            className="mt-9 flex flex-col items-center justify-center"
          >
            <Link
              href="/register"
              className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-[#E5A93B] px-10 py-4 text-base font-semibold text-[#09090B] shadow-[0_0_40px_rgba(229,169,59,0.4)] transition-all hover:scale-[1.03] hover:bg-[#f0b74c]"
            >
              <span>Join Now</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>

            <p className="mt-5 text-xs text-zinc-300 drop-shadow">
              Already have a member pass?{' '}
              <Link
                href="/login"
                className="font-semibold text-[#E5A93B] hover:underline"
              >
                Sign in here
              </Link>
            </p>
          </motion.div>
        </div>
      </section>

      {/* Feature Highlights Strip */}
      <section className="relative z-10 mx-auto max-w-6xl px-5 pb-24">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              icon: Compass,
              title: 'Taste-Matched Discovery',
              desc: 'Filter thousands of titles by mood, country, language, and IMDb score—or let your taste profile curate tonight’s lineup.',
            },
            {
              icon: Users,
              title: 'Friends Feed & Film Clubs',
              desc: 'See real-time ratings and reel recommendations from friends, debate plot twists in spoiler-safe threads, and join niche clubs.',
            },
            {
              icon: Play,
              title: 'Live Watch Rooms & Showtimes',
              desc: 'Host synchronized screening rooms with live chat or check nearby cinema showtimes with your crew.',
            },
          ].map((feat, i) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="rounded-3xl border border-white/[0.08] bg-[#111114]/85 p-7 backdrop-blur-xl transition-colors hover:border-[#E5A93B]/35"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E5A93B]/25 bg-[#E5A93B]/10 text-[#E5A93B]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-serif-editorial text-2xl text-white">
                  {feat.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  {feat.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}