'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { Button, ErrorText, inputClass } from '@/components/shared/ui';

export interface Community {
  id: string;
  name: string;
  description?: string | null;
  isMember: boolean;
  myRole: 'owner' | 'moderator' | 'member' | null;
  _count: { members: number; posts: number };
}

export function CommunityForm({
  community,
  onSaved,
}: {
  community?: Community;
  onSaved: (id: string) => void;
}) {
  const [name, setName] = useState(community?.name ?? '');
  const [description, setDescription] = useState(community?.description ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const body = { name: name.trim(), description: description.trim() };
      const { data } = community
        ? await api.patch<{ id: string }>(`/communities/${community.id}`, body)
        : await api.post<{ id: string }>('/communities', body);
      onSaved(data.id);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="Club name (3–60 characters)" aria-label="Club name" className={inputClass} />
      <textarea value={description} maxLength={500} rows={3} onChange={(e) => setDescription(e.target.value)} placeholder="What is this club about?" aria-label="Description" className={inputClass} />
      <ErrorText error={error} />
      <Button type="submit" busy={busy} disabled={name.trim().length < 3} className="w-full py-3">
        {community ? 'Save changes' : 'Create club'}
      </Button>
    </form>
  );
}
