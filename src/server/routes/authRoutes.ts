import { Router } from "express";
import { authController } from "../controllers/authController";
import { authenticateUser } from "../middleware/auth";

const router = Router();

// Public routes
router.post("/signup", authController.signup);
router.post("/login", authController.login);
router.post("/refresh", authController.refresh);

// Protected routes
router.get("/me", authenticateUser as any, authController.getMe);
router.post("/logout", authenticateUser as any, authController.logout);
router.post("/change-password", authenticateUser as any, authController.changePassword);

// Support both POST and PUT for profile updates to avoid any frontend/backend contract gaps
router.post("/update", authenticateUser as any, authController.updateProfile);
router.put("/update", authenticateUser as any, authController.updateProfile);

export default router;
