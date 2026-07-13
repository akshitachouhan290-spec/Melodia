import { Router } from "express";
import { historyController } from "../controllers/historyController";
import { authenticateUser } from "../middleware/auth";

const router = Router();

// All history and telemetry stats endpoints require user context
router.use(authenticateUser as any);

router.get("/", historyController.getMyStats);
router.post("/history", historyController.addPlayedHistory);

export default router;
