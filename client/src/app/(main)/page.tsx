'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Cpu,
  Film,
  Flame,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  Tv,
  X,
} from 'lucide-react';
import { api } from '@/lib/api';
import {
  CatalogFilterBar,
  type CatalogFilters,
} from '@/components/home/catalog-filter-bar';
import { HeroSpotlight } from '@/components/home/hero-spotlight';
import { TitleCard, type MediaTitle } from '@/components/titles/title-card';
import { cn } from '@/lib/utils';

function normalizeList(
  payload: any,
  fallbackType?: 'movie' | 'tv',
): MediaTitle[] {
  const list = Array.isArray(payload)
    ? payload
    : payload?.results || payload?.recommendations || payload?.items || [];

  return list.map((m: any) => ({
    id: m.id,
    tmdbId: Number(m.tmdbId || m.id),
    type: m.type === 'tv' || fallbackType === 'tv' ? 'tv' : 'movie',
    name: m.name || m.title || 'Untitled',
    synopsis: m.synopsis || m.overview || '',
    releaseYear:
      m.releaseYear ||
      (m.releaseDate || m.firstAirDate || '').slice(0, 4),
    posterUrl: m.posterUrl || null,
    backdropUrl: m.backdropUrl || null,
    tmdbRating: Number(m.tmdbRating ?? m.voteAverage ?? 0),
    reason: m.reason || m.matchReason || undefined,
  }));
}

function ScreeningRail({
  eyebrow,
  title,
  icon: Icon,
  items,
  loading,
}: {
  eyebrow: string;
  title: string;
  icon: React.ElementType;
  items: MediaTitle[];
  loading: boolean;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollByAmount = (direction: 'left' | 'right') => {
    if (!scrollerRef.current) return;
    const distance = scrollerRef.current.clientWidth * 0.78;
    scrollerRef.current.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  return (
    <section className="space-y-4 px-4 lg:px-0">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 font-mono-meta text-[11px] uppercase tracking-[0.2em] text-[#E5A93B]">
            <Icon className="h-3.5 w-3.5" />
            {eyebrow}
          </div>
          <h2 className="mt-1 font-serif-editorial text-2xl text-white sm:text-3xl">
            {title}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollByAmount('left')}
            aria-label="Scroll left"
            className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#141418] text-zinc-300 transition-colors hover:border-[#E5A93B]/50 hover:text-[#E5A93B]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount('right')}
            aria-label="Scroll right"
            className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#141418] text-zinc-300 transition-colors hover:border-[#E5A93B]/50 hover:text-[#E5A93B]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-[2/3] animate-pulse rounded-2xl border border-white/[0.06] bg-[#141418]"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#121216] p-6 text-sm text-zinc-400">
          No screenings queued in this rail yet.
        </div>
      ) : (
        <div
          ref={scrollerRef}
          className="flex gap-4 overflow-x-auto pb-2 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item) => (
            <TitleCard
              key={`${item.type}-${item.tmdbId}`}
              item={item}
              className="w-[155px] sm:w-[185px] shrink-0"
            />
          ))}
        </div>
      )}
    </section>
  );
}

function PaginationBar({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
}) {
  const maxPage = Math.min(Math.max(totalPages, 1), 10);
  const start = Math.max(1, Math.min(page - 2, maxPage - 4));
  const end = Math.min(maxPage, start + 4);
  const pages: number[] = [];
  for (let p = start; p <= end; p++) pages.push(p);

  if (maxPage <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-1.5 pt-6">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(1)}
        aria-label="First page"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#141418] text-zinc-300 transition-colors hover:border-[#E5A93B]/50 hover:text-[#E5A93B] disabled:opacity-35"
      >
        <ChevronsLeft className="h-4 w-4" />
      </button>

      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        aria-label="Previous page"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#141418] text-zinc-300 transition-colors hover:border-[#E5A93B]/50 hover:text-[#E5A93B] disabled:opacity-35"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onPageChange(p)}
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-full font-mono-meta text-xs font-semibold transition-all',
            p === page
              ? 'bg-[#E5A93B] text-[#09090B] shadow-md shadow-[#E5A93B]/30'
              : 'border border-white/10 bg-[#141418] text-zinc-300 hover:border-[#E5A93B]/50 hover:text-white',
          )}
        >
          {p}
        </button>
      ))}

      <button
        type="button"
        disabled={page >= maxPage}
        onClick={() => onPageChange(page + 1)}
        aria-label="Next page"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#141418] text-zinc-300 transition-colors hover:border-[#E5A93B]/50 hover:text-[#E5A93B] disabled:opacity-35"
      >
        <ChevronRight className="h-4 w-4" />
      </button>

      <button
        type="button"
        disabled={page >= maxPage}
        onClick={() => onPageChange(maxPage)}
        aria-label="Last page"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#141418] text-zinc-300 transition-colors hover:border-[#E5A93B]/50 hover:text-[#E5A93B] disabled:opacity-35"
      >
        <ChevronsRight className="h-4 w-4" />
      </button>
    </div>
  );
}

function HomeDashboardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const searchQuery = (searchParams.get('q') || '').trim();
  const urlGenreId = (searchParams.get('genreId') || '').trim();

  const [filters, setFilters] = useState<CatalogFilters>({
    tab: 'all',
    genre: urlGenreId,
    country: '',
    language: '',
  });
  const [page, setPage] = useState(1);

  useEffect(() => {
    setFilters((prev) => ({ ...prev, genre: urlGenreId }));
    setPage(1);
  }, [urlGenreId]);

  const [recommended, setRecommended] = useState<MediaTitle[]>([]);
  const [trending, setTrending] = useState<MediaTitle[]>([]);
  const [latestMovies, setLatestMovies] = useState<MediaTitle[]>([]);
  const [latestTv, setLatestTv] = useState<MediaTitle[]>([]);
  const [sciFi, setSciFi] = useState<MediaTitle[]>([]);
  const [thrillers, setThrillers] = useState<MediaTitle[]>([]);
  const [topImdb, setTopImdb] = useState<MediaTitle[]>([]);
  const [loading, setLoading] = useState(true);

  const [filteredResults, setFilteredResults] = useState<MediaTitle[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [filterLoading, setFilterLoading] = useState(false);

  const isFiltered =
    Boolean(searchQuery) ||
    filters.tab !== 'all' ||
    Boolean(filters.genre) ||
    Boolean(filters.country) ||
    Boolean(filters.language);

  const handleFilterChange = (next: CatalogFilters) => {
    setPage(1);
    setFilters(next);
    if (searchQuery || urlGenreId) {
      router.replace('/');
    }
  };

  // Load 7 curated rails for the default Home screen
  useEffect(() => {
    let mounted = true;

    async function loadDashboard() {
      setLoading(true);
      const [
        recRes,
        trendRes,
        moviesRes,
        tvRes,
        sciFiRes,
        thrillerRes,
        topRes,
      ] = await Promise.allSettled([
        api.get('/recommendations'),
        api.get('/titles/trending', {
          params: { type: 'all', window: 'week' },
        }),
        api.get('/titles/discover', {
          params: { type: 'movie', sortBy: 'popularity.desc' },
        }),
        api.get('/titles/discover', {
          params: { type: 'tv', sortBy: 'popularity.desc' },
        }),
        api.get('/titles/discover', {
          params: { type: 'movie', genreId: '878', sortBy: 'popularity.desc' },
        }),
        api.get('/titles/discover', {
          params: { type: 'movie', genreId: '53', sortBy: 'popularity.desc' },
        }),
        api.get('/titles/discover', {
          params: {
            type: 'movie',
            sortBy: 'vote_average.desc',
            minRating: 8,
          },
        }),
      ]);

      if (!mounted) return;

      if (recRes.status === 'fulfilled') {
        setRecommended(normalizeList(recRes.value.data));
      }
      if (trendRes.status === 'fulfilled') {
        setTrending(normalizeList(trendRes.value.data));
      }
      if (moviesRes.status === 'fulfilled') {
        setLatestMovies(normalizeList(moviesRes.value.data, 'movie'));
      }
      if (tvRes.status === 'fulfilled') {
        setLatestTv(normalizeList(tvRes.value.data, 'tv'));
      }
      if (sciFiRes.status === 'fulfilled') {
        setSciFi(normalizeList(sciFiRes.value.data, 'movie'));
      }
      if (thrillerRes.status === 'fulfilled') {
        setThrillers(normalizeList(thrillerRes.value.data, 'movie'));
      }
      if (topRes.status === 'fulfilled') {
        const cleanTop = normalizeList(topRes.value.data, 'movie').filter(
          (item) => item.posterUrl,
        );
        setTopImdb(cleanTop);
      }

      setLoading(false);
    }

    loadDashboard();
    return () => {
      mounted = false;
    };
  }, []);

  // Fetch 24 cards per page for Filtered / Search view
  useEffect(() => {
    if (!isFiltered) return;
    let mounted = true;

    async function loadFilteredPage() {
      setFilterLoading(true);
      try {
        if (searchQuery) {
          const [p1, p2] = await Promise.all([
            api.get('/titles/search', {
              params: { q: searchQuery, type: 'all', page },
            }),
            api.get('/titles/search', {
              params: { q: searchQuery, type: 'all', page: page + 1 },
            }),
          ]);
          if (!mounted) return;
          const combined = [
            ...normalizeList(p1.data),
            ...normalizeList(p2.data),
          ].slice(0, 24);
          setFilteredResults(combined);
          setTotalPages(Math.min(Number(p1.data?.totalPages || 1), 6));
          return;
        }

        const mediaType = filters.tab === 'tv' ? 'tv' : 'movie';
        const baseParams: Record<string, any> = {
          type: mediaType,
          sortBy:
            filters.tab === 'top_imdb'
              ? 'vote_average.desc'
              : 'popularity.desc',
        };
        if (filters.tab === 'top_imdb') baseParams.minRating = 8;
        if (filters.genre) baseParams.genreId = filters.genre;
        if (filters.country) baseParams.country = filters.country;
        if (filters.language) baseParams.language = filters.language;

        const [p1, p2] = await Promise.all([
          api.get('/titles/discover', { params: { ...baseParams, page } }),
          api.get('/titles/discover', {
            params: { ...baseParams, page: page + 1 },
          }),
        ]);

        if (!mounted) return;
        const seen = new Set<string>();
        const combined = [
          ...normalizeList(p1.data, mediaType),
          ...normalizeList(p2.data, mediaType),
        ]
          .filter((item) => {
            const key = `${item.type}-${item.tmdbId}`;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          })
          .slice(0, 24);

        setFilteredResults(combined);
        setTotalPages(Math.min(Number(p1.data?.totalPages || 1), 6));
      } catch {
        if (mounted) setFilteredResults([]);
      } finally {
        if (mounted) setFilterLoading(false);
      }
    }

    loadFilteredPage();
    return () => {
      mounted = false;
    };
  }, [filters, isFiltered, page, searchQuery]);

  const spotlightItems =
    recommended.length > 0 ? recommended.slice(0, 4) : trending.slice(0, 4);

  const filteredHeading = searchQuery
    ? `Results for "${searchQuery}"`
    : filters.tab === 'tv'
      ? 'TV Shows Catalog'
      : filters.tab === 'movie'
        ? 'Movies Catalog'
        : filters.tab === 'top_imdb'
          ? 'Top IMDb Rated'
          : 'Filtered Screenings';

  return (
    <div className="space-y-8 pb-8">
      <CatalogFilterBar filters={filters} onChange={handleFilterChange} />

      {isFiltered ? (
        <section className="space-y-5 px-4 lg:px-0">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 font-mono-meta text-[11px] uppercase tracking-[0.2em] text-[#E5A93B]">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                {searchQuery ? 'Catalog Search' : `Page ${page} • 24 Screenings`}
              </div>
              <h1 className="mt-1 font-serif-editorial text-3xl text-white sm:text-4xl">
                {filteredHeading}
              </h1>
            </div>

            {searchQuery && (
              <button
                type="button"
                onClick={() => router.replace('/')}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#141418] px-3.5 py-1.5 text-xs text-zinc-300 transition-colors hover:border-[#E5A93B]/50 hover:text-white"
              >
                <X className="h-3.5 w-3.5" /> Clear Search
              </button>
            )}
          </div>

          {filterLoading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {Array.from({ length: 24 }).map((_, idx) => (
                <div
                  key={idx}
                  className="aspect-[2/3] animate-pulse rounded-2xl border border-white/[0.06] bg-[#141418]"
                />
              ))}
            </div>
          ) : filteredResults.length === 0 ? (
            <div className="rounded-2xl border border-white/[0.08] bg-[#121216] p-8 text-center text-sm text-zinc-400">
              No titles matched those exact filters. Try clearing one filter or
              switching between Movies and TV Shows.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {filteredResults.map((item) => (
                  <TitleCard key={`${item.type}-${item.tmdbId}`} item={item} />
                ))}
              </div>

              <PaginationBar
                page={page}
                totalPages={totalPages}
                onPageChange={(nextPage) => {
                  setPage(nextPage);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </>
          )}
        </section>
      ) : (
        <div className="space-y-10">
          <HeroSpotlight items={spotlightItems} />

          {recommended.length > 0 && (
            <ScreeningRail
              eyebrow="Curated From Your Taste Quiz"
              title="Selected For Your Screen"
              icon={Sparkles}
              items={recommended}
              loading={loading}
            />
          )}

          <ScreeningRail
            eyebrow="Box Office & Buzz"
            title="Trending Tonight"
            icon={Flame}
            items={trending}
            loading={loading}
          />

          <ScreeningRail
            eyebrow="Fresh Releases & Cinema"
            title="Latest Movies"
            icon={Film}
            items={latestMovies}
            loading={loading}
          />

          <ScreeningRail
            eyebrow="New Seasons & Binge-Worthy"
            title="Latest TV Shows"
            icon={Tv}
            items={latestTv}
            loading={loading}
          />

          <ScreeningRail
            eyebrow="Speculative & Beyond"
            title="Sci-Fi & Mind-Benders"
            icon={Cpu}
            items={sciFi}
            loading={loading}
          />

          <ScreeningRail
            eyebrow="Edge-Of-Your-Seat"
            title="Crime & Thrillers"
            icon={ShieldAlert}
            items={thrillers}
            loading={loading}
          />

          <ScreeningRail
            eyebrow="8.0+ Critic & Audience Score"
            title="Top IMDb Rated"
            icon={Trophy}
            items={topImdb}
            loading={loading}
          />
        </div>
      )}
    </div>
  );
}

export default function HomeDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 animate-pulse rounded-3xl bg-[#121216]" />
      }
    >
      <HomeDashboardContent />
    </Suspense>
  );
}