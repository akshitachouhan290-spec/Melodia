import React from "react";
import { User, Heart, Clock, Award, Play, Trash2, Calendar, FileText } from "lucide-react";
import { Song, UserStats } from "../types";

interface ProfileViewProps {
  displayName: string;
  username: string;
  avatarUrl: string;
  songs: Song[];
  stats: UserStats;
  onPlaySong: (songId: string, customQueue?: Song[]) => void;
  onToggleLike: (songId: string) => void;
  onViewSongDetails: (songId: string) => void;
  onTabChange: (tab: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  displayName,
  username,
  avatarUrl,
  songs,
  stats,
  onPlaySong,
  onToggleLike,
  onViewSongDetails,
  onTabChange
}) => {
  // Filter songs that the user has liked
  const likedSongs = songs.filter((s) => stats.likedSongIds.includes(s.id));

  // Map history logs chronologically
  const historyLogs = stats.history
    .map((log) => {
      const s = songs.find((song) => song.id === log.songId);
      return s ? { ...log, song: s } : null;
    })
    .filter((item): item is (typeof stats.history[0] & { song: Song }) => !!item);

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + " • " + d.toLocaleDateString();
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-8 animate-fade-in text-white pb-12">
      {/* Upper Profile Card Banner */}
      <div className="bg-slate-900 border border-slate-800/80 p-6 md:p-8 rounded-3xl flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-6 relative overflow-hidden">
        <img
          id="profile-large-avatar"
          src={avatarUrl}
          alt={displayName}
          className="w-24 h-24 md:w-32 md:h-32 rounded-2xl bg-slate-800 border-2 border-violet-600/40 shadow-xl object-cover relative z-10 shrink-0"
        />

        <div className="space-y-3 relative z-10 text-center md:text-left flex-1">
          <span className="inline-block px-2.5 py-1 bg-violet-600/20 text-violet-400 text-[10px] uppercase font-bold tracking-widest rounded-full border border-violet-800/30">
            Premium Streamer
          </span>
          <div>
            <h2 id="profile-display-name" className="text-2xl md:text-3xl font-extrabold tracking-tight">{displayName}</h2>
            <p id="profile-username" className="text-slate-500 text-sm mt-0.5">@{username}</p>
          </div>

          <div className="flex items-center justify-center md:justify-start space-x-6 pt-1.5 text-xs text-slate-400">
            <div className="flex items-center space-x-1.5">
              <Clock className="w-4 h-4 text-violet-500" />
              <span>{Math.round(stats.totalListeningTime)} mins streamed</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <Heart className="w-4 h-4 text-violet-500" />
              <span>{likedSongs.length} favorites</span>
            </div>
          </div>
        </div>

        {/* Ambient absolute layout details */}
        <div className="absolute right-0 top-0 bottom-0 w-1/4 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-violet-600/10 via-transparent to-transparent pointer-events-none" />
      </div>

      {/* Main split columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Liked Tracks Column */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold flex items-center space-x-2">
            <Heart className="w-5 h-5 text-violet-500 fill-current" />
            <span>Liked Tracks ({likedSongs.length})</span>
          </h3>

          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
            {likedSongs.length === 0 ? (
              <div className="bg-slate-900/40 border border-slate-800/40 rounded-2xl p-8 text-center text-slate-500">
                You haven't liked any songs yet. Browse the catalog to save favorites!
                <button
                  onClick={() => onTabChange("explore")}
                  className="block mx-auto mt-4 text-xs font-semibold text-violet-400 hover:underline"
                >
                  Explore Music
                </button>
              </div>
            ) : (
              likedSongs.map((song) => (
                <div
                  key={song.id}
                  className="flex items-center justify-between p-3 bg-slate-900/60 hover:bg-slate-900 border border-slate-800/40 rounded-xl hover:border-slate-800 transition-all group"
                >
                  <div
                    onClick={() => onViewSongDetails(song.id)}
                    className="flex items-center space-x-3 overflow-hidden flex-1 cursor-pointer"
                  >
                    <img
                      src={song.coverUrl}
                      alt={song.title}
                      className="w-10 h-10 rounded-lg object-cover bg-slate-850 shrink-0"
                    />
                    <div className="overflow-hidden">
                      <p className="text-sm font-semibold truncate text-white group-hover:text-violet-400 transition-colors">
                        {song.title}
                      </p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">{song.artist}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0 pl-2">
                    <button
                      onClick={() => onToggleLike(song.id)}
                      className="p-2 text-slate-500 hover:text-red-400 rounded-lg transition-colors"
                      title="Unlike track"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onPlaySong(song.id, songs)}
                      className="p-2 bg-slate-800 hover:bg-violet-600 rounded-lg text-white transition-all shadow-md"
                      title="Play track"
                    >
                      <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* History / Recent streams logs */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold flex items-center space-x-2">
            <Award className="w-5 h-5 text-violet-500" />
            <span>Listening History Timeline</span>
          </h3>

          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {historyLogs.length === 0 ? (
              <p className="text-sm text-slate-500 italic pl-1">No streams logged yet.</p>
            ) : (
              <div className="space-y-4 relative before:absolute before:left-5 before:top-4 before:bottom-4 before:w-0.5 before:bg-slate-800/80">
                {historyLogs.map((log, index) => (
                  <div key={log.id} className="flex items-start space-x-4 relative group">
                    {/* Timeline Node Point */}
                    <span className="w-10 h-10 bg-slate-900 border border-slate-800 flex items-center justify-center rounded-xl font-bold text-xs text-violet-400 group-hover:bg-violet-950/20 group-hover:border-violet-850 shrink-0 z-10 transition-all">
                      {historyLogs.length - index}
                    </span>

                    {/* Timeline Log Content */}
                    <div className="flex-1 bg-slate-900/40 group-hover:bg-slate-900 border border-slate-800/40 group-hover:border-slate-850 p-3 rounded-2xl flex items-center justify-between transition-all">
                      <div className="overflow-hidden flex-1">
                        <p
                          onClick={() => onViewSongDetails(log.song.id)}
                          className="text-sm font-semibold truncate hover:text-violet-400 cursor-pointer text-white"
                        >
                          {log.song.title}
                        </p>
                        <p className="text-xs text-slate-500 truncate mt-0.5">{log.song.artist}</p>
                        <p className="text-[10px] text-slate-600 flex items-center space-x-1 mt-1.5 font-medium">
                          <Calendar className="w-3 h-3 text-slate-600" />
                          <span>{formatDate(log.playedAt)}</span>
                        </p>
                      </div>

                      <button
                        onClick={() => onPlaySong(log.song.id, songs)}
                        className="p-2.5 bg-slate-800 hover:bg-violet-600 rounded-xl text-white transition-all shadow-sm shrink-0"
                      >
                        <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default ProfileView;
