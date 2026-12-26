'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useInfiniteQuery, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Clapperboard, History, MonitorUp, Phone, Send, Star, UserPlus, Video,
} from 'lucide-react';
import { api } from '@/lib/api';
import { emitAck, getSocket } from '@/lib/socket';
import { cn, getPosterUrl } from '@/lib/utils';
import { useAuth } from '@/context/auth-context';
import { errorMessage, timeAgo, usePaged, type SlimTitle, type SlimUser } from '@/lib/social';
import {
  Avatar, Button, ConfirmButton, EmptyState, ErrorText, LoadMore, Modal, PageHeader, Spinner, inputClass, panelClass,
} from '@/components/shared/ui';
import { CallHistory, MovieShare, PeoplePicker } from '@/components/chat/dialogs';
import { useCall } from '@/components/calls/call-provider';

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  sentAt: string;
  editedAt?: string | null;
  sender: SlimUser;
  sharedTitle?: SlimTitle | null;
}
interface Conversation {
  id: string;
  type: 'direct' | 'group';
  name?: string | null;
  participants: { userId: string; user: SlimUser }[];
  lastMessage: Message | null;
}
type History = InfiniteData<{ items: Message[]; nextCursor: string | null }, string | undefined>;

export default function MessagesPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <Messages />
    </Suspense>
  );
}

