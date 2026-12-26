import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getPosterUrl(path?: string | null, size: 'w342' | 'w500' | 'original' = 'w500') {
  if (!path) return '/placeholder-poster.svg';
  if (path.startsWith('http')) return path;
  return `https://image.tmdb.org/t/p/${size}${path}`;
}

export function getBackdropUrl(path?: string | null) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `https://image.tmdb.org/t/p/original${path}`;
}

export function getAvatarUrl(url?: string | null) {
  if (!url) return null;
  if (
    url.startsWith('http') ||
    url.startsWith('data:') ||
    url.startsWith('blob:')
  ) {
    return url;
  }
  const base = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3000';
  return `${base}${url}`;
}