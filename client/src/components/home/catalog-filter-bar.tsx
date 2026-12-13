'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Clapperboard,
  Film,
  Globe,
  Languages,
  Sparkles,
  Trophy,
  Tv,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export type CatalogTab = 'all' | 'movie' | 'tv' | 'top_imdb';

export interface CatalogFilters {
  tab: CatalogTab;
  genre: string;
  country: string;
  language: string;
}

const GENRES = [
  { id: '', label: 'All Genres' },
  { id: '28', label: 'Action' },
  { id: '12', label: 'Adventure' },
  { id: '16', label: 'Animation' },
  { id: '35', label: 'Comedy' },
  { id: '80', label: 'Crime' },
  { id: '99', label: 'Documentary' },
  { id: '18', label: 'Drama' },
  { id: '14', label: 'Fantasy' },
  { id: '27', label: 'Horror' },
  { id: '9648', label: 'Mystery' },
  { id: '10749', label: 'Romance' },
  { id: '878', label: 'Sci-Fi' },
  { id: '53', label: 'Thriller' },
];

const COUNTRIES = [
  { code: '', label: 'All Countries' },
  { code: 'US', label: 'United States' },
  { code: 'GB', label: 'United Kingdom' },
  { code: 'KR', label: 'South Korea' },
  { code: 'JP', label: 'Japan' },
  { code: 'IN', label: 'India' },
  { code: 'PK', label: 'Pakistan' },
  { code: 'FR', label: 'France' },
  { code: 'ES', label: 'Spain' },
  { code: 'DE', label: 'Germany' },
  { code: 'TR', label: 'Turkey' },
];

const LANGUAGES = [
  { code: '', label: 'All Languages' },
  { code: 'en', label: 'English' },
  { code: 'ko', label: 'Korean' },
  { code: 'ja', label: 'Japanese' },
  { code: 'hi', label: 'Hindi' },
  { code: 'ur', label: 'Urdu' },
  { code: 'es', label: 'Spanish' },
  { code: 'fr', label: 'French' },
  { code: 'de', label: 'German' },
  { code: 'tr', label: 'Turkish' },
];

export function CatalogFilterBar({
  filters,
  onChange,
}: {
  filters: CatalogFilters;
  onChange: (next: CatalogFilters) => void;
}) {
  const [openMenu, setOpenMenu] = useState<'genre' | 'country' | 'language' | null>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const tabs: { id: CatalogTab; label: string; icon: React.ElementType }[] = [
    { id: 'all', label: 'All', icon: Sparkles },
    { id: 'movie', label: 'Movies', icon: Film },
    { id: 'tv', label: 'TV Shows', icon: Tv },
    { id: 'top_imdb', label: 'Top IMDb', icon: Trophy },
  ];

  const activeGenreLabel =
    GENRES.find((g) => g.id === filters.genre)?.label || 'Genre';
  const activeCountryLabel =
    COUNTRIES.find((c) => c.code === filters.country)?.label || 'Country';
  const activeLangLabel =
    LANGUAGES.find((l) => l.code === filters.language)?.label || 'Language';

  const hasExtraFilters = Boolean(
    filters.genre || filters.country || filters.language,
  );

  return (
    <div
      ref={barRef}
      className="relative z-30 mx-4 lg:mx-0 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#111114]/90 px-3.5 py-2.5 backdrop-blur-md"
    >
      {/* Left: Primary Category Switcher */}
      <div className="flex flex-wrap items-center gap-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = filters.tab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange({ ...filters, tab: tab.id })}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all',
                active
                  ? 'bg-[#E5A93B] text-[#09090B] font-semibold shadow-sm shadow-[#E5A93B]/25'
                  : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white',
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Right: In-Page Genre, Country & Language Dropdowns */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === 'genre' ? null : 'genre')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors',
              filters.genre
                ? 'border-[#E5A93B]/60 bg-[#E5A93B]/15 text-[#E5A93B]'
                : 'border-white/10 bg-[#16161B] text-zinc-300 hover:border-white/25 hover:text-white',
            )}
          >
            <Clapperboard className="h-3.5 w-3.5" />
            <span>{filters.genre ? activeGenreLabel : 'Genre'}</span>
            <ChevronDown className="h-3 w-3 opacity-70" />
          </button>

          {openMenu === 'genre' && (
            <div className="absolute right-0 z-50 mt-2 grid w-64 grid-cols-2 gap-1 rounded-2xl border border-white/10 bg-[#141418] p-2 shadow-2xl">
              {GENRES.map((g) => (
                <button
                  key={g.id || 'all'}
                  type="button"
                  onClick={() => {
                    onChange({ ...filters, genre: g.id });
                    setOpenMenu(null);
                  }}
                  className={cn(
                    'rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors',
                    filters.genre === g.id
                      ? 'bg-[#E5A93B] font-semibold text-[#09090B]'
                      : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white',
                  )}
                >
                  {g.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === 'country' ? null : 'country')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors',
              filters.country
                ? 'border-[#E5A93B]/60 bg-[#E5A93B]/15 text-[#E5A93B]'
                : 'border-white/10 bg-[#16161B] text-zinc-300 hover:border-white/25 hover:text-white',
            )}
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{filters.country ? activeCountryLabel : 'Country'}</span>
            <ChevronDown className="h-3 w-3 opacity-70" />
          </button>

          {openMenu === 'country' && (
            <div className="absolute right-0 z-50 mt-2 grid w-64 grid-cols-2 gap-1 rounded-2xl border border-white/10 bg-[#141418] p-2 shadow-2xl">
              {COUNTRIES.map((c) => (
                <button
                  key={c.code || 'all'}
                  type="button"
                  onClick={() => {
                    onChange({ ...filters, country: c.code });
                    setOpenMenu(null);
                  }}
                  className={cn(
                    'rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors',
                    filters.country === c.code
                      ? 'bg-[#E5A93B] font-semibold text-[#09090B]'
                      : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white',
                  )}
                >
                  {c.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === 'language' ? null : 'language')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors',
              filters.language
                ? 'border-[#E5A93B]/60 bg-[#E5A93B]/15 text-[#E5A93B]'
                : 'border-white/10 bg-[#16161B] text-zinc-300 hover:border-white/25 hover:text-white',
            )}
          >
            <Languages className="h-3.5 w-3.5" />
            <span>{filters.language ? activeLangLabel : 'Language'}</span>
            <ChevronDown className="h-3 w-3 opacity-70" />
          </button>

          {openMenu === 'language' && (
            <div className="absolute right-0 z-50 mt-2 grid w-56 grid-cols-2 gap-1 rounded-2xl border border-white/10 bg-[#141418] p-2 shadow-2xl">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code || 'all'}
                  type="button"
                  onClick={() => {
                    onChange({ ...filters, language: l.code });
                    setOpenMenu(null);
                  }}
                  className={cn(
                    'rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors',
                    filters.language === l.code
                      ? 'bg-[#E5A93B] font-semibold text-[#09090B]'
                      : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white',
                  )}
                >
                  {l.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {(hasExtraFilters || filters.tab !== 'all') && (
          <button
            type="button"
            onClick={() =>
              onChange({ tab: 'all', genre: '', country: '', language: '' })
            }
            title="Clear all filters"
            className="inline-flex items-center gap-1 rounded-full border border-white/10 px-2.5 py-1.5 text-xs text-zinc-400 transition-colors hover:border-rose-500/40 hover:text-rose-300"
          >
            <X className="h-3 w-3" /> Reset
          </button>
        )}
      </div>
    </div>
  );
}