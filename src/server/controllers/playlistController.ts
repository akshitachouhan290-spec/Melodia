import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth";
import { dbService } from "../services/dbService";

export const playlistController = {
  /**
   * Fetch playlists belonging to the logged-in user.
   */
  async getMyPlaylists(req: AuthenticatedRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({ error: "Auth required." });
    }

    const userId = req.user.id || req.user._id?.toString();

    try {
      const playlists = await dbService.getPlaylists(userId);
      res.json(playlists);
    } catch (error: any) {
      console.error("Get playlists error:", error);
      res.status(500).json({ error: "Failed to load playlists." });
    }
  },

  /**
   * Get single playlist details by ID
   */
  async getPlaylistById(req: AuthenticatedRequest, res: Response) {
    const playlistId = req.params.id;

    try {
      const playlist = await dbService.getPlaylistById(playlistId);
      if (!playlist) {
        return res.status(404).json({ error: "Playlist not found." });
      }

      res.json(playlist);
    } catch (error: any) {
      console.error("Get playlist by ID error:", error);
      res.status(500).json({ error: "An error occurred fetching the playlist." });
    }
  },

  /**
   * Create a new custom playlist
   */
  async createPlaylist(req: AuthenticatedRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({ error: "Auth required." });
    }

    const { name, description, genre, coverUrl } = req.body;
    const userId = req.user.id || req.user._id?.toString();

    if (!name) {
      return res.status(400).json({ error: "Playlist name is required." });
    }

    try {
      const playlist = await dbService.createPlaylist({
        name,
        description: description || "",
        genre: genre || "General",
        coverUrl: coverUrl || "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=400&h=400&fit=crop",
        userId,
        trackIds: []
      });

      res.status(201).json(playlist);
    } catch (error: any) {
      console.error("Create playlist error:", error);
      res.status(500).json({ error: "Failed to create playlist." });
    }
  },

  /**
   * Update playlist metadata or add/remove tracks
   */
  async updatePlaylist(req: AuthenticatedRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({ error: "Auth required." });
    }

    const playlistId = req.params.id;
    const { name, description, genre, coverUrl, trackIds } = req.body;
    const userId = req.user.id || req.user._id?.toString();

    try {
      const playlist = await dbService.getPlaylistById(playlistId);
      if (!playlist) {
        return res.status(404).json({ error: "Playlist not found." });
      }

      // Check ownership
      const ownerId = playlist.userId || (playlist as any).owner;
      if (ownerId !== userId) {
        return res.status(403).json({ error: "Forbidden. This is not your playlist." });
      }

      const updated = await dbService.updatePlaylist(playlistId, {
        name,
        description,
        genre,
        coverUrl,
        trackIds
      });

      res.json(updated);
    } catch (error: any) {
      console.error("Update playlist error:", error);
      res.status(500).json({ error: "Failed to update playlist." });
    }
  },

  /**
   * Delete custom playlist
   */
  async deletePlaylist(req: AuthenticatedRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({ error: "Auth required." });
    }

    const playlistId = req.params.id;
    const userId = req.user.id || req.user._id?.toString();

    try {
      const playlist = await dbService.getPlaylistById(playlistId);
      if (!playlist) {
        return res.status(404).json({ error: "Playlist not found." });
      }

      const ownerId = playlist.userId || (playlist as any).owner;
      if (ownerId !== userId) {
        return res.status(403).json({ error: "Forbidden. Access denied." });
      }

      await dbService.deletePlaylist(playlistId, userId);
      res.json({ success: true, message: "Playlist deleted successfully." });
    } catch (error: any) {
      console.error("Delete playlist error:", error);
      res.status(500).json({ error: "Failed to delete playlist." });
    }
  }
};
