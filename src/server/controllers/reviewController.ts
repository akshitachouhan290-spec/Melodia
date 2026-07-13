import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth";
import { dbService } from "../services/dbService";

export const reviewController = {
  /**
   * Post a new song review / rating.
   */
  async addSongReview(req: AuthenticatedRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({ error: "Auth required." });
    }

    const songId = req.params.id;
    const { rating, comment } = req.body;
    const userId = req.user.id || req.user._id?.toString();
    const username = req.user.displayName || req.user.username;

    if (rating === undefined || rating < 1 || rating > 5 || !comment) {
      return res.status(400).json({ error: "Rating (1-5) and comment are required." });
    }

    try {
      const updatedSong = await dbService.addReview(
        songId,
        userId,
        username,
        parseInt(rating),
        comment
      );

      if (!updatedSong) {
        return res.status(404).json({ error: "Song not found." });
      }

      res.json(updatedSong);
    } catch (error: any) {
      console.error("Add review error:", error);
      res.status(500).json({ error: "Failed to post review comment." });
    }
  }
};