function Messages() {
  const { user } = useAuth();
  const client = useQueryClient();
  const call = useCall();
  const initial = useSearchParams().get('c');
  const [activeId, setActiveId] = useState<string | null>(initial);
  const [dialog, setDialog] = useState<'new' | 'add' | 'movie' | 'history' | null>(null);
  const [unread, setUnread] = useState<Set<string>>(new Set());
  const [error, setError] = useState('');
  const list = usePaged<Conversation>(['conversations', user?.id], '/chat/conversations', { limit: 20 });
  const active = list.items.find((c) => c.id === activeId);

  const history = useInfiniteQuery({
    queryKey: ['messages', activeId],
    enabled: !!activeId,
    refetchOnMount: 'always',
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) =>
      (await api.get<History['pages'][number]>(`/chat/conversations/${activeId}/messages`, {
        params: { limit: 30, before: pageParam },
      })).data,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
  const messages = history.data?.pages.flatMap((p) => p.items).reverse() ?? [];
  const newestId = messages.at(-1)?.id;

  /** Apply a change to the cached history of one conversation. */
  const patch = useCallback(
    (conversationId: string, change: (items: Message[], page: number) => Message[]) => {
      client.setQueryData<History>(['messages', conversationId], (data) =>
        data && { ...data, pages: data.pages.map((p, i) => ({ ...p, items: change(p.items, i) })) },
      );
      void client.invalidateQueries({ queryKey: ['conversations'] });
    },
    [client],
  );
  const add = useCallback(
    (m: Message) =>
      patch(m.conversationId, (items, page) => {
        const others = items.filter((x) => x.id !== m.id);
        return page === 0 ? [m, ...others] : others;
      }),
    [patch],
  );

  useEffect(() => {
    const socket = getSocket();
    const onNew = (m: Message) => {
      add(m);
      if (m.conversationId !== activeId && m.senderId !== user?.id) {
        setUnread((u) => new Set(u).add(m.conversationId));
      }
    };
    const onUpdated = (m: Message) =>
      patch(m.conversationId, (items) => items.map((x) => (x.id === m.id ? m : x)));
    const onDeleted = (d: { id: string; conversationId: string }) =>
      patch(d.conversationId, (items) => items.filter((x) => x.id !== d.id));
    const refresh = () => {
      void client.invalidateQueries({ queryKey: ['conversations'] });
      void client.invalidateQueries({ queryKey: ['messages'] });
    };
    const events = {
      'message:new': onNew,
      'message:updated': onUpdated,
      'message:deleted': onDeleted,
      'conversation:new': refresh,
      'conversation:participant-left': refresh,
      ready: refresh,
    };
    Object.entries(events).forEach(([name, fn]) => socket.on(name, fn));
    return () => {
      Object.entries(events).forEach(([name, fn]) => socket.off(name, fn));
    };
  }, [activeId, user?.id, add, patch, client]);

  const open = (id: string | null) => {
    setActiveId(id);
    setError('');
    setUnread((u) => new Set([...u].filter((x) => x !== id)));
  };
  const titleOf = (c: Conversation) =>
    c.name || c.participants.find((p) => p.userId !== user?.id)?.user.displayName || 'Conversation';
  const send = async (payload: { body?: string; tmdbId?: number; type?: 'movie' | 'tv' }) => {
    const res = await emitAck<{ message: Message }>('message:send', { conversationId: activeId, ...payload });
    add(res.message);
  };
  const run = async (action: () => Promise<unknown>) => {
    setError('');
    try {
      await action();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const callButtons = [
    { type: 'voice' as const, icon: Phone, label: 'Start voice call' },
    { type: 'video' as const, icon: Video, label: 'Start video call' },
    { type: 'screen' as const, icon: MonitorUp, label: 'Share your screen' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-0">
      <PageHeader title="Messages" subtitle="Talk films with your circle." action={<Button onClick={() => setDialog('new')}>New chat</Button>} />
      <div className="grid gap-4 lg:grid-cols-12">
        <aside className={cn(panelClass, 'max-h-[70vh] space-y-1 overflow-y-auto p-3 lg:col-span-4', activeId && 'hidden lg:block')}>
          {list.isPending && <Spinner />}
          <ErrorText error={list.error} onRetry={() => list.refetch()} />
          {list.data && !list.items.length && <p className="p-4 text-center text-xs text-zinc-500">No conversations yet.</p>}
          {list.items.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => open(c.id)}
              className={cn('flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition-colors hover:bg-white/5', c.id === activeId && 'bg-[#E5A93B]/10')}
            >
              <Avatar user={c.type === 'group' ? { id: c.id, displayName: titleOf(c) } : (c.participants.find((p) => p.userId !== user?.id)?.user ?? { id: c.id, displayName: titleOf(c) })} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-white">{titleOf(c)}</span>
                <span className="block truncate text-[11px] text-zinc-500">
                  {c.lastMessage ? c.lastMessage.body || `Shared ${c.lastMessage.sharedTitle?.name}` : 'Say hello'}
                </span>
              </span>
              {unread.has(c.id) && <motion.span aria-label="Unread" initial={{ scale: 0 }} animate={{ scale: 1 }} className="h-2.5 w-2.5 rounded-full bg-[#E5A93B]" />}
            </button>
          ))}
          <LoadMore query={list} />
        </aside>

        <section className={cn('lg:col-span-8', !activeId && 'hidden lg:block')}>
          {!activeId ? (
            <EmptyState title="Pick a conversation" hint="Or start a new one." />
          ) : (
            <div className={cn(panelClass, 'flex h-[70vh] flex-col')}>
              <header className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] p-3">
                <button type="button" onClick={() => open(null)} aria-label="Back" className="text-zinc-400 lg:hidden"><ArrowLeft className="h-5 w-5" /></button>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-serif-editorial text-2xl text-white">{active ? titleOf(active) : 'Conversation'}</h2>
                  {active?.type === 'group' && (
                    <p className="truncate text-[11px] text-zinc-500">{active.participants.map((p) => p.user.displayName).join(', ')}</p>
                  )}
                </div>
                {callButtons.map(({ type, icon: Icon, label }) => (
                  <Button key={type} variant="ghost" className="px-2.5" aria-label={label} title={label} disabled={call.connecting} onClick={() => call.startCall(activeId, type)}>
                    <Icon className="h-4 w-4" />
                  </Button>
                ))}
                <Button variant="ghost" className="px-2.5" aria-label="Call history" title="Call history" onClick={() => setDialog('history')}><History className="h-4 w-4" /></Button>
                {active?.type === 'group' && (
                  <>
                    <Button variant="ghost" className="px-2.5" aria-label="Add people" title="Add people" onClick={() => setDialog('add')}><UserPlus className="h-4 w-4" /></Button>
                    <ConfirmButton
                      label="Leave"
                      onConfirm={() => run(async () => {
                        await api.delete(`/chat/conversations/${activeId}/leave`);
                        open(null);
                        await list.refetch();
                      })}
                    />
                  </>
                )}
              </header>
              {(error || call.error) && <p role="alert" className="px-4 py-2 text-xs text-rose-400">{error || call.error}</p>}

              {/* column-reverse keeps the view pinned to the newest message */}
              <div className="flex flex-1 flex-col-reverse overflow-y-auto p-4">
                <div className="space-y-3">
                  {history.isLoading && <Spinner />}
                  <ErrorText error={history.error} onRetry={() => history.refetch()} />
                  <LoadMore query={history} />
                  {history.data && !messages.length && <p className="text-center text-xs text-zinc-500">No messages yet.</p>}
                  {messages.map((m) => (
                    <Bubble
                      key={m.id}
                      message={m}
                      mine={m.senderId === user?.id}
                      animate={m.id === newestId}
                      onEdit={async (body) => {
                        const { data } = await api.patch<Message>(`/chat/messages/${m.id}`, { body });
                        patch(m.conversationId, (items) => items.map((x) => (x.id === m.id ? data : x)));
                      }}
                      onDelete={() => run(async () => {
                        await api.delete(`/chat/messages/${m.id}`);
                        patch(m.conversationId, (items) => items.filter((x) => x.id !== m.id));
                      })}
                    />
                  ))}
                </div>
              </div>
              <SendBox key={activeId} onSend={(body) => send({ body })} onMovie={() => setDialog('movie')} />
            </div>
          )}
        </section>
      </div>

      <Modal
        open={!!dialog}
        onClose={() => setDialog(null)}
        title={dialog === 'movie' ? 'Share a title' : dialog === 'history' ? 'Call history' : dialog === 'add' ? 'Add people' : 'New chat'}
      >
        {(dialog === 'new' || dialog === 'add') && (
          <PeoplePicker
            addTo={dialog === 'add' ? (activeId ?? undefined) : undefined}
            onDone={async (id) => {
              setDialog(null);
              await list.refetch();
              open(id);
            }}
          />
        )}
        {dialog === 'movie' && (
          <MovieShare onShare={async (t) => { await send({ tmdbId: t.tmdbId, type: t.type }); setDialog(null); }} />
        )}
        {dialog === 'history' && activeId && (
          <CallHistory conversationId={activeId} onJoin={(id) => { setDialog(null); void call.joinCall(id); }} />
        )}
      </Modal>
    </div>
  );
}

