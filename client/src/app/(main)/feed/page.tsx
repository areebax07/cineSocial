'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Bookmark, Heart, MessageSquare } from 'lucide-react';
import { api } from '@/lib/api';
import { cn, getPosterUrl } from '@/lib/utils';
import { useAuth } from '@/context/auth-context';
import { timeAgo, type Review, type SlimTitle, type SlimUser } from '@/lib/social';
import {
  Avatar, Button, EmptyState, ErrorText, LoadMore, Modal, PageHeader, Spinner, Stars, panelClass,
} from '@/components/shared/ui';
import { ConnectionsDrawer, FollowButton, UserSearch, type ConnectionTab } from '@/components/social/people';
import { ReviewCard } from '@/components/reviews/review-card';

type Activity = { id: string; createdAt: string; user: SlimUser; title: SlimTitle } & (
  | { type: 'review'; rating: number; body: string; likeCount: number; commentCount: number }
  | { type: 'watchlist'; status: 'want_to_watch' | 'seen' }
);

export default function FeedPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<ConnectionTab | null>(null);
  const [reviewId, setReviewId] = useState<string | null>(null);

  const feed = useInfiniteQuery({
    queryKey: ['feed', user?.id],
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) =>
      (await api.get<{ items: Activity[]; nextCursor: string | null }>('/social/feed', {
        params: { limit: 20, before: pageParam },
      })).data,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
  const review = useQuery({
    queryKey: ['review', reviewId, user?.id],
    enabled: !!reviewId,
    queryFn: async () => (await api.get<Review>(`/reviews/${reviewId}`)).data,
  });
  const items = feed.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-0">
      <PageHeader title="Your Feed" subtitle="What the people you follow are watching and saying." />
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {feed.isPending && <Spinner />}
          <ErrorText error={feed.error} onRetry={() => feed.refetch()} />
          {feed.data && !items.length && (
            <EmptyState title="Quiet in here" hint="Follow a few people to fill your feed." />
          )}
          {items.map((a) => (
            <motion.article
              key={`${a.type}-${a.id}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -3 }}
              className={cn(panelClass, 'flex gap-4 p-4 hover:border-[#E5A93B]/40')}
            >
              <Link href={`/title/${a.title.type}/${a.title.tmdbId}`} className="shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={getPosterUrl(a.title.posterUrl, 'w342')} alt={a.title.name} className="h-32 w-[86px] rounded-xl object-cover" />
              </Link>
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <Avatar user={a.user} size={28} />
                  <Link href={`/profile/${a.user.id}`} className="font-semibold text-white hover:text-[#E5A93B]">
                    {a.user.displayName}
                  </Link>
                  <span>{timeAgo(a.createdAt)}</span>
                </div>
                <p className="font-serif-editorial text-xl text-white">{a.title.name}</p>
                {a.type === 'review' ? (
                  <>
                    <Stars value={a.rating} />
                    <p className="line-clamp-3 break-words text-sm text-zinc-300">{a.body}</p>
                    <button type="button" onClick={() => setReviewId(a.id)} className="flex items-center gap-4 text-xs text-zinc-400 hover:text-[#E5A93B]">
                      <span className="flex items-center gap-1"><Heart className="h-3.5 w-3.5" />{a.likeCount}</span>
                      <span className="flex items-center gap-1"><MessageSquare className="h-3.5 w-3.5" />{a.commentCount}</span>
                      Join the discussion
                    </button>
                  </>
                ) : (
                  <p className="flex items-center gap-1.5 text-xs text-[#E5A93B]">
                    <Bookmark className="h-3.5 w-3.5" />
                    {a.status === 'seen' ? 'Watched this' : 'Wants to watch this'}
                  </p>
                )}
              </div>
            </motion.article>
          ))}
          <LoadMore query={feed} />
        </div>
        <aside className={cn(panelClass, 'h-fit space-y-4 p-5 lg:col-span-4')}>
          <h2 className="font-serif-editorial text-2xl text-white">Find people</h2>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setTab('followers')}>Followers</Button>
            <Button variant="ghost" onClick={() => setTab('following')}>Following</Button>
          </div>
          <UserSearch
            renderAction={(p) => <FollowButton userId={p.id} initial={!!p.isFollowing} onChange={() => feed.refetch()} />}
          />
        </aside>
      </div>
      {user && (
        <ConnectionsDrawer
          userId={user.id}
          tab={tab}
          onTab={setTab}
          onClose={() => {
            setTab(null);
            feed.refetch();
          }}
        />
      )}
      <Modal open={!!reviewId} onClose={() => { setReviewId(null); feed.refetch(); }} title="Discussion">
        {review.isLoading && <Spinner />}
        <ErrorText error={review.error} />
        {review.data && (
          <ReviewCard
            review={review.data}
            showTitle
            onChanged={async () => {
              const result = await review.refetch();
              if (result.isError) setReviewId(null);
              feed.refetch();
            }}
          />
        )}
      </Modal>
    </div>
  );
}
