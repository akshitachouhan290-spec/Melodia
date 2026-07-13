import { Request, Response } from "express";
import { dbService } from "../services/dbService";

export const searchController = {
  /**
   * Unified Search REST API
   * GET /api/search
   */
  async unifiedSearch(req: Request, res: Response) {
    const query = (req.query.q as string || "").toLowerCase();
    const genre = req.query.genre as string;
    const artist = req.query.artist as string;
    const maxDuration = parseInt(req.query.maxDuration as string);
    const minDuration = parseInt(req.query.minDuration as string);
    const mood = req.query.mood as string; // 'calm', 'energetic', 'chill'

    try {
      let songs: any[] = await dbService.getSongs();
      let playlists: any[] = await dbService.getPlaylists();

      // Convert Mongoose docs to JSON
      songs = songs.map((s: any) => (typeof s.toJSON === "function" ? s.toJSON() : s));
      playlists = playlists.map((p: any) => (typeof p.toJSON === "function" ? p.toJSON() : p));

      // 1. Keyword query filter
      if (query) {
        songs = songs.filter(
          (s) =>
            s.title.toLowerCase().includes(query) ||
            s.artist.toLowerCase().includes(query) ||
            s.album.toLowerCase().includes(query) ||
            s.genre.toLowerCase().includes(query)
        );

        playlists = playlists.filter(
          (p) =>
            p.name.toLowerCase().includes(query) ||
            p.description.toLowerCase().includes(query) ||
            p.genre.toLowerCase().includes(query)
        );
      }

      // 2. Genre Filter
      if (genre && genre !== "All" && genre !== "General") {
        songs = songs.filter((s) => s.genre.toLowerCase() === genre.toLowerCase());
        playlists = playlists.filter((p) => p.genre.toLowerCase() === genre.toLowerCase());
      }

      // 3. Artist Filter
      if (artist) {
        songs = songs.filter((s) => s.artist.toLowerCase() === artist.toLowerCase());
      }

      // 4. Duration Filter
      if (maxDuration) {
        songs = songs.filter((s) => s.duration <= maxDuration);
      }
      if (minDuration) {
        songs = songs.filter((s) => s.duration >= minDuration);
      }

      // 5. Mood Filter mapping
      if (mood) {
        const moodLower = mood.toLowerCase();
        if (moodLower === "calm" || moodLower === "relaxing" || moodLower === "meditation") {
          songs = songs.filter((s) => s.genre.toLowerCase() === "ambient" || s.genre.toLowerCase() === "lo-fi" || s.genre.toLowerCase() === "acoustic");
        } else if (moodLower === "energetic" || moodLower === "workout" || moodLower === "active") {
          songs = songs.filter((s) => s.genre.toLowerCase() === "synthwave" || s.genre.toLowerCase() === "electronic" || s.genre.toLowerCase() === "funk" || s.genre.toLowerCase() === "rock");
        } else if (moodLower === "chill") {
          songs = songs.filter((s) => s.genre.toLowerCase() === "lo-fi" || s.genre.toLowerCase() === "jazz" || s.genre.toLowerCase() === "ambient");
        }
      }

      res.json({
        songs,
        playlists
      });
    } catch (error: any) {
      console.error("Unified search error:", error);
      res.status(500).json({ error: "Search failed." });
    }
  }
};
