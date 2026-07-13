import { Router } from "express";
import { playlistController } from "../controllers/playlistController";
import { authenticateUser } from "../middleware/auth";

const router = Router();

// All playlist routes require user context
router.use(authenticateUser as any);

router.get("/", playlistController.getMyPlaylists);
router.get("/:id", playlistController.getPlaylistById);
router.post("/", playlistController.createPlaylist);
router.put("/:id", playlistController.updatePlaylist);
router.delete("/:id", playlistController.deletePlaylist);

export default router;
