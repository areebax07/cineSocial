export interface User {
  id: string;
  email: string;
  username: string;
  displayName: string;
  bio?: string | null;
  avatarUrl?: string | null;
  favouriteGenres: string[];
  moodTags: string[];
  profileVisibility: 'public' | 'friends' | 'private';
  whoCanCall: 'everyone' | 'friends' | 'nobody';
  status: string;
  createdAt: string;
}

export interface TitleItem {
  id?: string;
  tmdbId: number;
  type: 'movie' | 'tv';
  title: string;
  overview?: string | null;
  releaseYear?: number | null;
  runtimeMinutes?: number | null;
  posterPath?: string | null;
  backdropPath?: string | null;
  tmdbRating?: number | null;
  trailerYoutubeKey?: string | null;
  genres?: { id: number; name: string }[];
  cast?: {
    id: number;
    name: string;
    character: string;
    profilePath?: string | null;
  }[];
}

export interface WatchlistEntry {
  id: string;
  userId: string;
  titleId: string;
  status: 'want_to_watch' | 'seen';
  addedAt: string;
  title: TitleItem;
}