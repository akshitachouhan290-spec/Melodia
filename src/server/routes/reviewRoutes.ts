import { Router, Response } from "express";
import { reviewController } from "../controllers/reviewController";
import { authenticateUser, AuthenticatedRequest } from "../middleware/auth";
import { dbService } from "../services/dbService";

const router = Router();

// Submitting a review requires authentication
router.post("/", authenticateUser as any, async (req: AuthenticatedRequest, res: Response) => {
  const { songId, rating, comment } = req.body;
  const userId = req.user.id || req.user._id?.toString();
  const username = req.user.displayName || req.user.username;

  if (!songId || rating === undefined || !comment) {
    return res.status(400).json({ error: "songId, rating (1-5), and comment are required." });
  }

  try {
    const updatedSong = await dbService.addReview(songId, userId, username, parseInt(rating), comment);
    if (!updatedSong) {
      return res.status(404).json({ error: "Song not found." });
    }
    res.json(updatedSong);
  } catch (error: any) {
    console.error("Add review via base reviews route error:", error);
    res.status(500).json({ error: "Failed to post review comment." });
  }
});

export default router;
