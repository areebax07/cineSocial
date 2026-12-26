'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Bell,
  Bookmark,
  MessageSquare,
  PhoneIncoming,
  PhoneMissed,
  Star,
} from 'lucide-react';
import { api } from '@/lib/api';
import { getSocket } from '@/lib/socket';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/auth-context';
import { timeAgo, type Paged, type SlimTitle, type SlimUser } from '@/lib/social';
import {
  Avatar,
  Button,
  EmptyState,
  ErrorText,
  PageHeader,
  Spinner,
  panelClass,
} from '@/components/shared/ui';

type FeedActivity = {
  id: string;
  createdAt: string;
  user: SlimUser;
  title: SlimTitle;
} & (
  | { type: 'review'; rating: number; body: string }
  | { type: 'watchlist'; status: 'want_to_watch' | 'seen' }
);

interface CallRecord {
  id: string;
  conversationId: string;
  type: 'voice' | 'video' | 'screen';
  status: string;
  startedAt: string;
  starter: SlimUser;
}

interface LiveAlert {
  id: string;
  kind: 'message' | 'call' | 'missed';
  text: string;
  href: string;
  createdAt: string;
}

export default function NotificationsPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<'all' | 'social' | 'calls'>('all');
  const [liveAlerts, setLiveAlerts] = useState<LiveAlert[]>([]);

  const feed = useQuery({
    queryKey: ['notifications-feed', user?.id],
    enabled: !!user,
    queryFn: async () =>
      (
        await api.get<{ items: FeedActivity[] }>('/social/feed', {
          params: { limit: 15 },
        })
      ).data.items,
  });

  const calls = useQuery({
    queryKey: ['notifications-calls', user?.id],
    enabled: !!user,
    queryFn: async () => {
      // 1. Get the user's conversations first
      const { data: convData } = await api.get<Paged<{ id: string }>>(
        '/chat/conversations',
        { params: { limit: 10 } },
      );
      if (!convData.items.length) return [];

      // 2. Fetch recent calls per conversation using each valid UUID
      const results = await Promise.all(
        convData.items.map((c) =>
          api
            .get<Paged<CallRecord>>('/calls', {
              params: { conversationId: c.id, limit: 5 },
            })
            .then((r) => r.data.items)
            .catch(() => [] as CallRecord[]),
        ),
      );

      // 3. Flatten and sort newest first
      return results
        .flat()
        .sort(
          (a, b) =>
            new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime(),
        );
    },
  });

  useEffect(() => {
    if (!user?.id) return;
    const socket = getSocket();

    const onMessage = (m: {
      id: string;
      conversationId: string;
      senderId: string;
      body: string;
      sentAt: string;
      sender?: SlimUser;
    }) => {
      if (m.senderId === user.id) return;
      setLiveAlerts((prev) => [
        {
          id: `msg-${m.id}`, kind: 'message', text: `${m.sender?.displayName ?? 'Someone'} sent a message${m.body ? `: "${m.body}"` : ''}`, href: `/messages?c=${m.conversationId}`,
          createdAt: m.sentAt || new Date().toISOString(),
        },
        ...prev.slice(0, 19),
      ]);
    };

    const onIncoming = (data: {
      call: { id: string; type: string; participants: { userId: string; user: SlimUser }[] };
      from: string;
    }) => {
      const caller = data.call.participants.find((p) => p.userId === data.from)?.user;
      setLiveAlerts((prev) => [
        {
          id: `call-${data.call.id}`, kind: 'call', text: `${caller?.displayName ?? 'Someone'} started a ${data.call.type} call`,
          href: `/call/${data.call.id}`, createdAt: new Date().toISOString(), }, ...prev.slice(0, 19), ]); };  const onMissed = (data: { callId: string }) => { setLiveAlerts((prev) => [ { id: `missed-${data.callId}`,
          kind: 'missed',
          text: 'You missed a call',
          href: '/messages',
          createdAt: new Date().toISOString(),
        },
        ...prev.slice(0, 19),
      ]);
      void calls.refetch();
    };

    socket.on('message:new', onMessage);
    socket.on('call:incoming', onIncoming);
    socket.on('call:missed', onMissed);
    return () => {
      socket.off('message:new', onMessage);
      socket.off('call:incoming', onIncoming);
      socket.off('call:missed', onMissed);
    };
  }, [user?.id, calls]);

  const loading = feed.isPending || calls.isPending;
  const socialItems = feed.data ?? [];
  const callItems = calls.data ?? [];

  const showLive = tab === 'all' || tab === 'calls';
  const showSocial = tab === 'all' || tab === 'social';
  const showCalls = tab === 'all' || tab === 'calls';

  const hasAnything =
    (showLive && liveAlerts.length > 0) ||
    (showSocial && socialItems.length > 0) ||
    (showCalls && callItems.length > 0);

  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 lg:px-0">
      <PageHeader
        title="Notifications"
        subtitle="Recent calls, messages, and activity from people you follow."
        action={
          liveAlerts.length > 0 ? (
            <Button variant="ghost" onClick={() => setLiveAlerts([])}>
              Clear live alerts
            </Button>
          ) : undefined
        }
      />

      <div className="flex gap-2">
        {(['all', 'social', 'calls'] as const).map((t) => (
          <Button
            key={t}
            variant={tab === t ? 'gold' : 'ghost'}
            className="capitalize"
            onClick={() => setTab(t)}
          >
            {t}
          </Button>
        ))}
      </div>

      {loading && <Spinner />}
      <ErrorText error={feed.error} onRetry={() => feed.refetch()} />
      <ErrorText error={calls.error} onRetry={() => calls.refetch()} />

      {!loading && !hasAnything && (
        <EmptyState
          title="All caught up"
          hint="Follow people or start a chat to see updates here."
        />
      )}

      <div className="space-y-3">
        {showLive &&
          liveAlerts
            .filter((a) => tab === 'all' || a.kind !== 'message')
            .map((a) => (
              <motion.div
                key={a.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  panelClass,
                  'flex items-center gap-3 border-[#E5A93B]/40 p-4',
                )}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E5A93B]/15 text-[#E5A93B]">
                  {a.kind === 'message' ? (
                    <MessageSquare className="h-4 w-4" />
                  ) : a.kind === 'missed' ? (
                    <PhoneMissed className="h-4 w-4 text-rose-400" />
                  ) : (
                    <PhoneIncoming className="h-4 w-4" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <Link
                    href={a.href}
                    className="block truncate text-sm font-medium text-white hover:text-[#E5A93B]"
                  >
                    {a.text}
                  </Link>
                  <p className="text-[11px] text-zinc-500">
                    {timeAgo(a.createdAt)} · Live
                  </p>
                </div>
              </motion.div>
            ))}

        {showCalls &&
          callItems.map((c) => {
            const missed = c.status === 'missed';
            return (
              <motion.div
                key={`call-rec-${c.id}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cn(panelClass, 'flex items-center gap-3 p-4')} > <Avatar user={c.starter} size={36} /> <div className="min-w-0 flex-1"> <p className="text-sm text-zinc-200"> <Link href={`/profile/${c.starter.id}`}
                      className="font-semibold text-white hover:text-[#E5A93B]"
                    >
                      {c.starter.displayName}
                    </Link>{' '}
                    {missed ? 'called you (missed)' : `started a ${c.type} call`}
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    {timeAgo(c.startedAt)} ·{' '}
                    <span className={cn('capitalize', missed && 'text-rose-400')}>
                      {c.status}
                    </span>
                  </p>
                </div>
                <Link
                  href={`/messages?c=${c.conversationId}`} className="text-xs text-[#E5A93B] hover:underline" > Open chat </Link> </motion.div> ); })}  {showSocial && socialItems.map((a) => ( <motion.div key={`social-${a.type}-${a.id}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cn(panelClass, 'flex items-center gap-3 p-4')} > <Avatar user={a.user} size={36} /> <div className="min-w-0 flex-1"> <p className="text-sm text-zinc-200"> <Link href={`/profile/${a.user.id}`}
                    className="font-semibold text-white hover:text-[#E5A93B]"
                  >
                    {a.user.displayName}
                  </Link>{' '}
                  {a.type === 'review' ? (
                    <>
                      reviewed{' '}
                      <Link
                        href={`/title/${a.title.type}/${a.title.tmdbId}`}
                        className="font-medium text-[#E5A93B] hover:underline"
                      >
                        {a.title.name}
                      </Link>{' '}
                      ({a.rating}/5)
                    </>
                  ) : (
                    <>
                      {a.status === 'seen' ? 'watched' : 'added to watchlist'}{' '}
                      <Link
                        href={`/title/${a.title.type}/${a.title.tmdbId}`}
                        className="font-medium text-[#E5A93B] hover:underline"
                      >
                        {a.title.name}
                      </Link>
                    </>
                  )}
                </p>
                <p className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                  {a.type === 'review' ? (
                    <Star className="h-3 w-3 text-[#E5A93B]" />
                  ) : a.type === 'watchlist' ? (
                    <Bookmark className="h-3 w-3 text-[#E5A93B]" />
                  ) : (
                    <Bell className="h-3 w-3" />
                  )}
                  {timeAgo(a.createdAt)}
                </p>
              </div>
            </motion.div>
          ))}
      </div>
    </div>
  );
}