import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Sliders, 
  Sparkles, 
  Radio, 
  ChevronUp, 
  ChevronDown, 
  RotateCcw,
  Headphones,
  Maximize2,
  Minimize2,
  Check,
  Zap,
  Disc3
} from "lucide-react";
import { useGlobalAudio, EQ_PRESETS_DATA, AudioEQPreset } from "../context/GlobalAudioContext";
import { soundEngine } from "../lib/soundEngine";

export interface UniversalAuraPlayerProps {
  className?: string;
}

export default function UniversalAuraPlayer({ className = "" }: UniversalAuraPlayerProps) {
  const {
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    isEqActive,
    selectedEqPreset,
    isExpanded,
    isPlayerVisible,
    trackTitle,
    trackArtist,
    togglePlay,
    seek,
    setVolume,
    toggleMute,
    toggleEq,
    setSelectedEqPreset,
    setIsExpanded,
  } = useGlobalAudio();

  const [showEqModal, setShowEqModal] = useState<boolean>(false);

  // Time format helper (mm:ss)
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = Number(e.target.value);
    seek(newTime);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = Number(e.target.value);
    setVolume(newVol);
  };

  if (!isPlayerVisible) return null;

  return (
    <div className={`fixed bottom-4 left-1/2 -translate-x-1/2 w-[95%] max-w-4xl z-50 pointer-events-auto select-none ${className}`}>
      
      {/* Floating Universal Glassmorphic Bar */}
      <motion.div
        layout
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 280, damping: 24 }}
        className="rounded-3xl backdrop-blur-3xl bg-black/85 border border-white/15 shadow-[0_10px_40px_rgba(0,0,0,0.85),0_0_25px_rgba(168,85,247,0.25)] p-3 sm:p-4 text-white relative overflow-hidden"
      >
        {/* Subtle dynamic ambient glow */}
        <div 
          className="absolute -top-10 left-1/3 w-64 h-24 rounded-full blur-3xl pointer-events-none opacity-20 transition-all duration-700"
          style={{ background: isPlaying ? (isEqActive ? "#8b5cf6" : "#38bdf8") : "transparent" }}
        />

        <div className="flex flex-col gap-2.5 relative z-10">
          
          {/* Main Primary Row */}
          <div className="flex items-center justify-between gap-3">
            
            {/* Left: Track Info & Animated Vinyl / Spectrum */}
            <div className="flex items-center gap-3 min-w-0 max-w-[280px] sm:max-w-xs md:max-w-sm">
              <motion.div 
                animate={isPlaying ? { rotate: 360 } : { rotate: 0 }}
                transition={isPlaying ? { duration: 8, repeat: Infinity, ease: "linear" } : { duration: 0.5 }}
                className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border transition-all ${
                  isPlaying 
                    ? "bg-purple-500/25 border-purple-400/50 shadow-[0_0_20px_rgba(168,85,247,0.5)] text-purple-300"
                    : "bg-white/5 border-white/10 text-stone-500"
                }`}
              >
                <Disc3 className="w-5 h-5" />
              </motion.div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[8px] font-mono font-bold uppercase tracking-wider text-purple-300 px-1.5 py-0.2 rounded bg-purple-500/15 border border-purple-500/30 shrink-0">
                    UNIVERSAL 432HZ
                  </span>
                  {isPlaying && (
                    <span className="flex items-center gap-0.5">
                      <span className="w-1 h-2.5 bg-cyan-400 rounded-full animate-pulse" style={{ animationDelay: "0ms" }} />
                      <span className="w-1 h-3.5 bg-purple-400 rounded-full animate-pulse" style={{ animationDelay: "150ms" }} />
                      <span className="w-1 h-2 bg-amber-400 rounded-full animate-pulse" style={{ animationDelay: "300ms" }} />
                    </span>
                  )}
                </div>
                <h4 className="text-xs font-bold text-white truncate mt-0.5" title={trackTitle}>
                  {trackTitle}
                </h4>
                <p className="text-[10px] text-stone-400 truncate hidden sm:block">
                  {trackArtist}
                </p>
              </div>
            </div>

            {/* Middle: Play/Pause, Rewind, Seek in Large Screens */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  soundEngine.playScribeTick();
                  seek(Math.max(0, currentTime - 15));
                }}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-stone-400 hover:text-white transition-all cursor-pointer hidden md:flex items-center justify-center"
                title="Rewind 15s"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={togglePlay}
                className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold transition-all cursor-pointer shadow-lg ${
                  isPlaying
                    ? "bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-[0_0_20px_rgba(168,85,247,0.6)] hover:scale-105"
                    : "bg-white text-stone-950 hover:bg-stone-200 hover:scale-105"
                }`}
                title={isPlaying ? "Pause Stream" : "Play Stream"}
              >
                {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
              </button>
            </div>

            {/* Right: Master Volume, EQ Toggle, Expand/Collapse */}
            <div className="flex items-center gap-2">
              
              {/* EQ Toggle with Solfeggio indicator */}
              <button
                onClick={toggleEq}
                className={`px-3 py-1.5 rounded-2xl border text-[11px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
                  isEqActive
                    ? "bg-purple-500/25 border-purple-400/50 text-purple-200 shadow-[0_0_15px_rgba(168,85,247,0.4)]"
                    : "bg-white/5 hover:bg-white/10 border-white/10 text-stone-400"
                }`}
                title="Toggle 432Hz Solfeggio EQ Boost"
              >
                <Sliders className="w-3 h-3 text-purple-300" />
                <span className="hidden sm:inline">432Hz EQ</span>
                <span className={`w-1.5 h-1.5 rounded-full ${isEqActive ? "bg-purple-400 animate-pulse" : "bg-stone-500"}`} />
              </button>

              {/* Volume Slider & Mute */}
              <div className="items-center gap-2 hidden lg:flex bg-white/5 px-2.5 py-1.5 rounded-2xl border border-white/10">
                <button
                  onClick={toggleMute}
                  className="text-stone-400 hover:text-white transition-colors cursor-pointer"
                >
                  {isMuted || volume === 0 ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="w-16 h-1 bg-stone-700 rounded-lg appearance-none cursor-pointer accent-purple-400"
                />
              </div>

              {/* Expand/Collapse Toggle */}
              <button
                onClick={() => {
                  soundEngine.playScribeTick();
                  setIsExpanded(!isExpanded);
                }}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-stone-400 hover:text-white transition-all cursor-pointer"
                title={isExpanded ? "Collapse Seek Bar" : "Expand Seek Bar"}
              >
                {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
              </button>

            </div>

          </div>

          {/* Expanded View: High Precision Seek Bar & Time Indicators */}
          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
                className="space-y-1.5 pt-1 border-t border-white/10 overflow-hidden"
              >
                <div className="flex items-center gap-3">
                  <span className="text-[9px] font-mono text-stone-400 w-10 text-right">
                    {formatTime(currentTime)}
                  </span>

                  <div className="relative flex-1 group">
                    <input
                      type="range"
                      min="0"
                      max={duration}
                      value={currentTime}
                      onChange={handleSeekChange}
                      className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-purple-400 transition-all hover:h-2"
                    />
                    <div 
                      className="absolute top-0 left-0 h-1.5 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-lg pointer-events-none"
                      style={{ width: `${(currentTime / duration) * 100}%` }}
                    />
                  </div>

                  <span className="text-[9px] font-mono text-stone-400 w-10">
                    {formatTime(duration)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[9px] font-mono text-stone-400 px-1">
                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1 text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                      LIVE PERSISTENT STREAM
                    </span>
                    <span>•</span>
                    <span>Solfeggio Equilibrium Active</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowEqModal(!showEqModal)}
                      className="text-purple-300 hover:text-purple-200 underline cursor-pointer"
                    >
                      Presets ({selectedEqPreset})
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* EQ Preset Selector Dropdown Modal */}
          <AnimatePresence>
            {showEqModal && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="mt-2 p-3 rounded-2xl bg-black/95 border border-white/15 backdrop-blur-2xl grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2"
              >
                {EQ_PRESETS_DATA.map((p) => {
                  const isSelected = selectedEqPreset === p.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => {
                        soundEngine.playScribeTick();
                        setSelectedEqPreset(p.id);
                        setShowEqModal(false);
                      }}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? "bg-purple-500/25 border-purple-400/60 text-white shadow-[0_0_15px_rgba(168,85,247,0.3)]"
                          : "bg-white/5 border-white/10 text-stone-300 hover:bg-white/10"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[8px] font-mono font-bold uppercase text-purple-300">
                          {p.tag}
                        </span>
                        {isSelected && <Check className="w-3 h-3 text-purple-300" />}
                      </div>
                      <h5 className="text-xs font-bold">{p.name}</h5>
                      <p className="text-[9px] text-stone-400 mt-0.5 line-clamp-1">{p.desc}</p>
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </motion.div>

    </div>
  );
}
