import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth";
import { dbService } from "../services/dbService";
import { geminiService } from "../services/geminiService";

export const aiController = {
  /**
   * Generates a smart AI playlist from a natural language prompt.
   * Automatically saves the generated playlist to the logged-in user.
   */
  async generatePlaylist(req: AuthenticatedRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({ error: "Auth required." });
    }

    const { prompt } = req.body;
    const userId = req.user.id || req.user._id?.toString();

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({ error: "A descriptive prompt string is required to generate a playlist." });
    }

    try {
      // 1. Fetch current songs catalog to feed the prompt selector
      const catalog = await dbService.getSongs();

      // 2. Call Gemini AI generator
      const generatedData = await geminiService.generatePlaylistFromPrompt(prompt, catalog);

      // 3. Filter selected track IDs to ensure they correspond to real catalog songs
      const catalogIds = catalog.map((s: any) => s.id || s._id?.toString());
      const validatedTrackIds = (generatedData.trackIds || []).filter((id: string) => catalogIds.includes(id));

      // 4. Save the generated playlist in the database
      const savedPlaylist = await dbService.createPlaylist({
        name: generatedData.name,
        description: generatedData.description || `AI curated playlist matching: "${prompt}"`,
        genre: generatedData.genre || "AI-Curated",
        coverUrl: generatedData.coverUrl || "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=400&h=400&fit=crop",
        userId,
        trackIds: validatedTrackIds,
        isAiGenerated: true,
        prompt
      });

      res.status(201).json(savedPlaylist);
    } catch (error: any) {
      console.error("AI Playlist generation controller error:", error);
      res.status(500).json({
        error: error.message || "Smart playlist generation failed. Please try again."
      });
    }
  }
};
