import React, { useState, useEffect, useRef } from "react";
import { 
  Play, Pause, Volume2, VolumeX, Maximize2, Sliders, 
  Gauge, Eye, Coffee, Zap, Moon
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export interface UnifiedVideoPlayerProps {
  videoId: string;
  title?: string;
  subtitle?: string;
  location?: string;
  country?: string;
  compact?: boolean;
  isNightMode?: boolean;
  onEndSession?: () => void;
}

export default function UnifiedVideoPlayer({
  videoId,
  title = "Coffee Streaming Loop",
  subtitle,
  location,
  country,
  compact = false,
  isNightMode = false,
  onEndSession
}: UnifiedVideoPlayerProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const seekDebounceRef = useRef<NodeJS.Timeout | null>(null);

  // Player controls state
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const [volume, setVolume] = useState(80);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [activeFilter, setActiveFilter] = useState<"none" | "warm" | "cool" | "vintage" | "vibrant" | "dream">("none");
  const [eqPreset, setEqPreset] = useState<"flat" | "bass" | "vocal" | "lofi" | "ambient">("flat");
  const [videoQuality, setVideoQuality] = useState<string>("default");
  
  // UI interaction states
  const [showControls, setShowControls] = useState(true);
  const [flashPlayState, setFlashPlayState] = useState<"play" | "pause" | null>(null);
  const [showLocationOverlay, setShowLocationOverlay] = useState(!!location);
  const controlsTimeoutRef = useRef<any>(null);

  // Sleep Timer states
  const [sleepTimerMins, setSleepTimerMins] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  // Reset states when videoId changes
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

  // Handle auto-hiding controls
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
    };
  }, []);

  // Time tracker
  useEffect(() => {
    let playheadInterval: any;
    if (isVideoPlaying && videoId) {
      playheadInterval = setInterval(() => {
        setCurrentTime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(playheadInterval);
  }, [isVideoPlaying, videoId]);

  // Send PostMessage to YouTube Iframe
  const sendPlayerCommand = (func: string, args: any = "") => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      try {
        iframeRef.current.contentWindow.postMessage(
          JSON.stringify({ event: "command", func, args }),
          "*"
        );
      } catch (e) {
        console.error("Failed to post message to iframe", e);
      }
    }
  };

  const handleTogglePlay = () => {
    if (isVideoPlaying) {
      sendPlayerCommand("pauseVideo");
      setIsVideoPlaying(false);
      setFlashPlayState("pause");
    } else {
      sendPlayerCommand("playVideo");
      setIsVideoPlaying(true);
      sendPlayerCommand("setPlaybackRate", playbackSpeed);
      setFlashPlayState("play");
    }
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

  const debouncedSeekTo = (targetSeconds: number) => {
    if (seekDebounceRef.current) {
      clearTimeout(seekDebounceRef.current);
    }
    seekDebounceRef.current = setTimeout(() => {
      sendPlayerCommand("seekTo", [targetSeconds, true]);
    }, 200);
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
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(intervalId);
            setIsTimerRunning(false);
            setSleepTimerMins(0);
            sendPlayerCommand("pauseVideo");
            setIsVideoPlaying(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalId);
  }, [isTimerRunning, timeLeft]);

  const handleToggleFullscreen = () => {
    if (!playerContainerRef.current) return;
    if (!document.fullscreenElement) {
      playerContainerRef.current.requestFullscreen().catch(err => console.error(err));
    } else {
      document.exitFullscreen().catch(err => console.error(err));
    }
  };

  const handleVideoQualityChange = (quality: string) => {
    setVideoQuality(quality);
    sendPlayerCommand("setPlaybackQuality", quality);
  };

  const FILTER_STYLES: Record<string, string> = {
    none: "",
    warm: "sepia(0.25) saturate(1.25) contrast(1.05) brightness(0.95)",
    cool: "hue-rotate(200deg) saturate(1.15) brightness(0.9) contrast(1.1)",
    vintage: "sepia(0.4) saturate(0.85) contrast(0.95) brightness(0.92)",
    vibrant: "saturate(1.5) contrast(1.2) brightness(1.03)",
    dream: "contrast(0.95) saturate(1.1) brightness(1.05) blur(0.6px)"
  };

  const formatElapsedTime = (totalSecs: number) => {
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return `${mins < 10 ? "0" : ""}${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const formatTimeLeft = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  return (
    <div className="bg-[#0d0e15]/75 border border-white/5 hover:border-amber-500/20 rounded-[28px] p-5 backdrop-blur-2xl space-y-4 flex flex-col justify-between shadow-[0_20px_50px_rgba(0,0,0,0.8)] relative overflow-hidden transition-all duration-300 ease-out group">
      {/* Background ambient light glow */}
      <div className="absolute -top-24 -right-24 w-60 h-60 bg-amber-500/5 blur-3xl rounded-full pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-60 h-60 bg-purple-500/5 blur-3xl rounded-full pointer-events-none" />

      {/* Header Label Bar */}
      <div className="flex items-center justify-between border-b border-white/5 pb-2.5 z-10 relative">
        <span className="text-[11px] font-bold text-stone-200 uppercase tracking-widest flex items-center gap-2 font-sans">
          <Coffee className={`h-4 w-4 ${isNightMode ? "text-amber-400 animate-pulse" : "text-amber-300 animate-pulse"}`} />
          {title}
        </span>
        <span className="text-[9px] font-mono text-amber-300/90 font-medium bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20 tracking-wider">
          16:9 HD ACTIVE
        </span>
      </div>

      {/* 16:9 Aspect Video Screen Player Frame */}
      <div
        ref={playerContainerRef}
        onMouseMove={handleMouseMovePlayer}
        onMouseLeave={handleMouseLeavePlayer}
        className="aspect-video w-full rounded-[20px] overflow-hidden relative border border-white/10 shadow-2xl bg-[#090a0f] group select-none transition-all duration-500"
      >
        {/* Iframe player */}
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
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="absolute inset-0 z-18 flex items-center justify-center pointer-events-none"
            >
              <div className="p-4 rounded-full bg-black/70 border border-white/10 text-white backdrop-blur-md shadow-2xl flex items-center justify-center">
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
              transition={{ duration: 0.6 }}
              className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm pointer-events-none p-2 text-center"
            >
              <span className="text-[9px] uppercase font-bold text-cyan-300 tracking-widest">
                STREAMING DESTINATION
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
            className="absolute top-2 right-2 z-20 flex items-center gap-1 px-2.5 py-1 bg-black/80 hover:bg-black text-white rounded-full text-[9px] uppercase font-bold border border-white/10 backdrop-blur-md transition-all active:scale-95"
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
          transition={{ duration: 0.25 }}
          className="absolute bottom-2 left-2 right-2 z-20 flex flex-col gap-1.5 p-2 bg-black/85 backdrop-blur-md rounded-xl border border-white/10 shadow-2xl transition-all"
        >
          {/* Controls button row */}
          <div className="flex items-center justify-between gap-1 flex-wrap">
            {/* Play/Pause & Seek */}
            <div className="flex items-center gap-1">
              <button
                onClick={handleTogglePlay}
                className="p-1 rounded-md bg-white/10 hover:bg-white/20 text-white transition-all active:scale-95"
                title={isVideoPlaying ? "Pause" : "Play"}
              >
                {isVideoPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 fill-white" />}
              </button>

              <button
                onClick={handleSeekBackward}
                className="px-1.5 py-0.5 text-[8px] font-bold text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 rounded transition-all active:scale-95"
                title="Rewind 15s"
              >
                -15s
              </button>
              <button
                onClick={handleSeekForward}
                className="px-1.5 py-0.5 text-[8px] font-bold text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 rounded transition-all active:scale-95"
                title="Forward 15s"
              >
                +15s
              </button>
            </div>

            {/* Volume slider */}
            <div className="flex items-center gap-1 bg-white/5 px-1.5 py-0.5 rounded-md border border-white/5">
              <button
                onClick={handleToggleMute}
                className={`p-0.5 rounded transition-all ${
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
                  key={s}
                  onClick={() => handlePlaybackSpeedChange(s)}
                  className={`px-1 py-0.2 rounded transition-all ${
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
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  className={`px-1 py-0.2 capitalize rounded transition-all ${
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
                  key={m}
                  onClick={() => handleSelectSleepTimer(m)}
                  className={`px-1 py-0.2 rounded transition-all ${
                    sleepTimerMins === m ? "bg-indigo-400 text-black font-bold" : "hover:text-white"
                  }`}
                >
                  {m === 0 ? "Off" : `${m}m`}
                </button>
              ))}
            </div>

            {/* Fullscreen button */}
            <button
              onClick={handleToggleFullscreen}
              className="p-1 rounded-md bg-white/5 hover:bg-white/15 text-gray-300 hover:text-white transition-all active:scale-95"
              title="Toggle Fullscreen"
            >
              <Maximize2 className="h-3 w-3" />
            </button>
          </div>
        </motion.div>
      </div>

      {/* Footer Subtitle */}
      <div className="space-y-1 text-center">
        <p className="text-[9px] text-gray-300 leading-relaxed font-sans">
          {subtitle || `Streaming visual workspace: A warm roasting coffee fire cozy cabin loop in ${isNightMode ? "Midnight" : "Sunrise"} mode.`}
        </p>
        <div className="flex items-center justify-center gap-2 text-[8px] font-mono text-gray-400">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
          <span>SYNC STATUS: ACTIVE UNIFIED PLAYER</span>
        </div>
      </div>
    </div>
  );
}
