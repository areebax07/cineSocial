'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { api } from '@/lib/api';
import { useAuth } from '@/context/auth-context';
import { usePaged, type SlimUser } from '@/lib/social';
import { Avatar, Button, ErrorText, LoadMore, Modal, Spinner, inputClass } from '@/components/shared/ui';

export type Person = SlimUser & { isFollowing?: boolean; isFollowedByMe?: boolean };

export function useDebounced(value: string, ms = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return debounced;
}

export function FollowButton({
  userId,
  initial,
  onChange,
}: {
  userId: string;
  initial: boolean;
  onChange?: () => void;
}) {
  const [override, setOverride] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const following = override ?? initial;

  const toggle = async () => {
    setBusy(true);
    setError(null);
    try {
      const url = `/social/follow/${userId}`;
      const { data } = await (following ? api.delete(url) : api.post(url));
      setOverride(data.following);
      onChange?.();
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <span className="text-right">
      <Button variant={following ? 'ghost' : 'gold'} busy={busy} onClick={toggle} aria-pressed={following}>
        {following ? 'Following' : 'Follow'}
      </Button>
      <ErrorText error={error} />
    </span>
  );
}

export function PersonRow({ person, action }: { person: Person; action?: React.ReactNode }) {
  return (
    <motion.li initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
      <Avatar user={person} />
      <Link href={`/profile/${person.id}`} className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-white hover:text-[#E5A93B]">{person.displayName}</span>
        {person.bio && <span className="block truncate text-[11px] text-zinc-500">{person.bio}</span>}
      </Link>
      {action}
    </motion.li>
  );
}

export function UserSearch({
  renderAction,
}: {
  renderAction: (person: Person) => React.ReactNode;
}) {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const q = useDebounced(text.trim());
  const query = usePaged<Person>(['user-search', q, user?.id], '/social/users/search', { q, limit: 10 }, !!q);

  return (
    <div className="space-y-3">
      <input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Search people by name"
        aria-label="Search people by name"
        className={inputClass}
      />
      {q && query.isPending && <Spinner className="py-3" />}
      <ErrorText error={query.error} onRetry={() => query.refetch()} />
      {q && query.data && !query.items.length && <p className="text-xs text-zinc-500">No one matches “{q}”.</p>}
      {q && (
        <ul className="space-y-3">
          {query.items.map((p) => (
            <PersonRow key={p.id} person={p} action={renderAction(p)} />
          ))}
        </ul>
      )}
      {q && <LoadMore query={query} />}
    </div>
  );
}

export type ConnectionTab = 'followers' | 'following';

export function ConnectionsDrawer({
  userId,
  tab,
  onTab,
  onClose,
}: {
  userId: string;
  tab: ConnectionTab | null;
  onTab: (tab: ConnectionTab) => void;
  onClose: () => void;
}) {
  const { user } = useAuth();
  const query = usePaged<Person>(
    ['connections', userId, tab, user?.id],
    `/social/users/${userId}/${tab}`,
    { limit: 20 },
    !!tab,
  );

  return (
    <Modal open={!!tab} onClose={onClose} title="Connections" drawer>
      <div className="mb-4 flex gap-2">
        {(['followers', 'following'] as const).map((t) => (
          <Button key={t} variant={tab === t ? 'gold' : 'ghost'} className="capitalize" onClick={() => onTab(t)}>
            {t}
          </Button>
        ))}
      </div>
      {query.isLoading && <Spinner />}
      <ErrorText error={query.error} onRetry={() => query.refetch()} />
      {query.data && !query.items.length && <p className="text-xs text-zinc-500">No one here yet.</p>}
      <ul className="space-y-3">
        {query.items.map((p) => (
          <PersonRow
            key={p.id}
            person={p}
            action={p.id !== user?.id && <FollowButton userId={p.id} initial={!!p.isFollowedByMe} />}
          />
        ))}
      </ul>
      <LoadMore query={query} />
    </Modal>
  );
}
