import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth";
import { dbService } from "../services/dbService";

export const songController = {
  /**
   * Fetch all songs from catalog with search, filtering, sorting, and pagination.
   */
  async getSongs(req: AuthenticatedRequest, res: Response) {
    const query = (req.query.q as string || "").toLowerCase();
    const genre = req.query.genre as string;
    const artist = req.query.artist as string;
    const sortBy = req.query.sortBy as string; // 'likes', 'rating', 'title', 'createdAt'
    const order = req.query.order as string || "asc";
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;

    try {
      let songs: any[] = await dbService.getSongs();

      // Convert mongoose docs to plain objects if they are from MongoDB
      songs = songs.map((s: any) => (typeof s.toJSON === "function" ? s.toJSON() : s));

      // 1. Keyword Search
      if (query) {
        songs = songs.filter(
          (s) =>
            s.title.toLowerCase().includes(query) ||
            s.artist.toLowerCase().includes(query) ||
            s.album.toLowerCase().includes(query) ||
            s.genre.toLowerCase().includes(query)
        );
      }

      // 2. Genre Filter
      if (genre && genre !== "All" && genre !== "General") {
        songs = songs.filter((s) => s.genre.toLowerCase() === genre.toLowerCase());
      }

      // 3. Artist Filter
      if (artist) {
        songs = songs.filter((s) => s.artist.toLowerCase() === artist.toLowerCase());
      }

      // 4. Sorting
      songs.sort((a, b) => {
        let valA = a[sortBy] || a.title;
        let valB = b[sortBy] || b.title;

        if (sortBy === "likes" || sortBy === "likesCount") {
          valA = a.likesCount || 0;
          valB = b.likesCount || 0;
        } else if (sortBy === "rating" || sortBy === "averageRating") {
          valA = a.averageRating || 0;
          valB = b.averageRating || 0;
        }

        if (typeof valA === "string") {
          return order === "desc"
            ? valB.localeCompare(valA)
            : valA.localeCompare(valB);
        } else {
          return order === "desc" ? valB - valA : valA - valB;
        }
      });

      // 5. Pagination
      const startIndex = (page - 1) * limit;
      const paginatedSongs = songs.slice(startIndex, startIndex + limit);

      res.json(paginatedSongs);
    } catch (error: any) {
      console.error("Fetch songs error:", error);
      res.status(500).json({ error: "Failed to load songs from the catalog." });
    }
  },

  /**
   * Fetch single song details by ID
   */
  async getSongById(req: AuthenticatedRequest, res: Response) {
    const songId = req.params.id;
    try {
      const song = await dbService.getSongById(songId);
      if (!song) {
        return res.status(404).json({ error: "Song not found." });
      }
      res.json(song);
    } catch (error: any) {
      console.error("Get song by ID error:", error);
      res.status(500).json({ error: "An error occurred retrieving the song." });
    }
  },

  /**
   * Upload / Create Song (Admin only)
   */
  async createSong(req: AuthenticatedRequest, res: Response) {
    const { title, artist, album, genre, duration, audioUrl, coverUrl, lyrics } = req.body;

    if (!title || !artist || !album || !genre || !duration || !audioUrl || !coverUrl) {
      return res.status(400).json({ error: "Title, artist, album, genre, duration, audioUrl, and coverUrl are required." });
    }

    try {
      const newSong = await dbService.createSong({
        title,
        artist,
        album,
        genre,
        duration: parseInt(duration),
        audioUrl,
        coverUrl,
        lyrics: lyrics || ""
      });

      res.status(201).json(newSong);
    } catch (error: any) {
      console.error("Create song error:", error);
      res.status(500).json({ error: "Failed to add song to the database." });
    }
  },

  /**
   * Edit Song metadata (Admin only)
   */
  async updateSong(req: AuthenticatedRequest, res: Response) {
    const songId = req.params.id;
    const { title, artist, album, genre, duration, audioUrl, coverUrl, lyrics } = req.body;

    try {
      const updated = await dbService.updateSong(songId, {
        title,
        artist,
        album,
        genre,
        duration: duration ? parseInt(duration) : undefined,
        audioUrl,
        coverUrl,
        lyrics
      });

      if (!updated) {
        return res.status(404).json({ error: "Song not found or update failed." });
      }

      res.json(updated);
    } catch (error: any) {
      console.error("Update song error:", error);
      res.status(500).json({ error: "Failed to update song metadata." });
    }
  },

  /**
   * Delete Song (Admin only)
   */
  async deleteSong(req: AuthenticatedRequest, res: Response) {
    const songId = req.params.id;
    try {
      const deleted = await dbService.deleteSong(songId);
      if (!deleted) {
        return res.status(404).json({ error: "Song not found." });
      }
      res.json({ success: true, message: "Song successfully removed." });
    } catch (error: any) {
      console.error("Delete song error:", error);
      res.status(500).json({ error: "Failed to delete song." });
    }
  },

  /**
   * Like Song
   */
  async likeSong(req: AuthenticatedRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({ error: "Auth required." });
    }

    const songId = req.params.id;
    const userId = req.user.id || req.user._id?.toString();
    const unlike = req.body.unlike === true; // support explicit body trigger

    try {
      const song = await dbService.likeSong(userId, songId, unlike);
      if (!song) {
        return res.status(404).json({ error: "Song not found." });
      }

      // Return user profile object so frontend can easily run setUser()
      const user = await dbService.getUserById(userId);
      res.json(user);
    } catch (error: any) {
      console.error("Like song error:", error);
      res.status(500).json({ error: "Failed to toggle like on the song." });
    }
  },

  /**
   * Unlike Song (Explicit DELETE route)
   */
  async unlikeSong(req: AuthenticatedRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({ error: "Auth required." });
    }

    const songId = req.params.id;
    const userId = req.user.id || req.user._id?.toString();

    try {
      const song = await dbService.likeSong(userId, songId, true);
      if (!song) {
        return res.status(404).json({ error: "Song not found." });
      }

      // Return user profile object
      const user = await dbService.getUserById(userId);
      res.json(user);
    } catch (error: any) {
      console.error("Unlike song error:", error);
      res.status(500).json({ error: "Failed to unlike the song." });
    }
  }
};
