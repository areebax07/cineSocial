'use client';

import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/auth-context';
import { usePaged, type Paged, type Review } from '@/lib/social';
import { EmptyState, ErrorText, LoadMore, Spinner, panelClass } from '@/components/shared/ui';
import { ReviewCard } from './review-card';
import { ReviewForm } from './review-form';

export function ReviewSection({
  titleId,
  titleName,
  onCount,
}: {
  titleId: string;
  titleName: string;
  onCount: (count: number) => void;
}) {
  const { user } = useAuth();
  const list = usePaged<Review>(['reviews', titleId, user?.id], '/reviews', { titleId, limit: 10 });
  const mine = useQuery({
    queryKey: ['my-review', titleId, user?.id],
    enabled: !!user,
    queryFn: async () =>
      (await api.get<Paged<Review>>('/reviews', { params: { titleId, userId: user!.id, limit: 1 } })).data
        .total > 0,
  });
  const refresh = () => {
    list.refetch();
    mine.refetch();
  };
  const loaded = !!list.data;
  useEffect(() => {
    if (loaded) onCount(list.total);
  }, [loaded, list.total, onCount]);

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <div className={cn(panelClass, 'p-6')}>
          <h3 className="font-serif-editorial text-2xl text-white">Log Your Take</h3>
          {mine.data ? (
            <p className="mt-2 text-xs text-zinc-400">
              You’ve reviewed {titleName}. Use Edit on your review to change it.
            </p>
          ) : (
            <>
              <p className="mb-4 mt-1 text-xs text-zinc-400">
                Rate {titleName} from 1 to 5 stars and share your review with the club.
              </p>
              {mine.isPending ? <Spinner /> : <ReviewForm titleId={titleId} onSaved={refresh} />}
            </>
          )}
        </div>
      </div>
      <div className="space-y-4 lg:col-span-7">
        {list.isPending && <Spinner />}
        <ErrorText error={list.error} onRetry={refresh} />
        {loaded && list.items.length === 0 && (
          <EmptyState title="No reviews yet" hint={`Be the first to review ${titleName}.`} />
        )}
        {list.items.map((r) => (
          <ReviewCard key={r.id} review={r} onChanged={refresh} />
        ))}
        <LoadMore query={list} />
      </div>
    </div>
  );
}
