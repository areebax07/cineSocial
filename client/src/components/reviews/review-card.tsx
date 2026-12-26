'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, MessageSquare } from 'lucide-react';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/auth-context';
import { timeAgo, type Review } from '@/lib/social';
import { Avatar, ConfirmButton, ErrorText, Stars, panelClass } from '@/components/shared/ui';
import { CommentThread } from '@/components/comments/comment-thread';
import { ReviewForm } from './review-form';

export function ReviewCard({
  review,
  onChanged,
  showTitle,
}: {
  review: Review;
  onChanged: () => void;
  showTitle?: boolean;
}) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [like, setLike] = useState<{ liked: boolean; likeCount: number } | null>(null);
  const [liking, setLiking] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const liked = like?.liked ?? !!review.likedByMe;
  const likes = like?.likeCount ?? review._count.likes;

  const run = async (action: () => Promise<void>) => {
    setError(null);
    try {
      await action();
    } catch (err) {
      setError(err);
    }
  };

  const toggleLike = async () => {
    setLiking(true);
    await run(async () => {
      setLike((await api.post(`/reviews/${review.id}/like`)).data);
    });
    setLiking(false);
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(panelClass, 'space-y-3 p-5 transition-colors hover:border-[#E5A93B]/40')}
    >
      <div className="flex items-center gap-3">
        <Avatar user={review.user} />
        <div className="min-w-0 flex-1">
          <Link href={`/profile/${review.userId}`} className="text-sm font-semibold text-white hover:text-[#E5A93B]">
            {review.user.displayName}
          </Link>
          <p className="text-[11px] text-zinc-500">{timeAgo(review.createdAt)}</p>
        </div>
        <Stars value={review.rating} />
      </div>
      {showTitle && (
        <Link href={`/title/${review.title.type}/${review.title.tmdbId}`} className="font-serif-editorial text-xl text-[#E5A93B]">
          {review.title.name}
        </Link>
      )}
      {editing ? (
        <ReviewForm
          review={review}
          onCancel={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            onChanged();
          }}
        />
      ) : (
        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-zinc-300">{review.body}</p>
      )}
      <div className="flex items-center gap-4 text-xs text-zinc-400">
        <motion.button
          type="button"
          whileTap={{ scale: 1.3 }}
          disabled={liking}
          onClick={toggleLike}
          aria-pressed={liked}
          aria-label="Like review"
          className={cn('flex items-center gap-1.5 hover:text-rose-400', liked && 'text-rose-400')}
        >
          <Heart className={cn('h-4 w-4', liked && 'fill-current')} /> {likes}
        </motion.button>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex items-center gap-1.5 hover:text-[#E5A93B]">
          <MessageSquare className="h-4 w-4" /> {review._count.comments}
        </button>
        {user?.id === review.userId && (
          <span className="ml-auto flex items-center gap-2">
            <button type="button" onClick={() => setEditing(true)} className="hover:text-[#E5A93B]">
              Edit
            </button>
            <ConfirmButton
              label="Delete"
              onConfirm={() =>
                run(async () => {
                  await api.delete(`/reviews/${review.id}`);
                  onChanged();
                })
              }
            />
          </span>
        )}
      </div>
      <ErrorText error={error} />
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <CommentThread reviewId={review.id} onChanged={onChanged} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}
