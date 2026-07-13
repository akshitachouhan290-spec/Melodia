import { Router } from "express";
import { songController } from "../controllers/songController";
import { authenticateUser, authorizeRole } from "../middleware/auth";

const router = Router();

// Public read-only catalog routes
router.get("/", songController.getSongs);
router.get("/:id", songController.getSongById);

// Protected playlist features
router.post("/:id/like", authenticateUser as any, songController.likeSong);
router.delete("/:id/like", authenticateUser as any, songController.unlikeSong);

// Protected admin editing routes (authorizeRole('admin'))
router.post("/", authenticateUser as any, authorizeRole("admin") as any, songController.createSong);
router.put("/:id", authenticateUser as any, authorizeRole("admin") as any, songController.updateSong);
router.delete("/:id", authenticateUser as any, authorizeRole("admin") as any, songController.deleteSong);

export default router;
