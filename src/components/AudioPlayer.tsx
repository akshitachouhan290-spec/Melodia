import React, { useEffect, useRef, useState } from "react";
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Heart, Music, ListMusic, FileText, Star } from "lucide-react";
import { Song } from "../types";

interface AudioPlayerProps {
  currentSong: Song | null;
  isPlaying: boolean;
  onPlayPause: (play: boolean) => void;
  onNext: () => void;
  onPrev: () => void;
  likedSongIds: string[];
  onToggleLike: (songId: string) => void;
  onViewSongDetails: (songId: string) => void;
  queue: Song[];
  queueIndex: number;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({
  currentSong,
  isPlaying,
  onPlayPause,
  onNext,
  onPrev,
  likedSongIds,
  onToggleLike,
  onViewSongDetails,
  queue,
  queueIndex
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [historySent, setHistorySent] = useState(false);

  // Initialize and update audio source
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
    }

    const audio = audioRef.current;

    // Handler for time updates
    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      
      // Send listening history telemetry after 15 seconds or 30% of the song
      if (currentSong && !historySent && audio.currentTime > Math.min(15, audio.duration * 0.3)) {
        setHistorySent(true);
        // Dispatch custom event to notify parent App to update history
        window.dispatchEvent(new CustomEvent("song-played", { detail: currentSong.id }));
      }
    };

    // Handler for meta data loaded
    const handleLoadedMetadata = () => {
      setDuration(audio.duration || currentSong?.duration || 0);
    };

    // Handler for track end
    const handleEnded = () => {
      onNext();
    };

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("ended", handleEnded);

    // If song changed, update src and play
    if (currentSong) {
      const isSameSrc = audio.src === currentSong.audioUrl;
      if (!isSameSrc) {
        audio.src = currentSong.audioUrl;
        audio.load();
        setHistorySent(false);
        setCurrentTime(0);
      }

      if (isPlaying) {
        audio.play().catch((err) => console.log("Playback interrupted: ", err));
      } else {
        audio.pause();
      }
    } else {
      audio.pause();
    }

    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("ended", handleEnded);
    };
  }, [currentSong, isPlaying, onNext]);

  // Handle play/pause changes
  useEffect(() => {
    if (audioRef.current && currentSong) {
      if (isPlaying) {
        audioRef.current.play().catch((err) => console.log("Play error: ", err));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);

  // Handle volume changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  if (!currentSong) return null;

  const isLiked = likedSongIds.includes(currentSong.id);

  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = parseFloat(e.target.value);
    setVolume(newVol);
    if (newVol > 0) setIsMuted(false);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  return (
    <div
      id="bottom-player"
      className="fixed bottom-0 left-0 right-0 h-24 bg-slate-900 border-t border-slate-800 px-6 py-4 flex items-center justify-between z-50 text-white shadow-2xl shadow-black/80"
    >
      {/* Track Info (Left) */}
      <div className="flex items-center space-x-4 w-1/4 min-w-[200px]">
        <img
          id="player-album-art"
          src={currentSong.coverUrl}
          alt={currentSong.title}
          className="w-14 h-14 rounded-md object-cover border border-slate-800 shadow-md cursor-pointer hover:opacity-85 transition-opacity"
          onClick={() => onViewSongDetails(currentSong.id)}
        />
        <div className="overflow-hidden">
          <h4
            id="player-song-title"
            className="text-sm font-semibold truncate hover:underline cursor-pointer"
            onClick={() => onViewSongDetails(currentSong.id)}
          >
            {currentSong.title}
          </h4>
          <p id="player-song-artist" className="text-xs text-slate-400 truncate mt-0.5">
            {currentSong.artist}
          </p>
        </div>
        <button
          id="player-like-btn"
          onClick={() => onToggleLike(currentSong.id)}
          className={`p-2 rounded-full transition-colors ${
            isLiked ? "text-violet-500 hover:bg-violet-950/20" : "text-slate-400 hover:text-white hover:bg-slate-800"
          }`}
        >
          <Heart className="w-5 h-5" fill={isLiked ? "currentColor" : "none"} />
        </button>
      </div>

      {/* Main Controls (Middle) */}
      <div className="flex flex-col items-center space-y-2 w-1/2 max-w-[500px]">
        {/* Buttons */}
        <div className="flex items-center space-x-6">
          <button
            id="player-prev-btn"
            onClick={onPrev}
            className="text-slate-400 hover:text-white transition-colors"
            title="Previous Track"
          >
            <SkipBack className="w-5 h-5 fill-current" />
          </button>
          <button
            id="player-play-pause-btn"
            onClick={() => onPlayPause(!isPlaying)}
            className="p-3 bg-violet-600 rounded-full text-white hover:bg-violet-500 hover:scale-105 active:scale-95 transition-all shadow-lg shadow-violet-600/30"
          >
            {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
          </button>
          <button
            id="player-next-btn"
            onClick={onNext}
            className="text-slate-400 hover:text-white transition-colors"
            title="Next Track"
          >
            <SkipForward className="w-5 h-5 fill-current" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="flex items-center space-x-3 w-full text-xs text-slate-400">
          <span id="player-time-current">{formatTime(currentTime)}</span>
          <input
            id="player-progress-bar"
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={handleProgressChange}
            className="flex-1 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-violet-500 hover:h-1.5 transition-all"
          />
          <span id="player-time-duration">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Utilities & Volume (Right) */}
      <div className="flex items-center justify-end space-x-4 w-1/4 min-w-[200px]">
        <button
          id="player-details-btn"
          onClick={() => onViewSongDetails(currentSong.id)}
          className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition-colors"
          title="Lyrics & Reviews"
        >
          <FileText className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-2">
          <button
            id="player-mute-btn"
            onClick={toggleMute}
            className="text-slate-400 hover:text-white p-2 rounded-full hover:bg-slate-800 transition-colors"
          >
            {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
          <input
            id="player-volume-slider"
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={isMuted ? 0 : volume}
            onChange={handleVolumeChange}
            className="w-20 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-violet-500"
          />
        </div>
      </div>
    </div>
  );
};
export default AudioPlayer;
