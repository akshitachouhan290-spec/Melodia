import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth";
import { dbService } from "../services/dbService";

export const historyController = {
  /**
   * Retrieve user stats, total listening time, favorite genre, liked song IDs, and listening log.
   */
  async getMyStats(req: AuthenticatedRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({ error: "Auth required." });
    }

    const userId = req.user.id || req.user._id?.toString();

    try {
      const stats = await dbService.getUserStats(userId);
      res.json(stats);
    } catch (error: any) {
      console.error("Get stats error:", error);
      res.status(500).json({ error: "Failed to retrieve your listening stats." });
    }
  },

  /**
   * Log a new song-played event.
   * Triggered when a song plays for more than 30 seconds.
   */
  async addPlayedHistory(req: AuthenticatedRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({ error: "Auth required." });
    }

    const { songId } = req.body;
    const userId = req.user.id || req.user._id?.toString();

    if (!songId) {
      return res.status(400).json({ error: "songId is required in the body." });
    }

    try {
      const updatedStats = await dbService.addListeningHistory(userId, songId);
      res.json(updatedStats);
    } catch (error: any) {
      console.error("Add history error:", error);
      res.status(500).json({ error: "Failed to log listening telemetry." });
    }
  }
};
