'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpDown,
  Check,
  Clock,
  Compass,
  Eye,
  Film,
  LayoutGrid,
  List,
  Loader2,
  Radio,
  Search,
  Sparkles,
  Star,
  Trash2,
  Tv,
  X,
} from 'lucide-react';
import { api } from '@/lib/api';

interface VaultItem {
  id: string;
  titleId: string;
  tmdbId: number;
  type: 'movie' | 'tv';
  name: string;
  posterUrl: string | null;
  backdropUrl: string | null;
  releaseYear: number | null;
  runtime: number | null;
  tmdbRating: number;
  status: 'want_to_watch' | 'seen';
  addedAt: string;
}

type StatusFilter = 'all' | 'want_to_watch' | 'seen';
type MediaFilter = 'all' | 'movie' | 'tv';
type SortOption = 'recent' | 'rating' | 'year' | 'title';
type ViewMode = 'gallery' | 'ledger';

function formatWatchTime(totalMinutes: number) {
  if (!totalMinutes || totalMinutes <= 0) return '0m';
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m}m`;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function formatShortRuntime(mins: number | null) {
  if (!mins || mins <= 0) return '—';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function normalizeEntry(raw: any): VaultItem | null {
  const title = raw?.title || raw;
  const titleId = raw?.titleId || title?.id;
  const tmdbId = Number(raw?.tmdbId || title?.tmdbId);

  if (!titleId || !tmdbId || Number.isNaN(tmdbId)) return null;

  const rawStatus = String(raw?.status || 'want_to_watch').toLowerCase();
  const status: 'want_to_watch' | 'seen' =
    rawStatus === 'seen' ? 'seen' : 'want_to_watch';

  const rawType = String(raw?.type || title?.type || 'movie').toLowerCase();
  const type: 'movie' | 'tv' = rawType === 'tv' ? 'tv' : 'movie';

  return {
    id: raw?.id || titleId,
    titleId,
    tmdbId,
    type,
    name: title?.name || title?.title || 'Untitled',
    posterUrl: title?.posterUrl || null,
    backdropUrl: title?.backdropUrl || title?.posterUrl || null,
    releaseYear: title?.releaseYear ?? null,
    runtime: title?.runtime ?? null,
    tmdbRating: Number(title?.tmdbRating ?? 0),
    status,
    addedAt: raw?.addedAt || raw?.createdAt || new Date().toISOString(),
  };
}

export default function WatchlistVaultPage() {
  const [items, setItems] = useState<VaultItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyIds, setBusyIds] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Controls
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [mediaFilter, setMediaFilter] = useState<MediaFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [viewMode, setViewMode] = useState<ViewMode>('gallery');
  const [searchQuery, setSearchQuery] = useState('');

  const showToast = useCallback(
    (type: 'success' | 'error', text: string) => {
      setToast({ type, text });
      setTimeout(() => {
        setToast((prev) => (prev?.text === text ? null : prev));
      }, 2400);
    },
    [],
  );

  const loadVault = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/watchlist', { params: { limit: 100 } });
      const payload = res.data;
      const rawList = Array.isArray(payload)
        ? payload
        : payload?.items || payload?.entries || payload?.data || [];

      const normalized = rawList
        .map(normalizeEntry)
        .filter((x: VaultItem | null): x is VaultItem => x !== null);

      setItems(normalized);
    } catch (err: any) {
      setError(
        err?.response?.data?.message || 'Could not load your screening vault.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVault();
  }, [loadVault]);

  const handleToggleStatus = async (item: VaultItem) => {
    if (busyIds[item.titleId]) return;
    const nextStatus: 'want_to_watch' | 'seen' =
      item.status === 'seen' ? 'want_to_watch' : 'seen';

    setBusyIds((prev) => ({ ...prev, [item.titleId]: true }));
    setItems((prev) =>
      prev.map((x) =>
        x.titleId === item.titleId ? { ...x, status: nextStatus } : x,
      ),
    );

    try {
      await api.patch(`/watchlist/${item.titleId}`, { status: nextStatus });
      showToast(
        'success',
        nextStatus === 'seen'
          ? `Marked "${item.name}" as screened`
          : `Moved "${item.name}" back to queue`,
      );
    } catch {
      setItems((prev) =>
        prev.map((x) =>
          x.titleId === item.titleId ? { ...x, status: item.status } : x,
        ),
      );
      showToast('error', 'Could not update status. Please try again.');
    } finally {
      setBusyIds((prev) => ({ ...prev, [item.titleId]: false }));
    }
  };

  const handleRemove = async (item: VaultItem) => {
    if (busyIds[item.titleId]) return;

    const snapshot = items;
    setBusyIds((prev) => ({ ...prev, [item.titleId]: true }));
    setItems((prev) => prev.filter((x) => x.titleId !== item.titleId));

    try {
      await api.delete(`/watchlist/${item.titleId}`);
      showToast('success', `Removed "${item.name}" from your vault`);
    } catch {
      setItems(snapshot);
      showToast('error', 'Could not remove title. Please try again.');
    } finally {
      setBusyIds((prev) => ({ ...prev, [item.titleId]: false }));
    }
  };

  const stats = useMemo(() => {
    const queued = items.filter((i) => i.status === 'want_to_watch');
    const seen = items.filter((i) => i.status === 'seen');
    const seenMinutes = seen.reduce((acc, i) => acc + (i.runtime || 0), 0);
    return {
      total: items.length,
      queuedCount: queued.length,
      seenCount: seen.length,
      watchTimeLabel: formatWatchTime(seenMinutes),
    };
  }, [items]);

  const heroItem = useMemo(() => {
    const queued = items.find(
      (i) => i.status === 'want_to_watch' && i.backdropUrl,
    );
    return queued || items.find((i) => i.backdropUrl) || null;
  }, [items]);

  const visibleItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return items
      .filter((item) => {
        if (statusFilter !== 'all' && item.status !== statusFilter)
          return false;
        if (mediaFilter !== 'all' && item.type !== mediaFilter) return false;
        if (q && !item.name.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return b.tmdbRating - a.tmdbRating;
        if (sortBy === 'year')
          return (b.releaseYear || 0) - (a.releaseYear || 0);
        if (sortBy === 'title') return a.name.localeCompare(b.name);
        return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
      });
  }, [items, statusFilter, mediaFilter, sortBy, searchQuery]);

  if (loading) {
    return (
      <div className="flex min-h-[75vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-9 w-9 animate-spin text-[#E5A93B]" />
        <p className="font-mono-meta text-xs uppercase tracking-[0.2em] text-zinc-400">
          Opening Watchlist…
        </p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen pb-16">
      {/* AMBIENT MOVING SPOTLIGHT BACKDROP */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        {heroItem?.backdropUrl && (
          <img
            src={heroItem.backdropUrl}
            alt=""
            className="h-[65vh] w-full scale-105 object-cover object-center opacity-20 blur-2xl"
          />
        )}

        {/* Drifting Marquee Gold Spotlight */}
        <motion.div
          animate={{
            x: ['-10%', '22%', '-5%', '-10%'],
            y: ['-8%', '12%', '20%', '-8%'],
            scale: [1, 1.18, 0.96, 1],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -left-24 top-0 h-[420px] w-[420px] rounded-full bg-[#E5A93B]/[0.14] blur-[120px]"
        />

        {/* Drifting Cinema Rose Spotlight */}
        <motion.div
          animate={{
            x: ['12%', '-18%', '8%', '12%'],
            y: ['15%', '-6%', '18%', '15%'],
            scale: [1.05, 0.92, 1.14, 1.05],
          }}
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -right-24 top-1/4 h-[380px] w-[380px] rounded-full bg-[#E11D48]/[0.10] blur-[130px]"
        />

        <div className="absolute inset-0 bg-gradient-to-b from-[#09090B]/35 via-[#09090B]/80 to-[#09090B]" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl space-y-4 px-2 pt-2 sm:px-4">
        {/* COMPACT HORIZONTAL WATCHLIST HEADER */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="relative overflow-hidden rounded-2xl border border-white/[0.12] bg-[#111114]/75 px-5 py-3.5 backdrop-blur-xl sm:px-6"
        >
          <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-[#E5A93B]/10 blur-2xl" />

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
             <h1 className="font-serif-editorial text-2xl leading-tight text-[#E5A93B] sm:text-3xl">
  Your Watchlist
</h1>
              <p className="mt-0.5 text-xs text-zinc-400">
                Curate what&apos;s queued for tonight, track screened titles, and host watch rooms.
              </p>
            </div>

            {/* Compact Inline Stat Pills */}
            <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
              <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.1] bg-[#18181C]/80 px-3.5 py-2 backdrop-blur-md">
                <span className="font-mono-meta text-[10px] uppercase tracking-wider text-zinc-400">
                  Queued
                </span>
                <span className="font-serif-editorial text-lg leading-none text-[#E5A93B]">
                  {stats.queuedCount}
                </span>
              </div>

              <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.1] bg-[#18181C]/80 px-3.5 py-2 backdrop-blur-md">
                <span className="font-mono-meta text-[10px] uppercase tracking-wider text-zinc-400">
                  Seen
                </span>
                <span className="font-serif-editorial text-lg leading-none text-emerald-400">
                  {stats.seenCount}
                </span>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-white/[0.1] bg-[#18181C]/80 px-3.5 py-2 backdrop-blur-md">
                <Clock className="h-3.5 w-3.5 text-zinc-400" />
                <span className="font-serif-editorial text-lg leading-none text-white">
                  {stats.watchTimeLabel}
                </span>
              </div>
            </div>
          </div>
        </motion.section>

        {/* FLOATING CONTROL DOCK */}
        <section className="sticky top-3 z-30 rounded-2xl border border-white/[0.12] bg-[#111114]/85 p-2.5 shadow-2xl backdrop-blur-xl">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            {/* Status Pill Switcher */}
            <div className="flex flex-wrap items-center gap-1">
              {(
                [
                  { id: 'all', label: `All (${stats.total})` },
                  {
                    id: 'want_to_watch',
                    label: `Want to Watch (${stats.queuedCount})`,
                  },
                  { id: 'seen', label: `Seen (${stats.seenCount})` },
                ] as const
              ).map((tab) => {
                const active = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`relative rounded-xl px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'text-[#09090B]'
                        : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="vaultStatusPill"
                        className="absolute inset-0 rounded-xl bg-[#E5A93B]"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 32,
                        }}
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Search + Filters + View Mode */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[160px] flex-1 sm:flex-none">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter vault..."
                  className="w-full rounded-xl border border-white/[0.08] bg-[#18181C] py-1.5 pl-8 pr-7 text-xs text-white placeholder-zinc-500 outline-none focus:border-[#E5A93B]/60 sm:w-44"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Media Type Toggle */}
              <div className="flex items-center rounded-xl border border-white/[0.08] bg-[#18181C] p-0.5">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'movie', label: 'Films' },
                    { id: 'tv', label: 'Series' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMediaFilter(m.id)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      mediaFilter === m.id
                        ? 'bg-white/15 text-white'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {/* Sort Select */}
              <div className="relative flex items-center">
                <ArrowUpDown className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-zinc-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="rounded-xl border border-white/[0.08] bg-[#18181C] py-1.5 pl-8 pr-3 text-xs text-zinc-200 outline-none focus:border-[#E5A93B]/60"
                >
                  <option value="recent">Recently Added</option>
                  <option value="rating">Highest Rated</option>
                  <option value="year">Release Year</option>
                  <option value="title">Title A–Z</option>
                </select>
              </div>

              {/* Gallery vs Ledger View Toggle */}
              <div className="flex items-center rounded-xl border border-white/[0.08] bg-[#18181C] p-0.5">
                <button
                  type="button"
                  title="Gallery Shelf"
                  onClick={() => setViewMode('gallery')}
                  className={`rounded-lg p-1.5 transition-colors ${
                    viewMode === 'gallery'
                      ? 'bg-[#E5A93B]/20 text-[#E5A93B]'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Film-Ledger List"
                  onClick={() => setViewMode('ledger')}
                  className={`rounded-lg p-1.5 transition-colors ${
                    viewMode === 'ledger'
                      ? 'bg-[#E5A93B]/20 text-[#E5A93B]'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ERROR STATE */}
        {error && (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-center text-sm text-rose-200">
            {error}
          </div>
        )}

        {/* EMPTY STATE */}
        {visibleItems.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-dashed border-white/15 bg-[#111114]/70 px-6 py-16 text-center backdrop-blur-md"
          >
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E5A93B]/30 bg-[#E5A93B]/10 text-[#E5A93B]">
              <Sparkles className="h-6 w-6" />
            </div>
            <h2 className="font-serif-editorial text-3xl text-white">
              {items.length === 0
                ? 'Your Watchlist is Empty'
                : 'No Titles Match Your Filter'}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-zinc-400">
              {items.length === 0
                ? 'Explore trending films and series, then tap “Want to Watch” to queue your next movie night.'
                : 'Try switching tabs, clearing your search query, or changing the media filter.'}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter('all');
                    setMediaFilter('all');
                    setSearchQuery('');
                  }}
                  className="rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:border-white/40"
                >
                  Reset Filters
                </button>
              )}
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full bg-[#E5A93B] px-6 py-2.5 text-xs font-semibold text-[#09090B] transition-colors hover:bg-[#f0b74c]"
              >
                <Compass className="h-4 w-4" />
                <span>Discover Titles</span>
              </Link>
            </div>
          </motion.div>
        ) : viewMode === 'gallery' ? (
          /* GALLERY SHELF VIEW */
          <motion.div
            layout
            className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
          >
            <AnimatePresence mode="popLayout">
              {visibleItems.map((item) => {
                const isSeen = item.status === 'seen';
                const isBusy = !!busyIds[item.titleId];
                return (
                  <motion.div
                    layout
                    key={item.titleId}
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.2 }}
                    className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#111114]/85 backdrop-blur-md transition-all hover:-translate-y-1 hover:border-[#E5A93B]/50 hover:shadow-[0_18px_40px_rgba(0,0,0,0.65)]"
                  >
                    <Link
                      href={`/title/${item.type}/${item.tmdbId}`}
                      className="relative aspect-[2/3] w-full overflow-hidden bg-[#18181C]"
                    >
                      {item.posterUrl ? (
                        <img
                          src={item.posterUrl}
                          alt={item.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-zinc-600">
                          <Film className="h-10 w-10" />
                        </div>
                      )}

                      {/* Status Ribbon */}
                      <span
                        className={`absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono-meta text-[9px] font-semibold uppercase tracking-wider backdrop-blur-md ${
                          isSeen
                            ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                            : 'border-[#E5A93B]/50 bg-[#09090B]/75 text-[#E5A93B]'
                        }`}
                      >
                        {isSeen ? (
                          <>
                            <Check className="h-2.5 w-2.5" />
                            Seen
                          </>
                        ) : (
                          'Queued'
                        )}
                      </span>

                      {item.tmdbRating > 0 && (
                        <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-lg bg-[#09090B]/80 px-1.5 py-0.5 font-mono-meta text-[10px] font-semibold text-[#E5A93B] backdrop-blur-md">
                          <Star className="h-2.5 w-2.5 fill-current" />
                          {item.tmdbRating.toFixed(1)}
                        </span>
                      )}

                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#09090B] via-[#09090B]/60 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                    </Link>

                    {/* Floating Quick Action Bar */}
                    <div className="absolute inset-x-2 bottom-[66px] flex items-center justify-center gap-1.5 opacity-0 transition-all duration-200 group-hover:opacity-100">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleStatus(item)}
                        title={isSeen ? 'Move to Want to Watch' : 'Mark Seen'}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-colors ${
                          isSeen
                            ? 'border-[#E5A93B]/60 bg-[#09090B]/85 text-[#E5A93B] hover:bg-[#E5A93B] hover:text-[#09090B]'
                            : 'border-emerald-400/60 bg-[#09090B]/85 text-emerald-300 hover:bg-emerald-500 hover:text-[#09090B]'
                        }`}
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>

                      <Link
                        href={`/rooms?hostTmdbId=${item.tmdbId}&type=${item.type}`}
                        title="Host Watch Room"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E11D48]/60 bg-[#09090B]/85 text-[#E11D48] backdrop-blur-md transition-colors hover:bg-[#E11D48] hover:text-white"
                      >
                        <Radio className="h-3.5 w-3.5" />
                      </Link>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleRemove(item)}
                        title="Remove from Vault"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-[#09090B]/85 text-zinc-300 backdrop-blur-md transition-colors hover:border-rose-500/60 hover:bg-rose-500/20 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Metadata Footer */}
                    <div className="p-3">
                      <Link
                        href={`/title/${item.type}/${item.tmdbId}`}
                        className="block truncate text-xs font-semibold text-white transition-colors hover:text-[#E5A93B]"
                      >
                        {item.name}
                      </Link>
                      <div className="mt-1 flex items-center justify-between font-mono-meta text-[10px] text-zinc-400">
                        <span className="inline-flex items-center gap-1 uppercase">
                          {item.type === 'tv' ? (
                            <Tv className="h-2.5 w-2.5" />
                          ) : (
                            <Film className="h-2.5 w-2.5" />
                          )}
                          {item.releaseYear || '—'}
                        </span>
                        <span>{formatShortRuntime(item.runtime)}</span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        ) : (
          /* FILM-LEDGER LIST VIEW */
          <div className="overflow-hidden rounded-3xl border border-white/[0.12] bg-[#111114]/80 backdrop-blur-xl">
            <div className="hidden grid-cols-12 items-center border-b border-white/[0.08] px-5 py-3 font-mono-meta text-[10px] uppercase tracking-[0.16em] text-zinc-400 sm:grid">
              <div className="col-span-1">#</div>
              <div className="col-span-5">Title</div>
              <div className="col-span-1 text-center">Year</div>
              <div className="col-span-1 text-center">Time</div>
              <div className="col-span-1 text-center">Score</div>
              <div className="col-span-3 text-right">Actions</div>
            </div>

            <div className="divide-y divide-white/[0.06]">
              <AnimatePresence mode="popLayout">
                {visibleItems.map((item, idx) => {
                  const isSeen = item.status === 'seen';
                  const isBusy = !!busyIds[item.titleId];
                  const indexLabel = String(idx + 1).padStart(2, '0');

                  return (
                    <motion.div
                      layout
                      key={item.titleId}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, height: 0 }}
                      className="grid grid-cols-1 items-center gap-3 px-4 py-3.5 transition-colors hover:bg-white/[0.03] sm:grid-cols-12 sm:px-5"
                    >
                      <div className="hidden font-mono-meta text-xs text-zinc-500 sm:col-span-1 sm:block">
                        {indexLabel}
                      </div>

                      <div className="flex items-center gap-3 sm:col-span-5">
                        <Link
                          href={`/title/${item.type}/${item.tmdbId}`}
                          className="h-14 w-10 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#18181C]"
                        >
                          {item.posterUrl ? (
                            <img
                              src={item.posterUrl}
                              alt={item.name}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-zinc-600">
                              <Film className="h-4 w-4" />
                            </div>
                          )}
                        </Link>
                        <div className="min-w-0">
                          <Link
                            href={`/title/${item.type}/${item.tmdbId}`}
                            className="block truncate text-sm font-semibold text-white hover:text-[#E5A93B]"
                          >
                            {item.name}
                          </Link>
                          <div className="mt-0.5 flex items-center gap-2 font-mono-meta text-[10px] text-zinc-400">
                            <span className="uppercase">
                              {item.type === 'tv' ? 'Series' : 'Film'}
                            </span>
                            <span
                              className={
                                isSeen ? 'text-emerald-400' : 'text-[#E5A93B]'
                              }
                            >
                              • {isSeen ? 'Seen' : 'Want to Watch'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="hidden text-center font-mono-meta text-xs text-zinc-300 sm:col-span-1 sm:block">
                        {item.releaseYear || '—'}
                      </div>

                      <div className="hidden text-center font-mono-meta text-xs text-zinc-400 sm:col-span-1 sm:block">
                        {formatShortRuntime(item.runtime)}
                      </div>

                      <div className="hidden items-center justify-center gap-1 font-mono-meta text-xs text-[#E5A93B] sm:col-span-1 sm:flex">
                        {item.tmdbRating > 0 ? (
                          <>
                            <Star className="h-3 w-3 fill-current" />
                            {item.tmdbRating.toFixed(1)}
                          </>
                        ) : (
                          <span className="text-zinc-500">—</span>
                        )}
                      </div>

                      <div className="flex items-center justify-end gap-2 sm:col-span-3">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleStatus(item)}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium transition-colors ${
                            isSeen
                              ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                              : 'border-white/15 bg-white/[0.04] text-zinc-200 hover:border-[#E5A93B]/60 hover:text-[#E5A93B]'
                          }`}
                        >
                          <Eye className="h-3 w-3" />
                          <span>{isSeen ? 'Seen' : 'Mark Seen'}</span>
                        </button>

                        <Link
                          href={`/rooms?hostTmdbId=${item.tmdbId}&type=${item.type}`}
                          title="Host Watch Room"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E11D48]/40 bg-[#E11D48]/10 text-[#E11D48] transition-colors hover:bg-[#E11D48]/25"
                        >
                          <Radio className="h-3.5 w-3.5" />
                        </Link>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleRemove(item)}
                          title="Remove from Vault"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-zinc-400 transition-colors hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>

      {/* TOAST FEEDBACK */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className={`fixed bottom-6 right-6 z-50 rounded-2xl border px-4 py-2.5 text-xs font-medium shadow-2xl backdrop-blur-xl ${
              toast.type === 'success'
                ? 'border-emerald-400/40 bg-[#111114]/95 text-emerald-300'
                : 'border-rose-400/40 bg-[#111114]/95 text-rose-300'
            }`}
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}