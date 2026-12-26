'use client';

import { isAxiosError } from 'axios';
import { useInfiniteQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export interface SlimUser {
  id: string;
  displayName: string;
  avatarUrl?: string | null;
  bio?: string | null;
}
export interface SlimTitle {
  id?: string;
  tmdbId: number;
  type: 'movie' | 'tv';
  name: string;
  posterUrl?: string | null;
  releaseYear?: number | null;
  tmdbRating?: number | null;
}
export interface Review {
  id: string;
  userId: string;
  rating: number;
  body: string;
  createdAt: string;
  user: SlimUser;
  title: SlimTitle;
  likedByMe?: boolean;
  _count: { likes: number; comments: number };
}
export interface CommentNode {
  id: string;
  userId: string;
  body: string;
  createdAt: string;
  user: SlimUser;
  replies?: CommentNode[];
}
export interface Paged<T> {
  page: number;
  totalPages: number;
  total: number;
  items: T[];
}

export function errorMessage(error: unknown, fallback = 'Something went wrong. Try again.') {
  if (isAxiosError<{ message?: string | string[] }>(error)) {
    const message = error.response?.data?.message;
    if (message) return Array.isArray(message) ? message.join(', ') : message;
    if (!error.response) return 'Cannot reach the server. Check your connection.';
  }
  return error instanceof Error ? error.message : fallback;
}

export function timeAgo(iso: string) {
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return new Date(iso).toLocaleDateString();
}

/** Infinite query over the backend's `{ page, totalPages, items }` responses. */
export function usePaged<T>(
  key: readonly unknown[],
  url: string,
  params: Record<string, string | number | undefined> = {},
  enabled = true,
) {
  const query = useInfiniteQuery({
    queryKey: key,
    enabled,
    initialPageParam: 1,
    queryFn: async ({ pageParam }) =>
      (await api.get<Paged<T>>(url, { params: { ...params, page: pageParam } })).data,
    getNextPageParam: (last) => (last.page < last.totalPages ? last.page + 1 : undefined),
  });
  return {
    ...query,
    items: query.data?.pages.flatMap((p) => p.items) ?? [],
    total: query.data?.pages[0]?.total ?? 0,
  };
}
