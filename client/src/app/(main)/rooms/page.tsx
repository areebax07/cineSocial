'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ArrowLeft, MonitorUp, Play, Radio, Users } from 'lucide-react';
import { api } from '@/lib/api';
import { cn, getPosterUrl } from '@/lib/utils';
import { useAuth } from '@/context/auth-context';
import { useCall } from '@/components/calls/call-provider';
import { errorMessage, usePaged, type SlimTitle, type SlimUser } from '@/lib/social';
import {
  Avatar,
  Button,
  EmptyState,
  ErrorText,
  PageHeader,
  Spinner,
  inputClass,
  panelClass,
} from '@/components/shared/ui';
import { UserSearch, type Person } from '@/components/social/people';

interface Conversation {
  id: string;
  type: 'direct' | 'group';
  name?: string | null;
  participants: { userId: string; user: SlimUser }[];
}

export default function RoomsPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <RoomsView />
    </Suspense>
  );
}

function RoomsView() {
  const { user } = useAuth();
  const router = useRouter();
  const call = useCall();
  const params = useSearchParams();
  const hostTmdbId = params.get('hostTmdbId');
  const hostType = (params.get('type') as 'movie' | 'tv') || 'movie';

  const [roomName, setRoomName] = useState('');
  const [invited, setInvited] = useState<Person[]>([]);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  // Load the title details if navigated from "Host Watch Room" on a title page
  const titleQuery = useQuery({
    queryKey: ['watchroom-title', hostType, hostTmdbId],
    enabled: !!hostTmdbId,
    queryFn: async () =>
      (await api.get<SlimTitle>(`/titles/${hostType}/${hostTmdbId}`)).data,
  });

  // Load existing conversations so users can launch a watch room from any group/direct chat
  const conversations = usePaged<Conversation>(
    ['conversations', user?.id],
    '/chat/conversations',
    { limit: 20 },
  );

  useEffect(() => {
    if (titleQuery.data?.name && !roomName) {
      setRoomName(`Watch Party: ${titleQuery.data.name}`);
    }
  }, [titleQuery.data?.name, roomName]);

  const titleOf = (c: Conversation) =>
    c.name ||
    c.participants.find((p) => p.userId !== user?.id)?.user.displayName ||
    'Watch Room';

  const handleHostNewRoom = async () => {
    if (!invited.length) {
      setError('Invite at least one friend to start a watch room.');
      return;
    }
    setCreating(true);
    setError('');
    try {
      const isGroup = invited.length > 1;
      const { data: conversation } = await api.post<{ id: string }>(
        '/chat/conversations',
        {
          type: isGroup ? 'group' : 'direct',
          participantIds: invited.map((p) => p.id),
          name: isGroup ? roomName.trim() || 'Watch Party' : undefined,
        },
      );

      // Start a LiveKit screen-share call tied to this conversation
      await call.startCall(conversation.id, 'screen');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 lg:px-0">
      <PageHeader
        title="Watch Rooms"
        subtitle="Screen-share movies and shows live with your circle."
        action={
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-[#E5A93B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to discover
          </Link>
        }
      />

      {hostTmdbId && (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn(panelClass, 'space-y-5 p-6')}
        >
          <div className="flex flex-wrap items-center gap-4">
            {titleQuery.isLoading ? (
              <Spinner className="py-2" />
            ) : titleQuery.data ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getPosterUrl(titleQuery.data.posterUrl, 'w342')}
                  alt={titleQuery.data.name}
                  className="h-28 w-20 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5A93B]/40 bg-[#E5A93B]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#E5A93B]">
                    <Radio className="h-3 w-3" /> Hosting Watch Room
                  </span>
                  <h2 className="font-serif-editorial text-3xl text-white">
                    {titleQuery.data.name}
                  </h2>
                  <p className="text-xs uppercase tracking-wider text-zinc-400">
                    {hostType} {titleQuery.data.releaseYear ? `• ${titleQuery.data.releaseYear}` : ''}
                  </p>
                </div>
              </>
            ) : (
              <div className="space-y-1">
                <h2 className="font-serif-editorial text-2xl text-white">
                  Host a Watch Room
                </h2>
                <p className="text-xs text-zinc-400">
                  Invite friends below to start a live screen-share session.
                </p>
              </div>
            )}
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-3">
              <label className="block text-xs font-medium text-zinc-300">
                Room name (used for group rooms)
              </label>
              <input
                value={roomName}
                maxLength={80}
                onChange={(e) => setRoomName(e.target.value)}
                placeholder="e.g. Friday Movie Night"
                className={inputClass}
              />

              {invited.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {invited.map((p) => (
                    <Button
                      key={p.id}
                      variant="ghost"
                      className="px-3 py-1"
                      onClick={() =>
                        setInvited(invited.filter((x) => x.id !== p.id))
                      }
                    >
                      {p.displayName} ×
                    </Button>
                  ))}
                </div>
              )}

              {(error || call.error) && (
                <p role="alert" className="text-xs text-rose-400">
                  {error || call.error}
                </p>
              )}

              <Button
                className="w-full py-3"
                busy={creating || call.connecting}
                disabled={!invited.length}
                onClick={handleHostNewRoom}
              >
                <MonitorUp className="h-4 w-4" />
                Start Watch Room ({invited.length} invited)
              </Button>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-medium text-zinc-300">
                Invite friends
              </label>
              <UserSearch
                renderAction={(p) => (
                  <Button
                    variant="ghost"
                    disabled={invited.some((x) => x.id === p.id)}
                    onClick={() => setInvited([...invited, p])}
                  >
                    Invite
                  </Button>
                )}
              />
            </div>
          </div>
        </motion.section>
      )}

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif-editorial text-2xl text-white">
            Start from an existing chat
          </h2>
          <Button variant="ghost" onClick={() => router.push('/messages')}>
            Open Messages
          </Button>
        </div>

        {conversations.isPending && <Spinner />}
        <ErrorText
          error={conversations.error}
          onRetry={() => conversations.refetch()}
        />
        {conversations.data && !conversations.items.length && (
          <EmptyState
            title="No rooms yet"
            hint="Start a chat in Messages or invite friends above to host a watch room."
          />
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {conversations.items.map((c) => {
            const other =
              c.type === 'group'
                ? { id: c.id, displayName: titleOf(c) }
                : (c.participants.find((p) => p.userId !== user?.id)?.user ?? {
                    id: c.id,
                    displayName: titleOf(c),
                  });
            return (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(panelClass, 'flex flex-col gap-3 p-5')}
              >
                <div className="flex items-center gap-3">
                  <Avatar user={other} />
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-serif-editorial text-xl text-white">
                      {titleOf(c)}
                    </h3>
                    <p className="flex items-center gap-1 text-xs text-zinc-400">
                      <Users className="h-3 w-3" />
                      {c.participants.length} participants
                    </p>
                  </div>
                </div>
                <div className="mt-auto flex gap-2 pt-2">
                  <Button
                    className="flex-1"
                    disabled={call.connecting}
                    onClick={() => call.startCall(c.id, 'screen')}
                  >
                    <Play className="h-3.5 w-3.5" /> Start Screen Share
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => router.push(`/messages?c=${c.id}`)}
                  >
                    Chat
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}