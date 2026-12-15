import React, { useState, useMemo, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Volume2,
  VolumeX,
  Play,
  Pause,
  ArrowRight,
  Sparkles,
  Sliders,
  SkipForward,
  CloudRain,
  Music,
  X,
  ChevronDown,
  Check,
} from "lucide-react";
import { MOOD_PRESETS, MoodPreset } from "../data/moodPresets";
import { LofiTrack, LOFI_CATEGORY_LABELS, LOFI_TRACKS } from "../data/lofiTracks";
import {
  soundEngine,
  LOFI_EQ_PRESETS,
  LofiEqPreset,
} from "../lib/soundEngine";
import { useResonance } from "../context/ResonanceContext";

export type SubspaceTarget =
  | "hud"
  | "relax"
  | "study"
  | "aichat"
  | "greenhouse"
  | "snow"
  | "yapping"
  | "sandart"
  | "sketch"
  | "lantern"
  | "aquarium"
  | "orbit"
  | "window";

export interface HomepageHeroProps {
  activeMood: MoodPreset | null;
  onSelectMood: (mood: MoodPreset) => void;
  isAudioPlaying: boolean;
  onToggleAudio: () => void;
  masterVolume: number;
  onChangeMasterVolume: (val: number) => void;
  currentTrack?: LofiTrack | null;
  eqPreset?: LofiEqPreset;
  onSelectEqPreset?: (preset: LofiEqPreset) => void;
  ambientOverlay?: number;
  onChangeAmbientOverlay?: (val: number) => void;
  onSkipTrack?: () => void;
  visitorName?: string;
  onOpenRecommendedSpace?: (spaceId: "lofi" | "library" | "ghibli") => void;
  onOpenRecommendedSubspace?: (
    spaceId: "lofi" | "library" | "ghibli",
    subspaceId: SubspaceTarget,
    windowModeHint?: "garden" | "rain"
  ) => void;
  onOpenTab?: (tab: "mixer" | "calibrate" | "studio" | "soundboard" | "chat") => void;
  fluidAnimationEnabled?: boolean;
  className?: string;
}

const MOOD_CATEGORIES: { title: string; ids: string[] }[] = [
  {
    title: "Focus & Flow",
    ids: ["deep-focus", "productivity", "curious-mind", "gaming-zone"],
  },
  {
    title: "Calm & Reset",
    ids: ["relax-time", "overwhelmed", "winding-down", "spend-quality-time"],
  },
  {
    title: "Morning & Creative",
    ids: ["morning-recharge", "fresh-start", "creative-spark", "daydreaming"],
  },
  {
    title: "Drift & Night",
    ids: ["late-night-vibes", "rainy-day-mood", "coffee-break", "boredom", "random-surfing"],
  },
];

