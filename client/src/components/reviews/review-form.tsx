'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import type { Review } from '@/lib/social';
import { Button, ErrorText, Stars, inputClass } from '@/components/shared/ui';

export function ReviewForm({
  titleId,
  review,
  onSaved,
  onCancel,
}: {
  titleId?: string;
  review?: Review;
  onSaved: () => void;
  onCancel?: () => void;
}) {
  const [rating, setRating] = useState(review?.rating ?? 0);
  const [body, setBody] = useState(review?.body ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating || !body.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      if (review) await api.patch(`/reviews/${review.id}`, { rating, body: body.trim() });
      else await api.post('/reviews', { titleId, rating, body: body.trim() });
      onSaved();
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="flex items-center gap-2">
        <Stars value={rating} onChange={setRating} size={24} />
        <span className="font-mono-meta text-xs text-[#E5A93B]">{rating || '–'} / 5</span>
      </div>
      <textarea
        rows={4}
        value={body}
        maxLength={5000}
        onChange={(e) => setBody(e.target.value)}
        aria-label="Review text"
        placeholder="What stood out—the cinematography, pacing, performances, or ending?"
        className={inputClass}
      />
      <ErrorText error={error} />
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" busy={busy} disabled={!rating || !body.trim()} className="flex-1 py-3">
          {review ? 'Save review' : 'Publish review'}
        </Button>
      </div>
    </form>
  );
}
