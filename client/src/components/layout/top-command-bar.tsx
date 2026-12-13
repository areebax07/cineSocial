'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Clock, Clapperboard, Search, Settings, X } from 'lucide-react';
import { useAuth } from '@/context/auth-context';
import { api } from '@/lib/api';
import { getAvatarUrl } from '@/lib/utils';

interface SearchSuggestion {
  tmdbId: number;
  type: 'movie' | 'tv';
  name: string;
  releaseYear?: number | string | null;
  posterUrl?: string | null;
}

const RECENT_KEY = 'cinesocial_recent_searches';

export function TopCommandBar() {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [searching, setSearching] = useState(false);

  const router = useRouter();
  const { user } = useAuth();
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      if (Array.isArray(saved)) setRecent(saved.slice(0, 5));
    } catch {
      // ignore storage error
    }
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Debounced live autocomplete suggestions
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setSearching(false);
      return;
    }

    let cancelled = false;
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const res = await api.get('/titles/search', {
          params: { q: trimmed, type: 'all', page: 1 },
        });
        if (cancelled) return;
        const raw = res.data?.results || [];
        setSuggestions(
          raw.slice(0, 6).map((item: any) => ({
            tmdbId: Number(item.tmdbId || item.id),
            type: item.type === 'tv' ? 'tv' : 'movie',
            name: item.name || item.title || 'Untitled',
            releaseYear: item.releaseYear,
            posterUrl: item.posterUrl || null,
          })),
        );
      } catch {
        if (!cancelled) setSuggestions([]);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 260);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const saveRecentSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    const next = [clean, ...recent.filter((r) => r.toLowerCase() !== clean.toLowerCase())].slice(0, 5);
    setRecent(next);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const removeRecent = (term: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const next = recent.filter((r) => r !== term);
    setRecent(next);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const submitSearch = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    saveRecentSearch(trimmed);
    setFocused(false);
    router.push(`/?q=${encodeURIComponent(trimmed)}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    submitSearch(query);
  };

  const showDropdown =
    focused && (query.trim().length >= 2 || recent.length > 0);

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between gap-4 border-b border-white/[0.06] bg-[#09090B]/85 px-4 py-3.5 backdrop-blur-xl lg:pl-24 lg:pr-8">
      {/* Editorial Brand Title */}
      <Link href="/" className="flex items-center gap-2.5 shrink-0">
        <span className="font-serif-editorial text-2xl tracking-tight text-white">
          Cine<span className="text-[#E5A93B]">Social</span>
        </span>
      </Link>

      {/* Glass Search Input + Live Autocomplete Dropdown */}
      <div ref={boxRef} className="relative flex-1 max-w-md hidden sm:block">
        <form onSubmit={handleSearch} className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={query}
            onFocus={() => setFocused(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setFocused(true);
            }}
            placeholder="Search films, series, directors..."
            className="w-full rounded-full border border-white/[0.08] bg-[#18181C]/90 py-2 pl-10 pr-9 text-sm text-white placeholder-zinc-500 outline-none transition-all focus:border-[#E5A93B]/50 focus:bg-[#18181C] focus:ring-2 focus:ring-[#E5A93B]/15"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSuggestions([]);
              }}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </form>

        {showDropdown && (
          <div className="absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-2xl border border-white/10 bg-[#141418]/98 shadow-[0_24px_60px_rgba(0,0,0,0.85)] backdrop-blur-xl">
            {query.trim().length >= 2 ? (
              <>
                <button
                  type="button"
                  onClick={() => submitSearch(query)}
                  className="flex w-full items-center justify-between border-b border-white/[0.06] px-4 py-2.5 text-left text-xs text-zinc-400 transition-colors hover:bg-white/[0.04] hover:text-[#E5A93B]"
                >
                  <span>
                    See all results for &ldquo;
                    <span className="font-medium text-white">{query.trim()}</span>
                    &rdquo;
                  </span>
                  <span className="font-mono-meta text-[10px]">ENTER ↵</span>
                </button>

                {searching ? (
                  <div className="px-4 py-5 text-center text-xs text-zinc-500">
                    Searching cinema catalog...
                  </div>
                ) : suggestions.length === 0 ? (
                  <div className="px-4 py-5 text-center text-xs text-zinc-500">
                    No instant matches found.
                  </div>
                ) : (
                  <div className="max-h-80 divide-y divide-white/[0.05] overflow-y-auto">
                    {suggestions.map((item) => (
                      <Link
                        key={`${item.type}-${item.tmdbId}`}
                        href={`/title/${item.type}/${item.tmdbId}`}
                        onClick={() => {
                          saveRecentSearch(item.name);
                          setFocused(false);
                        }}
                        className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-white/[0.06]"
                      >
                        {item.posterUrl ? (
                          <img
                            src={item.posterUrl}
                            alt={item.name}
                            className="h-12 w-8 shrink-0 rounded-md object-cover bg-zinc-800"
                          />
                        ) : (
                          <div className="flex h-12 w-8 shrink-0 items-center justify-center rounded-md bg-zinc-800 text-zinc-500">
                            <Clapperboard className="h-3.5 w-3.5" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-zinc-100">
                            {item.name}
                          </p>
                          <p className="text-xs text-zinc-400">
                            {item.type === 'tv' ? 'TV Show' : 'Movie'}
                            {item.releaseYear ? ` • ${item.releaseYear}` : ''}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </>
            ) : (
              recent.length > 0 && (
                <div className="py-1.5">
                  <div className="px-4 py-1.5 font-mono-meta text-[10px] uppercase tracking-wider text-zinc-500">
                    Recent Searches
                  </div>
                  {recent.map((term) => (
                    <div
                      key={term}
                      onClick={() => {
                        setQuery(term);
                        submitSearch(term);
                      }}
                      className="flex cursor-pointer items-center justify-between px-4 py-2 text-xs text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white"
                    >
                      <span className="flex items-center gap-2.5">
                        <Clock className="h-3.5 w-3.5 text-zinc-500" />
                        {term}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => removeRecent(term, e)}
                        className="text-zinc-500 hover:text-rose-400"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )
            )}
          </div>
        )}
      </div>

      {/* Right User Controls */}
      {user && (
        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/settings"
            title="Account & Privacy Settings"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-[#18181C]/80 text-zinc-400 transition-colors hover:border-white/20 hover:text-white"
          >
            <Settings className="h-4 w-4" />
          </Link>

          <Link
            href={`/profile/${user.id}`}
            className="flex items-center gap-2.5 rounded-full border border-white/[0.08] bg-[#18181C]/80 py-1 pl-1.5 pr-3.5 transition-colors hover:border-[#E5A93B]/40"
          >
            <div className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-[#E5A93B]/20 text-xs font-bold text-[#E5A93B]">
              {user.avatarUrl ? (
                <img
                  src={getAvatarUrl(user.avatarUrl) || ''}
                  alt={user.displayName}
                  className="h-full w-full object-cover"
                />
              ) : (
                user.displayName?.slice(0, 1).toUpperCase()
              )}
            </div>
            <span className="hidden md:inline text-xs font-medium text-zinc-200">
              {user.displayName}
            </span>
          </Link>
        </div>
      )}
    </header>
  );
}