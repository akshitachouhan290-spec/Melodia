import React, { useState } from "react";
import { Play, Sparkles, Heart, Compass, Music, Disc } from "lucide-react";
import { Song } from "../types";

interface ExploreViewProps {
  songs: Song[];
  onPlaySong: (songId: string, customQueue?: Song[]) => void;
  onViewSongDetails: (songId: string) => void;
}

export const ExploreView: React.FC<ExploreViewProps> = ({
  songs,
  onPlaySong,
  onViewSongDetails
}) => {
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);

  // Available genres
  const genres = ["All", "Synthwave", "Lo-Fi", "Acoustic", "Electronic", "Ambient", "Jazz", "Rock", "Pop", "Funk"];

  const filteredSongs = selectedGenre && selectedGenre !== "All"
    ? songs.filter((s) => s.genre === selectedGenre)
    : songs;

  // Most Liked (Trending)
  const trendingSongs = [...songs].sort((a, b) => b.likesCount - a.likesCount).slice(0, 4);

  // Featured Banner Track
  const featuredSong = songs[0]; // Midnight City Synth

  return (
    <div className="space-y-8 animate-fade-in text-white pb-12">
      {/* Featured Banner Hero */}
      {featuredSong && (
        <div className="relative h-64 rounded-3xl overflow-hidden shadow-2xl border border-slate-800/80 group">
          <img
            src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=1200&h=400&fit=crop"
            alt="Stage Lights"
            className="absolute inset-0 w-full h-full object-cover brightness-[0.35] group-hover:scale-101 transition-transform duration-700"
          />
          
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent" />

          {/* Banner Content */}
          <div className="absolute bottom-0 left-0 right-0 p-8 flex flex-col md:flex-row md:items-end justify-between gap-4 z-10">
            <div className="space-y-2">
              <span className="px-2.5 py-1 bg-violet-600 text-white text-[10px] uppercase font-bold tracking-widest rounded-md shadow-md shadow-violet-600/20">
                Featured Release
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight mt-1">{featuredSong.title}</h2>
              <p className="text-sm text-slate-300">
                by <span className="font-semibold text-white">{featuredSong.artist}</span> • {featuredSong.album}
              </p>
            </div>
            
            <div className="flex items-center space-x-3 shrink-0">
              <button
                onClick={() => onViewSongDetails(featuredSong.id)}
                className="px-5 py-2.5 bg-slate-800/85 hover:bg-slate-800 border border-slate-700 hover:text-white rounded-xl text-xs font-semibold transition-all"
              >
                Track Details & Lyrics
              </button>
              <button
                onClick={() => onPlaySong(featuredSong.id, songs)}
                className="flex items-center space-x-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-500 rounded-xl text-xs font-bold shadow-lg shadow-violet-600/30 hover:scale-103 transition-all"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Play Release</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Genre Categories Pills */}
      <div className="space-y-3">
        <h3 className="text-lg font-bold flex items-center space-x-2">
          <Compass className="w-5 h-5 text-violet-500" />
          <span>Browse Genres & Vibe Categories</span>
        </h3>
        <div className="flex flex-wrap gap-2 pt-1">
          {genres.map((genre) => {
            const isActive = selectedGenre === genre || (genre === "All" && selectedGenre === null);
            return (
              <button
                key={genre}
                onClick={() => setSelectedGenre(genre === "All" ? null : genre)}
                className={`px-4 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  isActive
                    ? "bg-violet-600 text-white font-semibold shadow-md shadow-violet-600/20"
                    : "bg-slate-900 text-slate-400 hover:bg-slate-850 hover:text-white border border-slate-800/40"
                }`}
              >
                {genre}
              </button>
            );
          })}
        </div>
      </div>

      {/* Dynamic Song Grid based on selected category */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">
            {selectedGenre ? `${selectedGenre} Tracks` : "All Cloud Library Tracks"}
          </h3>
          <span className="text-xs text-slate-500 font-medium">{filteredSongs.length} tracks available</span>
        </div>

        {filteredSongs.length === 0 ? (
          <div className="bg-slate-900/40 border border-slate-800/40 rounded-2xl p-12 text-center text-slate-500">
            No tracks found matching this genre category.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {filteredSongs.map((song) => (
              <div
                key={song.id}
                className="bg-slate-900 border border-slate-800/60 p-4 rounded-2xl group relative hover:bg-slate-850 hover:scale-102 transition-all shadow-md flex flex-col justify-between"
              >
                {/* Visual Thumbnail */}
                <div className="aspect-square w-full rounded-xl overflow-hidden relative shadow-inner bg-slate-950 border border-slate-800">
                  <img
                    src={song.coverUrl}
                    alt={song.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {/* Hover Quick Play Button Overlay */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onPlaySong(song.id, songs);
                      }}
                      className="p-3.5 bg-violet-600 hover:bg-violet-500 rounded-full text-white transform translate-y-2 group-hover:translate-y-0 transition-all shadow-lg shadow-violet-600/30"
                      title="Instant Play"
                    >
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </button>
                  </div>
                </div>

                {/* Track Metadata */}
                <div className="mt-3 overflow-hidden flex-1 flex flex-col justify-between">
                  <div className="cursor-pointer" onClick={() => onViewSongDetails(song.id)}>
                    <h4 className="text-sm font-semibold truncate text-white group-hover:text-violet-400 transition-colors">
                      {song.title}
                    </h4>
                    <p className="text-xs text-slate-500 truncate mt-0.5">{song.artist}</p>
                  </div>
                  
                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-800/40">
                    <span className="text-[10px] text-slate-400 font-medium px-2 py-0.5 bg-slate-950 rounded-md">
                      {song.genre}
                    </span>
                    <span className="flex items-center space-x-1 text-xs text-slate-500 font-semibold">
                      <Heart className="w-3 h-3 text-violet-500/80" fill="currentColor" />
                      <span>{song.likesCount}</span>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Trending Tracks Showcase Section */}
      <div className="space-y-4 pt-4">
        <h3 className="text-lg font-bold flex items-center space-x-2">
          <Disc className="w-5 h-5 text-violet-500 animate-spin-slow" />
          <span>Trending Cloud Music Chart</span>
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {trendingSongs.map((song, index) => (
            <div
              key={song.id}
              onClick={() => onViewSongDetails(song.id)}
              className="flex items-center justify-between p-3.5 bg-slate-900/50 hover:bg-slate-900 border border-slate-800/40 rounded-2xl hover:border-slate-800 cursor-pointer transition-all group"
            >
              <div className="flex items-center space-x-4 overflow-hidden flex-1">
                {/* Ranking Position */}
                <span className="w-6 text-center text-lg font-black text-slate-600 group-hover:text-violet-400 transition-colors">
                  #{index + 1}
                </span>
                <img
                  src={song.coverUrl}
                  alt={song.title}
                  className="w-12 h-12 rounded-xl object-cover bg-slate-800 shrink-0 border border-slate-800"
                />
                <div className="overflow-hidden">
                  <p className="text-sm font-semibold truncate text-white group-hover:text-violet-400 transition-colors">
                    {song.title}
                  </p>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {song.artist} <span className="text-slate-600 ml-1 font-normal">• {song.album}</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-4 shrink-0 pl-2">
                <span className="flex items-center space-x-1 text-xs text-slate-500 font-semibold">
                  <Heart className="w-3.5 h-3.5 text-violet-500/70" fill="currentColor" />
                  <span>{song.likesCount}</span>
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onPlaySong(song.id, songs);
                  }}
                  className="p-2 bg-slate-800 hover:bg-violet-600 rounded-xl text-white transition-all shadow-md"
                >
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
export default ExploreView;
