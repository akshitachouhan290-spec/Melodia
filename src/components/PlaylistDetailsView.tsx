import React, { useState } from "react";
import { ChevronLeft, Play, Trash2, Plus, Music, ListMusic, Sparkles, Clock, Calendar } from "lucide-react";
import { Playlist, Song } from "../types";

interface PlaylistDetailsViewProps {
  playlistId: string;
  playlists: Playlist[];
  songs: Song[];
  onBack: () => void;
  onPlaySong: (songId: string, customQueue?: Song[]) => void;
  onUpdatePlaylist: (playlistId: string, updates: Partial<Playlist>) => Promise<boolean>;
  onDeletePlaylist: (playlistId: string) => Promise<boolean>;
  onViewSongDetails: (songId: string) => void;
}

export const PlaylistDetailsView: React.FC<PlaylistDetailsViewProps> = ({
  playlistId,
  playlists,
  songs,
  onBack,
  onPlaySong,
  onUpdatePlaylist,
  onDeletePlaylist,
  onViewSongDetails
}) => {
  const playlist = playlists.find((p) => p.id === playlistId);
  const [selectedSongToAdd, setSelectedSongToAdd] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  if (!playlist) {
    return (
      <div className="text-center py-12 text-slate-400 space-y-4 animate-fade-in">
        <p>Playlist not found.</p>
        <button onClick={onBack} className="text-sm font-semibold text-violet-400 hover:underline">
          Go Back
        </button>
      </div>
    );
  }

  // Populate song objects from trackIds
  const playlistSongs = playlist.trackIds
    .map((id) => songs.find((s) => s.id === id))
    .filter((s): s is Song => !!s);

  // Available songs that are NOT in the playlist currently
  const remainingSongsToSelect = songs.filter((s) => !playlist.trackIds.includes(s.id));

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const handlePlayPlaylist = () => {
    if (playlistSongs.length === 0) return;
    // Play the first track and load the full playlistSongs as the audio queue
    onPlaySong(playlistSongs[0].id, playlistSongs);
  };

  const handleAddTrack = async () => {
    if (!selectedSongToAdd || isUpdating) return;

    setIsUpdating(true);
    const updatedTrackIds = [...playlist.trackIds, selectedSongToAdd];
    const success = await onUpdatePlaylist(playlist.id, { trackIds: updatedTrackIds });
    setIsUpdating(false);

    if (success) {
      setSelectedSongToAdd("");
    }
  };

  const handleRemoveTrack = async (songId: string) => {
    if (isUpdating) return;

    setIsUpdating(true);
    const updatedTrackIds = playlist.trackIds.filter((id) => id !== songId);
    await onUpdatePlaylist(playlist.id, { trackIds: updatedTrackIds });
    setIsUpdating(false);
  };

  const handleDeleteClick = async () => {
    if (window.confirm(`Are you sure you want to delete the playlist "${playlist.name}"?`)) {
      const success = await onDeletePlaylist(playlist.id);
      if (success) {
        onBack();
      }
    }
  };

  return (
    <div className="space-y-6 animate-fade-in text-white pb-12">
      {/* Back Button */}
      <button
        id="playlist-back-btn"
        onClick={onBack}
        className="flex items-center space-x-1.5 text-slate-400 hover:text-white text-xs font-semibold uppercase tracking-wider group transition-colors"
      >
        <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
        <span>Back</span>
      </button>

      {/* Playlist Header Card */}
      <div className="bg-slate-900/40 border border-slate-800/40 p-6 rounded-3xl flex flex-col md:flex-row items-center md:items-start gap-6 relative overflow-hidden">
        {/* Cover Art */}
        <div className="w-40 h-40 md:w-44 md:h-44 rounded-2xl overflow-hidden relative shadow-2xl bg-slate-950 shrink-0 border border-slate-800">
          <img
            id="playlist-cover-art"
            src={playlist.coverUrl}
            alt={playlist.name}
            className="w-full h-full object-cover"
          />
          {playlist.isAiGenerated && (
            <span className="absolute top-2 right-2 p-1.5 bg-violet-600 rounded-lg text-white shadow-md">
              <Sparkles className="w-4 h-4" />
            </span>
          )}
        </div>

        {/* Text Details */}
        <div className="flex-1 space-y-3 text-center md:text-left relative z-10 flex flex-col h-full justify-between">
          <div className="space-y-1">
            <span className="inline-block px-2.5 py-0.5 bg-violet-600/10 border border-violet-800/20 text-violet-400 text-[10px] uppercase font-bold tracking-widest rounded-md">
              {playlist.genre} • {playlist.isAiGenerated ? "AI Curated" : "Custom Mix"}
            </span>
            <h2 id="playlist-title" className="text-2xl md:text-3xl font-extrabold tracking-tight mt-1">{playlist.name}</h2>
            <p id="playlist-desc" className="text-slate-400 text-sm max-w-xl">
              {playlist.description || "A custom musical collection crafted on Melodia."}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-slate-500 pt-1">
            <div>
              Tracks count: <span className="font-semibold text-white">{playlistSongs.length}</span>
            </div>
            <div className="w-1.5 h-1.5 bg-slate-800 rounded-full" />
            <div className="flex items-center space-x-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>
                Total Duration:{" "}
                <span className="font-semibold text-white">
                  {Math.round(playlistSongs.reduce((acc, s) => acc + s.duration, 0) / 60)} mins
                </span>
              </span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-3">
            <button
              id="playlist-play-btn"
              disabled={playlistSongs.length === 0}
              onClick={handlePlayPlaylist}
              className="flex items-center space-x-2 px-6 py-2.5 bg-violet-600 hover:bg-violet-500 disabled:bg-slate-800 disabled:text-slate-600 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl shadow-lg shadow-violet-600/20 hover:scale-103 transition-all"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Play Playlist</span>
            </button>
            <button
              id="playlist-delete-btn"
              onClick={handleDeleteClick}
              className="p-2.5 rounded-xl border border-red-900/30 text-red-400 hover:text-white bg-red-950/10 hover:bg-red-900 transition-all text-xs flex items-center space-x-1"
              title="Delete Playlist"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete Collection</span>
            </button>
          </div>
        </div>

        {/* Background design */}
        <div className="absolute right-0 top-0 bottom-0 w-1/4 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-violet-600/5 via-transparent to-transparent pointer-events-none" />
      </div>

      {/* Playlist tracks listing */}
      <div className="space-y-4">
        <h3 className="text-base font-bold flex items-center space-x-2">
          <ListMusic className="w-4 h-4 text-violet-500" />
          <span>Playlist Tracks ({playlistSongs.length})</span>
        </h3>

        {playlistSongs.length === 0 ? (
          <div className="bg-slate-900/20 border border-slate-850 p-12 rounded-2xl text-center text-slate-500 text-sm">
            This playlist has no tracks yet. Use the selector below to add tracks!
          </div>
        ) : (
          <div className="bg-slate-900/20 border border-slate-850 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-400">
                <thead className="bg-slate-900/60 border-b border-slate-850 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-3.5 font-bold w-12 text-center">#</th>
                    <th className="px-6 py-3.5 font-bold">Title</th>
                    <th className="px-6 py-3.5 font-bold">Album</th>
                    <th className="px-6 py-3.5 font-bold">Genre</th>
                    <th className="px-6 py-3.5 font-bold w-20 text-center">Duration</th>
                    <th className="px-6 py-3.5 font-bold w-20 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850/40">
                  {playlistSongs.map((song, index) => (
                    <tr
                      key={song.id}
                      className="hover:bg-slate-900/60 transition-colors group cursor-pointer"
                    >
                      <td
                        onClick={() => onViewSongDetails(song.id)}
                        className="px-6 py-3.5 font-semibold text-slate-600 text-center group-hover:text-violet-400 transition-colors"
                      >
                        {index + 1}
                      </td>
                      <td
                        onClick={() => onViewSongDetails(song.id)}
                        className="px-6 py-3.5 font-semibold text-white group-hover:text-violet-400 transition-colors"
                      >
                        <div className="flex items-center space-x-3">
                          <img
                            src={song.coverUrl}
                            alt={song.title}
                            className="w-9 h-9 rounded-md object-cover bg-slate-850 shrink-0"
                          />
                          <div className="overflow-hidden max-w-xs md:max-w-sm">
                            <p className="truncate">{song.title}</p>
                            <p className="text-xs text-slate-500 truncate font-normal mt-0.5">{song.artist}</p>
                          </div>
                        </div>
                      </td>
                      <td onClick={() => onViewSongDetails(song.id)} className="px-6 py-3.5 text-slate-400 truncate">
                        {song.album}
                      </td>
                      <td onClick={() => onViewSongDetails(song.id)} className="px-6 py-3.5 text-slate-400 font-medium">
                        <span className="text-xs px-2 py-0.5 bg-slate-900 rounded-md">{song.genre}</span>
                      </td>
                      <td onClick={() => onViewSongDetails(song.id)} className="px-6 py-3.5 text-slate-400 text-center font-semibold">
                        {formatDuration(song.duration)}
                      </td>
                      <td className="px-6 py-3.5 text-center">
                        <div className="flex items-center justify-center space-x-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onPlaySong(song.id, playlistSongs);
                            }}
                            className="p-1.5 bg-slate-800 hover:bg-violet-600 rounded-lg text-white transition-all shadow-sm"
                            title="Play Track"
                          >
                            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveTrack(song.id);
                            }}
                            disabled={isUpdating}
                            className="p-1.5 hover:bg-red-950/20 hover:text-red-400 text-slate-600 rounded-lg transition-all"
                            title="Remove from playlist"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Add track dropdown select footer */}
      {remainingSongsToSelect.length > 0 && (
        <div className="bg-slate-900/20 border border-slate-850 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <h4 className="text-sm font-semibold">Expand this Collection</h4>
            <p className="text-xs text-slate-500">Pick any available cloud library track to add to this playlist.</p>
          </div>
          <div className="flex items-center space-x-3 shrink-0">
            <select
              id="playlist-add-track-dropdown"
              value={selectedSongToAdd}
              onChange={(e) => setSelectedSongToAdd(e.target.value)}
              className="bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs focus:border-violet-600 focus:outline-none transition-colors max-w-xs"
            >
              <option value="">-- Select Song to Add --</option>
              {remainingSongsToSelect.map((song) => (
                <option key={song.id} value={song.id}>
                  {song.title} - {song.artist} ({song.genre})
                </option>
              ))}
            </select>
            <button
              id="playlist-add-track-submit-btn"
              disabled={!selectedSongToAdd || isUpdating}
              onClick={handleAddTrack}
              className="flex items-center space-x-1 px-4 py-2 bg-violet-600 hover:bg-violet-500 disabled:bg-slate-800 disabled:text-slate-600 rounded-xl text-xs font-bold shadow-md shadow-violet-600/10 active:scale-95 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Track</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
export default PlaylistDetailsView;
