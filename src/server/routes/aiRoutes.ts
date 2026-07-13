import { Router } from "express";
import { aiController } from "../controllers/aiController";
import { authenticateUser } from "../middleware/auth";

const router = Router();

// AI generation requires user context
router.post("/generate", authenticateUser as any, aiController.generatePlaylist);

export default router;
