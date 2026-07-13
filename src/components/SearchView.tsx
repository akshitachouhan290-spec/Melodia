import React, { useState, useEffect } from "react";
import { Search, Play, Heart, Music, ListMusic, User } from "lucide-react";
import { Song, Playlist } from "../types";

interface SearchViewProps {
  songs: Song[];
  playlists: Playlist[];
  onPlaySong: (songId: string, customQueue?: Song[]) => void;
  onViewSongDetails: (songId: string) => void;
  onViewPlaylist: (playlistId: string) => void;
}

export const SearchView: React.FC<SearchViewProps> = ({
  songs,
  playlists,
  onPlaySong,
  onViewSongDetails,
  onViewPlaylist
}) => {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  // Simple debounce logic
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

  // Filters
  const searchSongs = debouncedQuery.trim()
    ? songs.filter(
        (s) =>
          s.title.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
          s.artist.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
          s.genre.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
          s.album.toLowerCase().includes(debouncedQuery.toLowerCase())
      )
    : songs;

  // Filter Unique Artists
  const matchingArtists = Array.from(
    new Set(
      songs
        .filter((s) => s.artist.toLowerCase().includes(debouncedQuery.toLowerCase()))
        .map((s) => s.artist)
    )
  ).slice(0, 3);

  const searchPlaylists = debouncedQuery.trim()
    ? playlists.filter(
        (p) =>
          p.name.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
          p.genre.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
          p.description.toLowerCase().includes(debouncedQuery.toLowerCase())
      )
    : playlists;

  return (
    <div className="space-y-6 animate-fade-in text-white pb-12">
      {/* Search Bar Input Container */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
        <input
          id="search-input"
          type="text"
          placeholder="Search for songs, artists, albums, playlists, genres..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full bg-slate-900 border border-slate-800 focus:border-violet-600 rounded-2xl pl-12 pr-6 py-4 text-sm focus:outline-none focus:ring-1 focus:ring-violet-600 transition-all shadow-md"
          autoFocus
        />
      </div>

      {/* If search query is empty, show browse recommendations or clean helper */}
      {query.trim() === "" && (
        <div className="space-y-6">
          <div className="text-slate-500 text-center py-12">
            <Search className="w-12 h-12 text-slate-700 mx-auto mb-3" />
            <p className="text-sm">Type in the search bar above to look through your library.</p>
          </div>
        </div>
      )}

      {query.trim() !== "" && (
        <div className="space-y-8">
          {/* Section 1: Artists (if matching) */}
          {matchingArtists.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-2">
                <User className="w-4 h-4 text-violet-500" />
                <span>Matching Artists</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {matchingArtists.map((artist) => {
                  const artistSongs = songs.filter((s) => s.artist === artist);
                  return (
                    <div
                      key={artist}
                      onClick={() => {
                        setQuery(artist); // Autofill artist to filter their tracks
                      }}
                      className="flex items-center space-x-3 p-3 bg-slate-900 border border-slate-800/60 rounded-xl hover:bg-slate-850 cursor-pointer transition-colors"
                    >
                      <div className="w-10 h-10 bg-violet-950/40 text-violet-400 flex items-center justify-center rounded-full font-bold border border-violet-900/30">
                        {artist[0]}
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{artist}</p>
                        <p className="text-xs text-slate-500">{artistSongs.length} library tracks</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Section 2: Playlists (if matching) */}
          {searchPlaylists.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-2">
                <ListMusic className="w-4 h-4 text-violet-500" />
                <span>Matching Playlists</span>
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {searchPlaylists.map((playlist) => (
                  <div
                    key={playlist.id}
                    onClick={() => onViewPlaylist(playlist.id)}
                    className="p-3 bg-slate-900 border border-slate-800/60 rounded-xl hover:bg-slate-850 cursor-pointer transition-colors"
                  >
                    <img
                      src={playlist.coverUrl}
                      alt={playlist.name}
                      className="aspect-square w-full rounded-lg object-cover bg-slate-950"
                    />
                    <p className="text-xs font-semibold text-white truncate mt-2">{playlist.name}</p>
                    <p className="text-[10px] text-slate-500 truncate mt-0.5">{playlist.trackIds.length} songs</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section 3: Songs */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-2">
              <Music className="w-4 h-4 text-violet-500" />
              <span>Matching Songs</span>
            </h3>

            {searchSongs.length === 0 ? (
              <p className="text-sm text-slate-500 italic pl-2">No matching songs found in library.</p>
            ) : (
              <div className="space-y-2">
                {searchSongs.map((song) => (
                  <div
                    key={song.id}
                    className="flex items-center justify-between p-3.5 bg-slate-900/40 hover:bg-slate-900 border border-slate-850 hover:border-slate-800 rounded-xl transition-all group"
                  >
                    <div
                      onClick={() => onViewSongDetails(song.id)}
                      className="flex items-center space-x-3 overflow-hidden flex-1 cursor-pointer"
                    >
                      <img
                        src={song.coverUrl}
                        alt={song.title}
                        className="w-11 h-11 rounded-lg object-cover bg-slate-850 shrink-0"
                      />
                      <div className="overflow-hidden">
                        <p className="text-sm font-semibold truncate text-white group-hover:text-violet-400 transition-colors">
                          {song.title}
                        </p>
                        <p className="text-xs text-slate-500 truncate mt-0.5">
                          {song.artist} <span className="text-slate-600 font-normal ml-1">• {song.album}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 shrink-0 pl-2">
                      <span className="text-xs text-slate-500 font-medium bg-slate-900 px-2 py-1 rounded-md">
                        {song.genre}
                      </span>
                      <span className="flex items-center space-x-1 text-xs text-slate-500 font-semibold pr-1">
                        <Heart className="w-3.5 h-3.5 text-violet-500" fill="currentColor" />
                        <span>{song.likesCount}</span>
                      </span>
                      <button
                        onClick={() => onPlaySong(song.id, songs)}
                        className="p-2.5 bg-slate-800 hover:bg-violet-600 rounded-xl text-white transition-all shadow-md"
                        title="Play Song"
                      >
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
export default SearchView;
