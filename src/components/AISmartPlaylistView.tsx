import React, { useState, useEffect } from "react";
import { Sparkles, Play, Compass, ArrowRight, HelpCircle, AlertCircle, Loader } from "lucide-react";
import { Playlist } from "../types";

interface AISmartPlaylistViewProps {
  onGeneratePlaylist: (prompt: string) => Promise<Playlist | null>;
  onViewPlaylist: (playlistId: string) => void;
}

export const AISmartPlaylistView: React.FC<AISmartPlaylistViewProps> = ({
  onGeneratePlaylist,
  onViewPlaylist
}) => {
  const [prompt, setPrompt] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const samplePrompts = [
    "Late night lo-fi coding study beats",
    "Retro synthwave cruise around Miami at dusk",
    "Cozy warm acoustic sunset vibes",
    "Cyberpunk matrix electronic overload",
    "Smooth late night lounge coffee shop jazz",
    "High energy funky rhythm injection"
  ];

  const loadingMessages = [
    "Synthesizing prompt context with Gemini AI...",
    "Scanning cloud library catalog matching the vibe...",
    "Generating custom cover photo matching the mood...",
    "DJ Gemini organizing tracks and writing description...",
    "Finalizing premium smart playlist compilation..."
  ];

  // Increment loading steps during generation
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev < loadingMessages.length - 1 ? prev + 1 : prev));
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const generated = await onGeneratePlaylist(prompt);
      if (generated) {
        // Wait a small moment for completeness effect
        setTimeout(() => {
          setIsLoading(false);
          onViewPlaylist(generated.id);
        }, 1000);
      } else {
        throw new Error("Could not generate playlist. Please verify API configuration.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "AI generation failed. Please ensure GEMINI_API_KEY is configured in Settings > Secrets.");
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fade-in text-white pb-12 pt-4">
      {/* Visual Title Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex p-3 bg-violet-600/10 border border-violet-800/30 text-violet-400 rounded-2xl shadow-inner animate-pulse">
          <Sparkles className="w-8 h-8" />
        </div>
        <h2 className="text-3xl font-extrabold tracking-tight">AI Smart Playlist Generator</h2>
        <p className="text-slate-400 text-sm max-w-md mx-auto leading-relaxed">
          Describe any mood, activity, or scene, and Melodia’s server-side Gemini DJ will curate a tailored playlist from your catalog.
        </p>
      </div>

      {!isLoading ? (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Main Input Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest">
                Describe Your Vibe
              </label>
              <textarea
                id="ai-prompt-input"
                rows={3}
                required
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. Chill warm lo-fi tracks to help me focus on code, or high voltage cyberpunk music for deep focus..."
                className="w-full bg-slate-950 border border-slate-850 focus:border-violet-600 rounded-2xl px-4 py-3.5 text-sm focus:outline-none focus:ring-1 focus:ring-violet-600 transition-all resize-none placeholder-slate-600"
              />
            </div>

            {/* Suggestions list */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-500">Need inspiration? Try these suggestions:</p>
              <div className="flex flex-wrap gap-2">
                {samplePrompts.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setPrompt(sample)}
                    className="px-3.5 py-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-850 hover:border-slate-700 text-slate-400 hover:text-white rounded-xl text-xs font-medium transition-all"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div
                id="ai-error-banner"
                className="flex items-start space-x-3 bg-red-950/40 border border-red-900/40 p-4 rounded-xl text-red-400 text-xs leading-relaxed"
              >
                <AlertCircle className="w-5 h-5 shrink-0" />
                <div className="space-y-1">
                  <p className="font-bold">Generation Unsuccessful</p>
                  <p>{error}</p>
                </div>
              </div>
            )}

            <button
              id="ai-generate-submit-btn"
              type="submit"
              disabled={!prompt.trim()}
              className="w-full flex items-center justify-center space-x-2 py-4 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold text-sm rounded-2xl shadow-lg shadow-violet-600/20 active:scale-98 transition-all"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Compile Playlist with AI</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>

          {/* AI Info details */}
          <div className="flex items-start space-x-3 px-4 py-3 bg-slate-900/40 rounded-2xl border border-slate-800/40">
            <HelpCircle className="w-5 h-5 text-violet-400/80 shrink-0 mt-0.5" />
            <p className="text-xs text-slate-500 leading-relaxed">
              <strong>How it works:</strong> Gemini 3.5 Flash acts as a virtual music assistant. It analyzes your natural language request, determines matching genre metadata, filters existing tracks in your library, creates an aesthetic cover, and outputs a completed playlist instantly.
            </p>
          </div>
        </form>
      ) : (
        /* Loader Visual Console */
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 shadow-2xl text-center space-y-6 flex flex-col items-center justify-center min-h-[350px]">
          <div className="relative">
            {/* Spinning glowing outer */}
            <div className="w-20 h-20 rounded-full border-4 border-violet-500/20 border-t-violet-600 animate-spin" />
            {/* Pulsing inner */}
            <div className="absolute inset-2 bg-violet-600/10 rounded-full flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-violet-400 animate-pulse" />
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-lg font-bold">DJ Gemini is mixing...</h3>
            <div className="min-h-[20px]">
              <p className="text-sm text-violet-400 font-semibold animate-pulse">
                {loadingMessages[loadingStep]}
              </p>
            </div>
          </div>

          {/* Staggered progress steps indicators */}
          <div className="flex space-x-1.5">
            {loadingMessages.map((_, i) => (
              <span
                key={i}
                className={`w-2.5 h-2.5 rounded-full transition-all ${
                  i < loadingStep
                    ? "bg-violet-600"
                    : i === loadingStep
                    ? "bg-violet-400 animate-pulse scale-110"
                    : "bg-slate-800"
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
export default AISmartPlaylistView;
