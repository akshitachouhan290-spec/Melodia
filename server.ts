import express, { Request, Response, NextFunction } from "express";
import path from "path";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { rateLimit } from "express-rate-limit";
import { createServer as createViteServer } from "vite";

// Database Configuration
import { connectDB } from "./src/server/config/db";

// Modular MVC Routers
import authRoutes from "./src/server/routes/authRoutes";
import songRoutes from "./src/server/routes/songRoutes";
import playlistRoutes from "./src/server/routes/playlistRoutes";
import historyRoutes from "./src/server/routes/historyRoutes";
import reviewRoutes from "./src/server/routes/reviewRoutes";
import searchRoutes from "./src/server/routes/searchRoutes";
import aiRoutes from "./src/server/routes/aiRoutes";

// Security Middleware helpers
import { authenticateUser } from "./src/server/middleware/auth";
import { songController } from "./src/server/controllers/songController";
import { reviewController } from "./src/server/controllers/reviewController";
import { historyController } from "./src/server/controllers/historyController";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Tell Express to trust the proxy headers (Cloud Run reverse proxy)
app.set("trust proxy", 1);

// Connect to MongoDB Atlas (Mongoose) - fallback to high-fidelity files is handled inside dbService
connectDB();

// --- Security & Utility Middlewares ---
app.use(express.json());

// Set up security headers with Helmet, relaxed slightly to allow external unsplash covers/audio
app.use(
  helmet({
    contentSecurityPolicy: false, // relax CSP for rich Unsplash/Dicebear images and audio CDN assets in live preview
    crossOriginEmbedderPolicy: false
  })
);

// Enable CORS
app.use(cors());

// HTTP Request Logger
app.use(morgan("dev"));

// API Rate Limiting to prevent brute force & denial of service
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Generous limit of 1000 requests per window for seamless dev flow
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests from this IP, please try again later." }
});
app.use("/api", apiLimiter);

// --- Serve Local Storage Fallback Directories ---
app.use("/assets/uploads", express.static(path.join(process.cwd(), "assets", "uploads")));

// --- Route Registry ---
app.use("/api/auth", authRoutes);
app.use("/api/songs", songRoutes);
app.use("/api/playlists", playlistRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/ai", aiRoutes);

// Grouping Stats & History paths (supports both /api/stats and /api/profile/stats)
app.use("/api/stats", historyRoutes);
app.use("/api/profile/stats", historyRoutes);

// High-fidelity route aliases to guarantee perfect compatibility with all frontend versions
app.post("/api/songs/:id/review", authenticateUser as any, reviewController.addSongReview);
app.post("/api/songs/:id/history", authenticateUser as any, async (req: any, res: Response) => {
  req.body.songId = req.params.id;
  return historyController.addPlayedHistory(req, res);
});

// Admin Stats Route directly serving stats dashboard
app.get("/api/admin/stats", authenticateUser as any, async (req: any, res: Response) => {
  try {
    const songs = await require("./src/server/services/dbService").dbService.getSongs();
    const playlists = await require("./src/server/services/dbService").dbService.getPlaylists();
    
    const statsSummary = {
      totalSongs: songs.length,
      totalPlaylists: playlists.length,
      genresCount: Array.from(new Set(songs.map((s: any) => s.genre))).length,
      systemTime: new Date().toISOString()
    };
    res.json(statsSummary);
  } catch (err) {
    res.status(500).json({ error: "Failed to compile admin stats." });
  }
});

// --- Centralized Error Handling Middleware ---
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error("❌ Express Central Error:", err.stack || err);
  res.status(err.status || 500).json({
    error: err.message || "An unexpected error occurred on the server."
  });
});

// --- Web App Frontend Delivery Middleware ---
const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode: Vite serves the single page application
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode: Static serve compiled React build output
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Melodia Production Backend running on http://localhost:${PORT}`);
  });
};

startServer();
