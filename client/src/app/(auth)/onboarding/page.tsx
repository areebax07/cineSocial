'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Clapperboard, Loader2, Sparkles } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/auth-context';
import { AmbientBackdrop } from '@/components/layout/ambient-backdrop';
import { cn } from '@/lib/utils';

const GENRE_OPTIONS = [
  'Sci-Fi',
  'Thriller',
  'Drama',
  'Crime',
  'Mystery',
  'Horror',
  'Comedy',
  'Animation',
  'Romance',
  'Action',
  'Documentary',
  'Fantasy',
];

const MOOD_OPTIONS = [
  'Mind-Bending',
  'Slow-Burn',
  'Late-Night',
  'Dark & Gritty',
  'Heartwarming',
  'Visual Masterpiece',
  'Plot Twist',
  'Adrenaline Rush',
];

export default function OnboardingTasteQuizPage() {
  const { user, refreshUser } = useAuth();
  const router = useRouter();

  const [selectedGenres, setSelectedGenres] = useState<string[]>(
    user?.favouriteGenres?.length ? user.favouriteGenres : ['Sci-Fi', 'Thriller'],
  );
  const [selectedMoods, setSelectedMoods] = useState<string[]>(
    user?.moodTags?.length ? user.moodTags : ['Mind-Bending'],
  );
  const [saving, setSaving] = useState(false);

  const toggleItem = (
    list: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>,
    value: string,
  ) => {
    setList((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value],
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.patch('/users/me/taste-quiz', {
        favouriteGenres: selectedGenres,
        moodTags: selectedMoods,
      });
      await refreshUser();
      router.push('/');
    } catch {
      router.push('/');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#09090B] text-[#F4F4F6] flex items-center justify-center px-4 py-12">
      <AmbientBackdrop />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-2xl rounded-3xl border border-white/[0.08] bg-[#111114]/85 p-8 sm:p-10 backdrop-blur-xl shadow-2xl"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E5A93B] text-[#09090B]">
              <Clapperboard className="h-4 w-4" />
            </div>
            <span className="font-mono-meta text-xs uppercase tracking-widest text-[#E5A93B]">
              Calibrate Your Palette
            </span>
          </div>

          <button
            onClick={() => router.push('/')}
            className="text-xs text-zinc-500 hover:text-zinc-300"
          >
            Skip for now
          </button>
        </div>

        <h1 className="font-serif-editorial text-4xl sm:text-5xl text-white">
          What kind of cinema moves you?
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Pick at least 2 genres and moods so our recommendation engine can
          curate your personal home rails.
        </p>

        {/* Genres */}
        <div className="mt-8">
          <h2 className="mb-3 flex items-center gap-2 font-mono-meta text-xs uppercase tracking-wider text-zinc-400">
            <Sparkles className="h-3.5 w-3.5 text-[#E5A93B]" /> Favourite Genres
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {GENRE_OPTIONS.map((genre) => {
              const active = selectedGenres.includes(genre);
              return (
                <motion.button
                  key={genre}
                  whileTap={{ scale: 0.94 }}
                  type="button"
                  onClick={() =>
                    toggleItem(selectedGenres, setSelectedGenres, genre)
                  }
                  className={cn(
                    'flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition-all',
                    active
                      ? 'border-[#E5A93B] bg-[#E5A93B] text-[#09090B] shadow-md shadow-[#E5A93B]/25'
                      : 'border-white/[0.08] bg-[#18181C] text-zinc-300 hover:border-white/25',
                  )}
                >
                  {active && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                  {genre}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Moods */}
        <div className="mt-8">
          <h2 className="mb-3 font-mono-meta text-xs uppercase tracking-wider text-zinc-400">
            Atmosphere & Mood
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {MOOD_OPTIONS.map((mood) => {
              const active = selectedMoods.includes(mood);
              return (
                <motion.button
                  key={mood}
                  whileTap={{ scale: 0.94 }}
                  type="button"
                  onClick={() => toggleItem(selectedMoods, setSelectedMoods, mood)}
                  className={cn(
                    'flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition-all',
                    active
                      ? 'border-[#E11D48] bg-[#E11D48]/20 text-rose-200 shadow-md shadow-[#E11D48]/15'
                      : 'border-white/[0.08] bg-[#18181C] text-zinc-300 hover:border-white/25',
                  )}
                >
                  {active && <Check className="h-3.5 w-3.5 text-rose-400" />}
                  {mood}
                </motion.button>
              );
            })}
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSave}
          disabled={saving || selectedGenres.length === 0}
          className="mt-9 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#E5A93B] py-3.5 text-sm font-semibold text-[#09090B] shadow-lg shadow-[#E5A93B]/25 transition-colors hover:bg-[#f0b74c] disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              Save & Launch My Screening Room <ArrowRight className="h-4 w-4" />
            </>
          )}
        </motion.button>
      </motion.div>
    </div>
  );
}