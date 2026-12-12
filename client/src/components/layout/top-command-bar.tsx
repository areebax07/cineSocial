'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, Settings, Sparkles } from 'lucide-react';
import { useAuth } from '@/context/auth-context';
import { getAvatarUrl } from '@/lib/utils';

export function TopCommandBar() {
  const [query, setQuery] = useState('');
  const router = useRouter();
  const { user } = useAuth();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(`/explore?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-white/[0.06] bg-[#09090B]/70 px-4 py-3.5 backdrop-blur-xl lg:pl-24 lg:pr-8">
      {/* Editorial Brand Title */}
      <Link href="/" className="flex items-center gap-2.5">
        <span className="font-serif-editorial text-2xl tracking-tight text-white">
          Cine<span className="text-[#E5A93B]">Social</span>
        </span>
        <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-[#E5A93B]/25 bg-[#E5A93B]/10 px-2 py-0.5 font-mono-meta text-[10px] uppercase tracking-wider text-[#E5A93B]">
          <Sparkles className="h-2.5 w-2.5" /> Screening Room
        </span>
      </Link>

      {/* Glass Search Input */}
      <form
        onSubmit={handleSearch}
        className="relative flex-1 max-w-md hidden sm:block"
      >
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search films, series, directors..."
          className="w-full rounded-full border border-white/[0.08] bg-[#18181C]/80 py-2 pl-10 pr-4 text-sm text-white placeholder-zinc-500 outline-none transition-all focus:border-[#E5A93B]/50 focus:bg-[#18181C] focus:ring-2 focus:ring-[#E5A93B]/15"
        />
      </form>

      {/* Right User Controls */}
      {user && (
        <div className="flex items-center gap-2.5">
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