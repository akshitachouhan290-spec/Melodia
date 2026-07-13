import { GoogleGenAI, Type } from "@google/genai";

let ai: GoogleGenAI | null = null;

export const getGeminiClient = (): GoogleGenAI | null => {
  if (ai) return ai;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("⚠️ GEMINI_API_KEY is not defined. AI Playlist generation will not be active.");
    return null;
  }

  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
  return ai;
};

export const geminiService = {
  /**
   * Generates a thematic playlist from the catalog using natural language.
   */
  async generatePlaylistFromPrompt(prompt: string, catalog: any[]): Promise<any> {
    const client = getGeminiClient();
    if (!client) {
      throw new Error("Gemini API key is not configured. Please define GEMINI_API_KEY in your env secrets.");
    }

    const songListForAI = catalog.map((s) => ({
      id: s.id || s._id?.toString(),
      title: s.title,
      artist: s.artist,
      genre: s.genre,
      album: s.album,
      duration: s.duration
    }));

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `You are Melodia's Premium AI DJ.
Create a tailored smart playlist from the user prompt: "${prompt}".
You MUST select a relevant set of songs from our existing catalog of tracks below:
${JSON.stringify(songListForAI, null, 2)}

Instructions:
1. Formulate a creative, context-aware playlist Name (e.g. "Neon Study Oasis" or "Late-Night Rain") that suits the mood.
2. Draft an attractive, short, human-like Description (under 200 characters) referencing the tracks and the mood.
3. Select an array of relevant track IDs from the list, in a recommended order. Do not invent any tracks, only use IDs from the catalog that match the theme. If a track is a lo-fi track, it is ideal for relaxing/study. Synthesizers/electronic tracks are ideal for active/tech/cyberpunk. Acoustic/Jazz is ideal for warm/organic moods.
4. Pick or describe a cohesive genre.
5. Provide a beautiful free cover photo URL from Unsplash based on the mood.

Response MUST be JSON format matching this schema:
{
  "name": string,
  "description": string,
  "genre": string,
  "coverUrl": string,
  "trackIds": string[]
}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: "Creative playlist name." },
            description: { type: Type.STRING, description: "Engaging descriptive summary." },
            genre: { type: Type.STRING, description: "Matching music genre." },
            coverUrl: { type: Type.STRING, description: "An Unsplash image URL that matches the mood of the playlist (e.g., matching lofi, party, rain, study)." },
            trackIds: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "The list of selected song IDs from the provided catalog that match the mood."
            }
          },
          required: ["name", "description", "genre", "coverUrl", "trackIds"]
        }
      }
    });

    const resultText = response.text?.trim() || "{}";
    const playlistData = JSON.parse(resultText);

    if (!playlistData.name || !Array.isArray(playlistData.trackIds)) {
      throw new Error("Invalid playlist response from AI");
    }

    return playlistData;
  }
};

export default geminiService;
