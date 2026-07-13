import fs from "fs";
import path from "path";
import { User, Song, Playlist, UserStats, Review, HistoryItem } from "../types";

const DB_FILE = path.join(process.cwd(), "melodia-db.json");

// High-fidelity pre-loaded songs
const INITIAL_SONGS: Song[] = [
  {
    id: "song-1",
    title: "Midnight City Synth",
    artist: "Neon Shallows",
    album: "Arcade Afterhours",
    duration: 372,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    coverUrl: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=400&h=400&fit=crop",
    genre: "Synthwave",
    lyrics: "[Verse 1]\nChrome and wire, neon glow\nRacing down the grid we go\nSparks flying in the velvet night\nChasing down the fading light...\n\n[Chorus]\nOh, midnight city synth!\nLet the rhythm lock you in\nWe are digital, we are free\nIn this electric fantasy.\n\n[Verse 2]\nMirrored glasses, distant stars\nCruising past the holo-bars\nBassline pulsing through my veins\nForgetting all our carbon pains...",
    likesCount: 142,
    reviews: [
      {
        id: "rev-1",
        userId: "system-user",
        username: "cyber_dancer",
        rating: 5,
        comment: "Absolute masterpiece! The arpeggiator in the chorus gives me goosebumps every single time.",
        createdAt: new Date(Date.now() - 5 * 86400000).toISOString()
      },
      {
        id: "rev-2",
        userId: "system-user-2",
        username: "synth_junkie",
        rating: 4,
        comment: "Excellent drive-time track. Perfect for nighttime city strolls.",
        createdAt: new Date(Date.now() - 2 * 86400000).toISOString()
      }
    ]
  },
  {
    id: "song-2",
    title: "Summer Breeze Lo-Fi",
    artist: "Chilly G",
    album: "Bedroom Beats Vol. 3",
    duration: 423,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    coverUrl: "https://images.unsplash.com/photo-1487180142328-0c4e37023af5?q=80&w=400&h=400&fit=crop",
    genre: "Lo-Fi",
    lyrics: "(Instrumental - Chill lo-fi hip hop vinyl crackle and soothing rain background overlay)",
    likesCount: 95,
    reviews: [
      {
        id: "rev-3",
        userId: "system-user",
        username: "lofi_cozy",
        rating: 5,
        comment: "Got me through my entire coding session. The vinyl crackle is so soothing.",
        createdAt: new Date(Date.now() - 10 * 86400000).toISOString()
      }
    ]
  },
  {
    id: "song-3",
    title: "Acoustic Sunset",
    artist: "Clara & The Strings",
    album: "Woodland Chronicles",
    duration: 302,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    coverUrl: "https://images.unsplash.com/photo-1506157786151-b8491531f063?q=80&w=400&h=400&fit=crop",
    genre: "Acoustic",
    lyrics: "[Verse 1]\nGolden hour creeping down\nShedding skin of this concrete town\nWith an old guitar in my hand\nSinging songs to a quiet land...\n\n[Chorus]\nAnd the sun goes down, yes the sun goes down\nSpilling amber on this sleepy ground\nLet the silence speak, let the fire roar\nWe don't need the city anymore.",
    likesCount: 78,
    reviews: []
  },
  {
    id: "song-4",
    title: "Electric Storm",
    artist: "Matrix Overdrive",
    album: "Cyber Resonance",
    duration: 302,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    coverUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=400&h=400&fit=crop",
    genre: "Electronic",
    lyrics: "[Verse 1]\nVoltage spiking in the cloud\nThunder shaking, heavy crowd\nDigital storm is rolling in\nLet the bassline clash begin!\n\n[Chorus]\nIt's an electric storm!\nNothing stays in traditional form\nShockwaves in the code, thunder on the wire\nWe are set on digital fire!",
    likesCount: 110,
    reviews: [
      {
        id: "rev-4",
        userId: "system-user-3",
        username: "neon_ghost",
        rating: 5,
        comment: "This is high-octane cyber-industrial madness! Play it loud!",
        createdAt: new Date(Date.now() - 1 * 86400000).toISOString()
      }
    ]
  },
  {
    id: "song-5",
    title: "Ocean Whisper",
    artist: "Deep Tide",
    album: "Ethereal Waters",
    duration: 352,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    coverUrl: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?q=80&w=400&h=400&fit=crop",
    genre: "Ambient",
    lyrics: "(Instrumental - Ambient wave swell synth sounds, ideal for meditation and mindfulness)",
    likesCount: 64,
    reviews: []
  },
  {
    id: "song-6",
    title: "Funky Beat Injection",
    artist: "The Groove Machine",
    album: "Nostalgia Funk",
    duration: 289,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
    coverUrl: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?q=80&w=400&h=400&fit=crop",
    genre: "Funk",
    lyrics: "[Verse 1]\nSlap that bass, hit the snare\nFunky rhythm in the air\nGet up on your feet and move\nNothing's gonna break this groove!\n\n[Chorus]\nOh, funky beat injection\nCuring all of your dejection\nShake it left, spin it right\nWe are grooving through the night!",
    likesCount: 120,
    reviews: []
  },
  {
    id: "song-7",
    title: "Urban Jazz Horizons",
    artist: "Miles Ahead Trio",
    album: "Late Night Coffee",
    duration: 312,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
    coverUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=400&h=400&fit=crop",
    genre: "Jazz",
    lyrics: "(Instrumental - Elegant lounge jazz featuring warm Rhodes, double bass, and a soulful saxophone lead)",
    likesCount: 88,
    reviews: [
      {
        id: "rev-5",
        userId: "system-user-4",
        username: "jazz_collector",
        rating: 5,
        comment: "Superb musicianship. The sax solo is extremely tasteful.",
        createdAt: new Date(Date.now() - 4 * 86400000).toISOString()
      }
    ]
  },
  {
    id: "song-8",
    title: "Morning Dew Indie",
    artist: "The Paper Cranes",
    album: "Sunlight Reflections",
    duration: 295,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
    coverUrl: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=400&h=400&fit=crop",
    genre: "Rock",
    lyrics: "[Verse 1]\nDewdrops on the morning grass\nWatching all the shadows pass\nWake up now, the sky is clear\nEverything we want is here...\n\n[Chorus]\nOh, shine a light on my way\nWe have got another day\nSinging indie rock tunes loud\nFree from every heavy cloud.",
    likesCount: 81,
    reviews: []
  },
  {
    id: "song-9",
    title: "Neon Nights Retro",
    artist: "Viper City",
    album: "Vaporwave Explorations",
    duration: 334,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3",
    coverUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=400&h=400&fit=crop",
    genre: "Pop",
    lyrics: "[Verse 1]\nSleek dashboards, purple suns\nWe were only young ones\nChasing retro pop ideals\nLiving inside of steering wheels...\n\n[Chorus]\nNeon nights are back again\nSwaying through the summer rain\nEverything is beautifully slow\nIn this nostalgic, warm retro glow.",
    likesCount: 135,
    reviews: []
  },
  {
    id: "song-10",
    title: "Ethereal Dreamscape",
    artist: "Luna Sol",
    album: "Deep Beyond",
    duration: 388,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3",
    coverUrl: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=400&h=400&fit=crop",
    genre: "Ambient",
    lyrics: "(Instrumental - Heavenly ethereal synthesizers and dreamy wordless background hums)",
    likesCount: 99,
    reviews: []
  }
];

