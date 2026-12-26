'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { api } from '@/lib/api';
import { useAuth } from '@/context/auth-context';
import { timeAgo, usePaged, type CommentNode } from '@/lib/social';
import { Avatar, Composer, ConfirmButton, ErrorText, LoadMore, Spinner } from '@/components/shared/ui';

export function CommentThread({ reviewId, onChanged }: { reviewId: string; onChanged: () => void }) {
  const query = usePaged<CommentNode>(['comments', reviewId], '/comments', { reviewId, limit: 10 });
  const refresh = async () => {
    await query.refetch();
    onChanged();
  };
  const create = async (body: string, parentCommentId?: string) => {
    await api.post('/comments', { reviewId, parentCommentId, body });
    await refresh();
  };

  return (
    <div className="space-y-3 border-t border-white/[0.08] pt-3">
      <Composer placeholder="Add a comment" label="Comment" max={2000} onSubmit={(t) => create(t)} />
      {query.isPending && <Spinner className="py-3" />}
      <ErrorText error={query.error} onRetry={() => query.refetch()} />
      {query.items.map((c) => (
        <Comment key={c.id} comment={c} depth={0} create={create} refresh={refresh} />
      ))}
      <LoadMore query={query} />
    </div>
  );
}

function Comment({
  comment,
  depth,
  create,
  refresh,
}: {
  comment: CommentNode;
  depth: number;
  create: (body: string, parentId: string) => Promise<void>;
  refresh: () => Promise<void>;
}) {
  const { user } = useAuth();
  const [mode, setMode] = useState<'reply' | 'edit' | null>(null);
  const [error, setError] = useState<unknown>(null);
  const mine = user?.id === comment.userId;

  const remove = async () => {
    try {
      await api.delete(`/comments/${comment.id}`);
      await refresh();
    } catch (err) {
      setError(err);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}>
      <div className="flex gap-2.5">
        <Avatar user={comment.user} size={28} />
        <div className="min-w-0 flex-1">
          <p className="text-xs">
            <Link href={`/profile/${comment.userId}`} className="font-semibold text-white hover:text-[#E5A93B]">
              {comment.user.displayName}
            </Link>{' '}
            <span className="text-zinc-500">{timeAgo(comment.createdAt)}</span>
          </p>
          {mode === 'edit' ? (
            <Composer
              initial={comment.body}
              placeholder="Edit comment"
              label="Save"
              max={2000}
              onCancel={() => setMode(null)}
              onSubmit={async (body) => {
                await api.patch(`/comments/${comment.id}`, { body });
                await refresh();
                setMode(null);
              }}
            />
          ) : (
            <p className="whitespace-pre-wrap break-words text-sm text-zinc-300">{comment.body}</p>
          )}
          <div className="mt-1 flex items-center gap-3 text-[11px] text-zinc-400">
            <button type="button" className="hover:text-[#E5A93B]" onClick={() => setMode(mode === 'reply' ? null : 'reply')}>
              Reply
            </button>
            {mine && (
              <>
                <button type="button" className="hover:text-[#E5A93B]" onClick={() => setMode('edit')}>
                  Edit
                </button>
                <ConfirmButton label="Delete" onConfirm={remove} />
              </>
            )}
          </div>
          <ErrorText error={error} />
          {mode === 'reply' && (
            <div className="mt-2">
              <Composer
                placeholder={`Reply to ${comment.user.displayName}`}
                label="Reply"
                max={2000}
                onCancel={() => setMode(null)}
                onSubmit={async (body) => {
                  await create(body, comment.id);
                  setMode(null);
                }}
              />
            </div>
          )}
        </div>
      </div>
      {!!comment.replies?.length && (
        <div className={depth < 3 ? 'ml-3.5 mt-3 space-y-3 border-l border-[#E5A93B]/20 pl-4' : 'mt-3 space-y-3'}>
          {comment.replies.map((r) => (
            <Comment key={r.id} comment={r} depth={depth + 1} create={create} refresh={refresh} />
          ))}
        </div>
      )}
    </motion.div>
  );
}
