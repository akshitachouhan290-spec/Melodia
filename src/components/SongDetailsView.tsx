import React, { useState } from "react";
import { ChevronLeft, Play, Heart, Star, Send, FileText, MessageSquare, Disc, Music } from "lucide-react";
import { Song, Review } from "../types";

interface SongDetailsViewProps {
  songId: string;
  songs: Song[];
  stats: { likedSongIds: string[]; totalListeningTime: number };
  onBack: () => void;
  onPlaySong: (songId: string, customQueue?: Song[]) => void;
  onToggleLike: (songId: string) => void;
  onAddReview: (songId: string, rating: number, comment: string) => Promise<boolean>;
}

export const SongDetailsView: React.FC<SongDetailsViewProps> = ({
  songId,
  songs,
  stats,
  onBack,
  onPlaySong,
  onToggleLike,
  onAddReview
}) => {
  const song = songs.find((s) => s.id === songId);
  const [activeTab, setActiveTab] = useState<"lyrics" | "reviews">("lyrics");

  // Form State for review
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!song) {
    return (
      <div className="text-center py-12 text-slate-400 space-y-4 animate-fade-in">
        <p>Song details not found.</p>
        <button onClick={onBack} className="text-sm font-semibold text-violet-400 hover:underline">
          Go Back
        </button>
      </div>
    );
  }

  const isLiked = stats.likedSongIds.includes(song.id);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setIsSubmitting(true);
    setError(null);

    const success = await onAddReview(song.id, rating, comment);
    setIsSubmitting(false);

    if (success) {
      setComment("");
      setRating(5);
    } else {
      setError("Failed to post review. Please try again.");
    }
  };

  // Calculate average rating
  const reviewsList = song.reviews || [];
  const averageRating = reviewsList.length > 0
    ? parseFloat((reviewsList.reduce((acc, r) => acc + r.rating, 0) / reviewsList.length).toFixed(1))
    : null;

  return (
    <div className="space-y-6 animate-fade-in text-white pb-12">
      {/* Back Header */}
      <button
        id="details-back-btn"
        onClick={onBack}
        className="flex items-center space-x-1.5 text-slate-400 hover:text-white text-xs font-semibold uppercase tracking-wider group transition-colors"
      >
        <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
        <span>Back to Music</span>
      </button>

      {/* Main Metadata Section */}
      <div className="flex flex-col md:flex-row items-center md:items-start gap-8 bg-slate-900/40 p-6 rounded-3xl border border-slate-800/40 relative overflow-hidden">
        {/* Large Cover Art */}
        <div className="w-48 h-48 md:w-56 md:h-56 rounded-2xl overflow-hidden relative shadow-2xl bg-slate-950 shrink-0 border border-slate-800 group">
          <img
            id="details-album-art"
            src={song.coverUrl}
            alt={song.title}
            className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
          />
        </div>

        {/* Details Text Content */}
        <div className="flex-1 space-y-4 text-center md:text-left relative z-10">
          <div className="space-y-1.5">
            <span className="inline-block px-2.5 py-0.5 bg-violet-600/10 border border-violet-800/20 text-violet-400 text-[10px] uppercase font-bold tracking-widest rounded-md">
              {song.genre}
            </span>
            <h2 id="details-song-title" className="text-2xl md:text-3xl font-extrabold tracking-tight mt-1">{song.title}</h2>
            <p id="details-song-artist" className="text-slate-400 text-sm">
              by <span className="font-semibold text-white">{song.artist}</span> • {song.album}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-slate-400">
            <div>
              Duration: <span className="font-semibold text-white">{formatDuration(song.duration)}</span>
            </div>
            <div className="w-1.5 h-1.5 bg-slate-800 rounded-full" />
            <div>
              Likes count: <span className="font-semibold text-white">{song.likesCount}</span>
            </div>
            {averageRating !== null && (
              <>
                <div className="w-1.5 h-1.5 bg-slate-800 rounded-full" />
                <div className="flex items-center space-x-1">
                  <Star className="w-3.5 h-3.5 text-yellow-400 fill-current" />
                  <span>{averageRating} rating ({reviewsList.length} reviews)</span>
                </div>
              </>
            )}
          </div>

          {/* Player controls */}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-2">
            <button
              id="details-play-btn"
              onClick={() => onPlaySong(song.id, songs)}
              className="flex items-center space-x-2 px-6 py-3 bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-violet-600/20 hover:scale-103 transition-all"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Play Track Now</span>
            </button>
            <button
              id="details-like-btn"
              onClick={() => onToggleLike(song.id)}
              className={`p-3 rounded-xl border transition-all ${
                isLiked
                  ? "bg-violet-950/20 text-violet-400 border-violet-900/60"
                  : "bg-slate-800/40 text-slate-400 border-slate-800 hover:text-white hover:bg-slate-800"
              }`}
            >
              <Heart className="w-4 h-4" fill={isLiked ? "currentColor" : "none"} />
            </button>
          </div>
        </div>

        {/* Ambient background wash */}
        <div className="absolute right-0 top-0 bottom-0 w-1/4 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-violet-600/5 via-transparent to-transparent pointer-events-none" />
      </div>

      {/* Tabs Row (Lyrics vs Reviews) */}
      <div className="flex border-b border-slate-850">
        <button
          onClick={() => setActiveTab("lyrics")}
          className={`flex items-center space-x-2 px-5 py-3 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === "lyrics" ? "border-violet-500 text-white" : "border-transparent text-slate-500 hover:text-slate-300"
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Lyrics Sheet</span>
        </button>
        <button
          onClick={() => setActiveTab("reviews")}
          className={`flex items-center space-x-2 px-5 py-3 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === "reviews" ? "border-violet-500 text-white" : "border-transparent text-slate-500 hover:text-slate-300"
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Community Reviews ({reviewsList.length})</span>
        </button>
      </div>

      {/* Tab Panels */}
      <div className="min-h-[250px]">
        {activeTab === "lyrics" ? (
          /* Lyrics tab */
          <div className="bg-slate-900/20 border border-slate-850 p-6 rounded-2xl">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center space-x-2">
              <Disc className="w-4 h-4 text-violet-500" />
              <span>Track Lyrics</span>
            </h3>
            <p id="details-lyrics" className="text-slate-300 text-sm leading-loose whitespace-pre-wrap font-sans font-medium pl-1">
              {song.lyrics || "Lyrics are not available for this instrumental track."}
            </p>
          </div>
        ) : (
          /* Reviews tab */
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Reviews display column */}
            <div className="md:col-span-2 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center space-x-2">
                <MessageSquare className="w-4 h-4 text-violet-500" />
                <span>Listener Feed</span>
              </h3>

              {reviewsList.length === 0 ? (
                <div className="bg-slate-900/20 border border-slate-850 p-6 rounded-2xl text-center text-slate-500 text-sm italic">
                  No reviews posted yet. Be the first to share your thoughts!
                </div>
              ) : (
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                  {reviewsList.map((review) => (
                    <div
                      key={review.id}
                      className="bg-slate-900/40 border border-slate-850 p-4 rounded-xl space-y-2 text-sm"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div className="w-6 h-6 bg-slate-800 text-[10px] text-violet-400 font-bold flex items-center justify-center rounded-full">
                            {review.username[0].toUpperCase()}
                          </div>
                          <span className="font-semibold">{review.username}</span>
                        </div>
                        {/* Rating stars display */}
                        <div className="flex items-center space-x-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3 h-3 ${
                                i < review.rating ? "text-yellow-400 fill-current" : "text-slate-700"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-slate-300 leading-relaxed pl-8">{review.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Write review column */}
            <div>
              <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl shadow-sm space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 pb-2 border-b border-slate-850">
                  Write a Review
                </h3>

                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  {/* Star Rating select */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                      Select Rating
                    </label>
                    <div className="flex items-center space-x-1.5">
                      {Array.from({ length: 5 }).map((_, i) => {
                        const starValue = i + 1;
                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setRating(starValue)}
                            className="p-1 hover:scale-110 active:scale-95 transition-transform"
                          >
                            <Star
                              className={`w-6 h-6 ${
                                starValue <= rating ? "text-yellow-400 fill-current" : "text-slate-700 hover:text-slate-500"
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                      Your Comment
                    </label>
                    <textarea
                      id="details-review-comment"
                      required
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share your musical review..."
                      className="w-full bg-slate-950 border border-slate-850 focus:border-violet-600 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-violet-600 transition-all resize-none placeholder-slate-700"
                    />
                  </div>

                  {error && (
                    <p className="text-[10px] text-red-400 leading-relaxed font-semibold">
                      {error}
                    </p>
                  )}

                  <button
                    id="details-submit-review-btn"
                    type="submit"
                    disabled={isSubmitting || !comment.trim()}
                    className="w-full flex items-center justify-center space-x-1.5 py-2.5 bg-violet-600 hover:bg-violet-500 disabled:bg-slate-800 disabled:text-slate-600 rounded-xl text-xs font-bold shadow-md shadow-violet-600/10 active:scale-98 transition-all"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isSubmitting ? "Submitting..." : "Post Review"}</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default SongDetailsView;
