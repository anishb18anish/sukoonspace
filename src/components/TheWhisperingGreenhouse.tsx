import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  Droplets,
  Wind,
  Sun,
  Moon,
  Sliders,
  Eye,
  EyeOff,
  Volume2,
  VolumeX,
  X,
  Play,
  Pause,
  Maximize2,
  Tv,
  Compass,
  CheckCircle2,
  Sprout,
  Leaf,
  Layers,
  ChevronRight,
} from "lucide-react";
import {
  BOTANICAL_STREAMS,
  BotanicalStream,
  BOTANICAL_PLANTS,
  BotanicalPlant,
  SEASONAL_CONCEPTS,
  SeasonalConcept,
} from "../data/botanicalStreams";
import BotanicalStorytellerChat from "./BotanicalStorytellerChat";
import BotanicalVitalityCircle from "./BotanicalVitalityCircle";
import { soundEngine } from "../lib/soundEngine";
import { addPoints } from "../lib/activityTracker";

interface TheWhisperingGreenhouseProps {
  onExitSubspace: () => void;
}

export default function TheWhisperingGreenhouse({ onExitSubspace }: TheWhisperingGreenhouseProps) {
  // Active Botanical Stream & Plant states
  const [activeStream, setActiveStream] = useState<BotanicalStream>(BOTANICAL_STREAMS[0]);
  const [activePlant, setActivePlant] = useState<BotanicalPlant>(BOTANICAL_PLANTS[0]);
  const [activeSeason, setActiveSeason] = useState<SeasonalConcept>(SEASONAL_CONCEPTS[0]);

  // Plant Growth & Vitality state
  const [growthStage, setGrowthStage] = useState<number>(1); // 0 to 4
  const [growthProgress, setGrowthProgress] = useState<number>(35); // 0 to 100%
  const [waterLevel, setWaterLevel] = useState<number>(65); // 0 to 100%
  const [waterCount, setWaterCount] = useState<number>(0);
  const [recentWhisper, setRecentWhisper] = useState<string>("");

  // Player & Visual controls
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [focusVeil, setFocusVeil] = useState<number>(15); // 0-100%
  const [isNightMode, setIsNightMode] = useState<boolean>(false);
  const [isToolsOpen, setIsToolsOpen] = useState<boolean>(false);

  // Weather Dynamics Sliders
  const [sunbeams, setSunbeams] = useState<number>(65);
  const [glassRain, setGlassRain] = useState<number>(40);
  const [canopyWind, setCanopyWind] = useState<number>(30);

  // Synthesizer volumes
  const [audioEnabled, setAudioEnabled] = useState<boolean>(false);
  const [volumes, setVolumes] = useState({
    raindrops: 40,
    foliage: 35,
    wildlife: 25,
    flute: 30,
  });

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const carouselRef = useRef<HTMLDivElement | null>(null);

  // =========================================================================
  // KEYBOARD ESCAPE SHORTCUT & FLOATING EXIT PILL
  // =========================================================================
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        soundEngine.playMechanicalClick("drawer");
        onExitSubspace();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onExitSubspace]);

  // Smooth postMessage commands for YouTube iframe
  const sendPlayerCommand = (func: string, args: any = "") => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      try {
        iframeRef.current.contentWindow.postMessage(
          JSON.stringify({ event: "command", func, args }),
          "*"
        );
      } catch (err) {
        console.warn("IFrame command error:", err);
      }
    }
  };

  const handleTogglePlay = () => {
    soundEngine.playMechanicalClick("crisp");
    if (isVideoPlaying) {
      sendPlayerCommand("pauseVideo");
      setIsVideoPlaying(false);
    } else {
      sendPlayerCommand("playVideo");
      setIsVideoPlaying(true);
    }
  };

  const handleToggleMute = () => {
    soundEngine.playMechanicalClick("crisp");
    if (isMuted) {
      sendPlayerCommand("unMute");
      setIsMuted(false);
    } else {
      sendPlayerCommand("mute");
      setIsMuted(true);
    }
  };

  // Switch stream from horizontal carousel
  const handleSelectStream = (stream: BotanicalStream) => {
    soundEngine.playMechanicalClick("crisp");
    setActiveStream(stream);
    setIsVideoPlaying(true);
  };

  // Water plant interaction
  const handleWaterPlant = () => {
    setWaterLevel((prev) => Math.min(100, prev + 20));
    setWaterCount((prev) => prev + 1);

    setGrowthProgress((prev) => {
      const next = prev + 20;
      if (next >= 100) {
        if (growthStage < 4) {
          setGrowthStage((s) => s + 1);
          return 10;
        }
        return 100;
      }
      return next;
    });
  };

  return (
    <div className="relative min-h-[100dvh] w-full bg-[#05070a] text-stone-200 select-none pb-28 md:pb-12 space-y-6">
      
      {/* ========================================================================= */}
      {/* 1. GREENHOUSE HEADER CONTROLS                                             */}
      {/* ========================================================================= */}
      <div className="flex items-center justify-end px-2 sm:px-4">
        {/* Collapsible Garden & Weather Tools Toggle */}
        <button
          onClick={() => {
            soundEngine.playMechanicalClick("crisp");
            setIsToolsOpen((prev) => !prev);
          }}
          className={`flex items-center gap-2 px-3.5 py-2 min-h-[44px] min-w-[44px] justify-center rounded-full border backdrop-blur-3xl shadow-[0_8px_30px_rgba(0,0,0,0.8)] transition-all active:scale-95 cursor-pointer ${
            isToolsOpen
              ? "bg-emerald-500/20 border-emerald-400 text-emerald-300"
              : "bg-[#090b12]/90 hover:bg-[#0f131f] border-white/15 text-stone-300 hover:text-white"
          }`}
          title="Open Collapsible Garden Tools"
        >
          <Sliders className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-mono uppercase tracking-wider hidden sm:inline">
            Garden Tools
          </span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* 2. MAIN GREENHOUSE CINEMA & STORYTELLER LAYOUT (8 COLS / 4 COLS)          */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN (8 cols): TIME-LAPSE CINEMA PLAYER + HORIZONTAL CAROUSEL */}
        <div className="w-full lg:col-span-8 space-y-4">
          
          {/* Main 16:9 Cinema Window with Time-Lapse Growth Overlay */}
          <div className="relative aspect-video w-full rounded-3xl overflow-hidden border border-white/15 shadow-[0_0_60px_rgba(0,0,0,0.85)] bg-black group select-none">
            
            {/* Chromeless 4K YouTube Video Player */}
            <iframe
              ref={iframeRef}
              loading="eager"
              className="absolute inset-0 w-full h-full object-cover border-0 transition-all duration-500 z-10"
              src={`https://www.youtube-nocookie.com/embed/${activeStream.youtubeId}?autoplay=1&mute=1&loop=1&playlist=${activeStream.youtubeId}&controls=0&showinfo=0&rel=0&iv_load_policy=3&playsinline=1&enablejsapi=1&modestbranding=1&disablekb=1&preload=auto`}
              title={activeStream.title}
              allow="autoplay; encrypted-media; fullscreen"
              style={{
                filter: `blur(${focusVeil * 0.08}px) ${
                  activeSeason.id === "autumn"
                    ? "sepia(0.25) contrast(1.05)"
                    : activeSeason.id === "winter"
                    ? "hue-rotate(190deg) saturate(0.85)"
                    : activeSeason.id === "summer"
                    ? "saturate(1.25) brightness(1.05)"
                    : ""
                }`,
                transform: "scale(1.02)",
              }}
              allowFullScreen
            />

            {/* Anti-Chrome Top Vignette Overlay */}
            <div className="absolute top-0 inset-x-0 h-24 bg-gradient-to-b from-black/80 via-black/30 to-transparent pointer-events-none z-15" />

            {/* Anti-Chrome Bottom Vignette Overlay */}
            <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none z-15" />

            {/* Top Overlay: Active Botanical Stream Tag & Time-Lapse Growth Badge */}
            <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between pointer-events-none">
              <div className="flex items-center gap-2 bg-[#090b10]/80 border border-white/15 backdrop-blur-md px-3.5 py-1.5 rounded-full shadow-lg">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-300 font-bold">
                  {activeStream.environment}
                </span>
                <span className="text-[10px] font-mono text-stone-400">• 📍 {activeStream.location}</span>
              </div>

              {/* Time-Lapse Plant Growth Badge */}
              <div className="hidden sm:flex items-center gap-2 bg-[#090b10]/80 border border-white/15 backdrop-blur-md px-3 py-1.5 rounded-full shadow-lg">
                <Sprout className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-[10px] font-mono uppercase tracking-wider text-white font-bold">
                  {activePlant.name} • Stage {growthStage + 1}/5
                </span>
              </div>
            </div>

            {/* Bottom Floating Glass Player Controls Island */}
            <div className="absolute bottom-4 inset-x-4 z-20 flex items-center justify-between bg-[#090b10]/85 border border-white/15 backdrop-blur-2xl px-4 py-2.5 rounded-2xl shadow-2xl">
              <div className="flex items-center gap-2.5">
                <button
                  onClick={handleTogglePlay}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all active:scale-95 cursor-pointer"
                  title={isVideoPlaying ? "Pause Stream" : "Play Stream"}
                >
                  {isVideoPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
                </button>

                <button
                  onClick={handleToggleMute}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all active:scale-95 cursor-pointer"
                  title={isMuted ? "Unmute Ambient Stream" : "Mute Stream"}
                >
                  {isMuted ? <VolumeX className="w-4 h-4 text-stone-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
                </button>

                <span className="text-xs font-semibold text-white truncate max-w-[200px] sm:max-w-xs">
                  {activeStream.title}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 font-bold uppercase">
                  {activeSeason.name}
                </span>
              </div>
            </div>
          </div>

          {/* ===================================================================== */}
          {/* 3. HORIZONTAL BOTANICAL STREAM CAROUSEL STRIP (DIRECTLY BELOW PLAYER) */}
          {/* ===================================================================== */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-[10px] font-mono uppercase tracking-widest text-stone-400 font-bold flex items-center gap-1.5">
                <Tv className="w-3 h-3 text-emerald-400" />
                Botanical Conservatory Streams
              </span>
              <span className="text-[9px] font-mono text-stone-500">
                5 Sceneries • One-Touch Switch
              </span>
            </div>

            <div
              ref={carouselRef}
              className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none snap-x"
            >
              {BOTANICAL_STREAMS.map((st) => {
                const isSelected = activeStream.id === st.id;

                return (
                  <div
                    key={st.id}
                    onClick={() => handleSelectStream(st)}
                    className={`shrink-0 w-56 sm:w-64 rounded-2xl overflow-hidden border p-2.5 transition-all duration-300 cursor-pointer snap-start ${
                      isSelected
                        ? "bg-[#0d121c] border-emerald-400 shadow-[0_0_25px_rgba(52,211,153,0.25)]"
                        : "bg-[#090b10]/80 border-white/10 hover:border-white/30"
                    }`}
                  >
                    <div className="relative aspect-video w-full rounded-xl overflow-hidden mb-2 bg-black/40">
                      <img
                        src={st.thumbnail}
                        alt={st.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      <span className="absolute top-2 left-2 text-[8px] font-mono px-1.5 py-0.5 rounded bg-black/70 border border-white/10 text-emerald-300 font-bold uppercase">
                        {st.seasonTag}
                      </span>
                    </div>

                    <div className="space-y-0.5">
                      <h5 className="text-xs font-bold text-white truncate">{st.title}</h5>
                      <p className="text-[10px] font-mono text-stone-400 truncate">
                        📍 {st.location}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Plant Growth & Watering Circle (Coordinated with Stream) */}
          <BotanicalVitalityCircle
            plant={activePlant}
            growthStage={growthStage}
            growthProgress={growthProgress}
            waterLevel={waterLevel}
            onWaterPlant={handleWaterPlant}
            onWhisperSubmitted={(text) => setRecentWhisper(text)}
          />
        </div>

        {/* RIGHT COLUMN (4 cols): AI STORYTELLING BOTANICAL COMPANION CHAT */}
        <div className="w-full lg:col-span-4 h-full">
          <BotanicalStorytellerChat
            activePlant={activePlant}
            onSelectPlant={(p) => setActivePlant(p)}
            activeSeason={activeSeason}
            onSelectSeason={(s) => setActiveSeason(s)}
            waterCount={waterCount}
            recentWhisper={recentWhisper}
          />
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. COLLAPSIBLE GARDEN & ACOUSTIC TOOLS MODAL/DRAWER                       */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {isToolsOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsToolsOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className="relative w-full max-w-lg rounded-3xl bg-[#090b12]/95 border border-emerald-400/30 p-6 shadow-2xl z-10 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                    Greenhouse Climate &amp; Acoustic Suite
                  </h3>
                </div>
                <button
                  onClick={() => setIsToolsOpen(false)}
                  className="p-1 rounded-lg text-stone-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Weather Sliders */}
              <div className="space-y-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-mono text-stone-300 uppercase">
                    <span className="flex items-center gap-1.5 text-amber-300">
                      <Sun className="w-3 h-3" /> Sunbeams Intensity
                    </span>
                    <span className="font-bold">{sunbeams}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={sunbeams}
                    onChange={(e) => setSunbeams(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-amber-400"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-mono text-stone-300 uppercase">
                    <span className="flex items-center gap-1.5 text-cyan-300">
                      <Droplets className="w-3 h-3" /> Glass Rain Dripping
                    </span>
                    <span className="font-bold">{glassRain}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={glassRain}
                    onChange={(e) => setGlassRain(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-mono text-stone-300 uppercase">
                    <span className="flex items-center gap-1.5 text-emerald-300">
                      <Wind className="w-3 h-3" /> Canopy Wind Rustle
                    </span>
                    <span className="font-bold">{canopyWind}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={canopyWind}
                    onChange={(e) => setCanopyWind(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                  />
                </div>

                {/* Focus Veil */}
                <div className="space-y-1 border-t border-white/5 pt-2">
                  <div className="flex justify-between text-[10px] font-mono text-pink-300 uppercase font-bold">
                    <span className="flex items-center gap-1.5">
                      <EyeOff className="w-3 h-3" /> Focus Veil Micro-Blur
                    </span>
                    <span>{focusVeil}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="60"
                    value={focusVeil}
                    onChange={(e) => setFocusVeil(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-pink-400"
                  />
                </div>
              </div>

              <button
                onClick={() => setIsToolsOpen(false)}
                className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider transition-all"
              >
                Apply &amp; Close
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
