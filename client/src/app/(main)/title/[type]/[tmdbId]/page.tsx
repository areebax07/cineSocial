'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Clock,
  Eye,
  Film,
  Heart,
  Loader2,
  MessageSquare,
  Play,
  Radio,
  Search,
  Send,
  Star,
  Trash2,
  Tv,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/auth-context';

interface TitleDetailsData {
  id: string;
  tmdbId: number;
  type: 'movie' | 'tv';
  name: string;
  tagline?: string | null;
  synopsis?: string | null;
  releaseYear?: number | null;
  runtime?: number | null;
  status?: string | null;
  originalLanguage?: string;
  seasonsCount?: number | null;
  episodesCount?: number | null;
  posterUrl?: string | null;
  backdropUrl?: string | null;
  trailerKey?: string | null;
  tmdbRating: number;
  directors: string[];
  writers: string[];
  studios: string[];
  externalRatings?: {
    rottenTomatoes: string | null;
    imdbRating: string | null;
    metascore: string | null;
  };
  genres: { id: number; name: string }[];
  cast: {
    id: number;
    name: string;
    character: string;
    profileUrl: string | null;
  }[];
  similar: {
    tmdbId: number;
    type: 'movie' | 'tv';
    name: string;
    releaseYear: number | null;
    posterUrl: string | null;
    tmdbRating: number;
  }[];
  communityRating: {
    average: number;
    count: number;
  };
}

interface ReviewItem {
  id: string;
  rating: number;
  body: string;
  createdAt: string;
  user: {
    id: string;
    displayName: string;
    avatarUrl?: string | null;
  };
  _count?: {
    likes: number;
    comments: number;
  };
  likedByMe?: boolean;
  comments?: {
    id: string;
    body?: string;
    content?: string;
    createdAt: string;
    user: {
      id: string;
      displayName: string;
      avatarUrl?: string | null;
    };
  }[];
}

interface FriendUser {
  id: string;
  displayName: string;
  bio?: string;
  avatarUrl?: string | null;
}

