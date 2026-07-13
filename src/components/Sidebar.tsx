import React, { useState } from "react";
import { Home, Compass, Search, Sparkles, User, Settings, Plus, Music, ListMusic, LogOut, Disc } from "lucide-react";
import { Playlist } from "../types";

interface SidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  playlists: Playlist[];
  onSelectPlaylist: (playlistId: string) => void;
  selectedPlaylistId: string | null;
  onLogout: () => void;
  username: string;
  displayName: string;
  avatarUrl: string;
  onCreatePlaylist: (name: string, description: string, genre: string, coverUrl: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onTabChange,
  playlists,
  onSelectPlaylist,
  selectedPlaylistId,
  onLogout,
  username,
  displayName,
  avatarUrl,
  onCreatePlaylist
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [playlistName, setPlaylistName] = useState("");
  const [playlistDesc, setPlaylistDesc] = useState("");
  const [playlistGenre, setPlaylistGenre] = useState("Pop");
  const [playlistCover, setPlaylistCover] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!playlistName.trim()) return;

    onCreatePlaylist(
      playlistName,
      playlistDesc,
      playlistGenre,
      playlistCover || "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=400&h=400&fit=crop"
    );

    // Reset and close modal
    setPlaylistName("");
    setPlaylistDesc("");
    setPlaylistGenre("Pop");
    setPlaylistCover("");
    setIsModalOpen(false);
  };

  const navItems = [
    { id: "home", label: "Home", icon: Home },
    { id: "explore", label: "Explore", icon: Compass },
    { id: "search", label: "Search", icon: Search },
    { id: "ai-playlist", label: "AI Smart Playlist", icon: Sparkles, highlight: true },
    { id: "profile", label: "Profile", icon: User },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div
      id="sidebar"
      className="w-64 bg-slate-950 h-[calc(100vh-6rem)] flex flex-col justify-between border-r border-slate-900 p-4 shrink-0 overflow-y-auto text-slate-300"
    >
      {/* Upper Brand & Navigation */}
      <div className="space-y-6">
        {/* Brand Logo */}
        <div className="flex items-center space-x-3 px-2 py-3">
          <div className="p-2.5 bg-violet-600 rounded-xl text-white shadow-lg shadow-violet-600/30">
            <Disc className="w-6 h-6 animate-spin-slow" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-wider text-white">Melodia</h1>
            <p className="text-[10px] tracking-widest text-violet-400 uppercase font-semibold">AI Cloud Music</p>
          </div>
        </div>

        {/* Primary Menu */}
        <div className="space-y-1">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2 pb-2">Menu</p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar-nav-${item.id}`}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all group ${
                  isActive
                    ? item.highlight
                      ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-600/20"
                      : "bg-slate-900 text-white font-semibold"
                    : item.highlight
                    ? "text-violet-400 hover:bg-violet-950/20 hover:text-violet-300"
                    : "text-slate-400 hover:bg-slate-900 hover:text-white"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-slate-400 group-hover:text-white transition-colors"}`} />
                  <span>{item.label}</span>
                </div>
                {item.highlight && !isActive && (
                  <span className="w-1.5 h-1.5 bg-violet-500 rounded-full animate-ping" />
                )}
              </button>
            );
          })}
        </div>

        {/* Playlists Section */}
        <div className="space-y-2 pt-2">
          <div className="flex items-center justify-between px-2 pb-1">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Playlists</p>
            <button
              id="sidebar-create-playlist-btn"
              onClick={() => setIsModalOpen(true)}
              className="p-1 hover:bg-slate-900 hover:text-white text-slate-400 rounded-md transition-colors"
              title="Create New Playlist"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-0.5 max-h-56 overflow-y-auto pr-1">
            {playlists.length === 0 ? (
              <p className="text-xs text-slate-600 italic px-2 py-1">No playlists created.</p>
            ) : (
              playlists.map((playlist) => {
                const isSelected = selectedPlaylistId === playlist.id;
                return (
                  <button
                    key={playlist.id}
                    id={`sidebar-playlist-${playlist.id}`}
                    onClick={() => onSelectPlaylist(playlist.id)}
                    className={`w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-xs truncate transition-all text-left ${
                      isSelected
                        ? "bg-violet-950/30 text-violet-400 border border-violet-900/40"
                        : "text-slate-400 hover:bg-slate-900 hover:text-white"
                    }`}
                  >
                    <ListMusic className={`w-3.5 h-3.5 shrink-0 ${isSelected ? "text-violet-400" : "text-slate-500"}`} />
                    <span className="truncate">{playlist.name}</span>
                    {playlist.isAiGenerated && (
                      <Sparkles className="w-2.5 h-2.5 text-yellow-400 shrink-0" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* User Section (Bottom) */}
      <div className="border-t border-slate-900 pt-4 pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3 overflow-hidden">
            <img
              id="sidebar-user-avatar"
              src={avatarUrl}
              alt={displayName}
              className="w-10 h-10 rounded-xl object-cover bg-slate-800 border border-slate-800"
            />
            <div className="overflow-hidden">
              <p id="sidebar-user-name" className="text-sm font-semibold text-white truncate">{displayName}</p>
              <p className="text-[10px] text-slate-500 truncate mt-0.5">@{username}</p>
            </div>
          </div>
          <button
            id="sidebar-logout-btn"
            onClick={onLogout}
            className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-950/20 rounded-lg transition-colors"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Create Playlist Modal Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div
            id="create-playlist-modal"
            className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 text-white shadow-2xl animate-fade-in"
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h3 className="text-lg font-bold flex items-center space-x-2">
                <ListMusic className="w-5 h-5 text-violet-500" />
                <span>Create Custom Playlist</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Playlist Name *
                </label>
                <input
                  id="modal-playlist-name"
                  type="text"
                  required
                  placeholder="e.g. Chill vibes, Workout mix..."
                  value={playlistName}
                  onChange={(e) => setPlaylistName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm focus:border-violet-500 focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Description
                </label>
                <textarea
                  id="modal-playlist-desc"
                  placeholder="Describe your playlist..."
                  rows={2}
                  value={playlistDesc}
                  onChange={(e) => setPlaylistDesc(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-sm focus:border-violet-500 focus:outline-none transition-colors resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Genre / Theme
                  </label>
                  <select
                    id="modal-playlist-genre"
                    value={playlistGenre}
                    onChange={(e) => setPlaylistGenre(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:border-violet-500 focus:outline-none transition-colors"
                  >
                    <option>Pop</option>
                    <option>Synthwave</option>
                    <option>Lo-Fi</option>
                    <option>Electronic</option>
                    <option>Acoustic</option>
                    <option>Ambient</option>
                    <option>Jazz</option>
                    <option>Rock</option>
                    <option>Funk</option>
                    <option>Mix</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    Custom Cover Art
                  </label>
                  <select
                    id="modal-playlist-cover-art"
                    value={playlistCover}
                    onChange={(e) => setPlaylistCover(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:border-violet-500 focus:outline-none transition-colors"
                  >
                    <option value="">Default Synthwave</option>
                    <option value="https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=400&h=400&fit=crop">
                      Retro Microphone
                    </option>
                    <option value="https://images.unsplash.com/photo-1518609878373-06d740f60d8b?q=80&w=400&h=400&fit=crop">
                      Vinyl Retro
                    </option>
                    <option value="https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=400&h=400&fit=crop">
                      Sunset Landscape
                    </option>
                    <option value="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=400&h=400&fit=crop">
                      Neon Party
                    </option>
                  </select>
                </div>
              </div>

              <div className="flex space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 bg-slate-800 hover:bg-slate-750 py-2.5 rounded-lg text-sm font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  id="modal-submit-btn"
                  type="submit"
                  className="flex-1 bg-violet-600 hover:bg-violet-500 py-2.5 rounded-lg text-sm font-semibold transition-colors shadow-lg shadow-violet-600/30"
                >
                  Create Playlist
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default Sidebar;