export default function HomepageHero({
  activeMood,
  onSelectMood,
  isAudioPlaying,
  onToggleAudio,
  masterVolume,
  onChangeMasterVolume,
  currentTrack,
  eqPreset = "warm-tape",
  onSelectEqPreset,
  ambientOverlay = 0,
  onChangeAmbientOverlay,
  onSkipTrack,
  visitorName,
  onOpenRecommendedSpace,
  onOpenRecommendedSubspace,
  fluidAnimationEnabled = true,
  className = "",
}: HomepageHeroProps) {
  const { resonanceState, metrics, triggerSanctuaryPulse } = useResonance();
  const [moodPopoverOpen, setMoodPopoverOpen] = useState(false);
  const [eqPopoverOpen, setEqPopoverOpen] = useState(false);
  const moodPickerRef = useRef<HTMLDivElement | null>(null);
  const audioCapsuleRef = useRef<HTMLDivElement | null>(null);

  const displayedMood =
    activeMood ||
    MOOD_PRESETS.find((m) => m.id === "deep-focus") ||
    MOOD_PRESETS[0];

  const currentAccent = activeMood?.accentHex || "#22D3EE";
  const currentAura = activeMood?.auraRgba || "rgba(34, 211, 238, 0.24)";
  const currentBorder = activeMood?.borderRgba || "rgba(34, 211, 238, 0.42)";

  useEffect(() => {
    if (!eqPopoverOpen && !moodPopoverOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        eqPopoverOpen &&
        audioCapsuleRef.current &&
        !audioCapsuleRef.current.contains(e.target as Node)
      ) {
        setEqPopoverOpen(false);
      }
      if (
        moodPopoverOpen &&
        moodPickerRef.current &&
        !moodPickerRef.current.contains(e.target as Node)
      ) {
        setMoodPopoverOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setEqPopoverOpen(false);
        setMoodPopoverOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [eqPopoverOpen, moodPopoverOpen]);

  const displayedTrack = useMemo(() => {
    if (currentTrack) return currentTrack;
    const fallbackCat = activeMood?.lofiCategory || "focus";
    return LOFI_TRACKS[fallbackCat][0];
  }, [currentTrack, activeMood?.lofiCategory]);

  const activeCategoryBadge =
    displayedTrack?.categoryLabel ||
    LOFI_CATEGORY_LABELS[activeMood?.lofiCategory || "focus"];

  const activeEqMeta =
    LOFI_EQ_PRESETS.find((preset) => preset.id === eqPreset) ||
    LOFI_EQ_PRESETS[0];

  const resonancePercent = useMemo(() => {
    const base =
      resonanceState === "DEEP_FLOW" ? 92 : resonanceState === "NEUTRAL" ? 84 : 68;
    const dwellBonus = Math.min(6, Math.floor(metrics.dwellTimeSec / 25));
    const speedPenalty = metrics.cursorVelocityPxSec > 480 ? -4 : 1;
    return Math.max(58, Math.min(99, base + dwellBonus + speedPenalty));
  }, [resonanceState, metrics.dwellTimeSec, metrics.cursorVelocityPxSec]);

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const allowFloat = fluidAnimationEnabled && !prefersReducedMotion;

  const handleCentralOrbClick = () => {
    soundEngine.playHaloChime();
    triggerSanctuaryPulse(currentAccent);
    if (activeMood?.recommendedSubspace === "sketch" && onOpenRecommendedSubspace) {
      onOpenRecommendedSubspace("ghibli", "sketch");
      return;
    }
    if (activeMood?.recommendedSubspace === "lantern" && onOpenRecommendedSubspace) {
      onOpenRecommendedSubspace("library", "lantern");
      return;
    }
    if (activeMood?.recommendedSubspace === "aquarium" && onOpenRecommendedSubspace) {
      onOpenRecommendedSubspace("library", "aquarium");
      return;
    }
    if (activeMood?.recommendedSubspace === "orbit" && onOpenRecommendedSubspace) {
      onOpenRecommendedSubspace("ghibli", "orbit");
      return;
    }
    if (activeMood?.recommendedSubspace === "window" && onOpenRecommendedSubspace) {
      onOpenRecommendedSubspace("lofi", "window", activeMood.recommendedWindowMode || "garden");
      return;
    }
    const targetSpace = activeMood?.recommendedSpaceId || "lofi";
    onOpenRecommendedSpace?.(targetSpace);
  };

  const enterCtaLabel = useMemo(() => {
    if (activeMood?.recommendedSubspace === "sketch") return "Enter Sketch";
    if (activeMood?.recommendedSubspace === "lantern") return "Lantern Drift";
    if (activeMood?.recommendedSubspace === "aquarium") return "Enter Aquarium";
    if (activeMood?.recommendedSubspace === "window") {
      return activeMood?.recommendedWindowMode === "rain" ? "Rainy Window" : "Garden Window";
    }
    if (activeMood?.recommendedSubspace === "orbit") return "Enter Orbit";
    return "Enter Space";
  }, [activeMood]);

  const cleanVisitor = visitorName?.trim();
  const showVisitorPrefix =
    cleanVisitor &&
    cleanVisitor.toLowerCase() !== "guest" &&
    cleanVisitor.toLowerCase() !== "sanctuary guest";

  return (
    <section
      aria-label="Spatial Sanctuary Portal"
      className={`relative w-full min-h-[78dvh] md:min-h-[82dvh] px-6 md:px-12 pt-4 pb-6 flex flex-col items-center justify-center overflow-x-clip ${className}`}
    >
      {/* Full-Viewport Radial Mood Nebula Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2 w-[92vw] max-w-[1100px] h-[64vh] rounded-full blur-[140px] opacity-25 transition-colors duration-1000"
          style={{
            background: `radial-gradient(circle, ${currentAura} 0%, ${currentAccent}22 42%, transparent 72%)`,
          }}
        />
      </div>

      {/* Poetic Greeting Line + Single Sleek Mood Selector Pill */}
      <div className="relative z-30 flex flex-col items-center text-center gap-3 px-4 mb-5 sm:mb-6">
        {showVisitorPrefix && (
          <span className="text-xs font-medium text-stone-400 tracking-wide">
            Welcome back, {cleanVisitor}
          </span>
        )}

        <AnimatePresence mode="wait">
          <motion.h1
            key={activeMood?.id || "default-portal-headline"}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22 }}
            className="text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight text-white max-w-2xl leading-tight"
          >
            {activeMood ? activeMood.headline : "Clear away everything except what matters."}
          </motion.h1>
        </AnimatePresence>

        {/* Single Frosted-Glass Mood Selector Pill + Popover Grid */}
        <div ref={moodPickerRef} className="relative">
          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("soft");
              setMoodPopoverOpen((prev) => !prev);
            }}
            aria-expanded={moodPopoverOpen}
            aria-label="Choose mood preset"
            style={{
              borderColor: moodPopoverOpen ? `${currentAccent}85` : "rgba(255,255,255,0.14)",
              boxShadow: moodPopoverOpen
                ? `0 0 24px ${currentAura}`
                : "0 8px 24px rgba(0,0,0,0.4)",
            }}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] md:min-h-[38px] rounded-full bg-white/[0.05] hover:bg-white/[0.09] backdrop-blur-2xl border text-xs sm:text-sm font-medium text-stone-100 transition-all cursor-pointer"
          >
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: currentAccent, boxShadow: `0 0 8px ${currentAccent}` }}
            />
            <span className="text-stone-400">Mood:</span>
            <span className="font-semibold text-white">{displayedMood.label}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-stone-400 transition-transform duration-200 ${
                moodPopoverOpen ? "rotate-180 text-white" : ""
              }`}
            />
          </button>

          {/* Categorized Mood Popover Grid (Desktop) & Sheet (Mobile) */}
          <AnimatePresence>
            {moodPopoverOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.16, ease: "easeOut" }}
                  className="hidden md:block absolute left-1/2 -translate-x-1/2 top-full mt-3 w-[560px] max-w-[92vw] rounded-3xl bg-[#090c14]/94 backdrop-blur-3xl border border-white/14 p-5 shadow-[0_28px_80px_rgba(0,0,0,0.9)] z-50 text-left"
                >
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
                    <span className="text-xs font-semibold text-white tracking-wide">
                      Select Acoustic &amp; Spatial Mood
                    </span>
                    <span className="text-[11px] text-stone-400">
                      {MOOD_PRESETS.length} presets
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {MOOD_CATEGORIES.map((group) => (
                      <div key={group.title} className="space-y-2">
                        <div className="text-[11px] font-medium text-stone-400 px-1">
                          {group.title}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {group.ids.map((id) => {
                            const preset = MOOD_PRESETS.find((m) => m.id === id);
                            if (!preset) return null;
                            const selected = activeMood?.id === preset.id;
                            return (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() => {
                                  soundEngine.playMechanicalClick("soft");
                                  onSelectMood(preset);
                                  setMoodPopoverOpen(false);
                                }}
                                style={
                                  selected
                                    ? {
                                        backgroundColor: `${preset.accentHex}26`,
                                        borderColor: `${preset.accentHex}85`,
                                        color: "#ffffff",
                                      }
                                    : undefined
                                }
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs transition-all cursor-pointer ${
                                  selected
                                    ? "font-semibold"
                                    : "bg-white/[0.03] hover:bg-white/[0.08] border-white/10 text-stone-300 hover:text-white"
                                }`}
                              >
                                <span
                                  className="w-1.5 h-1.5 rounded-full shrink-0"
                                  style={{ backgroundColor: preset.accentHex }}
                                />
                                <span>{preset.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>

                {/* Mobile Bottom-Sheet Mood Picker */}
                <div className="fixed inset-0 z-50 md:hidden flex items-end text-left">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setMoodPopoverOpen(false)}
                    className="absolute inset-0 bg-black/75 backdrop-blur-md"
                  />
                  <motion.div
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "100%" }}
                    transition={{ type: "spring", stiffness: 340, damping: 32 }}
                    className="relative w-full rounded-t-3xl bg-[#0a0d16]/96 backdrop-blur-3xl border-t border-white/15 px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[0_-20px_60px_rgba(0,0,0,0.9)] z-10 space-y-4 max-h-[82dvh] overflow-y-auto"
                  >
                    <div className="w-10 h-1 rounded-full bg-white/25 mx-auto" aria-hidden="true" />
                    <div className="flex items-center justify-between pb-2 border-b border-white/10">
                      <span className="text-sm font-semibold text-white">Choose Mood</span>
                      <button
                        type="button"
                        onClick={() => setMoodPopoverOpen(false)}
                        aria-label="Close mood selector"
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white/[0.06] border border-white/10 text-stone-300 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="space-y-4">
                      {MOOD_CATEGORIES.map((group) => (
                        <div key={`m-${group.title}`} className="space-y-2">
                          <div className="text-xs font-medium text-stone-400">
                            {group.title}
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            {group.ids.map((id) => {
                              const preset = MOOD_PRESETS.find((m) => m.id === id);
                              if (!preset) return null;
                              const selected = activeMood?.id === preset.id;
                              return (
                                <button
                                  key={`m-${preset.id}`}
                                  type="button"
                                  onClick={() => {
                                    soundEngine.playMechanicalClick("soft");
                                    onSelectMood(preset);
                                    setMoodPopoverOpen(false);
                                  }}
                                  style={
                                    selected
                                      ? {
                                          backgroundColor: `${preset.accentHex}24`,
                                          borderColor: `${preset.accentHex}85`,
                                          color: "#ffffff",
                                        }
                                      : undefined
                                  }
                                  className={`flex items-center justify-between px-3 min-h-[44px] rounded-xl border text-xs transition-all cursor-pointer ${
                                    selected
                                      ? "font-semibold"
                                      : "bg-white/[0.04] border-white/10 text-stone-200"
                                  }`}
                                >
                                  <span className="flex items-center gap-2 truncate">
                                    <span
                                      className="w-2 h-2 rounded-full shrink-0"
                                      style={{ backgroundColor: preset.accentHex }}
                                    />
                                    <span className="truncate">{preset.label}</span>
                                  </span>
                                  {selected && <Check className="w-3.5 h-3.5 shrink-0" style={{ color: preset.accentHex }} />}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Balanced Spatial Stage: Symmetrical Flanking Quick-Actions + Central Luminous Resonance Orb */}
      <div className="relative z-20 w-full max-w-6xl mx-auto flex items-center justify-center lg:justify-between gap-8 py-4 sm:py-6">
        {/* Left Flanking Quick-Action (Desktop lg+) */}
        <div className="hidden lg:flex flex-col items-start gap-1 max-w-[210px] text-left">
          <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-stone-400">
            ATMOSPHERE
          </span>
          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("crisp");
              onToggleAudio();
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:opacity-85 transition-opacity cursor-pointer"
          >
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{
                backgroundColor: isAudioPlaying ? currentAccent : "#78716c",
                boxShadow: isAudioPlaying ? `0 0 10px ${currentAccent}` : "none",
              }}
            />
            <span>{isAudioPlaying ? "432 Hz • Active" : "432 Hz • Paused"}</span>
          </button>
          <span className="text-xs text-stone-400 truncate max-w-[210px]">
            {displayedTrack?.title || "2 AM Debug Loop"}
          </span>
        </div>

        {/* Unboxed Floating Luminous Resonance Orb in Open Cosmic Space */}
        <div className="relative flex items-center justify-center shrink-0">
          {/* Soft Radial Cosmic Backlight */}
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 md:w-[420px] md:h-[420px] rounded-full blur-[110px] transition-colors duration-1000 opacity-35 pointer-events-none"
            style={{ background: currentAccent }}
          />

          {/* Delicate Outer Orbital Ring */}
          <motion.div
            aria-hidden="true"
            animate={allowFloat ? { rotate: 360 } : undefined}
            transition={
              allowFloat
                ? { duration: 40, repeat: Infinity, ease: "linear" }
                : undefined
            }
            className="absolute w-72 h-72 md:w-80 md:h-80 rounded-full border border-dashed pointer-events-none opacity-25"
            style={{ borderColor: currentAccent }}
          />

          <motion.button
            type="button"
            onClick={handleCentralOrbClick}
            animate={allowFloat ? { y: [0, -7, 0] } : { y: 0 }}
            transition={
              allowFloat
                ? { duration: 5.4, repeat: Infinity, ease: "easeInOut" }
                : undefined
            }
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            aria-label={`${enterCtaLabel} for ${displayedMood.label}`}
            style={{
              boxShadow: `0 0 75px ${currentAura}, inset 0 2px 26px rgba(255, 255, 255, 0.24), inset 0 -20px 40px rgba(0, 0, 0, 0.72)`,
              borderColor: currentBorder,
            }}
            className="group relative w-64 h-64 md:w-72 md:h-72 rounded-full border bg-[#090d16]/75 backdrop-blur-3xl flex flex-col items-center justify-center px-6 py-4 text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 transition-[border-color,box-shadow] duration-500 overflow-hidden"
          >
            {/* Spherical Specular Light & Nebula Gradient */}
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-full pointer-events-none transition-all duration-700"
              style={{
                background: `radial-gradient(circle at 30% 24%, rgba(255,255,255,0.22) 0%, ${currentAccent}36 34%, rgba(8,10,18,0.88) 78%)`,
              }}
            />

            {/* Inner Specular Ring */}
            <motion.div
              aria-hidden="true"
              animate={allowFloat ? { rotate: -360 } : undefined}
              transition={
                allowFloat
                  ? { duration: 28, repeat: Infinity, ease: "linear" }
                  : undefined
              }
              className="absolute inset-3 rounded-full border border-dashed border-white/15 pointer-events-none"
            />

            {/* Orb Interior */}
            <div className="relative z-10 flex flex-col items-center gap-2.5">
              <span
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/55 border border-white/15 text-[10px] font-mono tabular-nums text-stone-100 backdrop-blur-md"
                style={{ borderColor: `${currentAccent}55` }}
              >
                <Sparkles className="w-2.5 h-2.5 shrink-0" style={{ color: currentAccent }} />
                <span>{resonancePercent}% Resonance</span>
              </span>

              <div className="space-y-0.5">
                <div className="text-[11px] text-stone-300/90 font-medium">
                  {activeMood ? "Active Sanctuary" : "Resonance Core"}
                </div>
                <div className="text-xl sm:text-2xl font-bold tracking-tight text-white leading-tight">
                  {activeMood ? activeMood.label : "Deep Focus"}
                </div>
              </div>

              <span
                className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] rounded-full text-xs font-semibold text-stone-950 transition-transform duration-200 group-hover:scale-105 whitespace-nowrap shadow-lg"
                style={{
                  backgroundColor: currentAccent,
                  boxShadow: `0 0 24px ${currentAura}`,
                }}
              >
                <span>{enterCtaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>
          </motion.button>
        </div>

        {/* Right Flanking Quick-Action (Desktop lg+) */}
        <div className="hidden lg:flex flex-col items-end gap-1 max-w-[210px] text-right">
          <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-stone-400">
            CURATED ESCAPE
          </span>
          <button
            type="button"
            onClick={handleCentralOrbClick}
            className="inline-flex items-center gap-1.5 text-sm font-semibold hover:opacity-85 transition-opacity cursor-pointer"
            style={{ color: currentAccent }}
          >
            <span>{enterCtaLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <span className="text-xs text-stone-400 truncate max-w-[210px]">
            Matched to {displayedMood.label}
          </span>
        </div>
      </div>

      {/* Studio-Grade Floating Bottom-Center Open Lo-Fi Audio Dock */}
      <div
        ref={audioCapsuleRef}
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-24px)] max-w-xl pb-[env(safe-area-inset-bottom)]"
      >
        <div
          className="flex items-center justify-between gap-2 sm:gap-3 bg-[#0B0E17]/90 backdrop-blur-xl border border-white/10 rounded-2xl px-3.5 py-2.5 shadow-2xl transition-colors duration-300"
          style={{
            borderColor: isAudioPlaying
              ? `${currentAccent}58`
              : "rgba(255, 255, 255, 0.1)",
          }}
        >
          {/* Left: Circular Play/Pause + Dedicated Next Track + Equalizer + Track Title & Mood */}
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => {
                soundEngine.playMechanicalClick("crisp");
                onToggleAudio();
              }}
              aria-label={isAudioPlaying ? "Pause Lo-Fi music" : "Play Lo-Fi music"}
              className="w-9 h-9 rounded-full flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              style={{
                backgroundColor: isAudioPlaying
                  ? `${currentAccent}2c`
                  : "rgba(255,255,255,0.08)",
                color: isAudioPlaying ? currentAccent : "#e7e5e4",
              }}
            >
              {isAudioPlaying ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4 ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playMechanicalClick("crisp");
                if (onSkipTrack) onSkipTrack();
                else soundEngine.skipLofiTrack(2.5);
              }}
              aria-label="Next track"
              title="Next track"
              className="w-8 h-8 rounded-full flex items-center justify-center bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-stone-200 hover:text-white transition-colors shrink-0 cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" style={{ color: currentAccent }} />
            </button>

            {/* Animated Equalizer Bars */}
            <span
              aria-hidden="true"
              className="flex items-end gap-[2px] h-3.5 shrink-0"
            >
              {[0, 1, 2, 3].map((barIdx) => (
                <motion.span
                  key={barIdx}
                  className="w-[2.5px] rounded-full"
                  style={{
                    backgroundColor: isAudioPlaying
                      ? currentAccent
                      : "rgba(255,255,255,0.3)",
                  }}
                  animate={
                    isAudioPlaying && !prefersReducedMotion
                      ? {
                          height: [
                            "4px",
                            `${10 + ((barIdx * 3) % 5)}px`,
                            "5px",
                            `${8 + ((barIdx * 5) % 6)}px`,
                            "4px",
                          ],
                        }
                      : { height: isAudioPlaying ? "9px" : "4px" }
                  }
                  transition={
                    isAudioPlaying && !prefersReducedMotion
                      ? {
                          duration: 0.9 + barIdx * 0.16,
                          repeat: Infinity,
                          ease: "easeInOut",
                          delay: barIdx * 0.11,
                        }
                      : { duration: 0.2 }
                  }
                />
              ))}
            </span>

            {/* Clean Track Title + Mood Badge */}
            <div className="min-w-0 flex-1 flex flex-col justify-center">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-xs font-semibold text-white truncate">
                  {displayedTrack?.title || "2 AM Debug Loop"}
                </span>
                <span
                  className="hidden sm:inline-flex text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-white/[0.06] shrink-0"
                  style={{ color: currentAccent }}
                >
                  {activeCategoryBadge}
                </span>
              </div>
              <span
                className="sm:hidden text-[10px] font-medium truncate"
                style={{ color: currentAccent }}
              >
                {activeCategoryBadge}
              </span>
            </div>
          </div>

          {/* Right: Master Volume Slider + EQ Popover Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-1.5 pl-2.5 border-l border-white/10">
              {isAudioPlaying && masterVolume > 0 ? (
                <Volume2 className="w-3.5 h-3.5 text-stone-300 shrink-0" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-stone-500 shrink-0" />
              )}
              <input
                type="range"
                min={0}
                max={100}
                value={masterVolume}
                onChange={(e) => onChangeMasterVolume(Number(e.target.value))}
                aria-label="Master audio volume"
                className="w-16 h-1 rounded-lg appearance-none cursor-pointer bg-white/15 accent-cyan-300"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playMechanicalClick("soft");
                setEqPopoverOpen((prev) => !prev);
              }}
              aria-expanded={eqPopoverOpen}
              aria-label="Open EQ and Mix controls"
              style={
                eqPopoverOpen
                  ? {
                      backgroundColor: `${currentAccent}28`,
                      borderColor: `${currentAccent}75`,
                      color: "#ffffff",
                    }
                  : undefined
              }
              className={`flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] md:min-h-[32px] rounded-xl text-[11px] font-medium border transition-all cursor-pointer shrink-0 ${
                eqPopoverOpen
                  ? ""
                  : "bg-white/[0.06] hover:bg-white/[0.12] border-white/10 text-stone-200 hover:text-white"
              }`}
            >
              <Sliders
                className="w-3 h-3 shrink-0"
                style={
                  eqPopoverOpen || ambientOverlay > 0
                    ? { color: currentAccent }
                    : undefined
                }
              />
              <span>EQ</span>
            </button>
          </div>
        </div>

        {/* Desktop Popover (opens upward cleanly above bottom capsule) */}
        <AnimatePresence>
          {eqPopoverOpen && (
            <>
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.97 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                className="hidden md:block absolute right-0 bottom-full mb-3 w-80 rounded-2xl bg-[#0a0d16]/95 backdrop-blur-3xl border border-white/14 p-4 shadow-[0_24px_64px_rgba(0,0,0,0.88)] z-50 space-y-3.5"
              >
                {/* Now Playing + Skip Track */}
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-stone-400">
                      <Music className="w-3 h-3 shrink-0" style={{ color: currentAccent }} />
                      <span>{activeCategoryBadge} Lo-Fi Deck</span>
                    </div>
                    <div className="text-xs font-semibold text-white truncate mt-0.5">
                      {displayedTrack?.title || "2 AM Debug Loop"}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playMechanicalClick("crisp");
                      if (onSkipTrack) onSkipTrack();
                      else soundEngine.skipLofiTrack(2.5);
                    }}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-medium text-white transition-colors cursor-pointer shrink-0"
                  >
                    <SkipForward className="w-3.5 h-3.5" style={{ color: currentAccent }} />
                    <span>Skip Track</span>
                  </button>
                </div>

                {/* 4 Real-Time EQ Presets */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-stone-300">
                      3-Band EQ Profile
                    </span>
                    <span className="text-[10px] text-stone-400 truncate max-w-[165px]">
                      {activeEqMeta.description}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {LOFI_EQ_PRESETS.map((preset) => {
                      const active = eqPreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playMechanicalClick("soft");
                            if (onSelectEqPreset) onSelectEqPreset(preset.id);
                            else soundEngine.setLofiEqPreset(preset.id);
                          }}
                          style={
                            active
                              ? {
                                  backgroundColor: `${currentAccent}22`,
                                  borderColor: `${currentAccent}75`,
                                  color: "#ffffff",
                                }
                              : undefined
                          }
                          className={`px-2.5 py-2 rounded-xl border text-left text-xs font-medium transition-all cursor-pointer ${
                            active
                              ? "font-semibold"
                              : "bg-white/[0.03] hover:bg-white/[0.08] border-white/10 text-stone-300 hover:text-white"
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Optional Ambient Rain / Hearth Overlay Slider */}
                <div className="pt-2.5 border-t border-white/10 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="flex items-center gap-1.5 font-medium text-stone-300">
                      <CloudRain className="w-3.5 h-3.5 text-sky-300" />
                      <span>Ambient Rain / Hearth</span>
                    </span>
                    <span className="font-mono tabular-nums text-xs text-stone-300">
                      {ambientOverlay}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={ambientOverlay}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (onChangeAmbientOverlay) onChangeAmbientOverlay(val);
                      else soundEngine.setAmbientFoleyOverlay(val);
                    }}
                    aria-label="Ambient rain and hearth overlay"
                    className="w-full h-1.5 rounded-lg appearance-none cursor-pointer bg-white/15 accent-cyan-300"
                  />
                </div>
              </motion.div>

              {/* Mobile Bottom-Sheet Modal (< 768px) */}
              <div className="fixed inset-0 z-50 md:hidden flex items-end">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setEqPopoverOpen(false)}
                  className="absolute inset-0 bg-black/75 backdrop-blur-md"
                />
                <motion.div
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "100%" }}
                  transition={{ type: "spring", stiffness: 340, damping: 32 }}
                  className="relative w-full rounded-t-3xl bg-[#0a0d16]/96 backdrop-blur-3xl border-t border-white/15 px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[0_-20px_60px_rgba(0,0,0,0.9)] z-10 space-y-4 max-h-[82dvh] overflow-y-auto"
                >
                  <div className="w-10 h-1 rounded-full bg-white/25 mx-auto" aria-hidden="true" />

                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-stone-400">
                        <Music className="w-3 h-3 shrink-0" style={{ color: currentAccent }} />
                        <span>{activeCategoryBadge} Lo-Fi Deck</span>
                      </div>
                      <div className="text-sm font-semibold text-white truncate mt-0.5">
                        {displayedTrack?.title || "2 AM Debug Loop"}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playMechanicalClick("crisp");
                          if (onSkipTrack) onSkipTrack();
                          else soundEngine.skipLofiTrack(2.5);
                        }}
                        className="flex items-center gap-1.5 px-3 min-h-[44px] rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-xs font-medium text-white transition-colors cursor-pointer"
                      >
                        <SkipForward className="w-3.5 h-3.5" style={{ color: currentAccent }} />
                        <span>Skip</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEqPopoverOpen(false)}
                        aria-label="Close audio controls"
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white/[0.06] border border-white/10 text-stone-300 hover:text-white cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Master Volume Slider */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-stone-300">
                      <span className="flex items-center gap-1.5 font-medium">
                        {isAudioPlaying && masterVolume > 0 ? (
                          <Volume2 className="w-4 h-4" style={{ color: currentAccent }} />
                        ) : (
                          <VolumeX className="w-4 h-4 text-stone-500" />
                        )}
                        <span>Master Volume</span>
                      </span>
                      <span className="font-mono tabular-nums text-stone-200">{masterVolume}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={masterVolume}
                      onChange={(e) => onChangeMasterVolume(Number(e.target.value))}
                      aria-label="Master audio volume"
                      className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-white/15 accent-cyan-300"
                    />
                  </div>

                  {/* 4 Real-Time EQ Presets */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-stone-300">3-Band EQ Profile</span>
                      <span className="text-[11px] text-stone-400 truncate max-w-[180px]">
                        {activeEqMeta.description}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {LOFI_EQ_PRESETS.map((preset) => {
                        const active = eqPreset === preset.id;
                        return (
                          <button
                            key={`mobile-${preset.id}`}
                            type="button"
                            onClick={() => {
                              soundEngine.playMechanicalClick("soft");
                              if (onSelectEqPreset) onSelectEqPreset(preset.id);
                              else soundEngine.setLofiEqPreset(preset.id);
                            }}
                            style={
                              active
                                ? {
                                    backgroundColor: `${currentAccent}22`,
                                    borderColor: `${currentAccent}75`,
                                    color: "#ffffff",
                                  }
                                : undefined
                            }
                            className={`px-3 min-h-[44px] rounded-xl border text-left text-xs font-medium transition-all cursor-pointer ${
                              active
                                ? "font-semibold"
                                : "bg-white/[0.04] border-white/10 text-stone-300"
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Ambient Rain / Hearth Overlay */}
                  <div className="pt-2 border-t border-white/10 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 font-medium text-stone-300">
                        <CloudRain className="w-4 h-4 text-sky-300" />
                        <span>Ambient Rain / Hearth</span>
                      </span>
                      <span className="font-mono tabular-nums text-stone-200">
                        {ambientOverlay}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={ambientOverlay}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (onChangeAmbientOverlay) onChangeAmbientOverlay(val);
                        else soundEngine.setAmbientFoleyOverlay(val);
                      }}
                      aria-label="Ambient rain and hearth overlay"
                      className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-white/15 accent-cyan-300"
                    />
                  </div>
                </motion.div>
              </div>
            </>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
