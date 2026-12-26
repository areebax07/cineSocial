'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/auth-context';
import { timeAgo, usePaged, type SlimUser } from '@/lib/social';
import {
  Avatar, Button, ConfirmButton, EmptyState, ErrorText, LoadMore, Modal, Spinner, inputClass, panelClass,
} from '@/components/shared/ui';
import { PersonRow } from '@/components/social/people';
import { CommunityForm, type Community } from '@/components/communities/community-form';

interface Post {
  id: string;
  authorId: string;
  title: string;
  body: string;
  createdAt: string;
  author: SlimUser;
}
type Member = SlimUser & { role: 'owner' | 'moderator' | 'member' };

export default function CommunityPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <CommunityView />
    </Suspense>
  );
}

function CommunityView() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<'threads' | 'members'>('threads');
  const [editing, setEditing] = useState(false);
  const [composing, setComposing] = useState<Post | 'new' | null>(null);
  const [transfer, setTransfer] = useState<Member | null>(null);
  const [error, setError] = useState<unknown>(null);
  const info = useQuery({
    queryKey: ['community', id, user?.id],
    queryFn: async () => (await api.get<Community>(`/communities/${id}`)).data,
  });
  const posts = usePaged<Post>(['posts', id], `/communities/${id}/posts`, { limit: 10 });
  const members = usePaged<Member>(['members', id], `/communities/${id}/members`, { limit: 30 }, tab === 'members');
  const c = info.data;

  const run = async (action: () => Promise<unknown>) => {
    setError(null);
    try {
      await action();
      await Promise.all([info.refetch(), posts.refetch(), tab === 'members' && members.refetch()]);
    } catch (err) {
      setError(err);
    }
  };
  const setRole = (member: Member, role: string) =>
    run(() => api.patch(`/communities/${id}/members/${member.id}/role`, { role }));

  if (info.isPending) return <Spinner />;
  if (!c) return <div className="px-4"><ErrorText error={info.error} onRetry={() => info.refetch()} /></div>;
  const isOwner = c.myRole === 'owner';
  const moderates = isOwner || c.myRole === 'moderator';

  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 lg:px-0">
      <header className={cn(panelClass, 'space-y-3 p-6')}>
        <Link href="/communities" className="text-xs text-zinc-400 hover:text-[#E5A93B]">All clubs</Link>
        <h1 className="font-serif-editorial text-4xl text-white">{c.name}</h1>
        <p className="text-sm text-zinc-400">{c.description}</p>
        <p className="text-xs text-zinc-500">
          {c._count.members} members, {c._count.posts} threads{c.myRole && `. You are ${c.myRole}.`}
        </p>
        <div className="flex flex-wrap gap-2">
          {!c.isMember && <Button onClick={() => run(() => api.post(`/communities/${id}/join`))}>Join club</Button>}
          {c.isMember && <Button onClick={() => setComposing('new')}>Start a thread</Button>}
          {c.isMember && !isOwner && (
            <ConfirmButton label="Leave" onConfirm={() => run(() => api.delete(`/communities/${id}/leave`))} />
          )}
          {isOwner && (
            <>
              <Button variant="ghost" onClick={() => setEditing(true)}>Edit club</Button>
              <ConfirmButton
                label="Delete club"
                onConfirm={async () => {
                  try {
                    await api.delete(`/communities/${id}`);
                    router.replace('/communities');
                  } catch (err) {
                    setError(err);
                  }
                }}
              />
            </>
          )}
        </div>
        <ErrorText error={error} />
      </header>

      <div className="flex gap-2">
        {(['threads', 'members'] as const).map((t) => (
          <Button key={t} variant={tab === t ? 'gold' : 'ghost'} className="capitalize" onClick={() => setTab(t)}>{t}</Button>
        ))}
      </div>

      {tab === 'threads' ? (
        <div className="space-y-3">
          {posts.isPending && <Spinner />}
          <ErrorText error={posts.error} onRetry={() => posts.refetch()} />
          {posts.data && !posts.items.length && <EmptyState title="No threads yet" hint="Join and start the first one." />}
          {posts.items.map((p) => (
            <motion.article key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={cn(panelClass, 'space-y-2 p-5 hover:border-[#E5A93B]/40')}>
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <Avatar user={p.author} size={28} />
                <Link href={`/profile/${p.authorId}`} className="font-semibold text-white">{p.author.displayName}</Link>
                <span>{timeAgo(p.createdAt)}</span>
              </div>
              <details>
                <summary className="cursor-pointer font-serif-editorial text-xl text-white hover:text-[#E5A93B]">{p.title}</summary>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm text-zinc-300">{p.body}</p>
              </details>
              <div className="flex gap-2">
                {p.authorId === user?.id && (
                  <Button variant="ghost" className="px-2.5 py-1" onClick={() => setComposing(p)}>Edit</Button>
                )}
                {(p.authorId === user?.id || moderates) && (
                  <ConfirmButton label="Delete" onConfirm={() => run(() => api.delete(`/communities/${id}/posts/${p.id}`))} />
                )}
              </div>
            </motion.article>
          ))}
          <LoadMore query={posts} />
        </div>
      ) : (
        <div className={cn(panelClass, 'space-y-3 p-5')}>
          {members.isLoading && <Spinner />}
          <ErrorText error={members.error} onRetry={() => members.refetch()} />
          <ul className="space-y-3">
            {members.items.map((m) => (
              <PersonRow
                key={m.id}
                person={m}
                action={
                  isOwner && m.id !== user?.id ? (
                    <select
                      value={m.role}
                      aria-label={`Role for ${m.displayName}`}
                      onChange={(e) => (e.target.value === 'owner' ? setTransfer(m) : setRole(m, e.target.value))}
                      className={cn(inputClass, 'w-auto py-1 text-xs')}
                    >
                      <option value="member">Member</option>
                      <option value="moderator">Moderator</option>
                      <option value="owner">Make owner</option>
                    </select>
                  ) : (
                    <span className="text-xs capitalize text-[#E5A93B]">{m.role}</span>
                  )
                }
              />
            ))}
          </ul>
          <LoadMore query={members} />
        </div>
      )}

      <Modal open={editing} onClose={() => setEditing(false)} title="Edit club">
        <CommunityForm community={c} onSaved={() => { setEditing(false); info.refetch(); }} />
      </Modal>
      <Modal open={!!composing} onClose={() => setComposing(null)} title={composing === 'new' ? 'Start a thread' : 'Edit thread'}>
        {composing && (
          <PostForm
            communityId={id}
            post={composing === 'new' ? undefined : composing}
            onSaved={() => { setComposing(null); posts.refetch(); info.refetch(); }}
          />
        )}
      </Modal>
      <Modal open={!!transfer} onClose={() => setTransfer(null)} title="Transfer ownership">
        <p className="mb-4 text-sm text-zinc-300">
          {transfer?.displayName} becomes the owner and you become a moderator.
        </p>
        <Button onClick={() => { if (transfer) setRole(transfer, 'owner'); setTransfer(null); }}>Transfer ownership</Button>
      </Modal>
    </div>
  );
}

function PostForm({ communityId, post, onSaved }: { communityId: string; post?: Post; onSaved: () => void }) {
  const [title, setTitle] = useState(post?.title ?? '');
  const [body, setBody] = useState(post?.body ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const data = { title: title.trim(), body: body.trim() };
      const url = `/communities/${communityId}/posts`;
      await (post ? api.patch(`${url}/${post.id}`, data) : api.post(url, data));
      onSaved();
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <input value={title} maxLength={150} onChange={(e) => setTitle(e.target.value)} placeholder="Thread title" aria-label="Thread title" className={inputClass} />
      <textarea value={body} maxLength={5000} rows={6} onChange={(e) => setBody(e.target.value)} placeholder="What do you want to talk about?" aria-label="Thread body" className={inputClass} />
      <ErrorText error={error} />
      <Button type="submit" busy={busy} disabled={!title.trim() || !body.trim()} className="w-full py-3">
        {post ? 'Save changes' : 'Post thread'}
      </Button>
    </form>
  );
}
