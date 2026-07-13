import mongoose from "mongoose";
import UserModel, { IUser } from "../models/User";
import SongModel, { ISong } from "../models/Song";
import PlaylistModel, { IPlaylist } from "../models/Playlist";
import ReviewModel from "../models/Review";
import ListeningHistoryModel from "../models/ListeningHistory";
import { db as mockDb } from "../db";

// Helper to determine if we are connected to MongoDB
const isMongoConnected = (): boolean => {
  return mongoose.connection.readyState === 1;
};

export const dbService = {
  // --- User Operations ---
  async getUserByEmail(email: string) {
    if (isMongoConnected()) {
      const user = await UserModel.findOne({
        $or: [
          { email: email.toLowerCase() },
          { username: email.toLowerCase() }
        ]
      });
      if (!user) return null;
      return {
        user: user.toJSON() as any,
        passwordHash: (user as any).passwordHash // passwordHash is hidden by default in toJSON
      };
    } else {
      return mockDb.getUserByEmail(email);
    }
  },

  async getUserById(id: string) {
    if (isMongoConnected()) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        // Fallback to check by custom key or mockup string if passed
        return await UserModel.findOne({ username: id });
      }
      return await UserModel.findById(id);
    } else {
      return mockDb.getUserById(id);
    }
  },

  async createUser(userData: any, passwordHash: string) {
    if (isMongoConnected()) {
      const user = new UserModel({
        username: userData.username,
        email: userData.email,
        passwordHash,
        displayName: userData.displayName || userData.username,
        avatarUrl: userData.avatarUrl,
        avatar: userData.avatarUrl,
        favoriteGenre: "None",
        playbackQuality: "high",
        theme: "dark",
        role: userData.role || "user",
        likedSongIds: [],
        likedSongs: []
      });
      await user.save();
      return user.toJSON();
    } else {
      return mockDb.createUser(userData, passwordHash);
    }
  },

  async updateUser(id: string, updates: any) {
    if (isMongoConnected()) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        const u = await UserModel.findOneAndUpdate({ username: id }, updates, { new: true });
        return u ? u.toJSON() : null;
      }
      const u = await UserModel.findByIdAndUpdate(id, updates, { new: true });
      return u ? u.toJSON() : null;
    } else {
      return mockDb.updateUser(id, updates);
    }
  },

  async updateUserPassword(id: string, newPasswordHash: string) {
    if (isMongoConnected()) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        const u = await UserModel.findOneAndUpdate({ username: id }, { passwordHash: newPasswordHash });
        return !!u;
      }
      const u = await UserModel.findByIdAndUpdate(id, { passwordHash: newPasswordHash });
      return !!u;
    } else {
      return mockDb.updateUserPassword(id, newPasswordHash);
    }
  },

  // --- Song Operations ---
  async getSongs() {
    if (isMongoConnected()) {
      return await SongModel.find({});
    } else {
      return mockDb.getSongs();
    }
  },

  async getSongById(id: string) {
    if (isMongoConnected()) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        // Mock fallback if a non-object id is requested
        return await SongModel.findOne({ title: new RegExp(id, "i") });
      }
      return await SongModel.findById(id);
    } else {
      return mockDb.getSongById(id);
    }
  },

  async createSong(songData: any) {
    if (isMongoConnected()) {
      const song = new SongModel({
        title: songData.title,
        artist: songData.artist,
        album: songData.album,
        genre: songData.genre,
        duration: songData.duration,
        audioUrl: songData.audioUrl,
        coverUrl: songData.coverUrl,
        image: songData.coverUrl,
        lyrics: songData.lyrics || "",
        likesCount: 0,
        reviews: []
      });
      await song.save();
      return song;
    } else {
      // Create custom song in mock database
      const songs = mockDb.getSongs();
      const newSong = {
        id: "song-" + (songs.length + 1),
        ...songData,
        likesCount: 0,
        reviews: []
      };
      songs.push(newSong);
      (mockDb as any).save();
      return newSong;
    }
  },

  async deleteSong(id: string) {
    if (isMongoConnected()) {
      if (mongoose.Types.ObjectId.isValid(id)) {
        await SongModel.findByIdAndDelete(id);
        return true;
      }
      return false;
    } else {
      const songs = mockDb.getSongs();
      const filtered = songs.filter(s => s.id !== id);
      if (songs.length !== filtered.length) {
        (mockDb as any).data.songs = filtered;
        (mockDb as any).save();
        return true;
      }
      return false;
    }
  },

  async updateSong(id: string, metadata: any) {
    if (isMongoConnected()) {
      if (mongoose.Types.ObjectId.isValid(id)) {
        return await SongModel.findByIdAndUpdate(id, metadata, { new: true });
      }
      return null;
    } else {
      const songs = mockDb.getSongs();
      const idx = songs.findIndex(s => s.id === id);
      if (idx !== -1) {
        songs[idx] = { ...songs[idx], ...metadata };
        (mockDb as any).save();
        return songs[idx];
      }
      return null;
    }
  },

  async likeSong(userId: string, songId: string, unlike = false) {
    if (isMongoConnected()) {
      const user = await UserModel.findById(userId);
      const song = await SongModel.findById(songId);
      if (!user || !song) return null;

      const isLiked = user.likedSongIds.includes(songId);

      if (unlike && isLiked) {
        user.likedSongIds = user.likedSongIds.filter(id => id !== songId);
        user.likedSongs = user.likedSongIds;
        song.likesCount = Math.max(0, song.likesCount - 1);
      } else if (!unlike && !isLiked) {
        user.likedSongIds.push(songId);
        user.likedSongs = user.likedSongIds;
        song.likesCount += 1;
      }

      await user.save();
      await song.save();

      // Recalculate genre preferences
      await this.recalculateFavoriteGenre(userId);

      return song;
    } else {
      return mockDb.likeSong(userId, songId, unlike);
    }
  },

  async addReview(songId: string, userId: string, username: string, rating: number, comment: string) {
    if (isMongoConnected()) {
      const song = await SongModel.findById(songId);
      if (!song) return null;

      const reviewId = "rev-" + Math.random().toString(36).substring(2, 9);
      const reviewObj = {
        id: reviewId,
        userId,
        username,
        rating,
        comment,
        createdAt: new Date()
      };

      song.reviews = [reviewObj, ...(song.reviews || [])];
      await song.save();

      // Also create document in Reviews collection as required
      if (mongoose.Types.ObjectId.isValid(userId) && mongoose.Types.ObjectId.isValid(songId)) {
        const reviewDoc = new ReviewModel({
          user: new mongoose.Types.ObjectId(userId),
          song: new mongoose.Types.ObjectId(songId),
          rating,
          comment
        });
        await reviewDoc.save();
      }

      return song;
    } else {
      const review = {
        id: "rev-" + Math.random().toString(36).substring(2, 9),
        userId,
        username,
        rating,
        comment,
        createdAt: new Date().toISOString()
      };
      return mockDb.addReview(songId, review);
    }
  },

  // --- Playlist Operations ---
  async getPlaylists(userId?: string) {
    if (isMongoConnected()) {
      if (userId) {
        return await PlaylistModel.find({ userId });
      }
      return await PlaylistModel.find({});
    } else {
      return mockDb.getPlaylists(userId);
    }
  },

  async getPlaylistById(id: string) {
    if (isMongoConnected()) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return await PlaylistModel.findOne({ name: new RegExp(id, "i") });
      }
      return await PlaylistModel.findById(id);
    } else {
      return mockDb.getPlaylistById(id);
    }
  },

  async createPlaylist(playlistData: any) {
    if (isMongoConnected()) {
      const playlist = new PlaylistModel({
        name: playlistData.name,
        title: playlistData.name,
        description: playlistData.description || "",
        coverUrl: playlistData.coverUrl || "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=400&h=400&fit=crop",
        cover: playlistData.coverUrl || "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=400&h=400&fit=crop",
        trackIds: playlistData.trackIds || [],
        songs: playlistData.trackIds || [],
        userId: playlistData.userId,
        owner: playlistData.userId,
        isAiGenerated: playlistData.isAiGenerated || false,
        prompt: playlistData.prompt || ""
      });
      await playlist.save();
      return playlist;
    } else {
      return mockDb.createPlaylist({
        id: "playlist-" + Math.random().toString(36).substring(2, 11),
        ...playlistData,
        createdAt: new Date().toISOString()
      });
    }
  },

  async updatePlaylist(id: string, updates: any) {
    if (isMongoConnected()) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        const p = await PlaylistModel.findOneAndUpdate({ name: new RegExp(id, "i") }, updates, { new: true });
        return p ? p.toJSON() : null;
      }
      const p = await PlaylistModel.findByIdAndUpdate(id, updates, { new: true });
      return p ? p.toJSON() : null;
    } else {
      return mockDb.updatePlaylist(id, updates);
    }
  },

  async deletePlaylist(id: string, userId: string) {
    if (isMongoConnected()) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        const p = await PlaylistModel.findOneAndDelete({ name: new RegExp(id, "i"), userId });
        return !!p;
      }
      const p = await PlaylistModel.findOneAndDelete({ _id: id, userId });
      return !!p;
    } else {
      return mockDb.deletePlaylist(id, userId);
    }
  },

  // --- Stats and History Telemetry ---
  async getUserStats(userId: string) {
    if (isMongoConnected()) {
      const user = await UserModel.findById(userId);
      if (!user) {
        return { totalListeningTime: 0, favoriteGenre: "None", likedSongIds: [], history: [] };
      }

      // Compute total listening time
      let totalTime = 0;
      if (user.history && user.history.length > 0) {
        const songs = await SongModel.find({ _id: { $in: user.history.map(h => h.songId).filter(id => mongoose.Types.ObjectId.isValid(id)) } });
        user.history.forEach(h => {
          const song = songs.find(s => s.id === h.songId);
          if (song) {
            totalTime += parseFloat((song.duration / 60).toFixed(1));
          }
        });
      }

      return {
        id: user.id,
        userId: user.id,
        totalListeningTime: parseFloat(totalTime.toFixed(1)),
        favoriteGenre: user.favoriteGenre || "None",
        likedSongIds: user.likedSongIds || [],
        history: user.history.map((h: any) => ({
          id: h._id?.toString() || ("hist-" + Math.random().toString(36).substring(2, 9)),
          songId: h.songId,
          playedAt: h.playedAt.toISOString()
        }))
      };
    } else {
      return mockDb.getUserStats(userId);
    }
  },

  async addListeningHistory(userId: string, songId: string) {
    if (isMongoConnected()) {
      const user = await UserModel.findById(userId);
      if (!user) return null;

      user.history = [
        { songId, playedAt: new Date() },
        ...(user.history || [])
      ].slice(0, 50); // Cap history size at last 50 entries

      await user.save();

      // Log to database ListeningHistory collection as required
      if (mongoose.Types.ObjectId.isValid(userId) && mongoose.Types.ObjectId.isValid(songId)) {
        const histDoc = new ListeningHistoryModel({
          user: new mongoose.Types.ObjectId(userId),
          song: new mongoose.Types.ObjectId(songId)
        });
        await histDoc.save();
      }

      await this.recalculateFavoriteGenre(userId);
      return await this.getUserStats(userId);
    } else {
      mockDb.addListeningHistory(userId, songId);
      return mockDb.getUserStats(userId);
    }
  },

  async recalculateFavoriteGenre(userId: string) {
    if (!isMongoConnected()) return;
    const user = await UserModel.findById(userId);
    if (!user) return;

    const genreCounts: Record<string, number> = {};

    // Highly weight liked songs
    if (user.likedSongIds && user.likedSongIds.length > 0) {
      const likedSongs = await SongModel.find({ _id: { $in: user.likedSongIds.filter(id => mongoose.Types.ObjectId.isValid(id)) } });
      likedSongs.forEach(s => {
        genreCounts[s.genre] = (genreCounts[s.genre] || 0) + 3;
      });
    }

    // Weight streaming history
    if (user.history && user.history.length > 0) {
      const historySongs = await SongModel.find({ _id: { $in: user.history.map(h => h.songId).filter(id => mongoose.Types.ObjectId.isValid(id)) } });
      user.history.forEach(h => {
        const s = historySongs.find(song => song.id === h.songId);
        if (s) {
          genreCounts[s.genre] = (genreCounts[s.genre] || 0) + 1;
        }
      });
    }

    let topGenre = "None";
    let maxWeight = 0;
    Object.entries(genreCounts).forEach(([genre, weight]) => {
      if (weight > maxWeight) {
        maxWeight = weight;
        topGenre = genre;
      }
    });

    user.favoriteGenre = topGenre;
    await user.save();
  }
};

export default dbService;
