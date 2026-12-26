'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { MessageSquare, Users } from 'lucide-react';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/auth-context';
import { usePaged } from '@/lib/social';
import {
  Button, EmptyState, ErrorText, LoadMore, Modal, PageHeader, Spinner, inputClass, panelClass,
} from '@/components/shared/ui';
import { useDebounced } from '@/components/social/people';
import { CommunityForm, type Community } from '@/components/communities/community-form';

export default function CommunitiesPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [text, setText] = useState('');
  const q = useDebounced(text.trim());
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);
  const list = usePaged<Community>(['communities', q, user?.id], '/communities', { q: q || undefined, limit: 12 });

  const toggle = async (c: Community) => {
    setBusyId(c.id);
    setError(null);
    try {
      if (c.isMember) await api.delete(`/communities/${c.id}/leave`);
      else await api.post(`/communities/${c.id}/join`);
      await list.refetch();
    } catch (err) {
      setError(err);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-0">
      <PageHeader
        title="Film Clubs"
        subtitle="Find your people and start a thread."
        action={<Button onClick={() => setCreating(true)}>Create club</Button>}
      />
      <input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Search clubs"
        aria-label="Search clubs"
        className={cn(inputClass, 'mb-4 max-w-md')}
      />
      <ErrorText error={error} />
      <ErrorText error={list.error} onRetry={() => list.refetch()} />
      {list.isPending && <Spinner />}
      {list.data && !list.items.length && (
        <EmptyState title="No clubs found" hint="Create one and invite your friends." />
      )}
      <div className="mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.items.map((c) => (
          <motion.div
            key={c.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -5 }}
            className={cn(panelClass, 'flex flex-col gap-3 p-5 hover:border-[#E5A93B]/50 hover:shadow-[0_14px_36px_rgba(229,169,59,0.16)]')}
          >
            <Link href={`/communities/${c.id}`} className="flex-1">
              <h2 className="font-serif-editorial text-2xl text-white">{c.name}</h2>
              <p className="mt-1 line-clamp-3 text-xs text-zinc-400">{c.description}</p>
            </Link>
            <div className="flex items-center gap-3 text-xs text-zinc-400">
              <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{c._count.members}</span>
              <span className="flex items-center gap-1"><MessageSquare className="h-3.5 w-3.5" />{c._count.posts}</span>
              {c.myRole && c.myRole !== 'member' && <span className="capitalize text-[#E5A93B]">{c.myRole}</span>}
              {c.myRole !== 'owner' && (
                <Button
                  variant={c.isMember ? 'ghost' : 'gold'}
                  busy={busyId === c.id}
                  onClick={() => toggle(c)}
                  className="ml-auto"
                >
                  {c.isMember ? 'Leave' : 'Join'}
                </Button>
              )}
            </div>
          </motion.div>
        ))}
      </div>
      <LoadMore query={list} />
      <Modal open={creating} onClose={() => setCreating(false)} title="Create a club">
        <CommunityForm onSaved={(id) => router.push(`/communities/${id}`)} />
      </Modal>
    </div>
  );
}
