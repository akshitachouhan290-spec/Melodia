import React, { useEffect, useState } from "react";
import { Sidebar } from "./components/Sidebar";
import { AudioPlayer } from "./components/AudioPlayer";
import { LoginView, SignupView } from "./components/AuthViews";
import { HomeView } from "./components/HomeView";
import { ExploreView } from "./components/ExploreView";
import { SearchView } from "./components/SearchView";
import { AISmartPlaylistView } from "./components/AISmartPlaylistView";
import { ProfileView } from "./components/ProfileView";
import { SettingsView } from "./components/SettingsView";
import { SongDetailsView } from "./components/SongDetailsView";
import { PlaylistDetailsView } from "./components/PlaylistDetailsView";
import { Song, Playlist, User, UserStats } from "./types";

export default function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem("melodia-token"));
  const [user, setUser] = useState<User | null>(null);
  const [songs, setSongs] = useState<Song[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [stats, setStats] = useState<UserStats | null>(null);

  // Router Tabs / Sub-views
  const [currentTab, setCurrentTab] = useState<string>("home");
  const [selectedSongId, setSelectedSongId] = useState<string | null>(null);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [authView, setAuthView] = useState<"login" | "signup">("login");
  const [appLoading, setAppLoading] = useState(true);

  // Audio Player State Engine
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [audioQueue, setAudioQueue] = useState<Song[]>([]);
  const [queueIndex, setQueueIndex] = useState<number>(0);

  // Load user data on startup if token exists
  useEffect(() => {
    const bootstrap = async () => {
      const activeToken = localStorage.getItem("melodia-token");
      if (activeToken) {
        try {
          // Fetch current profile
          const userRes = await fetch("/api/auth/me", {
            headers: { Authorization: `Bearer ${activeToken}` }
          });
          if (userRes.ok) {
            const userData = await userRes.json();
            setUser(userData);
            
            // Parallel fetch supporting data
            const [songsRes, playlistsRes, statsRes] = await Promise.all([
              fetch("/api/songs", { headers: { Authorization: `Bearer ${activeToken}` } }),
              fetch("/api/playlists", { headers: { Authorization: `Bearer ${activeToken}` } }),
              fetch("/api/stats", { headers: { Authorization: `Bearer ${activeToken}` } })
            ]);

            if (songsRes.ok) setSongs(await songsRes.json());
            if (playlistsRes.ok) setPlaylists(await playlistsRes.json());
            if (statsRes.ok) setStats(await statsRes.json());
          } else {
            // Bad token
            localStorage.removeItem("melodia-token");
            setToken(null);
          }
        } catch (err) {
          console.error("Bootstrap error:", err);
        }
      } else {
        // Fetch public songs catalog anyway
        try {
          const songsRes = await fetch("/api/songs");
          if (songsRes.ok) setSongs(await songsRes.json());
        } catch (err) {
          console.error("Public songs bootstrap error:", err);
        }
      }
      setAppLoading(false);
    };

    bootstrap();
  }, [token]);

  // Listener for "song-played" duration trigger to update listening history
  useEffect(() => {
    const handleHistoryPlayed = async (e: Event) => {
      const songId = (e as CustomEvent).detail;
      const activeToken = localStorage.getItem("melodia-token");
      if (!activeToken || !songId) return;

      try {
        const res = await fetch("/api/stats/history", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${activeToken}`
          },
          body: JSON.stringify({ songId })
        });

        if (res.ok) {
          const updatedStats = await res.json();
          setStats(updatedStats);
        }
      } catch (err) {
        console.error("Failed to post history telemetry:", err);
      }
    };

    window.addEventListener("song-played", handleHistoryPlayed);
    return () => window.removeEventListener("song-played", handleHistoryPlayed);
  }, []);

  // Auth Operations
  const handleLogin = async (email: string, pass: string) => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: pass })
      });

      const data = await res.json();
      if (res.ok && data.token) {
        localStorage.setItem("melodia-token", data.token);
        setToken(data.token);
        setCurrentTab("home");
        return { success: true };
      }
      return { success: false, error: data.error || "Login failed." };
    } catch (err) {
      return { success: false, error: "Network error during authentication." };
    }
  };

  const handleSignup = async (username: string, email: string, pass: string, name: string) => {
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password: pass, displayName: name })
      });

      const data = await res.json();
      if (res.ok) {
        // Success: automatically trigger login
        return await handleLogin(email, pass);
      }
      return { success: false, error: data.error || "Sign up failed." };
    } catch (err) {
      return { success: false, error: "Network error during sign up." };
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("melodia-token");
    setUser(null);
    setToken(null);
    setStats(null);
    setPlaylists([]);
    setCurrentSong(null);
    setIsPlaying(false);
    setAudioQueue([]);
    setQueueIndex(0);
    setCurrentTab("home");
    setAuthView("login");
  };

  // Playback Operations
  const handlePlaySong = (songId: string, customQueue?: Song[]) => {
    const activeQueue = customQueue && customQueue.length > 0 ? customQueue : songs;
    const targetIdx = activeQueue.findIndex((s) => s.id === songId);

    if (targetIdx !== -1) {
      setAudioQueue(activeQueue);
      setQueueIndex(targetIdx);
      setCurrentSong(activeQueue[targetIdx]);
      setIsPlaying(true);
    }
  };

  const handleNextSong = () => {
    if (audioQueue.length === 0) return;
    const nextIdx = (queueIndex + 1) % audioQueue.length;
    setQueueIndex(nextIdx);
    setCurrentSong(audioQueue[nextIdx]);
    setIsPlaying(true);
  };

  const handlePrevSong = () => {
    if (audioQueue.length === 0) return;
    const prevIdx = (queueIndex - 1 + audioQueue.length) % audioQueue.length;
    setQueueIndex(prevIdx);
    setCurrentSong(audioQueue[prevIdx]);
    setIsPlaying(true);
  };

  const handleToggleLike = async (songId: string) => {
    const activeToken = localStorage.getItem("melodia-token");
    if (!activeToken) return;

    try {
      const isCurrentlyLiked = user?.likedSongIds.includes(songId);
      const method = isCurrentlyLiked ? "DELETE" : "POST";

      const res = await fetch(`/api/songs/${songId}/like`, {
        method,
        headers: { Authorization: `Bearer ${activeToken}` }
      });

      if (res.ok) {
        const updatedUser = await res.json();
        setUser(updatedUser);

        // Update local stats and songs liked count
        if (stats) {
          setStats({
            ...stats,
            likedSongIds: updatedUser.likedSongIds
          });
        }

        setSongs((prev) =>
          prev.map((s) => {
            if (s.id === songId) {
              return {
                ...s,
                likesCount: isCurrentlyLiked ? Math.max(0, s.likesCount - 1) : s.likesCount + 1
              };
            }
            return s;
          })
        );
      }
    } catch (err) {
      console.error("Error toggling like:", err);
    }
  };

  // Playlist Operations
  const handleCreatePlaylist = async (name: string, description: string, genre: string, coverUrl: string) => {
    const activeToken = localStorage.getItem("melodia-token");
    if (!activeToken) return;

    try {
      const res = await fetch("/api/playlists", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${activeToken}`
        },
        body: JSON.stringify({ name, description, genre, coverUrl })
      });

      if (res.ok) {
        const newPlaylist = await res.json();
        setPlaylists((prev) => [...prev, newPlaylist]);
        setSelectedPlaylistId(newPlaylist.id);
        setCurrentTab("playlist-details");
      }
    } catch (err) {
      console.error("Failed to create playlist:", err);
    }
  };

  const handleUpdatePlaylist = async (playlistId: string, updates: Partial<Playlist>) => {
    const activeToken = localStorage.getItem("melodia-token");
    if (!activeToken) return false;

    try {
      const res = await fetch(`/api/playlists/${playlistId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${activeToken}`
        },
        body: JSON.stringify(updates)
      });

      if (res.ok) {
        const updated = await res.json();
        setPlaylists((prev) => prev.map((p) => (p.id === playlistId ? updated : p)));
        return true;
      }
      return false;
    } catch (err) {
      console.error("Failed updating playlist:", err);
      return false;
    }
  };

  const handleDeletePlaylist = async (playlistId: string) => {
    const activeToken = localStorage.getItem("melodia-token");
    if (!activeToken) return false;

    try {
      const res = await fetch(`/api/playlists/${playlistId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${activeToken}` }
      });

      if (res.ok) {
        setPlaylists((prev) => prev.filter((p) => p.id !== playlistId));
        if (selectedPlaylistId === playlistId) {
          setSelectedPlaylistId(null);
          setCurrentTab("home");
        }
        return true;
      }
      return false;
    } catch (err) {
      console.error("Failed to delete playlist:", err);
      return false;
    }
  };

  // AI Generation
  const handleGenerateAIPlaylist = async (prompt: string) => {
    const activeToken = localStorage.getItem("melodia-token");
    if (!activeToken) throw new Error("Authentication required.");

    const res = await fetch("/api/ai/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${activeToken}`
      },
      body: JSON.stringify({ prompt })
    });

    const data = await res.json();
    if (res.ok && data.id) {
      setPlaylists((prev) => [...prev, data]);
      return data;
    } else {
      throw new Error(data.error || "Failed AI smart playlist creation.");
    }
  };

  // Profile Preferences Edits
  const handleUpdateProfile = async (updates: Partial<User>) => {
    const activeToken = localStorage.getItem("melodia-token");
    if (!activeToken) return false;

    try {
      const res = await fetch("/api/auth/update", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${activeToken}`
        },
        body: JSON.stringify(updates)
      });

      if (res.ok) {
        const updatedUser = await res.json();
        setUser(updatedUser);
        return true;
      }
      return false;
    } catch (err) {
      console.error("Failed to update profile details:", err);
      return false;
    }
  };

  const handleChangePassword = async (oldPw: string, newPw: string) => {
    const activeToken = localStorage.getItem("melodia-token");
    if (!activeToken) return { success: false, error: "Auth required." };

    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${activeToken}`
        },
        body: JSON.stringify({ oldPassword: oldPw, newPassword: newPw })
      });

      const data = await res.json();
      if (res.ok) {
        return { success: true };
      }
      return { success: false, error: data.error || "Failed to change password." };
    } catch (err) {
      return { success: false, error: "Network error." };
    }
  };

  // Song Reviews submission
  const handleAddReview = async (songId: string, rating: number, comment: string) => {
    const activeToken = localStorage.getItem("melodia-token");
    if (!activeToken) return false;

    try {
      const res = await fetch(`/api/songs/${songId}/review`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${activeToken}`
        },
        body: JSON.stringify({ rating, comment })
      });

      if (res.ok) {
        const updatedSong = await res.json();
        setSongs((prev) => prev.map((s) => (s.id === songId ? updatedSong : s)));
        return true;
      }
      return false;
    } catch (err) {
      console.error("Failed to post review comment:", err);
      return false;
    }
  };

  // Fast direct navigation wrappers
  const handleViewSongDetails = (songId: string) => {
    setSelectedSongId(songId);
    setCurrentTab("song-details");
  };

  const handleViewPlaylist = (playlistId: string) => {
    setSelectedPlaylistId(playlistId);
    setCurrentTab("playlist-details");
  };

  // Rendering Loader
  if (appLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white space-y-4">
        <div className="w-12 h-12 rounded-full border-4 border-violet-500/20 border-t-violet-600 animate-spin" />
        <p className="text-xs text-slate-500 font-semibold tracking-widest uppercase">Initializing Melodia Cloud...</p>
      </div>
    );
  }

  // If user is not authenticated, render Login/Signup pages
  if (!user) {
    if (authView === "signup") {
      return (
        <SignupView
          onSignup={handleSignup}
          onGoToLogin={() => setAuthView("login")}
        />
      );
    }
    return (
      <LoginView
        onLogin={handleLogin}
        onGoToSignup={() => setAuthView("signup")}
      />
    );
  }

  const defaultStats: UserStats = stats || {
    id: user.id,
    userId: user.id,
    totalListeningTime: 0,
    favoriteGenre: "None",
    likedSongIds: user.likedSongIds,
    history: []
  };

  // Render Sub-view Content based on current active tab
  const renderTabContent = () => {
    switch (currentTab) {
      case "home":
        return (
          <HomeView
            displayName={user.displayName}
            songs={songs}
            stats={defaultStats}
            playlists={playlists}
            onPlaySong={handlePlaySong}
            onViewSongDetails={handleViewSongDetails}
            onViewPlaylist={handleViewPlaylist}
            onTabChange={setCurrentTab}
          />
        );
      case "explore":
        return (
          <ExploreView
            songs={songs}
            onPlaySong={handlePlaySong}
            onViewSongDetails={handleViewSongDetails}
          />
        );
      case "search":
        return (
          <SearchView
            songs={songs}
            playlists={playlists}
            onPlaySong={handlePlaySong}
            onViewSongDetails={handleViewSongDetails}
            onViewPlaylist={handleViewPlaylist}
          />
        );
      case "ai-playlist":
        return (
          <AISmartPlaylistView
            onGeneratePlaylist={handleGenerateAIPlaylist}
            onViewPlaylist={handleViewPlaylist}
          />
        );
      case "profile":
        return (
          <ProfileView
            displayName={user.displayName}
            username={user.username}
            avatarUrl={user.avatarUrl}
            songs={songs}
            stats={defaultStats}
            onPlaySong={handlePlaySong}
            onToggleLike={handleToggleLike}
            onViewSongDetails={handleViewSongDetails}
            onTabChange={setCurrentTab}
          />
        );
      case "settings":
        return (
          <SettingsView
            user={user}
            onUpdateProfile={handleUpdateProfile}
            onChangePassword={handleChangePassword}
          />
        );
      case "song-details":
        return (
          <SongDetailsView
            songId={selectedSongId || ""}
            songs={songs}
            stats={{ likedSongIds: user.likedSongIds, totalListeningTime: defaultStats.totalListeningTime }}
            onBack={() => setCurrentTab("explore")}
            onPlaySong={handlePlaySong}
            onToggleLike={handleToggleLike}
            onAddReview={handleAddReview}
          />
        );
      case "playlist-details":
        return (
          <PlaylistDetailsView
            playlistId={selectedPlaylistId || ""}
            playlists={playlists}
            songs={songs}
            onBack={() => setCurrentTab("home")}
            onPlaySong={handlePlaySong}
            onUpdatePlaylist={handleUpdatePlaylist}
            onDeletePlaylist={handleDeletePlaylist}
            onViewSongDetails={handleViewSongDetails}
          />
        );
      default:
        return (
          <div className="text-center py-12 text-slate-500">
            Page content could not be located.
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex text-white font-sans antialiased selection:bg-violet-600/30 selection:text-white">
      {/* Sidebar Navigation (Left Panel) */}
      <Sidebar
        currentTab={currentTab}
        onTabChange={(tab) => {
          setCurrentTab(tab);
          setSelectedPlaylistId(null);
          setSelectedSongId(null);
        }}
        playlists={playlists}
        onSelectPlaylist={(playlistId) => {
          setSelectedPlaylistId(playlistId);
          setCurrentTab("playlist-details");
        }}
        selectedPlaylistId={selectedPlaylistId}
        onLogout={handleLogout}
        username={user.username}
        displayName={user.displayName}
        avatarUrl={user.avatarUrl}
        onCreatePlaylist={handleCreatePlaylist}
      />

      {/* Main Content Workspace Panel */}
      <div className="flex-1 flex flex-col relative">
        <main
          id="main-content-scroll"
          className="flex-1 overflow-y-auto px-6 md:px-10 py-8 scrollbar-thin scrollbar-thumb-slate-800"
          style={{ paddingBottom: currentSong ? "8rem" : "2rem" }}
        >
          {renderTabContent()}
        </main>

        {/* Floating bottom persistent playback player */}
        <AudioPlayer
          currentSong={currentSong}
          isPlaying={isPlaying}
          onPlayPause={setIsPlaying}
          onNext={handleNextSong}
          onPrev={handlePrevSong}
          likedSongIds={user.likedSongIds}
          onToggleLike={handleToggleLike}
          onViewSongDetails={handleViewSongDetails}
          queue={audioQueue}
          queueIndex={queueIndex}
        />
      </div>
    </div>
  );
}
