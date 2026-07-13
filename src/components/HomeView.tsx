import React from "react";
import { Play, Flame, Trophy, Clock, Sparkles, Heart } from "lucide-react";
import { Song, Playlist, UserStats } from "../types";

interface HomeViewProps {
  displayName: string;
  songs: Song[];
  stats: UserStats;
  playlists: Playlist[];
  onPlaySong: (songId: string, customQueue?: Song[]) => void;
  onViewSongDetails: (songId: string) => void;
  onViewPlaylist: (playlistId: string) => void;
  onTabChange: (tab: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  displayName,
  songs,
  stats,
  playlists,
  onPlaySong,
  onViewSongDetails,
  onViewPlaylist,
  onTabChange
}) => {
  // Simple greeting based on hour of the day
  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return "Good Morning";
    if (hr < 18) return "Good Afternoon";
    return "Good Evening";
  };

  // Recently played songs (map historical song IDs)
  const recentHistorySongs = stats.history
    .map((item) => songs.find((s) => s.id === item.songId))
    .filter((s): s is Song => !!s)
    // De-duplicate contiguous/nearby repeated plays for better display
    .filter((s, idx, self) => self.findIndex((x) => x.id === s.id) === idx)
    .slice(0, 4);

  // Recommendations based on favorite genre or default to highly liked
  const recommendedSongs = songs
    .filter((s) => stats.favoriteGenre !== "None" ? s.genre === stats.favoriteGenre : s.likesCount > 80)
    .slice(0, 4);

  // Fallback if no matching recommendations found
  const finalRecommendations = recommendedSongs.length > 0 ? recommendedSongs : songs.slice(0, 4);

  return (
    <div className="space-y-8 animate-fade-in text-white pb-12">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-900 via-indigo-900 to-slate-900 p-8 shadow-xl shadow-slate-950/20 border border-violet-800/20">
        <div className="relative z-10 max-w-lg space-y-3">
          <span className="inline-flex items-center space-x-1 px-3 py-1 bg-violet-500/20 text-violet-300 text-xs font-semibold rounded-full border border-violet-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Powered Cloud Streaming</span>
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight">
            {getGreeting()}, <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-300">{displayName}</span>!
          </h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            Welcome back to Melodia. Stream from your private cloud library, build prompt-based AI smart playlists, and review tracks in real-time.
          </p>
          <button
            id="home-ai-discover-btn"
            onClick={() => onTabChange("ai-playlist")}
            className="mt-4 px-5 py-2.5 bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-violet-600/30 active:scale-95 transition-all"
          >
            Generate AI Smart Playlist
          </button>
        </div>

        {/* Ambient absolute graphics */}
        <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-[radial-gradient(circle_at_bottom_right,_var(--tw-gradient-stops))] from-violet-600/20 via-transparent to-transparent pointer-events-none rounded-r-3xl" />
      </div>

      {/* Stats Summary Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Minutes */}
        <div className="bg-slate-900 border border-slate-800/60 rounded-2xl p-5 flex items-center space-x-4 shadow-sm">
          <div className="p-3 bg-emerald-950/40 text-emerald-400 rounded-xl border border-emerald-900/30">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Listening Time</p>
            <h3 id="home-stat-minutes" className="text-2xl font-bold mt-1 text-white">
              {Math.round(stats.totalListeningTime)} <span className="text-xs font-normal text-slate-400">mins</span>
            </h3>
          </div>
        </div>

        {/* Top Genre */}
        <div className="bg-slate-900 border border-slate-800/60 rounded-2xl p-5 flex items-center space-x-4 shadow-sm">
          <div className="p-3 bg-violet-950/40 text-violet-400 rounded-xl border border-violet-900/30">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Top Genre</p>
            <h3 id="home-stat-genre" className="text-2xl font-bold mt-1 text-white">
              {stats.favoriteGenre}
            </h3>
          </div>
        </div>

        {/* Saved Playlists */}
        <div className="bg-slate-900 border border-slate-800/60 rounded-2xl p-5 flex items-center space-x-4 shadow-sm">
          <div className="p-3 bg-sky-950/40 text-sky-400 rounded-xl border border-sky-900/30">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Your Playlists</p>
            <h3 id="home-stat-playlists" className="text-2xl font-bold mt-1 text-white">
              {playlists.length} <span className="text-xs font-normal text-slate-400">active</span>
            </h3>
          </div>
        </div>
      </div>

      {/* Main content columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recently Played */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold tracking-tight text-white">Recently Played</h3>
            {stats.history.length > 0 && (
              <button
                onClick={() => onTabChange("profile")}
                className="text-xs font-semibold text-violet-400 hover:text-violet-300 transition-colors"
              >
                View Full History
              </button>
            )}
          </div>

          <div className="space-y-3">
            {recentHistorySongs.length === 0 ? (
              <div className="bg-slate-900/40 border border-slate-800/40 rounded-2xl p-8 text-center">
                <p className="text-sm text-slate-500">Your recent plays will appear here.</p>
                <button
                  onClick={() => onTabChange("explore")}
                  className="mt-3 text-xs font-semibold text-violet-400 hover:underline"
                >
                  Explore Songs
                </button>
              </div>
            ) : (
              recentHistorySongs.map((song) => (
                <div
                  key={song.id}
                  className="flex items-center justify-between p-3 bg-slate-900/60 hover:bg-slate-900 border border-slate-800/40 rounded-xl hover:border-slate-800 transition-all group"
                >
                  <div
                    className="flex items-center space-x-3 cursor-pointer overflow-hidden flex-1"
                    onClick={() => onViewSongDetails(song.id)}
                  >
                    <img
                      src={song.coverUrl}
                      alt={song.title}
                      className="w-12 h-12 rounded-lg object-cover bg-slate-800"
                    />
                    <div className="overflow-hidden">
                      <p className="text-sm font-semibold truncate group-hover:text-violet-400 transition-colors">
                        {song.title}
                      </p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">{song.artist}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => onPlaySong(song.id, songs)}
                    className="p-2.5 bg-slate-800 hover:bg-violet-600 rounded-xl text-white transition-all shadow-md group-hover:scale-105"
                  >
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Dynamic AI Suggestions */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <h3 className="text-lg font-bold tracking-tight text-white">Recommended For You</h3>
            <span className="px-2 py-0.5 bg-violet-600/10 border border-violet-800/30 text-violet-400 text-[10px] uppercase tracking-wider font-semibold rounded-md">
              AI Powered
            </span>
          </div>

          <div className="space-y-3">
            {finalRecommendations.map((song) => (
              <div
                key={song.id}
                className="flex items-center justify-between p-3 bg-slate-900/60 hover:bg-slate-900 border border-slate-800/40 rounded-xl hover:border-slate-800 transition-all group"
              >
                <div
                  className="flex items-center space-x-3 cursor-pointer overflow-hidden flex-1"
                  onClick={() => onViewSongDetails(song.id)}
                >
                  <img
                    src={song.coverUrl}
                    alt={song.title}
                    className="w-12 h-12 rounded-lg object-cover bg-slate-800"
                  />
                  <div className="overflow-hidden">
                    <p className="text-sm font-semibold truncate group-hover:text-violet-400 transition-colors">
                      {song.title}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {song.artist} <span className="text-slate-600 font-normal ml-1">• {song.genre}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="flex items-center space-x-1 text-slate-500 text-xs pr-2">
                    <Heart className="w-3.5 h-3.5 text-violet-500/70" fill="currentColor" />
                    <span>{song.likesCount}</span>
                  </span>
                  <button
                    onClick={() => onPlaySong(song.id, songs)}
                    className="p-2.5 bg-slate-800 hover:bg-violet-600 rounded-xl text-white transition-all shadow-md group-hover:scale-105"
                  >
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Playlists Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold tracking-tight text-white">Your Collections</h3>
        {playlists.length === 0 ? (
          <div className="bg-slate-900/40 border border-slate-800/40 rounded-2xl p-6 text-center text-slate-500 text-sm">
            You haven't created any playlists yet. Use the "+" in the sidebar to create your first collection!
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {playlists.slice(0, 4).map((playlist) => (
              <div
                key={playlist.id}
                onClick={() => onViewPlaylist(playlist.id)}
                className="bg-slate-900 border border-slate-800/60 p-4 rounded-2xl cursor-pointer hover:bg-slate-850 hover:scale-102 hover:border-slate-700 transition-all group shadow-md"
              >
                <div className="aspect-square w-full rounded-xl overflow-hidden relative shadow-inner bg-slate-950 border border-slate-800">
                  <img
                    src={playlist.coverUrl}
                    alt={playlist.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {playlist.isAiGenerated && (
                    <span className="absolute top-2 right-2 p-1.5 bg-violet-600 rounded-lg text-white shadow-md">
                      <Sparkles className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
                <h4 className="text-sm font-semibold truncate text-white mt-3 group-hover:text-violet-400 transition-colors">
                  {playlist.name}
                </h4>
                <p className="text-xs text-slate-500 truncate mt-1">
                  {playlist.trackIds.length} tracks • {playlist.genre}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
export default HomeView;
