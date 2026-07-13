export interface User {
  id: string;
  username: string;
  email: string;
  displayName: string;
  avatarUrl: string;
  favoriteGenre: string;
  playbackQuality: "high" | "medium" | "low";
  theme: "dark" | "light";
  createdAt: string;
}

export interface Review {
  id: string;
  userId: string;
  username: string;
  rating: number; // 1-5
  comment: string;
  createdAt: string;
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number; // in seconds
  audioUrl: string;
  coverUrl: string;
  genre: string;
  lyrics: string;
  likesCount: number;
  reviews: Review[];
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  genre: string;
  coverUrl: string;
  trackIds: string[];
  userId: string;
  isAiGenerated: boolean;
  prompt?: string;
  createdAt: string;
}

export interface HistoryItem {
  id: string;
  songId: string;
  playedAt: string;
}

export interface UserStats {
  totalListeningTime: number; // in minutes
  favoriteGenre: string;
  likedSongIds: string[];
  history: HistoryItem[];
}
