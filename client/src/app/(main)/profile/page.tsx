'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  Film,
  Grid3X3,
  Loader2,
  Settings,
  Star,
  Trash2,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/auth-context';

interface ProfileData {
  id: string;
  displayName?: string;
  username?: string;
  bio?: string | null;
  avatarUrl?: string | null;
  favouriteGenres?: string[];
  moodTags?: string[];
  profileVisibility?: string;
}

interface ReviewItem {
  id: string;
  rating: number;
  body: string;
  createdAt: string;
  title?: {
    id: string;
    tmdbId: number;
    type: 'movie' | 'tv';
    name: string;
    posterUrl?: string | null;
    releaseYear?: number | null;
  };
}

interface WatchlistPreviewItem {
  id: string;
  titleId: string;
  tmdbId: number;
  type: 'movie' | 'tv';
  name: string;
  posterUrl: string | null;
  tmdbRating: number;
}

type ProfileTab = 'reviews' | 'watchlist';

function getInitials(name?: string | null) {
  if (!name) return 'CS';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function ProfilePage() {
  const params = useParams();
  const routeId = typeof params?.id === 'string' ? params.id : undefined;
  const { user: authUser } = useAuth() as { user: any };

  const targetUserId = routeId || authUser?.id;
  const isOwnProfile = !routeId || (authUser?.id && routeId === authUser.id);

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ProfileTab>('reviews');

  // Counts & Data
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [watchlist, setWatchlist] = useState<WatchlistPreviewItem[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    try {
      let data: ProfileData | null = null;

      if (isOwnProfile) {
        try {
          const res = await api.get('/users/me');
          data = res.data?.user || res.data;
        } catch {
          try {
            const fallback = await api.get('/auth/me');
            data = fallback.data?.user || fallback.data;
          } catch {
            data = authUser || null;
          }
        }
      } else if (targetUserId) {
        try {
          const res = await api.get(`/users/${targetUserId}`);
          data = res.data?.user || res.data;
        } catch {
          data = null;
        }
      }

      setProfile(data);

      const uid = data?.id || targetUserId;
      if (uid) {
        const [followersRes, followingRes, reviewsRes, wlRes] =
          await Promise.allSettled([
            api.get(`/social/users/${uid}/followers`, { params: { limit: 1 } }),
            api.get(`/social/users/${uid}/following`, { params: { limit: 1 } }),
            api.get(`/reviews/user/${uid}`).catch(() =>
              api.get('/reviews', { params: { userId: uid } }),
            ),
            isOwnProfile
              ? api.get('/watchlist', { params: { limit: 30 } })
              : Promise.resolve({ data: [] }),
          ]);

        if (followersRes.status === 'fulfilled') {
          setFollowersCount(followersRes.value.data?.total ?? 0);
        }
        if (followingRes.status === 'fulfilled') {
          setFollowingCount(followingRes.value.data?.total ?? 0);
        }
        if (reviewsRes.status === 'fulfilled') {
          const rd = reviewsRes.value.data;
          setReviews(
            Array.isArray(rd) ? rd : rd?.reviews || rd?.items || rd?.data || [],
          );
        }
        if (wlRes.status === 'fulfilled' && isOwnProfile) {
          const wd = wlRes.value.data;
          const raw = Array.isArray(wd)
            ? wd
            : wd?.items || wd?.entries || wd?.data || [];
          const normalized: WatchlistPreviewItem[] = raw
            .map((entry: any) => {
              const t = entry?.title || entry;
              const tmdbId = Number(entry?.tmdbId || t?.tmdbId);
              if (!tmdbId || Number.isNaN(tmdbId)) return null;
              return {
                id: entry?.id || t?.id || String(tmdbId),
                titleId: entry?.titleId || t?.id || String(tmdbId),
                tmdbId,
                type:
                  String(entry?.type || t?.type || 'movie').toLowerCase() ===
                  'tv'
                    ? 'tv'
                    : 'movie',
                name: t?.name || t?.title || 'Untitled',
                posterUrl: t?.posterUrl || null,
                tmdbRating: Number(t?.tmdbRating ?? 0),
              };
            })
            .filter(Boolean) as WatchlistPreviewItem[];
          setWatchlist(normalized);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [isOwnProfile, targetUserId, authUser]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleToggleFollow = async () => {
    if (!profile?.id || followBusy) return;
    setFollowBusy(true);
    try {
      if (isFollowing) {
        await api.delete(`/social/users/${profile.id}/follow`);
        setIsFollowing(false);
        setFollowersCount((c) => Math.max(0, c - 1));
      } else {
        await api.post(`/social/users/${profile.id}/follow`);
        setIsFollowing(true);
        setFollowersCount((c) => c + 1);
      }
    } finally {
      setFollowBusy(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    try {
      await api.delete(`/reviews/${reviewId}`);
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    } catch {}
  };

  // Build dimmed cascading reel columns from available posters
  const reelPosters = useMemo(() => {
    const urls = [
      ...watchlist.map((w) => w.posterUrl),
      ...reviews.map((r) => r.title?.posterUrl),
    ].filter((u): u is string => Boolean(u));

    const unique = Array.from(new Set(urls));
    if (unique.length === 0) return [];
    // Repeat until we have enough posters to loop smoothly
    const filled: string[] = [];
    while (filled.length < 12) {
      filled.push(...unique);
    }
    return filled.slice(0, 12);
  }, [watchlist, reviews]);

  const colA = useMemo(() => reelPosters.slice(0, 6), [reelPosters]);
  const colB = useMemo(() => reelPosters.slice(6, 12), [reelPosters]);
  const colC = useMemo(() => [...colA].reverse(), [colA]);

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#E5A93B]" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
        <h2 className="font-serif-editorial text-2xl text-white">
          Profile not found
        </h2>
        <p className="mt-1 text-sm text-zinc-400">
          This user doesn&apos;t exist or their profile is private.
        </p>
        <Link
          href="/"
          className="mt-5 rounded-full bg-[#E5A93B] px-5 py-2 text-xs font-semibold text-[#09090B]"
        >
          Back Home
        </Link>
      </div>
    );
  }

  const selectedGenres = Array.isArray(profile.favouriteGenres)
    ? profile.favouriteGenres
    : [];
  const selectedMoods = Array.isArray(profile.moodTags) ? profile.moodTags : [];

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* SUBTLE CASCADING FILM-REEL BACKGROUND */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        {reelPosters.length > 0 && (
          <div className="absolute -inset-x-10 -inset-y-10 grid grid-cols-3 gap-4 opacity-[0.25] blur-[1px] -rotate-6 sm:grid-cols-4 sm:gap-5">
            {/* Column 1 - drifting down */}
            <motion.div
              animate={{ y: ['-50%', '0%'] }}
              transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
              className="flex flex-col gap-4 sm:gap-5"
            >
              {[...colA, ...colA].map((src, i) => (
                <div
                  key={`c1-${i}`}
                  className="aspect-[2/3] w-full overflow-hidden rounded-xl bg-zinc-900"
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

            {/* Column 2 - drifting up */}
            <motion.div
              animate={{ y: ['0%', '-50%'] }}
              transition={{ duration: 56, repeat: Infinity, ease: 'linear' }}
              className="flex flex-col gap-4 sm:gap-5"
            >
              {[...colB, ...colB].map((src, i) => (
                <div
                  key={`c2-${i}`}
                  className="aspect-[2/3] w-full overflow-hidden rounded-xl bg-zinc-900"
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

            {/* Column 3 - drifting down */}
            <motion.div
              animate={{ y: ['-50%', '0%'] }}
              transition={{ duration: 52, repeat: Infinity, ease: 'linear' }}
              className="flex flex-col gap-4 sm:gap-5"
            >
              {[...colC, ...colC].map((src, i) => (
                <div
                  key={`c3-${i}`}
                  className="aspect-[2/3] w-full overflow-hidden rounded-xl bg-zinc-900"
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

            {/* Column 4 - desktop only */}
            <motion.div
              animate={{ y: ['0%', '-50%'] }}
              transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
              className="hidden flex-col gap-5 sm:flex"
            >
              {[...colB, ...colA].map((src, i) => (
                <div
                  key={`c4-${i}`}
                  className="aspect-[2/3] w-full overflow-hidden rounded-xl bg-zinc-900"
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
          </div>
        )}

        {/* Very subtle ambient glow */}
        <div className="absolute -left-24 top-10 h-[380px] w-[380px] rounded-full bg-[#E5A93B]/[0.07] blur-[130px]" />
        <div className="absolute -right-24 bottom-10 h-[380px] w-[380px] rounded-full bg-[#E11D48]/[0.06] blur-[130px]" />

        {/* Heavy dark scrim so foreground stays 100% crisp */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#09090B]/40 via-[#09090B]/60 to-[#09090B]/90" />
      </div>

      {/* FOREGROUND CONTENT */}
      <div className="relative z-10 mx-auto max-w-4xl px-4 pb-20 pt-6 sm:pt-12">
        {/* INSTAGRAM-STYLE HEADER (BIGGER, CRISPER, NO HEAVY BOX) */}
        <header className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-14">
          {/* Large Circular Avatar */}
          <div className="flex justify-center sm:shrink-0 sm:justify-start">
            <div className="h-28 w-28 overflow-hidden rounded-full border-[3px] border-[#E5A93B]/80 bg-[#18181C] shadow-[0_0_28px_rgba(229,169,59,0.2)] sm:h-44 sm:w-44">
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.displayName || 'Profile'}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-serif-editorial text-4xl text-[#E5A93B] sm:text-5xl">
                  {getInitials(profile.displayName)}
                </div>
              )}
            </div>
          </div>

          {/* Identity, Inline Stats, Bio & Selected Genres */}
          <div className="flex-1 text-center sm:pt-2 sm:text-left">
            <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-center sm:gap-4">
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {profile.username
                  ? `@${profile.username.replace(/^@/, '')}`
                  : profile.displayName || 'CineSocial Member'}
              </h1>

              {isOwnProfile && (
                <Link
                  href="/settings"
                  title="Settings"
                  className="hidden text-zinc-300 transition-colors hover:text-[#E5A93B] sm:inline-flex"
                >
                  <Settings className="h-5 w-5" />
                </Link>
              )}
            </div>

            {profile.displayName && profile.username && (
              <p className="mt-1 text-base font-medium text-zinc-200">
                {profile.displayName}
              </p>
            )}

            {/* Bolder Inline Stats */}
            <div className="mt-3.5 flex items-center justify-center gap-7 text-base sm:justify-start">
              <div>
                <span className="font-bold text-white">{reviews.length}</span>{' '}
                <span className="text-zinc-300">
                  {reviews.length === 1 ? 'review' : 'reviews'}
                </span>
              </div>
              <div>
                <span className="font-bold text-white">{followersCount}</span>{' '}
                <span className="text-zinc-300">followers</span>
              </div>
              <div>
                <span className="font-bold text-white">{followingCount}</span>{' '}
                <span className="text-zinc-300">following</span>
              </div>
            </div>

            {/* Brighter, Larger Bio */}
            {profile.bio && (
              <p className="mx-auto mt-3.5 max-w-xl text-base leading-relaxed text-white sm:mx-0">
                {profile.bio}
              </p>
            )}

            {/* ONLY SELECTED FAVOURITE GENRES & MOODS */}
            {(selectedGenres.length > 0 || selectedMoods.length > 0) && (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                {selectedGenres.map((genre) => (
                  <span
                    key={genre}
                    className="rounded-full border border-[#E5A93B]/45 bg-[#E5A93B]/15 px-3.5 py-1 text-xs font-medium text-[#E5A93B]"
                  >
                    {genre}
                  </span>
                ))}
                {selectedMoods.map((mood) => (
                  <span
                    key={mood}
                    className="rounded-full border border-[#E11D48]/45 bg-[#E11D48]/15 px-3.5 py-1 text-xs font-medium text-rose-200"
                  >
                    {mood}
                  </span>
                ))}
              </div>
            )}
          </div>
        </header>

        {/* FULL-WIDTH ACTION BUTTONS */}
        <div className="mt-7 flex items-center gap-3">
          {isOwnProfile ? (
            <>
              <Link
                href="/settings"
                className="flex-1 rounded-xl bg-white/[0.12] py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-white/[0.2]"
              >
                Edit Profile
              </Link>
              <Link
                href="/watchlist"
                className="flex-1 rounded-xl bg-white/[0.12] py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-white/[0.2]"
              >
                View Watchlist
              </Link>
            </>
          ) : (
            <button
              type="button"
              disabled={followBusy}
              onClick={handleToggleFollow}
              className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition-colors disabled:opacity-50 ${
                isFollowing
                  ? 'bg-white/[0.12] text-white hover:bg-white/[0.2]'
                  : 'bg-[#E5A93B] text-[#09090B] hover:bg-[#f0b74c]'
              }`}
            >
              {isFollowing ? (
                <>
                  <UserCheck className="h-4 w-4" />
                  Following
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  Follow
                </>
              )}
            </button>
          )}
        </div>

        {/* CLEAN HAIRLINE TAB BAR */}
        <div className="mt-9 flex items-center justify-center gap-12 border-t border-white/[0.14]">
          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={`relative flex items-center gap-2 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
              activeTab === 'reviews'
                ? 'text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {activeTab === 'reviews' && (
              <motion.span
                layoutId="profileCleanTab"
                className="absolute inset-x-0 top-0 h-[2px] bg-[#E5A93B]"
              />
            )}
            <Grid3X3 className="h-4 w-4" />
            <span>Reviews</span>
          </button>

          {isOwnProfile && (
            <button
              type="button"
              onClick={() => setActiveTab('watchlist')}
              className={`relative flex items-center gap-2 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                activeTab === 'watchlist'
                  ? 'text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {activeTab === 'watchlist' && (
                <motion.span
                  layoutId="profileCleanTab"
                  className="absolute inset-x-0 top-0 h-[2px] bg-[#E5A93B]"
                />
              )}
              <Bookmark className="h-4 w-4" />
              <span>Watchlist</span>
            </button>
          )}
        </div>

        {/* TAB CONTENT */}
        <AnimatePresence mode="wait">
          {activeTab === 'reviews' ? (
            <motion.div
              key="reviews"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="mt-2"
            >
              {reviews.length === 0 ? (
                <div className="py-16 text-center">
                  <Film className="mx-auto mb-3 h-10 w-10 text-zinc-500" />
                  <p className="text-base font-medium text-white">
                    No reviews yet
                  </p>
                  <p className="mt-1 text-sm text-zinc-400">
                    {isOwnProfile
                      ? 'When you review a movie or series, it will appear here.'
                      : 'This user hasn’t posted any reviews yet.'}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-white/[0.1]">
                  {reviews.map((rev) => (
                    <article key={rev.id} className="flex gap-4 py-5">
                      <Link
                        href={
                          rev.title
                            ? `/title/${rev.title.type}/${rev.title.tmdbId}`
                            : '#'
                        }
                        className="h-24 w-16 shrink-0 overflow-hidden rounded-lg bg-[#18181C] sm:h-28 sm:w-20"
                      >
                        {rev.title?.posterUrl ? (
                          <img
                            src={rev.title.posterUrl}
                            alt={rev.title.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-zinc-600">
                            <Film className="h-5 w-5" />
                          </div>
                        )}
                      </Link>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Link
                              href={
                                rev.title
                                  ? `/title/${rev.title.type}/${rev.title.tmdbId}`
                                  : '#'
                              }
                              className="text-base font-semibold text-white hover:text-[#E5A93B]"
                            >
                              {rev.title?.name || 'Title'}
                              {rev.title?.releaseYear && (
                                <span className="ml-1.5 text-sm font-normal text-zinc-400">
                                  ({rev.title.releaseYear})
                                </span>
                              )}
                            </Link>
                            <div className="mt-1 flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star
                                  key={s}
                                  className={`h-3.5 w-3.5 ${
                                    s <= rev.rating
                                      ? 'fill-[#E5A93B] text-[#E5A93B]'
                                      : 'text-zinc-700'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>

                          {isOwnProfile && (
                            <button
                              type="button"
                              onClick={() => handleDeleteReview(rev.id)}
                              title="Delete review"
                              className="text-zinc-400 transition-colors hover:text-rose-400"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>

                        <p className="mt-2 text-sm leading-relaxed text-zinc-200 sm:text-[15px]">
                          {rev.body}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="watchlist"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="mt-3"
            >
              {watchlist.length === 0 ? (
                <div className="py-16 text-center">
                  <Bookmark className="mx-auto mb-3 h-10 w-10 text-zinc-500" />
                  <p className="text-base font-medium text-white">
                    Your watchlist is empty
                  </p>
                  <Link
                    href="/"
                    className="mt-4 inline-block rounded-full bg-[#E5A93B] px-5 py-2 text-xs font-semibold text-[#09090B]"
                  >
                    Discover Titles
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4 sm:gap-2 md:grid-cols-5">
                  {watchlist.map((item) => (
                    <Link
                      key={item.titleId}
                      href={`/title/${item.type}/${item.tmdbId}`}
                      className="group relative aspect-[2/3] overflow-hidden rounded-md bg-[#18181C]"
                    >
                      {item.posterUrl ? (
                        <img
                          src={item.posterUrl}
                          alt={item.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-zinc-600">
                          <Film className="h-6 w-6" />
                        </div>
                      )}
                      <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/85 via-transparent to-transparent p-2 opacity-0 transition-opacity group-hover:opacity-100">
                        <span className="truncate text-xs font-medium text-white">
                          {item.name}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}