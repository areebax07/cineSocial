'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Lock } from 'lucide-react';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/auth-context';
import { usePaged, type Review, type SlimUser } from '@/lib/social';
import { Avatar, Button, EmptyState, ErrorText, LoadMore, Spinner, panelClass } from '@/components/shared/ui';
import { ConnectionsDrawer, FollowButton, type ConnectionTab } from '@/components/social/people';
import { ReviewCard } from '@/components/reviews/review-card';

interface PublicProfile extends SlimUser {
  isPrivate: boolean;
  isFollowing: boolean;
  _count?: { followers: number; following: number; reviews: number; watchlist: number };
}

export default function PublicProfilePage() {
  return (
    <Suspense fallback={<Spinner />}>
      <Profile />
    </Suspense>
  );
}

function Profile() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<ConnectionTab | null>(null);
  const [error, setError] = useState<unknown>(null);
  const profile = useQuery({
    queryKey: ['profile', id, user?.id],
    queryFn: async () => (await api.get<PublicProfile>(`/users/${id}`)).data,
  });
  const data = profile.data;
  const mine = user?.id === id;
  const reviews = usePaged<Review>(
    ['reviews', 'by-user', id, user?.id], '/reviews', { userId: id, limit: 10 }, !!data && !data.isPrivate,
  );

  const message = async () => {
    setError(null);
    try {
      const res = await api.post<{ id: string }>('/chat/conversations', { type: 'direct', participantIds: [id] });
      router.push(`/messages?c=${res.data.id}`);
    } catch (err) {
      setError(err);
    }
  };

  if (profile.isPending) return <Spinner />;
  if (!data) return <div className="px-4"><ErrorText error={profile.error} onRetry={() => profile.refetch()} /></div>;

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 lg:px-0">
      <header className={cn(panelClass, 'flex flex-wrap items-center gap-4 p-6')}>
        <Avatar user={data} size={72} />
        <div className="min-w-0 flex-1">
          <h1 className="font-serif-editorial text-3xl text-white">{data.displayName}</h1>
          {data.bio && <p className="text-sm text-zinc-400">{data.bio}</p>}
          {data._count && (
            <div className="mt-2 flex gap-4 text-xs text-zinc-400">
              {(['followers', 'following'] as const).map((t) => (
                <button key={t} type="button" onClick={() => setTab(t)} className="hover:text-[#E5A93B]">
                  <b className="text-white">{data._count![t]}</b> {t}
                </button>
              ))}
              <span><b className="text-white">{data._count.reviews}</b> reviews</span>
            </div>
          )}
        </div>
        {mine ? (
          <Link href="/profile" className="text-xs text-[#E5A93B] underline">Open your profile</Link>
        ) : (
          <div className="flex gap-2">
            <FollowButton key={id} userId={id} initial={data.isFollowing} onChange={() => profile.refetch()} />
            <Button variant="ghost" onClick={message}>Message</Button>
          </div>
        )}
      </header>
      <ErrorText error={error} />
      {data.isPrivate ? (
        <p className="flex items-center justify-center gap-2 py-10 text-sm text-zinc-400">
          <Lock className="h-4 w-4" /> This profile is private.
        </p>
      ) : (
        <div className="space-y-4">
          {reviews.isPending && <Spinner />}
          <ErrorText error={reviews.error} onRetry={() => reviews.refetch()} />
          {reviews.data && !reviews.items.length && <EmptyState title="No reviews yet" />}
          {reviews.items.map((r) => (
            <ReviewCard key={r.id} review={r} showTitle onChanged={() => reviews.refetch()} />
          ))}
          <LoadMore query={reviews} />
        </div>
      )}
      <ConnectionsDrawer key={id} userId={id} tab={tab} onTab={setTab} onClose={() => setTab(null)} />
    </div>
  );
}