function SendBox({ onSend, onMovie }: { onSend: (body: string) => Promise<void>; onMovie: () => void }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  return (
    <form
      className="border-t border-white/[0.08] p-3"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!text.trim() || busy) return;
        setBusy(true);
        setError('');
        try {
          await onSend(text.trim());
          setText('');
        } catch (err) {
          setError(errorMessage(err));
        } finally {
          setBusy(false);
        }
      }}
    >
      {error && <p role="alert" className="mb-2 text-xs text-rose-400">{error}</p>}
      <div className="flex gap-2">
        <Button variant="ghost" onClick={onMovie} aria-label="Share a title"><Clapperboard className="h-4 w-4" /></Button>
        <input value={text} maxLength={4000} onChange={(e) => setText(e.target.value)} placeholder="Write a message" aria-label="Message" className={inputClass} />
        <Button type="submit" busy={busy} disabled={!text.trim()} aria-label="Send"><Send className="h-4 w-4" /></Button>
      </div>
    </form>
  );
}

function Bubble({
  message: m,
  mine,
  animate,
  onEdit,
  onDelete,
}: {
  message: Message;
  mine: boolean;
  animate: boolean;
  onEdit: (body: string) => Promise<void>;
  onDelete: () => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);
  const t = m.sharedTitle;
  return (
    <motion.div
      initial={animate ? { opacity: 0, y: 12, scale: 0.96 } : false}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={cn('flex flex-col', mine ? 'items-end' : 'items-start')}
    >
      <div className={cn('max-w-[80%] rounded-2xl px-3.5 py-2', mine ? 'bg-[#E5A93B] text-[#09090B]' : 'bg-[#18181C] text-zinc-100')}>
        {!mine && <p className="text-[11px] font-semibold text-[#E5A93B]">{m.sender.displayName}</p>}
        {t && (
          <Link href={`/title/${t.type}/${t.tmdbId}`} className="my-1 flex w-56 gap-3 rounded-xl border border-white/10 bg-[#09090B] p-2 text-white transition-transform hover:-translate-y-0.5 hover:border-[#E5A93B]/60">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={getPosterUrl(t.posterUrl, 'w342')} alt="" className="h-20 w-14 rounded-lg object-cover" />
            <span className="min-w-0">
              <span className="line-clamp-2 text-sm font-semibold">{t.name}</span>
              <span className="text-xs text-zinc-400">{t.releaseYear}</span>
              {!!t.tmdbRating && (
                <span className="flex items-center gap-1 text-xs text-[#E5A93B]"><Star className="h-3 w-3 fill-current" />{t.tmdbRating.toFixed(1)}</span>
              )}
            </span>
          </Link>
        )}
        {draft === null ? (
          <p className="whitespace-pre-wrap break-words text-sm">{m.body}</p>
        ) : (
          <form
            className="flex gap-2"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!draft.trim()) return;
              try {
                await onEdit(draft.trim());
                setDraft(null);
              } catch (err) {
                setError(err);
              }
            }}
          >
            <input autoFocus value={draft} maxLength={4000} onChange={(e) => setDraft(e.target.value)} aria-label="Edit message" className={inputClass} />
            <button type="submit" className="text-xs font-semibold">Save</button>
          </form>
        )}
      </div>
      <div className="mt-0.5 flex items-center gap-2 text-[10px] text-zinc-500">
        <span>{timeAgo(m.sentAt)}{m.editedAt && ', edited'}</span>
        {mine && (
          <>
            {m.body && <button type="button" onClick={() => setDraft(draft === null ? m.body : null)} className="hover:text-[#E5A93B]">{draft === null ? 'Edit' : 'Cancel'}</button>}
            <ConfirmButton label="Delete" onConfirm={onDelete} />
          </>
        )}
      </div>
      <ErrorText error={error} />
    </motion.div>
  );
}
