import { Router } from "express";
import { searchController } from "../controllers/searchController";

const router = Router();

// Unified multi-field search engine endpoint
router.get("/", searchController.unifiedSearch);

export default router;