interface DatabaseSchema {
  users: Record<string, { user: User; passwordHash: string }>;
  songs: Song[];
  playlists: Playlist[];
  stats: Record<string, UserStats>;
}

class LocalDB {
  private data: DatabaseSchema = {
    users: {},
    songs: INITIAL_SONGS,
    playlists: [],
    stats: {}
  };

  constructor() {
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, "utf-8");
        const parsed = JSON.parse(fileContent);
        
        // Ensure standard songs are always present or updated
        const loadedSongs = parsed.songs || [];
        const mergedSongs = [...INITIAL_SONGS];
        
        // Append any user-created custom songs or merge modifications
        loadedSongs.forEach((ls: Song) => {
          if (!mergedSongs.some(s => s.id === ls.id)) {
            mergedSongs.push(ls);
          } else {
            // Keep user reviews/likes count on initial songs if loaded
            const idx = mergedSongs.findIndex(s => s.id === ls.id);
            if (idx !== -1) {
              mergedSongs[idx] = { ...mergedSongs[idx], reviews: ls.reviews || [], likesCount: ls.likesCount || mergedSongs[idx].likesCount };
            }
          }
        });

        this.data = {
          users: parsed.users || {},
          songs: mergedSongs,
          playlists: parsed.playlists || [],
          stats: parsed.stats || {}
        };
      } else {
        this.data = {
          users: {},
          songs: INITIAL_SONGS,
          playlists: [],
          stats: {}
        };
        this.save();
      }
    } catch (e) {
      console.error("Failed to load Melodia DB, resetting...", e);
    }
  }

  private save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), "utf-8");
    } catch (e) {
      console.error("Failed to save Melodia DB", e);
    }
  }

  // --- User Operations ---
  getUserByEmail(email: string): { user: User; passwordHash: string } | null {
    const userKey = Object.keys(this.data.users).find(
      (k) => this.data.users[k].user.email.toLowerCase() === email.toLowerCase() ||
             this.data.users[k].user.username.toLowerCase() === email.toLowerCase()
    );
    return userKey ? this.data.users[userKey] : null;
  }

  getUserById(id: string): User | null {
    return this.data.users[id]?.user || null;
  }

  createUser(user: User, passwordHash: string): User {
    this.data.users[user.id] = { user, passwordHash };
    this.data.stats[user.id] = {
      totalListeningTime: 0,
      favoriteGenre: "None",
      likedSongIds: [],
      history: []
    };
    this.save();
    return user;
  }

  updateUser(id: string, updates: Partial<User>): User | null {
    if (!this.data.users[id]) return null;
    this.data.users[id].user = { ...this.data.users[id].user, ...updates };
    this.save();
    return this.data.users[id].user;
  }

  updateUserPassword(id: string, newPasswordHash: string): boolean {
    if (!this.data.users[id]) return false;
    this.data.users[id].passwordHash = newPasswordHash;
    this.save();
    return true;
  }

  // --- Song Operations ---
  getSongs(): Song[] {
    return this.data.songs;
  }

  getSongById(id: string): Song | null {
    return this.data.songs.find((s) => s.id === id) || null;
  }

  likeSong(userId: string, songId: string, unlike = false): Song | null {
    const song = this.data.songs.find((s) => s.id === songId);
    if (!song) return null;

    if (!this.data.stats[userId]) {
      this.data.stats[userId] = { totalListeningTime: 0, favoriteGenre: "None", likedSongIds: [], history: [] };
    }

    const stats = this.data.stats[userId];
    const isLiked = stats.likedSongIds.includes(songId);

    if (unlike && isLiked) {
      stats.likedSongIds = stats.likedSongIds.filter((id) => id !== songId);
      song.likesCount = Math.max(0, song.likesCount - 1);
    } else if (!unlike && !isLiked) {
      stats.likedSongIds.push(songId);
      song.likesCount += 1;
    }

    // Automatically recalculate favorite genre based on liked songs and history
    this.recalculateFavoriteGenre(userId);
    this.save();
    return song;
  }

  addReview(songId: string, review: Review): Song | null {
    const song = this.data.songs.find((s) => s.id === songId);
    if (!song) return null;
    song.reviews = [review, ...(song.reviews || [])];
    this.save();
    return song;
  }

  // --- Playlist Operations ---
  getPlaylists(userId?: string): Playlist[] {
    if (userId) {
      return this.data.playlists.filter((p) => p.userId === userId);
    }
    return this.data.playlists;
  }

  getPlaylistById(id: string): Playlist | null {
    return this.data.playlists.find((p) => p.id === id) || null;
  }

  createPlaylist(playlist: Playlist): Playlist {
    this.data.playlists.push(playlist);
    this.save();
    return playlist;
  }

  updatePlaylist(id: string, updates: Partial<Playlist>): Playlist | null {
    const idx = this.data.playlists.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    this.data.playlists[idx] = { ...this.data.playlists[idx], ...updates };
    this.save();
    return this.data.playlists[idx];
  }

  deletePlaylist(id: string, userId: string): boolean {
    const originalLength = this.data.playlists.length;
    this.data.playlists = this.data.playlists.filter((p) => p.id !== id || p.userId !== userId);
    if (this.data.playlists.length !== originalLength) {
      this.save();
      return true;
    }
    return false;
  }

  // --- Stats and History ---
  getUserStats(userId: string): UserStats {
    if (!this.data.stats[userId]) {
      this.data.stats[userId] = {
        totalListeningTime: 0,
        favoriteGenre: "None",
        likedSongIds: [],
        history: []
      };
      this.save();
    }
    return this.data.stats[userId];
  }

  addListeningHistory(userId: string, songId: string) {
    if (!this.data.stats[userId]) {
      this.data.stats[userId] = { totalListeningTime: 0, favoriteGenre: "None", likedSongIds: [], history: [] };
    }

    const stats = this.data.stats[userId];
    const song = this.getSongById(songId);
    if (song) {
      // Increment listening time by song duration in minutes, with caps
      stats.totalListeningTime += parseFloat((song.duration / 60).toFixed(1));
    }

    const historyItem: HistoryItem = {
      id: "hist-" + Math.random().toString(36).substring(2, 9),
      songId,
      playedAt: new Date().toISOString()
    };

    // Prepend history and limit to last 50 items
    stats.history = [historyItem, ...stats.history].slice(0, 50);

    this.recalculateFavoriteGenre(userId);
    this.save();
  }

  private recalculateFavoriteGenre(userId: string) {
    const stats = this.data.stats[userId];
    if (!stats) return;

    const genreCounts: Record<string, number> = {};

    // Weight liked songs genre highly
    stats.likedSongIds.forEach((id) => {
      const s = this.getSongById(id);
      if (s) {
        genreCounts[s.genre] = (genreCounts[s.genre] || 0) + 3;
      }
    });

    // Weight historical streams
    stats.history.forEach((h) => {
      const s = this.getSongById(h.songId);
      if (s) {
        genreCounts[s.genre] = (genreCounts[s.genre] || 0) + 1;
      }
    });

    let topGenre = "None";
    let maxWeight = 0;
    Object.entries(genreCounts).forEach(([genre, weight]) => {
      if (weight > maxWeight) {
        maxWeight = weight;
        topGenre = genre;
      }
    });

    stats.favoriteGenre = topGenre;
  }
}

export const db = new LocalDB();
export default db;
