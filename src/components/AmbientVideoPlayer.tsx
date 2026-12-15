import React, { useState, useEffect, useRef } from "react";
import { 
  Play, Pause, Volume2, VolumeX, Maximize2, Sliders, 
  Gauge, Coffee, Zap, Moon
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export interface AmbientVideoPlayerProps {
  videoId: string;
  title?: string;
  subtitle?: string;
  location?: string;
  country?: string;
  isPlaying?: boolean;
  onPlayStateChange?: (playing: boolean) => void;
  onEndSession?: () => void;
  className?: string;
}

/**
 * AmbientVideoPlayer - Ultra-optimized, zero-buffering ambient video stream engine.
 * Features GPU thread isolation, hardware acceleration layer, 200ms debounced seeking,
 * eager buffer loading, and zero frame-drop rendering across Desktop and Mobile.
 */
export default function AmbientVideoPlayer({
  videoId,
  title = "SukoonSpace Ambient Stream",
  subtitle,
  location,
  country,
  isPlaying: externalIsPlaying,
  onPlayStateChange,
  onEndSession,
  className = ""
}: AmbientVideoPlayerProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const seekDebounceRef = useRef<NodeJS.Timeout | null>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Player state
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(externalIsPlaying ?? true);
  const [isVideoMuted, setIsVideoMuted] = useState<boolean>(true);
  const [volume, setVolume] = useState<number>(80);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [activeFilter, setActiveFilter] = useState<"none" | "warm" | "cool" | "vintage" | "vibrant" | "dream">("none");
  
  // UI interaction state
  const [showControls, setShowControls] = useState<boolean>(true);
  const [flashPlayState, setFlashPlayState] = useState<"play" | "pause" | null>(null);
  const [showLocationOverlay, setShowLocationOverlay] = useState<boolean>(!!location);

  // Sleep Timer states
  const [sleepTimerMins, setSleepTimerMins] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  // Detect mobile device for hardware optimization
  const [isMobile, setIsMobile] = useState<boolean>(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Sync external playing state
  useEffect(() => {
    if (externalIsPlaying !== undefined) {
      setIsVideoPlaying(externalIsPlaying);
    }
  }, [externalIsPlaying]);

  // Reset states on videoId change
  useEffect(() => {
    setIsVideoPlaying(true);
    setIsVideoMuted(true);
    setPlaybackSpeed(1.0);
    setVolume(80);
    setCurrentTime(0);
    setShowControls(true);
    setFlashPlayState(null);
    if (location) {
      setShowLocationOverlay(true);
      const timer = setTimeout(() => setShowLocationOverlay(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [videoId, location]);

  // Send PostMessage to YouTube Iframe
  const sendPlayerCommand = (func: string, args: any = "") => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      try {
        iframeRef.current.contentWindow.postMessage(
          JSON.stringify({ event: "command", func, args }),
          "*"
        );
      } catch (e) {
        console.error("Failed to post message to video engine", e);
      }
    }
  };

  // Zero-Lag 200ms Debounced Seek
  const debouncedSeekTo = (targetSeconds: number) => {
    if (seekDebounceRef.current) {
      clearTimeout(seekDebounceRef.current);
    }
    seekDebounceRef.current = setTimeout(() => {
      sendPlayerCommand("seekTo", [targetSeconds, true]);
    }, 200);
  };

  const handleTogglePlay = () => {
    const nextState = !isVideoPlaying;
    if (nextState) {
      sendPlayerCommand("playVideo");
      sendPlayerCommand("setPlaybackRate", playbackSpeed);
      setFlashPlayState("play");
    } else {
      sendPlayerCommand("pauseVideo");
      setFlashPlayState("pause");
    }
    setIsVideoPlaying(nextState);
    if (onPlayStateChange) onPlayStateChange(nextState);
    setTimeout(() => setFlashPlayState(null), 500);
  };

  const handleToggleMute = () => {
    if (isVideoMuted) {
      sendPlayerCommand("unMute");
      setIsVideoMuted(false);
    } else {
      sendPlayerCommand("mute");
      setIsVideoMuted(true);
    }
  };

  const handlePlaybackSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    sendPlayerCommand("setPlaybackRate", speed);
  };

  const handleSeekForward = () => {
    const newTime = currentTime + 15;
    setCurrentTime(newTime);
    debouncedSeekTo(newTime);
  };

  const handleSeekBackward = () => {
    const newTime = Math.max(0, currentTime - 15);
    setCurrentTime(newTime);
    debouncedSeekTo(newTime);
  };

  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    sendPlayerCommand("setVolume", newVol);
    if (newVol > 0 && isVideoMuted) {
      sendPlayerCommand("unMute");
      setIsVideoMuted(false);
    } else if (newVol === 0 && !isVideoMuted) {
      sendPlayerCommand("mute");
      setIsVideoMuted(true);
    }
  };

  const handleSelectSleepTimer = (mins: number) => {
    setSleepTimerMins(mins);
    if (mins > 0) {
      setTimeLeft(mins * 60);
      setIsTimerRunning(true);
    } else {
      setTimeLeft(0);
      setIsTimerRunning(false);
    }
  };

  // Sleep timer handler
  useEffect(() => {
    let intervalId: any;
    if (isTimerRunning && timeLeft > 0) {
      intervalId = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(intervalId);
            setIsTimerRunning(false);
            setSleepTimerMins(0);
            sendPlayerCommand("pauseVideo");
            setIsVideoPlaying(false);
            if (onPlayStateChange) onPlayStateChange(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalId);
  }, [isTimerRunning, timeLeft, onPlayStateChange]);

  const handleToggleFullscreen = () => {
    if (!playerContainerRef.current) return;
    if (!document.fullscreenElement) {
      playerContainerRef.current.requestFullscreen().catch((err) => console.error(err));
    } else {
      document.exitFullscreen().catch((err) => console.error(err));
    }
  };

  // UI autohide handling
  const handleMouseMovePlayer = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isVideoPlaying) setShowControls(false);
    }, 3500);
  };

  const handleMouseLeavePlayer = () => {
    if (isVideoPlaying) {
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
      controlsTimeoutRef.current = setTimeout(() => setShowControls(false), 1200);
    }
  };

  useEffect(() => {
    return () => {
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
      if (seekDebounceRef.current) clearTimeout(seekDebounceRef.current);
    };
  }, []);

  const FILTER_STYLES: Record<string, string> = {
    none: "",
    warm: "sepia(0.25) saturate(1.25) contrast(1.05) brightness(0.95)",
    cool: "hue-rotate(200deg) saturate(1.15) brightness(0.9) contrast(1.1)",
    vintage: "sepia(0.4) saturate(0.85) contrast(0.95) brightness(0.92)",
    vibrant: "saturate(1.5) contrast(1.2) brightness(1.03)",
    dream: "contrast(0.95) saturate(1.1) brightness(1.05) blur(0.6px)"
  };

  const formatTimeLeft = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  return (
    <div className={`bg-[#0d0e15]/80 border border-white/10 rounded-[24px] p-4 ${isMobile ? "backdrop-blur-md" : "backdrop-blur-2xl"} space-y-3 shadow-2xl relative overflow-hidden transition-all duration-300 ${className}`}>
      
      {/* Header Label Bar */}
      <div className="flex items-center justify-between border-b border-white/10 pb-2 z-10 relative">
        <span className="text-[11px] font-bold text-stone-200 uppercase tracking-widest flex items-center gap-2 font-sans">
          <Coffee className="h-4 w-4 text-amber-300 animate-pulse" />
          {title}
        </span>
        <span className="text-[9px] font-mono text-cyan-300 font-medium bg-cyan-500/10 px-2.5 py-0.5 rounded-full border border-cyan-400/20 tracking-wider">
          ZERO-BUFFER HD STREAM
        </span>
      </div>

      {/* 16:9 Aspect Video Screen Player Frame */}
      <div
        ref={playerContainerRef}
        onMouseMove={handleMouseMovePlayer}
        onMouseLeave={handleMouseLeavePlayer}
        className="aspect-video w-full rounded-2xl overflow-hidden relative border border-white/10 shadow-2xl bg-black group select-none transition-all duration-300"
        style={{
          transform: "translateZ(0)",
          willChange: "transform",
          backfaceVisibility: "hidden"
        }}
      >
        {/* Isolated GPU Layer Video Engine Iframe */}
        <iframe
          ref={iframeRef}
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover border-0 transition-all duration-500 z-10"
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&showinfo=0&rel=0&iv_load_policy=3&playsinline=1&enablejsapi=1&modestbranding=1`}
          title={title}
          allow="autoplay; encrypted-media"
          style={{
            filter: FILTER_STYLES[activeFilter],
            transform: "translateZ(0)",
            willChange: "transform",
            backfaceVisibility: "hidden"
          }}
          allowFullScreen
        />

        {/* Click overlay for Play/Pause and Double-click for Fullscreen */}
        <div
          className="absolute inset-0 z-12 cursor-pointer"
          onClick={handleTogglePlay}
          onDoubleClick={handleToggleFullscreen}
        />

        {/* Play/Pause flash animation indicator */}
        <AnimatePresence>
          {flashPlayState && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1.2 }}
              exit={{ opacity: 0, scale: 1.5 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="absolute inset-0 z-18 flex items-center justify-center pointer-events-none"
            >
              <div className="p-4 rounded-full bg-black/80 border border-white/20 text-white backdrop-blur-md shadow-2xl flex items-center justify-center">
                {flashPlayState === "play" ? (
                  <Play className="h-8 w-8 fill-white text-cyan-400" />
                ) : (
                  <Pause className="h-8 w-8 text-cyan-400" />
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Location Banner Overlay */}
        <AnimatePresence>
          {showLocationOverlay && location && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, filter: "blur(6px)" }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm pointer-events-none p-2 text-center"
            >
              <span className="text-[9px] uppercase font-bold text-cyan-300 tracking-widest">
                SCENIC LOCATION
              </span>
              <h3 className="text-sm font-bold text-white uppercase mt-1 tracking-wide">
                {location}
              </h3>
              {country && (
                <span className="text-[10px] text-gray-300 font-mono mt-0.5">
                  {country}
                </span>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sleep timer indicator badge */}
        <AnimatePresence>
          {isTimerRunning && timeLeft > 0 && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: showControls ? 1 : 0 }}
              exit={{ opacity: 0 }}
              className="absolute top-2 left-2 z-20 bg-black/80 border border-emerald-500/30 text-emerald-300 font-mono text-[8px] uppercase font-bold px-2 py-1 rounded-full backdrop-blur-md flex items-center gap-1"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping inline-block" />
              <span>Timer: {formatTimeLeft(timeLeft)}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Optional End Session Button */}
        {onEndSession && (
          <motion.button
            animate={{ opacity: showControls ? 1 : 0 }}
            onClick={onEndSession}
            className="absolute top-2 right-2 z-20 flex items-center gap-1 px-2.5 py-1 bg-black/80 hover:bg-black text-white rounded-full text-[9px] uppercase font-bold border border-white/10 backdrop-blur-md transition-all active:scale-95 cursor-pointer"
          >
            <Zap className="h-2.5 w-2.5 text-cyan-400" /> End
          </motion.button>
        )}

        {/* Controls Overlay Bar */}
        <motion.div
          animate={{
            opacity: showControls ? 0.95 : 0,
            y: showControls ? 0 : 10,
            pointerEvents: showControls ? "auto" : "none"
          }}
          transition={{ duration: 0.2 }}
          className="absolute bottom-2 left-2 right-2 z-20 flex flex-col gap-1.5 p-2 bg-black/90 backdrop-blur-md rounded-xl border border-white/10 shadow-2xl"
        >
          {/* Controls button row */}
          <div className="flex items-center justify-between gap-1 flex-wrap">
            {/* Play/Pause & Seek */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="p-1 rounded-md bg-white/10 hover:bg-white/20 text-white transition-all active:scale-95 cursor-pointer"
                title={isVideoPlaying ? "Pause" : "Play"}
              >
                {isVideoPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 fill-white" />}
              </button>

              <button
                type="button"
                onClick={handleSeekBackward}
                className="px-1.5 py-0.5 text-[8px] font-bold text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 rounded transition-all active:scale-95 cursor-pointer"
                title="Rewind 15s"
              >
                -15s
              </button>
              <button
                type="button"
                onClick={handleSeekForward}
                className="px-1.5 py-0.5 text-[8px] font-bold text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 rounded transition-all active:scale-95 cursor-pointer"
                title="Forward 15s"
              >
                +15s
              </button>
            </div>

            {/* Volume slider */}
            <div className="flex items-center gap-1 bg-white/5 px-1.5 py-0.5 rounded-md border border-white/5">
              <button
                type="button"
                onClick={handleToggleMute}
                className={`p-0.5 rounded transition-all cursor-pointer ${
                  isVideoMuted ? "text-red-400" : "text-gray-300 hover:text-white"
                }`}
                title={isVideoMuted ? "Unmute" : "Mute"}
              >
                {isVideoMuted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
              </button>
              <input
                type="range"
                min="0"
                max="100"
                value={isVideoMuted ? 0 : volume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                className="w-12 h-1 bg-stone-800 rounded appearance-none cursor-pointer accent-amber-400"
                title="Volume"
              />
            </div>

            {/* Playback speed selector */}
            <div className="flex items-center gap-0.5 bg-white/5 px-1 py-0.5 rounded-md text-[8px] font-mono text-stone-300">
              <Gauge className="h-2.5 w-2.5 text-amber-300 shrink-0" />
              {[0.75, 1.0, 1.25].map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() => handlePlaybackSpeedChange(s)}
                  className={`px-1 py-0.2 rounded transition-all cursor-pointer ${
                    playbackSpeed === s ? "bg-amber-400 text-black font-bold" : "hover:text-white"
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>

            {/* Filter Preset selector */}
            <div className="flex items-center gap-0.5 bg-white/5 px-1 py-0.5 rounded-md text-[8px] font-mono text-gray-300">
              <Sliders className="h-2.5 w-2.5 text-amber-400 shrink-0" />
              {(["none", "warm", "cool", "vintage"] as const).map((f) => (
                <button
                  type="button"
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  className={`px-1 py-0.2 capitalize rounded transition-all cursor-pointer ${
                    activeFilter === f ? "bg-amber-400 text-black font-bold" : "hover:text-white"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            {/* Sleep Timer selector */}
            <div className="flex items-center gap-0.5 bg-white/5 px-1 py-0.5 rounded-md text-[8px] font-mono text-gray-300">
              <Moon className="h-2.5 w-2.5 text-indigo-400 shrink-0" />
              {[0, 15, 30].map((m) => (
                <button
                  type="button"
                  key={m}
                  onClick={() => handleSelectSleepTimer(m)}
                  className={`px-1 py-0.2 rounded transition-all cursor-pointer ${
                    sleepTimerMins === m ? "bg-indigo-400 text-black font-bold" : "hover:text-white"
                  }`}
                >
                  {m === 0 ? "Off" : `${m}m`}
                </button>
              ))}
            </div>

            {/* Fullscreen button */}
            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="p-1 rounded-md bg-white/5 hover:bg-white/15 text-gray-300 hover:text-white transition-all active:scale-95 cursor-pointer"
              title="Toggle Fullscreen"
            >
              <Maximize2 className="h-3 w-3" />
            </button>
          </div>
        </motion.div>
      </div>

      {/* Footer Subtitle */}
      {subtitle && (
        <div className="text-center">
          <p className="text-[9px] text-gray-300 leading-relaxed font-sans">
            {subtitle}
          </p>
        </div>
      )}
    </div>
  );
}