function formatRuntime(mins?: number | null) {
  if (!mins || mins <= 0) return null;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export default function TitleDetailsPage() {
  const params = useParams<{ type: string; tmdbId: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const mediaType = params?.type === 'tv' ? 'tv' : 'movie';
  const tmdbId = Number(params?.tmdbId);

  const [titleData, setTitleData] = useState<TitleDetailsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [trailerOpen, setTrailerOpen] = useState(false);

  const [watchlistStatus, setWatchlistStatus] = useState<
    'want_to_watch' | 'seen' | null
  >(null);
  const [watchlistBusy, setWatchlistBusy] = useState(false);

  // Suggest to Friend Modal State
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [friends, setFriends] = useState<FriendUser[]>([]);
  const [friendSearch, setFriendSearch] = useState('');
  const [loadingFriends, setLoadingFriends] = useState(false);
  const [selectedFriendIds, setSelectedFriendIds] = useState<string[]>([]);
  const [suggestNote, setSuggestNote] = useState('');
  const [sendingSuggest, setSendingSuggest] = useState(false);
  const [suggestFeedback, setSuggestFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [activeTab, setActiveTab] = useState<'similar' | 'reviews'>('similar');

  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [myRating, setMyRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [myReviewBody, setMyReviewBody] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const [openComments, setOpenComments] = useState<Record<string, boolean>>({});
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [sendingComment, setSendingComment] = useState<Record<string, boolean>>(
    {},
  );

  const fetchReviews = useCallback(async (titleUuid: string) => {
    setLoadingReviews(true);
    try {
      let payload: any = null;
      try {
        const res = await api.get(`/reviews/title/${titleUuid}`);
        payload = res.data;
      } catch {
        const fallbackRes = await api.get('/reviews', {
          params: { titleId: titleUuid },
        });
        payload = fallbackRes.data;
      }

      const list = Array.isArray(payload)
        ? payload
        : payload?.reviews ||
          payload?.data ||
          payload?.items ||
          payload?.results ||
          [];
      setReviews(list);
    } catch {
      setReviews([]);
    } finally {
      setLoadingReviews(false);
    }
  }, []);

  const syncWatchlistStatus = useCallback(
    async (titleUuid: string, currentTmdbId: number) => {
      try {
        const res = await api.get('/watchlist', { params: { limit: 100 } });
        const payload = res.data;
        const entries = Array.isArray(payload)
          ? payload
          : payload?.items || payload?.entries || payload?.data || [];

        const match = entries.find(
          (e: any) =>
            e.titleId === titleUuid ||
            e.title?.id === titleUuid ||
            Number(e.tmdbId || e.title?.tmdbId) === currentTmdbId,
        );

        if (match?.status) {
          const normalized = String(match.status).toLowerCase();
          setWatchlistStatus(
            normalized === 'seen' ? 'seen' : 'want_to_watch',
          );
        } else {
          setWatchlistStatus(null);
        }
      } catch {}
    },
    [],
  );

  useEffect(() => {
    if (!tmdbId || Number.isNaN(tmdbId)) return;
    let mounted = true;
    setLoading(true);
    setError('');

    api
      .get(`/titles/${mediaType}/${tmdbId}`)
      .then((res) => {
        if (!mounted) return;
        const data: TitleDetailsData = res.data;
        setTitleData(data);
        fetchReviews(data.id);
        syncWatchlistStatus(data.id, data.tmdbId);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(
          err?.response?.data?.message || 'Could not load title details.',
        );
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [mediaType, tmdbId, fetchReviews, syncWatchlistStatus]);

  const fetchFriendOptions = useCallback(
    async (queryText: string) => {
      if (!user?.id) return;
      setLoadingFriends(true);
      try {
        const trimmed = queryText.trim();
        const res = trimmed
          ? await api.get('/social/users/search', {
              params: { q: trimmed, limit: 20 },
            })
          : await api.get(`/social/users/${user.id}/following`, {
              params: { limit: 30 },
            });

        const items = res.data?.items || [];
        setFriends(
          items.map((u: any) => ({
            id: u.id,
            displayName: u.displayName || 'Member',
            bio: u.bio || '',
            avatarUrl: u.avatarUrl || null,
          })),
        );
      } catch {
        setFriends([]);
      } finally {
        setLoadingFriends(false);
      }
    },
    [user?.id],
  );

  const openSuggestModal = () => {
    setSuggestOpen(true);
    setSuggestFeedback(null);
    setSelectedFriendIds([]);
    setFriendSearch('');
    setSuggestNote('');
    fetchFriendOptions('');
  };

  useEffect(() => {
    if (!suggestOpen) return;
    const timer = setTimeout(() => {
      fetchFriendOptions(friendSearch);
    }, 250);
    return () => clearTimeout(timer);
  }, [suggestOpen, friendSearch, fetchFriendOptions]);

  const toggleFriendSelection = (friendId: string) => {
    setSelectedFriendIds((prev) =>
      prev.includes(friendId)
        ? prev.filter((id) => id !== friendId)
        : [...prev, friendId],
    );
  };

  const handleSendSuggestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleData || selectedFriendIds.length === 0 || sendingSuggest) return;

    setSendingSuggest(true);
    setSuggestFeedback(null);

    try {
      await Promise.all(
        selectedFriendIds.map((recipientId) =>
          api.post('/social/suggest', {
            recipientId,
            titleId: titleData.id,
            note: suggestNote.trim() || undefined,
          }),
        ),
      );

      setSuggestFeedback({
        type: 'success',
        text: `Sent "${titleData.name}" to ${selectedFriendIds.length} ${
          selectedFriendIds.length === 1 ? 'friend' : 'friends'
        }!`,
      });
      setTimeout(() => {
        setSuggestOpen(false);
        setSuggestFeedback(null);
      }, 1200);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message || 'Could not send suggestion.';
      setSuggestFeedback({
        type: 'error',
        text: Array.isArray(msg) ? msg[0] : msg,
      });
    } finally {
      setSendingSuggest(false);
    }
  };

  const handleWatchlistAction = async (
    targetStatus: 'want_to_watch' | 'seen',
  ) => {
    if (!titleData || watchlistBusy) return;
    setWatchlistBusy(true);

    const payload = {
      titleId: titleData.id,
      tmdbId: titleData.tmdbId,
      type: mediaType,
      status: targetStatus,
    };

    try {
      if (watchlistStatus === targetStatus) {
        await api.delete(`/watchlist/${titleData.id}`);
        setWatchlistStatus(null);
      } else if (watchlistStatus === null) {
        await api.post('/watchlist', payload);
        setWatchlistStatus(targetStatus);
      } else {
        await api.patch(`/watchlist/${titleData.id}`, {
          status: targetStatus,
        });
        setWatchlistStatus(targetStatus);
      }
    } catch {
      try {
        await api.post('/watchlist', payload);
        setWatchlistStatus(targetStatus);
      } catch {}
    } finally {
      setWatchlistBusy(false);
    }
  };

  const handlePostReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleData || !myReviewBody.trim()) return;
    setSubmittingReview(true);
    setReviewError('');

    try {
      const res = await api.post('/reviews', {
        titleId: titleData.id,
        rating: myRating,
        body: myReviewBody.trim(),
      });

      const created = res.data?.review || res.data;
      if (created && created.id) {
        const normalizedReview: ReviewItem = {
          ...created,
          rating: created.rating ?? myRating,
          body: created.body ?? myReviewBody.trim(),
          user: created.user || {
            id: user?.id || 'me',
            displayName: user?.displayName || 'You',
            avatarUrl: user?.avatarUrl || null,
          },
          _count: created._count || { likes: 0, comments: 0 },
          comments: created.comments || [],
        };
        setReviews((prev) => [
          normalizedReview,
          ...prev.filter((r) => r.id !== normalizedReview.id),
        ]);
      }

      setMyReviewBody('');
      await fetchReviews(titleData.id);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        'Could not post review (you may have already reviewed this title).';
      setReviewError(Array.isArray(msg) ? msg[0] : msg);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleToggleLike = async (reviewId: string) => {
    try {
      await api.post(`/reviews/${reviewId}/like`);
      if (titleData) await fetchReviews(titleData.id);
    } catch {}
  };

  const handleDeleteReview = async (reviewId: string) => {
    try {
      await api.delete(`/reviews/${reviewId}`);
      if (titleData) await fetchReviews(titleData.id);
    } catch {}
  };

  const handleAddComment = async (reviewId: string) => {
    const text = (commentDrafts[reviewId] || '').trim();
    if (!text || !titleData) return;

    setSendingComment((prev) => ({ ...prev, [reviewId]: true }));
    try {
      const res = await api.post(`/reviews/${reviewId}/comments`, {
        body: text,
      });

      const created = res.data?.comment || res.data;
      const newReply = {
        id: created?.id || `temp-${Date.now()}`,
        body: created?.body || created?.content || text,
        createdAt: created?.createdAt || new Date().toISOString(),
        user: created?.user || {
          id: user?.id || 'me',
          displayName: user?.displayName || 'You',
          avatarUrl: user?.avatarUrl || null,
        },
      };

      setReviews((prev) =>
        prev.map((r) =>
          r.id === reviewId
            ? {
                ...r,
                comments: [...(r.comments || []), newReply],
                _count: {
                  likes: r._count?.likes ?? 0,
                  comments: (r._count?.comments ?? r.comments?.length ?? 0) + 1,
                },
              }
            : r,
        ),
      );

      setCommentDrafts((prev) => ({ ...prev, [reviewId]: '' }));
    } catch (err) {
      console.error('Failed to post reply:', err);
    } finally {
      setSendingComment((prev) => ({ ...prev, [reviewId]: false }));
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center">
        <Loader2 className="h-9 w-9 animate-spin text-[#E5A93B]" />
      </div>
    );
  }

  if (error || !titleData) {
    return (
      <div className="mx-auto max-w-xl px-5 py-20 text-center">
        <p className="font-serif-editorial text-3xl text-white">
          Screening Unavailable
        </p>
        <p className="mt-2 text-sm text-zinc-400">
          {error || 'We could not find this title.'}
        </p>
        <button
          onClick={() => router.back()}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#E5A93B] px-6 py-2.5 text-sm font-semibold text-[#09090B]"
        >
          <ArrowLeft className="h-4 w-4" />
          Go Back
        </button>
      </div>
    );
  }

  const rtScoreText =
    titleData.externalRatings?.rottenTomatoes ||
    (titleData.tmdbRating > 0
      ? `${Math.round(titleData.tmdbRating * 10)}%`
      : null);
  const rtNumeric = rtScoreText ? parseInt(rtScoreText.replace('%', ''), 10) : 0;
  const isCertifiedFresh = rtNumeric >= 75;
  const formattedRuntime = formatRuntime(titleData.runtime);

  return (
    <div className="relative min-h-screen pb-16">
      {titleData.backdropUrl && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-16 bottom-0 z-0 overflow-hidden"
        >
          <img
            src={titleData.backdropUrl}
            alt=""
            className="h-full w-full object-cover object-[center_0%] opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/55 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#09090B]/80 via-[#09090B]/30 to-transparent" />
        </div>
      )}

      {/* FOREGROUND CONTENT */}
      <div className="relative z-10 mx-auto max-w-6xl space-y-10 px-2 pt-2 sm:px-4">
        <div>
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#09090B]/65 px-4 py-2 text-xs font-medium text-white backdrop-blur-md transition-colors hover:border-[#E5A93B]/60"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>
        </div>

        {/* HERO SECTION */}
        <div className="flex flex-col gap-8 pt-6 md:flex-row md:items-end md:pt-14">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mx-auto w-48 shrink-0 overflow-hidden rounded-2xl border border-white/20 bg-[#141418] shadow-[0_25px_70px_rgba(0,0,0,0.85)] sm:w-56 md:mx-0"
          >
            {titleData.posterUrl ? (
              <img
                src={titleData.posterUrl}
                alt={titleData.name}
                className="aspect-[2/3] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[2/3] items-center justify-center text-zinc-600">
                <Film className="h-12 w-12" />
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="flex-1 text-center md:text-left"
          >
            <div className="mb-3 flex flex-wrap items-center justify-center gap-2 font-mono-meta text-xs text-zinc-100 md:justify-start">
              <span className="inline-flex items-center gap-1 rounded-md border border-[#E5A93B]/45 bg-[#E5A93B]/20 px-2 py-0.5 text-[11px] font-semibold uppercase text-[#E5A93B] backdrop-blur-sm">
                {mediaType === 'tv' ? (
                  <Tv className="h-3 w-3" />
                ) : (
                  <Film className="h-3 w-3" />
                )}
                {mediaType === 'tv' ? 'Series' : 'Feature Film'}
              </span>
              {titleData.releaseYear && <span>{titleData.releaseYear}</span>}
              {formattedRuntime && (
                <>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3 text-zinc-200" />
                    {formattedRuntime}
                  </span>
                </>
              )}
              {titleData.seasonsCount && (
                <>
                  <span>•</span>
                  <span>
                    {titleData.seasonsCount}{' '}
                    {titleData.seasonsCount === 1 ? 'Season' : 'Seasons'}
                  </span>
                </>
              )}
              {titleData.originalLanguage && (
                <>
                  <span>•</span>
                  <span className="rounded bg-white/15 px-1.5 py-0.5 text-[10px]">
                    {titleData.originalLanguage}
                  </span>
                </>
              )}
            </div>

            <h1 className="font-serif-editorial text-3xl leading-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)] sm:text-5xl">
              {titleData.name}
            </h1>

            {titleData.tagline && (
              <p className="mt-1.5 font-serif-editorial text-base italic text-[#E5A93B] drop-shadow sm:text-lg">
                “{titleData.tagline}”
              </p>
            )}

            {/* Ratings + Host Watch Room Row */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 md:justify-start">
              {rtScoreText && (
                <div
                  title="Rotten Tomatoes Tomatometer"
                  className="flex items-center gap-2 rounded-2xl border border-white/15 bg-[#121216]/75 px-3.5 py-2 backdrop-blur-md"
                >
                  <span className="text-base leading-none">
                    {isCertifiedFresh ? '🍅' : '🥫'}
                  </span>
                  <div>
                    <div className="text-sm font-bold text-white">
                      {rtScoreText}
                    </div>
                    <div className="font-mono-meta text-[9px] uppercase tracking-wider text-zinc-300">
                      Tomatometer
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-[#121216]/75 px-3.5 py-2 backdrop-blur-md">
                <Star className="h-4 w-4 fill-[#E5A93B] text-[#E5A93B]" />
                <div>
                  <div className="text-sm font-bold text-white">
                    {titleData.externalRatings?.imdbRating ||
                      titleData.tmdbRating.toFixed(1)}
                    <span className="text-xs font-normal text-zinc-400">
                      /10
                    </span>
                  </div>
                  <div className="font-mono-meta text-[9px] uppercase tracking-wider text-zinc-300">
                    {titleData.externalRatings?.imdbRating ? 'IMDb' : 'TMDB'}
                  </div>
                </div>
              </div>

              <Link
                href={`/rooms?hostTmdbId=${titleData.tmdbId}&type=${mediaType}`}
                className="inline-flex items-center gap-2 rounded-2xl border border-[#E11D48]/50 bg-[#E11D48]/20 px-4 py-3 text-xs font-semibold text-rose-100 backdrop-blur-md transition-colors hover:bg-[#E11D48]/30"
              >
                <Radio className="h-4 w-4 text-[#E11D48]" />
                <span>Host Watch Room</span>
              </Link>
            </div>

            {/* Primary Action Buttons Row */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 md:justify-start">
              {titleData.trailerKey && (
                <button
                  type="button"
                  onClick={() => setTrailerOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#E5A93B] px-6 py-3 text-sm font-semibold text-[#09090B] shadow-lg shadow-[#E5A93B]/25 transition-all hover:scale-[1.02] hover:bg-[#f0b74c]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Watch Trailer</span>
                </button>
              )}

              <button
                type="button"
                disabled={watchlistBusy}
                onClick={() => handleWatchlistAction('want_to_watch')}
                className={`inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-medium backdrop-blur-md transition-all ${
                  watchlistStatus === 'want_to_watch'
                    ? 'border-[#E5A93B] bg-[#E5A93B]/20 text-[#E5A93B]'
                    : 'border-white/20 bg-[#121216]/75 text-white hover:border-white/40'
                }`}
              >
                {watchlistStatus === 'want_to_watch' ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Bookmark className="h-4 w-4" />
                )}
                <span>
                  {watchlistStatus === 'want_to_watch'
                    ? 'In Watchlist'
                    : 'Want to Watch'}
                </span>
              </button>

              <button
                type="button"
                disabled={watchlistBusy}
                onClick={() => handleWatchlistAction('seen')}
                className={`inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-medium backdrop-blur-md transition-all ${
                  watchlistStatus === 'seen'
                    ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-300'
                    : 'border-white/20 bg-[#121216]/75 text-zinc-100 hover:border-white/40'
                }`}
              >
                <Eye className="h-4 w-4" />
                <span>
                  {watchlistStatus === 'seen' ? 'Watched ✓' : 'Mark Seen'}
                </span>
              </button>

              <button
                type="button"
                onClick={openSuggestModal}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#121216]/75 px-5 py-3 text-sm font-medium text-white backdrop-blur-md transition-colors hover:border-[#E5A93B]/60 hover:text-[#E5A93B]"
              >
                <UserPlus className="h-4 w-4" />
                <span>Suggest to Friend</span>
              </button>
            </div>
          </motion.div>
        </div>

        {/* SYNOPSIS & CREDITS */}
        <div className="grid gap-8 rounded-3xl border border-white/[0.12] bg-[#111114]/75 p-6 backdrop-blur-xl md:grid-cols-3 md:p-8">
          <div className="space-y-4 md:col-span-2">
            <h2 className="font-mono-meta text-xs uppercase tracking-[0.18em] text-[#E5A93B]">
              Synopsis
            </h2>
            <p className="text-sm leading-relaxed text-zinc-200 sm:text-base">
              {titleData.synopsis || 'No synopsis available for this title.'}
            </p>

            {titleData.genres?.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {titleData.genres.map((g) => (
                  <Link
                    key={g.id}
                    href={`/?genreId=${g.id}`}
                    className="rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1 text-xs text-zinc-200 transition-colors hover:border-[#E5A93B]/50 hover:text-[#E5A93B]"
                  >
                    {g.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3 border-t border-white/[0.1] pt-5 text-xs md:border-l md:border-t-0 md:pl-7 md:pt-0">
            {titleData.directors?.length > 0 && (
              <div>
                <span className="block font-mono-meta text-[10px] uppercase tracking-wider text-zinc-400">
                  {mediaType === 'tv' ? 'Created By' : 'Directed By'}
                </span>
                <span className="mt-0.5 block font-medium text-white">
                  {titleData.directors.join(', ')}
                </span>
              </div>
            )}

            {titleData.writers?.length > 0 && (
              <div>
                <span className="block font-mono-meta text-[10px] uppercase tracking-wider text-zinc-400">
                  Written By
                </span>
                <span className="mt-0.5 block font-medium text-white">
                  {titleData.writers.join(', ')}
                </span>
              </div>
            )}

            {titleData.studios?.length > 0 && (
              <div>
                <span className="block font-mono-meta text-[10px] uppercase tracking-wider text-zinc-400">
                  Studio
                </span>
                <span className="mt-0.5 block font-medium text-white">
                  {titleData.studios.join(', ')}
                </span>
              </div>
            )}

            {titleData.status && (
              <div>
                <span className="block font-mono-meta text-[10px] uppercase tracking-wider text-zinc-400">
                  Status
                </span>
                <span className="mt-0.5 block font-medium text-white">
                  {titleData.status}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* CAST CAROUSEL */}
        {titleData.cast?.length > 0 && (
          <section>
            <h2 className="mb-4 font-mono-meta text-xs uppercase tracking-[0.18em] text-zinc-200">
              Top Cast
            </h2>
            <div className="flex gap-5 overflow-x-auto pb-3 scrollbar-none">
              {titleData.cast.map((actor) => (
                <div
                  key={actor.id}
                  className="w-28 shrink-0 text-center sm:w-32"
                >
                  <div className="mx-auto h-24 w-24 overflow-hidden rounded-full border border-white/20 bg-[#18181C] shadow-lg sm:h-28 sm:w-28">
                    {actor.profileUrl ? (
                      <img
                        src={actor.profileUrl}
                        alt={actor.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center font-serif-editorial text-2xl text-zinc-500">
                        {actor.name.charAt(0)}
                      </div>
                    )}
                  </div>
                  <p className="mt-2.5 truncate text-xs font-semibold text-white">
                    {actor.name}
                  </p>
                  <p className="truncate text-[11px] text-zinc-300">
                    {actor.character}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TABBED SECTION: MORE LIKE THIS vs COMMUNITY REVIEWS */}
        <section className="pt-2">
          <div className="mb-6 flex items-center gap-6 border-b border-white/[0.15]">
            <button
              type="button"
              onClick={() => setActiveTab('similar')}
              className={`relative pb-3 font-mono-meta text-xs uppercase tracking-[0.18em] transition-colors ${
                activeTab === 'similar'
                  ? 'text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              More Like This
              {activeTab === 'similar' && (
                <motion.div
                  layoutId="titleDetailTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#E5A93B]"
                />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('reviews')}
              className={`relative pb-3 font-mono-meta text-xs uppercase tracking-[0.18em] transition-colors ${
                activeTab === 'reviews'
                  ? 'text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Community Reviews ({reviews.length})
              {activeTab === 'reviews' && (
                <motion.div
                  layoutId="titleDetailTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#E5A93B]"
                />
              )}
            </button>
          </div>

          {activeTab === 'similar' ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {(titleData.similar || []).map((sim) => (
                <Link
                  key={`${sim.type}-${sim.tmdbId}`}
                  href={`/title/${sim.type}/${sim.tmdbId}`}
                  className="group overflow-hidden rounded-2xl border border-white/[0.12] bg-[#111114]/80 backdrop-blur-md transition-all hover:-translate-y-1 hover:border-[#E5A93B]/50"
                >
                  <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#18181C]">
                    {sim.posterUrl ? (
                      <img
                        src={sim.posterUrl}
                        alt={sim.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-zinc-600">
                        <Film className="h-8 w-8" />
                      </div>
                    )}
                    {sim.tmdbRating > 0 && (
                      <span className="absolute right-2 top-2 rounded-lg bg-[#09090B]/85 px-2 py-0.5 font-mono-meta text-[11px] font-semibold text-[#E5A93B] backdrop-blur">
                        ★ {sim.tmdbRating.toFixed(1)}
                      </span>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="truncate text-xs font-semibold text-white group-hover:text-[#E5A93B]">
                      {sim.name}
                    </p>
                    <p className="mt-0.5 font-mono-meta text-[11px] text-zinc-400">
                      {sim.releaseYear || '—'}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <form
                  onSubmit={handlePostReview}
                  className="rounded-3xl border border-white/[0.12] bg-[#111114]/85 p-6 backdrop-blur-xl"
                >
                  <h3 className="font-serif-editorial text-2xl text-white">
                    Log Your Take
                  </h3>
                  <p className="mt-1 text-xs text-zinc-400">
                    Rate {titleData.name} from 1 to 5 stars and share your
                    review with the club.
                  </p>

                  <div className="mt-4 flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((starVal) => {
                      const active = (hoverRating || myRating) >= starVal;
                      return (
                        <button
                          key={starVal}
                          type="button"
                          onMouseEnter={() => setHoverRating(starVal)}
                          onMouseLeave={() => setHoverRating(0)}
                          onClick={() => setMyRating(starVal)}
                          className="p-1 transition-transform hover:scale-110"
                        >
                          <Star
                            className={`h-6 w-6 ${
                              active
                                ? 'fill-[#E5A93B] text-[#E5A93B]'
                                : 'text-zinc-600'
                            }`}
                          />
                        </button>
                      );
                    })}
                    <span className="ml-2 font-mono-meta text-xs text-[#E5A93B]">
                      {hoverRating || myRating}.0 / 5.0
                    </span>
                  </div>

                  <textarea
                    rows={4}
                    required
                    value={myReviewBody}
                    onChange={(e) => setMyReviewBody(e.target.value)}
                    placeholder="What stood out—the cinematography, pacing, performances, or ending?"
                    className="mt-4 w-full rounded-2xl border border-white/[0.08] bg-[#18181C] p-3.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-[#E5A93B]/60"
                  />

                  {reviewError && (
                    <p className="mt-2 text-xs text-rose-400">{reviewError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={submittingReview || !myReviewBody.trim()}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#E5A93B] py-3 text-sm font-semibold text-[#09090B] transition-all hover:bg-[#f0b74c] disabled:opacity-50"
                  >
                    {submittingReview ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>Publish Review</span>
                      </>
                    )}
                  </button>
                </form>
              </div>

              <div className="space-y-4 lg:col-span-7">
                {loadingReviews ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="h-6 w-6 animate-spin text-[#E5A93B]" />
                  </div>
                ) : reviews.length === 0 ? (
                  <div className="rounded-3xl border border-dashed border-white/15 bg-[#111114]/70 p-10 text-center backdrop-blur-md">
                    <p className="font-serif-editorial text-2xl text-white">
                      No reviews yet
                    </p>
                    <p className="mt-1 text-xs text-zinc-400">
                      Be the first CineSocial member to rate and review{' '}
                      {titleData.name}.
                    </p>
                  </div>
                ) : (
                  reviews.map((rev) => {
                    const isMine = user?.id === rev.user?.id;
                    const commentsExpanded = !!openComments[rev.id];

                    return (
                      <div
                        key={rev.id}
                        className="rounded-3xl border border-white/[0.12] bg-[#111114]/85 p-5 backdrop-blur-xl"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E5A93B]/20 font-semibold text-[#E5A93B]">
                              {rev.user?.displayName?.charAt(0) || 'C'}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-white">
                                {rev.user?.displayName || 'Member'}
                              </p>
                              <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((s) => (
                                  <Star
                                    key={s}
                                    className={`h-3 w-3 ${
                                      s <= rev.rating
                                        ? 'fill-[#E5A93B] text-[#E5A93B]'
                                        : 'text-zinc-700'
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>
                          </div>

                          {isMine && (
                            <button
                              type="button"
                              onClick={() => handleDeleteReview(rev.id)}
                              title="Delete review"
                              className="text-zinc-500 transition-colors hover:text-rose-400"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>

                        <p className="mt-3 text-sm leading-relaxed text-zinc-200">
                          {rev.body}
                        </p>

                        <div className="mt-4 flex items-center gap-4 border-t border-white/[0.08] pt-3 text-xs text-zinc-400">
                          <button
                            type="button"
                            onClick={() => handleToggleLike(rev.id)}
                            className={`inline-flex items-center gap-1.5 transition-colors ${
                              rev.likedByMe
                                ? 'text-rose-400'
                                : 'hover:text-white'
                            }`}
                          >
                            <Heart
                              className={`h-3.5 w-3.5 ${
                                rev.likedByMe ? 'fill-current' : ''
                              }`}
                            />
                            <span>{rev._count?.likes ?? 0}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setOpenComments((prev) => ({
                                ...prev,
                                [rev.id]: !prev[rev.id],
                              }))
                            }
                            className="inline-flex items-center gap-1.5 hover:text-white"
                          >
                            <MessageSquare className="h-3.5 w-3.5" />
                            <span>
                              {rev.comments?.length ??
                                rev._count?.comments ??
                                0}{' '}
                              Replies
                            </span>
                          </button>
                        </div>

                        {commentsExpanded && (
                          <div className="mt-3 space-y-2.5 border-l-2 border-white/10 pl-3.5">
                            {(rev.comments || []).map((c: any) => (
                              <div
                                key={c.id}
                                className="rounded-xl bg-white/[0.04] px-3 py-2 text-xs"
                              >
                                <span className="font-semibold text-[#E5A93B]">
                                  {c.user?.displayName || 'Member'}:{' '}
                                </span>
                                <span className="text-zinc-200">
                                  {c.body || c.content}
                                </span>
                              </div>
                            ))}

                            <div className="flex gap-2 pt-1">
                              <input
                                type="text"
                                value={commentDrafts[rev.id] || ''}
                                onChange={(e) =>
                                  setCommentDrafts((prev) => ({
                                    ...prev,
                                    [rev.id]: e.target.value,
                                  }))
                                }
                                placeholder="Write a reply..."
                                className="flex-1 rounded-xl border border-white/10 bg-[#18181C] px-3 py-1.5 text-xs text-white outline-none focus:border-[#E5A93B]/60"
                              />
                              <button
                                type="button"
                                disabled={sendingComment[rev.id]}
                                onClick={() => handleAddComment(rev.id)}
                                className="rounded-xl bg-[#E5A93B] px-3 py-1.5 text-xs font-semibold text-[#09090B]"
                              >
                                Reply
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* SUGGEST TO FRIEND MODAL */}
      <AnimatePresence>
        {suggestOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSuggestOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-[#111114] p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-serif-editorial text-2xl text-white">
                    Suggest to a Friend
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Recommend{' '}
                    <span className="font-semibold text-zinc-200">
                      {titleData.name}
                    </span>{' '}
                    to your CineSocial circle.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSuggestOpen(false)}
                  className="rounded-full bg-white/10 p-1.5 text-zinc-300 hover:bg-white/20 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSendSuggestion} className="mt-5 space-y-4">
                <div>
                  <label className="mb-2 block font-mono-meta text-[10px] uppercase tracking-wider text-zinc-400">
                    Search & Select Friends
                  </label>

                  <div className="relative mb-2.5">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                    <input
                      type="text"
                      value={friendSearch}
                      onChange={(e) => setFriendSearch(e.target.value)}
                      placeholder="Search by display name..."
                      className="w-full rounded-2xl border border-white/[0.08] bg-[#18181C] py-2.5 pl-9 pr-3.5 text-xs text-white placeholder-zinc-500 outline-none focus:border-[#E5A93B]/60"
                    />
                  </div>

                  {loadingFriends ? (
                    <div className="flex justify-center py-6">
                      <Loader2 className="h-5 w-5 animate-spin text-[#E5A93B]" />
                    </div>
                  ) : friends.length === 0 ? (
                    <div className="rounded-2xl border border-white/10 bg-[#18181C] p-4 text-center text-xs text-zinc-400">
                      <Users className="mx-auto mb-1.5 h-5 w-5 text-zinc-500" />
                      {friendSearch.trim()
                        ? `No members matching "${friendSearch}".`
                        : 'You are not following anyone yet—type a name above to search members!'}
                    </div>
                  ) : (
                    <div className="max-h-44 space-y-1.5 overflow-y-auto pr-1">
                      {friends.map((f) => {
                        const selected = selectedFriendIds.includes(f.id);
                        return (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => toggleFriendSelection(f.id)}
                            className={`flex w-full items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left text-xs transition-all ${
                              selected
                                ? 'border-[#E5A93B] bg-[#E5A93B]/15 text-white'
                                : 'border-white/[0.08] bg-[#18181C] text-zinc-300 hover:border-white/20'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E5A93B]/20 font-semibold text-[#E5A93B]">
                                {f.displayName.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div className="font-medium text-white">
                                  {f.displayName}
                                </div>
                                {f.bio && (
                                  <div className="line-clamp-1 text-[10px] text-zinc-400">
                                    {f.bio}
                                  </div>
                                )}
                              </div>
                            </div>
                            {selected && (
                              <Check className="h-4 w-4 text-[#E5A93B]" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block font-mono-meta text-[10px] uppercase tracking-wider text-zinc-400">
                    Add a Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={suggestNote}
                    onChange={(e) => setSuggestNote(e.target.value)}
                    placeholder="e.g. Watch this tonight—the ending is wild!"
                    className="w-full rounded-2xl border border-white/[0.08] bg-[#18181C] px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 outline-none focus:border-[#E5A93B]/60"
                  />
                </div>

                {suggestFeedback && (
                  <p
                    className={`text-xs ${
                      suggestFeedback.type === 'success'
                        ? 'text-emerald-400'
                        : 'text-rose-400'
                    }`}
                  >
                    {suggestFeedback.text}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={
                    sendingSuggest || selectedFriendIds.length === 0
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#E5A93B] py-3 text-sm font-semibold text-[#09090B] transition-all hover:bg-[#f0b74c] disabled:opacity-50"
                >
                  {sendingSuggest ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>
                        Send Suggestion
                        {selectedFriendIds.length > 0
                          ? ` (${selectedFriendIds.length})`
                          : ''}
                      </span>
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* YOUTUBE TRAILER MODAL */}
      <AnimatePresence>
        {trailerOpen && titleData.trailerKey && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setTrailerOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-white/15 bg-[#09090B] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
                <span className="font-serif-editorial text-lg text-white">
                  {titleData.name} — Official Trailer
                </span>
                <button
                  type="button"
                  onClick={() => setTrailerOpen(false)}
                  className="rounded-full bg-white/10 p-1.5 text-zinc-300 hover:bg-white/20 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="aspect-video w-full bg-black">
                <iframe
                  src={`https://www.youtube.com/embed/${titleData.trailerKey}?autoplay=1`}
                  title={`${titleData.name} Trailer`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}