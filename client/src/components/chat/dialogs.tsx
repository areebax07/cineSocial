'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { cn, getPosterUrl } from '@/lib/utils';
import { errorMessage, timeAgo, usePaged, type SlimTitle, type SlimUser } from '@/lib/social';
import { Avatar, Button, ErrorText, LoadMore, Spinner, inputClass } from '@/components/shared/ui';
import { UserSearch, useDebounced, type Person } from '@/components/social/people';

/** Pick people for a new conversation, or (addTo) add them to an existing group. */
export function PeoplePicker({ addTo, onDone }: { addTo?: string; onDone: (conversationId: string) => void }) {
  const [picked, setPicked] = useState<Person[]>([]);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const group = !addTo && picked.length > 1;

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const ids = picked.map((p) => p.id);
      if (addTo) {
        await api.post(`/chat/conversations/${addTo}/participants`, { userIds: ids });
        onDone(addTo);
      } else {
        const { data } = await api.post<{ id: string }>('/chat/conversations', {
          type: group ? 'group' : 'direct',
          participantIds: ids,
          name: group ? name.trim() : undefined,
        });
        onDone(data.id);
      }
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      {picked.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {picked.map((p) => (
            <Button key={p.id} variant="ghost" className="px-3 py-1" onClick={() => setPicked(picked.filter((x) => x.id !== p.id))}>
              {p.displayName} ×
            </Button>
          ))}
        </div>
      )}
      {group && (
        <input value={name} maxLength={80} onChange={(e) => setName(e.target.value)} placeholder="Group name" aria-label="Group name" className={inputClass} />
      )}
      <UserSearch
        renderAction={(p) => (
          <Button variant="ghost" disabled={picked.some((x) => x.id === p.id)} onClick={() => setPicked([...picked, p])}>
            Add
          </Button>
        )}
      />
      <ErrorText error={error} />
      <Button className="w-full py-3" busy={busy} disabled={!picked.length || (group && !name.trim())} onClick={submit}>
        {addTo ? 'Add to group' : group ? 'Create group' : 'Start chat'}
      </Button>
    </div>
  );
}

export function MovieShare({ onShare }: { onShare: (title: SlimTitle) => Promise<void> }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const q = useDebounced(text.trim());
  const search = useQuery({
    queryKey: ['title-share', q],
    enabled: !!q,
    queryFn: async () => (await api.get<{ results: SlimTitle[] }>('/titles/search', { params: { q } })).data.results,
  });

  return (
    <div className="space-y-3">
      <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Search movies and series" aria-label="Search movies and series" className={inputClass} />
      {search.isLoading && <Spinner />}
      <ErrorText error={search.error} />
      {error && <p role="alert" className="text-xs text-rose-400">{error}</p>}
      <div className="grid grid-cols-3 gap-3">
        {search.data?.slice(0, 12).map((t) => (
          <button
            key={`${t.type}-${t.tmdbId}`}
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setError('');
              try {
                await onShare(t);
              } catch (err) {
                setError(errorMessage(err));
              } finally {
                setBusy(false);
              }
            }}
            className="text-left transition-transform hover:-translate-y-1 disabled:opacity-50"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={getPosterUrl(t.posterUrl, 'w342')} alt="" className="aspect-[2/3] w-full rounded-xl object-cover" />
            <span className="mt-1 block truncate text-xs text-zinc-200">{t.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

interface CallRecord {
  id: string;
  type: string;
  status: string;
  startedAt: string;
  starter: SlimUser;
}

export function CallHistory({ conversationId, onJoin }: { conversationId: string; onJoin: (id: string) => void }) {
  const calls = usePaged<CallRecord>(['calls', conversationId], '/calls', { conversationId, limit: 10 });
  return (
    <div className="space-y-3">
      {calls.isPending && <Spinner />}
      <ErrorText error={calls.error} onRetry={() => calls.refetch()} />
      {calls.data && !calls.items.length && <p className="text-xs text-zinc-500">No calls yet.</p>}
      {calls.items.map((c) => {
        const live = c.status === 'ringing' || c.status === 'connected';
        return (
          <div key={c.id} className="flex items-center gap-3 text-xs text-zinc-400">
            <Avatar user={c.starter} size={28} />
            <span className="flex-1">
              <span className="block text-white">{c.starter.displayName}</span>
              <span className="capitalize">{c.type}</span>, {timeAgo(c.startedAt)}
            </span>
            {live ? (
              <Button onClick={() => onJoin(c.id)}>Join</Button>
            ) : (
              <span className={cn('capitalize', c.status === 'missed' && 'text-rose-400')}>{c.status}</span>
            )}
          </div>
        );
      })}
      <LoadMore query={calls} />
    </div>
  );
}
