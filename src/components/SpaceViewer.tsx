import React, { useState, useEffect, Suspense, lazy } from "react";
import { StudySpace, SoundMixer } from "../types";
import { STUDY_SPACES } from "../data";
import { ArrowLeft, BookOpen, Clock, Wind, Headphones, Play, Pause, CheckSquare, Plus, Trash2, Compass, Radio, MessageSquare, Leaf, TreePine, Flame, Snowflake, PenTool, Coffee, Sparkles, Moon, CloudRain, Orbit, Fish, Flower2 } from "lucide-react";
import FocusTimer from "./FocusTimer";
import SoundscapeMixer from "./SoundscapeMixer";
import BreathingGuide from "./BreathingGuide";
import { NotesStationeryDrawer } from "./NotesStationeryDrawer";
import AudioSettingsDropdown from "./AudioSettingsDropdown";
import ReflectingSubspaceCards from "./ReflectingSubspaceCards";
import ChatSubspaceCards from "./ChatSubspaceCards";
import type { WindowViewMode } from "./UnifiedWindowSanctuary";
import SessionIntentionsBar from "./SessionIntentionsBar";
import ReflectingActivityBar from "./ReflectingActivityBar";
import ProceduralAcousticsSoundboard from "./ProceduralAcousticsSoundboard";
import { logActivitySession, logActivity } from "../lib/activityTracker";
import { soundEngine } from "../lib/soundEngine";
import { motion, AnimatePresence } from "motion/react";

// Lazy-loaded heavy subspace and canvas components for fast mobile boot
const RelaxTogether = lazy(() => import("./RelaxTogether"));
const StudySection = lazy(() => import("./StudySection"));
const AIChatSubspace = lazy(() => import("./AIChatSubspace"));
const TheWhisperingGreenhouse = lazy(() => import("./TheWhisperingGreenhouse"));
const AlpineCabinContainer = lazy(() => import("./AlpineCabinContainer"));
const TouchLapDeskSandbox = lazy(() => import("./TouchLapDeskSandbox").then(m => ({ default: m.TouchLapDeskSandbox })));
const ZenSandartLibrary = lazy(() => import("./ZenSandartLibrary"));
const LuminousSketchCanvas = lazy(() => import("./LuminousSketchCanvas"));
const CozyYappingLounge = lazy(() => import("./CozyYappingLounge"));
const SomaticLanternDrift = lazy(() => import("./SomaticLanternDrift"));
const UnifiedWindowSanctuary = lazy(() => import("./UnifiedWindowSanctuary"));
const HarmonicOrbitSandbox = lazy(() => import("./HarmonicOrbitSandbox"));
const GrandAquariumSanctuary = lazy(() => import("./GrandAquariumSanctuary"));

const ObsidianSanctuaryLoader = () => (
  <div className="w-full h-full min-h-[380px] flex flex-col items-center justify-center p-8 bg-[#07090E]/80 backdrop-blur-md rounded-3xl border border-white/5 my-4">
    <div className="relative flex items-center justify-center">
      <div className="w-10 h-10 rounded-full border-2 border-cyan-400/20 border-t-cyan-400 animate-spin" />
      <Sparkles className="absolute w-4 h-4 text-cyan-300 animate-pulse" />
    </div>
    <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-stone-400 mt-4 font-bold">
      Harmonizing Sanctuary Subspace...
    </span>
  </div>
);

interface SpaceViewerProps {
  space: StudySpace;
  mixer: SoundMixer;
  onUpdateMixer: (newMixer: SoundMixer) => void;
  onExit: () => void;
  onLogMinutes: (minutes: number, notes?: string) => void;
  fluidAnimationEnabled: boolean;
  onToggleFluidAnimation: (enabled: boolean) => void;
  deepFocusEnabled?: boolean;
  onToggleDeepFocus?: (enabled: boolean) => void;
  initialSubspace?: string | null;
  initialWindowMode?: WindowViewMode;
  visitorName?: string;
  breathingPatternOverride?: string;
  onFullBleedChange?: (isFullBleed: boolean) => void;
}

interface ToDoItem {
  id: string;
  text: string;
  completed: boolean;
}

export default function SpaceViewer({
  space,
  mixer,
  onUpdateMixer,
  onExit,
  onLogMinutes,
  fluidAnimationEnabled,
  onToggleFluidAnimation,
  deepFocusEnabled = false,
  onToggleDeepFocus,
  initialSubspace = null,
  initialWindowMode = "garden",
  visitorName = "",
  breathingPatternOverride,
  onFullBleedChange,
}: SpaceViewerProps) {
  const [breathingPattern, setBreathingPattern] = useState(
    breathingPatternOverride || "4-4-4"
  );
  const [todos, setTodos] = useState<ToDoItem[]>([]);
  const [newTodo, setNewTodo] = useState("");
  const [activeSubspace, setActiveSubspace] = useState<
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
    | "window"
  >("hud");
  const [selectedCompanionId, setSelectedCompanionId] = useState<string>("aarav");
  const [ambientSoundsEnabled, setAmbientSoundsEnabled] = useState(true);
  const [notesDrawerOpen, setNotesDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"notes" | "stationery">("notes");
  const [shouldResumeStream, setShouldResumeStream] = useState<boolean>(false);

  // Open Notes & Stationery Drawer Component
  const handleOpenDrawer = (tab: "notes" | "stationery") => {
    setDrawerTab(tab);
    setNotesDrawerOpen(true);
  };

  // State bridge: connect 3D desk Mode3_Lofi button to global Study Space audio state
  const handleTriggerLofi = () => {
    if (!ambientSoundsEnabled) {
      soundEngine.resume();
      setAmbientSoundsEnabled(true);
    }
    onUpdateMixer({
      ...mixer,
      beats: Math.max(mixer.beats || 0, 75),
      rain: Math.max(mixer.rain || 0, 35),
    });
  };

  // Reset or apply deep-linked active subspace on space change
  useEffect(() => {
    if (
      initialSubspace &&
      ["hud", "relax", "study", "aichat", "greenhouse", "snow", "yapping", "sandart", "sketch", "lantern", "aquarium", "orbit", "window"].includes(initialSubspace)
    ) {
      setActiveSubspace(initialSubspace as typeof activeSubspace);
    } else {
      setActiveSubspace("hud");
    }
  }, [space.id, initialSubspace]);

  // Track subspace duration and log completed sessions for persistent activity history
  const subspaceStartTimeRef = React.useRef<number>(Date.now());
  const prevSubspaceRef = React.useRef<string>("hud");

  const getSubspaceDisplayName = React.useCallback(
    (subId: string) => {
      if (subId === "relax") return "Nature Sanctuary";
      if (subId === "greenhouse") return "Botanical Greenhouse";
      if (subId === "snow") return "Snow Haven Cabin";
      if (subId === "lantern") return "Lantern Drift";
      if (subId === "aquarium") return "Aquarium Hall";
      if (subId === "window") return "Rainy / Garden Window";
      if (subId === "aichat") return "AI Companion Cabin";
      if (subId === "yapping") return "Cozy Lounge";
      if (subId === "sandart") return "Zen Sandart";
      if (subId === "sketch") return "Luminous Sketch Zone";
      if (subId === "orbit") return "Harmonic Orbit";
      if (subId === "study") return "Study Session";
      return space.id === "lofi" ? "Architectural Study Desk" : space.name;
    },
    [space.id, space.name]
  );

  useEffect(() => {
    const prev = prevSubspaceRef.current;
    const elapsed = Math.floor((Date.now() - subspaceStartTimeRef.current) / 1000);
    if (prev !== activeSubspace && elapsed >= 5 && (prev !== "hud" || space.id === "lofi")) {
      logActivitySession({
        spaceId: space.id as any,
        spaceName: space.name,
        subspaceId: prev,
        subspaceName: getSubspaceDisplayName(prev),
        durationSeconds: elapsed,
        isDeepFocus: deepFocusEnabled,
        interactionCount: 1,
      });
    }

    if (activeSubspace !== "hud" || space.id === "lofi") {
      const subName = getSubspaceDisplayName(activeSubspace);
      logActivity(space.id, subName, `Opened ${subName}`, {
        spaceName: space.name,
        subspaceId: activeSubspace,
      });
    }

    prevSubspaceRef.current = activeSubspace;
    subspaceStartTimeRef.current = Date.now();
  }, [activeSubspace, space.id, space.name, deepFocusEnabled, getSubspaceDisplayName]);

  useEffect(() => {
    return () => {
      const sub = prevSubspaceRef.current;
      const elapsed = Math.floor((Date.now() - subspaceStartTimeRef.current) / 1000);
      if (elapsed >= 5 && (sub !== "hud" || space.id === "lofi")) {
        logActivitySession({
          spaceId: space.id as any,
          spaceName: space.name,
          subspaceId: sub,
          subspaceName: getSubspaceDisplayName(sub),
          durationSeconds: elapsed,
          isDeepFocus: deepFocusEnabled,
          interactionCount: 1,
        });
      }
    };
  }, [space.id, space.name, deepFocusEnabled, getSubspaceDisplayName]);

  const handleToggleAmbientSounds = () => {
    if (ambientSoundsEnabled) {
      soundEngine.suspend();
      setAmbientSoundsEnabled(false);
    } else {
      soundEngine.resume();
      setAmbientSoundsEnabled(true);
    }
  };

  const handleApplyPresetPattern = (pattern: string) => {
    setBreathingPattern(pattern);
  };

  // Focus Checklist helpers
  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodo.trim()) return;
    const item: ToDoItem = {
      id: Date.now().toString(),
      text: newTodo.trim(),
      completed: false,
    };
    setTodos([...todos, item]);
    setNewTodo("");
  };

  const toggleTodo = (id: string) => {
    setTodos(todos.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter((t) => t.id !== id));
  };

  // Render reactive room visualizers
  const renderRoomVisualizer = () => {
    switch (space.id) {
      case "lofi":
        return (
          <div className="relative w-full h-44 bg-black/40 border border-[#ecb1ff]/10 rounded-2xl flex items-center justify-center overflow-hidden">
            {space.thumbnail && (
              <img src={space.thumbnail} alt="Study Sanctuary" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover opacity-30 filter brightness-75" />
            )}
            {/* Spinning Tape Reels */}
            <div className="absolute inset-0 bg-gradient-to-tr from-[#ecb1ff]/10 via-black/40 to-transparent pointer-events-none" />
            <div className="flex flex-col items-center z-10 space-y-4">
              <div className="flex items-center gap-6">
                {/* Left Reel */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
                  className="w-16 h-16 rounded-full border-4 border-dashed border-[#ecb1ff]/60 flex items-center justify-center backdrop-blur-sm"
                >
                  <div className="w-6 h-6 rounded-full bg-black border border-white/20" />
                </motion.div>
                {/* Cassette Body */}
                <div className="w-12 h-6 bg-black/60 border border-white/10 rounded flex items-center justify-center text-[8px] text-gray-400 font-mono tracking-widest backdrop-blur-sm">
                  TDK-90
                </div>
                {/* Right Reel */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
                  className="w-16 h-16 rounded-full border-4 border-dashed border-[#ecb1ff]/60 flex items-center justify-center backdrop-blur-sm"
                >
                  <div className="w-6 h-6 rounded-full bg-black border border-white/20" />
                </motion.div>
              </div>
              <span className="text-[10px] text-[#ecb1ff] uppercase tracking-widest font-mono font-medium animate-pulse px-3 py-1 rounded-full bg-black/60 border border-white/10">
                ● CASSETTE REEL DECK ACTIVE
              </span>
            </div>
            {/* Ambient equalizers lines */}
            <div className="absolute bottom-1 left-2 right-2 flex justify-between h-8 opacity-20 pointer-events-none">
              {Array.from({ length: 16 }).map((_, idx) => (
                <motion.div
                  key={idx}
                  animate={{ height: [10, 28, 5, 20, 10] }}
                  transition={{
                    repeat: Infinity,
                    duration: 1 + Math.random() * 1.5,
                    ease: "easeInOut",
                  }}
                  className="w-1 bg-[#ecb1ff] rounded-t-sm"
                />
              ))}
            </div>
          </div>
        );

      case "library":
        return (
          <div className="relative w-full h-44 bg-black/40 border border-amber-500/10 rounded-2xl flex items-center justify-center overflow-hidden">
            {space.thumbnail && (
              <img src={space.thumbnail} alt="Reflecting Haven" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover opacity-35 filter brightness-75" />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/40 to-amber-950/20 pointer-events-none" />
            
            {/* Candle/Hearth Flame */}
            <div className="flex flex-col items-center z-10 space-y-2">
              <div className="relative w-8 h-12 bg-amber-500/10 rounded-full flex items-end justify-center pb-2 backdrop-blur-sm">
                {/* Flame base */}
                <motion.div
                  animate={{
                    scale: [1, 1.15, 0.9, 1.1, 1],
                    y: [0, -3, 1, -2, 0],
                  }}
                  transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
                  className="w-4 h-8 bg-gradient-to-t from-red-500 via-amber-400 to-yellow-100 rounded-full blur-[1px] shadow-[0_0_20px_rgba(245,158,11,0.6)]"
                />
                <div className="absolute w-2 h-0.5 bg-amber-200 bottom-0 blur-[0.5px]" />
              </div>
              <span className="text-[10px] text-amber-300 font-mono tracking-widest uppercase animate-pulse mt-2 px-3 py-1 rounded-full bg-black/60 border border-white/10">
                🔥 HEARTH EMBERS BURNING
              </span>
            </div>

            {/* Rising Sparks */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              {Array.from({ length: 6 }).map((_, idx) => (
                <motion.div
                  key={idx}
                  initial={{ y: 160, x: 50 + Math.random() * 200, opacity: 0 }}
                  animate={{
                    y: [160, 20],
                    opacity: [0, 0.8, 0],
                    x: [null, 40 + Math.random() * 220],
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 3 + Math.random() * 3,
                    delay: idx * 0.8,
                    ease: "easeOut",
                  }}
                  className="absolute w-1 h-1 rounded-full bg-yellow-400 blur-[0.5px]"
                />
              ))}
            </div>
          </div>
        );

      case "ghibli":
        return (
          <div className="relative w-full h-44 bg-black/40 border border-[#ffade0]/10 rounded-2xl flex items-center justify-center overflow-hidden">
            {space.thumbnail && (
              <img src={space.thumbnail} alt="Chat Sanctuary" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover opacity-35 filter brightness-75" />
            )}
            <div className="absolute inset-0 bg-gradient-to-tr from-pink-500/10 via-black/40 to-cyan-500/10 pointer-events-none" />
            
            {/* Pulsing Chat Soundwave Constellation */}
            <div className="z-10 flex flex-col items-center space-y-4">
              <div className="flex items-end gap-1 h-12">
                {[0.4, 0.9, 0.6, 0.3, 0.8, 1.0, 0.7, 0.5, 0.9, 0.4].map((val, idx) => (
                  <motion.div
                    key={idx}
                    animate={{
                      height: [val * 15, val * 45, val * 10, val * 35, val * 15]
                    }}
                    transition={{
                      repeat: Infinity,
                      duration: 1.5 + idx * 0.1,
                      ease: "easeInOut"
                    }}
                    className="w-1.5 bg-gradient-to-t from-pink-400 to-[#ffade0] rounded-full shadow-[0_0_8px_rgba(255,173,224,0.4)]"
                  />
                ))}
              </div>
              <span className="text-[10px] text-[#ffade0] font-mono tracking-widest uppercase animate-pulse flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 border border-white/10">
                <span className="w-1.5 h-1.5 rounded-full bg-[#ffade0] animate-ping" />
                🎙️ Empathy Soundwave Active
              </span>
            </div>

            {/* Glowing conversation nodes */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              {Array.from({ length: 6 }).map((_, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.5, y: 140, x: 40 + Math.random() * 220 }}
                  animate={{
                    opacity: [0, 0.8, 0],
                    scale: [0.5, 1.2, 0.8],
                    y: [140, 20]
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 4 + Math.random() * 3,
                    delay: idx * 1.2,
                    ease: "easeOut"
                  }}
                  className="absolute p-1 bg-gradient-to-tr from-pink-500/20 to-purple-500/20 rounded-full border border-[#ffade0]/20 flex items-center justify-center text-[8px]"
                >
                  💬
                </motion.div>
              ))}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const isFullBleedSubspace =
    (space.id === "library" && (activeSubspace === "aquarium" || activeSubspace === "lantern" || activeSubspace === "snow")) ||
    (space.id === "lofi" && activeSubspace === "window") ||
    (space.id === "ghibli" && (activeSubspace === "sketch" || activeSubspace === "orbit"));

  const isEdgeToEdgeSubspace =
    isFullBleedSubspace || (space.id === "ghibli" && activeSubspace === "aichat");

  useEffect(() => {
    onFullBleedChange?.(isFullBleedSubspace);
    return () => {
      onFullBleedChange?.(false);
    };
  }, [isFullBleedSubspace, onFullBleedChange]);

  return (
    <div
      id="space-viewer-view"
      className={`${
        isEdgeToEdgeSubspace
          ? "pt-16 md:pt-[116px] px-0 pb-0"
          : "space-y-6 pt-[112px] md:pt-[124px] px-3 sm:px-4 md:px-8 pb-28 md:pb-10"
      }`}
    >
      {/* Mobile-Unified Top-Left Return Pill (<- HUD or <- Sanctuary) at top-[68px] left-3 z-40 */}
      <button
        type="button"
        onClick={() => {
          soundEngine.playMechanicalClick("soft");
          if (activeSubspace !== "hud") {
            setActiveSubspace("hud");
          } else {
            onExit();
          }
        }}
        className="md:hidden fixed top-[68px] left-3 z-40 bg-[#0B0E17]/80 backdrop-blur-md border border-white/10 rounded-full px-3 py-1.5 min-h-[36px] text-xs font-medium text-white/90 hover:text-white flex items-center gap-1.5 shadow-lg cursor-pointer transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>{activeSubspace !== "hud" ? "HUD" : "Sanctuary"}</span>
      </button>

      {/* Mobile-Unified Top-Right Audio Settings Pill at top-[68px] right-3 z-40 */}
      {(space.id === "library" || space.id === "ghibli" || space.id === "lofi") && (
        <div className="md:hidden fixed top-[68px] right-3 z-40">
          <AudioSettingsDropdown
            mixer={mixer}
            onChangeMixer={onUpdateMixer}
          />
        </div>
      )}

      {/* Desktop Navigation & Header Bar */}
      <div
        className="hidden md:flex md:fixed md:top-16 md:left-0 md:right-0 md:z-50 md:h-[52px] items-center justify-between gap-2 md:px-4 md:bg-[#06070b]/85 md:backdrop-blur-2xl md:border-b md:border-white/10"
      >
        <div className="flex items-center gap-2 shrink-0">
          {activeSubspace !== "hud" ? (
            <button
              type="button"
              onClick={() => {
                soundEngine.playMechanicalClick("soft");
                setActiveSubspace("hud");
              }}
              className="bg-[#0B0E17]/80 backdrop-blur-md border border-white/10 rounded-full px-3 py-1.5 text-xs font-medium text-white/90 hover:text-white flex items-center gap-1.5 shadow-lg transition-all active:scale-95 cursor-pointer shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> HUD
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                soundEngine.playMechanicalClick("soft");
                onExit();
              }}
              className="bg-[#0B0E17]/80 backdrop-blur-md border border-white/10 rounded-full px-3 py-1.5 text-xs font-medium text-white/90 hover:text-white flex items-center gap-1.5 shadow-lg transition-all active:scale-95 cursor-pointer shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Sanctuary
            </button>
          )}
        </div>

        {space.id === "library" && (
          <div className="hidden md:flex items-center bg-[#0d0e15]/80 border border-white/10 p-1 rounded-full backdrop-blur-2xl shadow-xl overflow-x-auto no-scrollbar min-w-0">
            <button
              onClick={() => setActiveSubspace("hud")}
              className={`px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ease-out flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeSubspace === "hud"
                  ? "bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-sm"
                  : "text-stone-400 hover:text-stone-100"
              }`}
            >
              <Compass className="h-3.5 w-3.5" /> Sanctuary HUD
            </button>
            <button
              onClick={() => setActiveSubspace("relax")}
              className={`px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ease-out flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeSubspace === "relax"
                  ? "bg-cyan-500/15 text-cyan-200 border border-cyan-500/30 shadow-sm"
                  : "text-stone-400 hover:text-stone-100"
              }`}
            >
              <TreePine className="h-3.5 w-3.5 text-cyan-300" /> Nature
            </button>
            <button
              onClick={() => setActiveSubspace("greenhouse")}
              className={`px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ease-out flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeSubspace === "greenhouse"
                  ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-sm"
                  : "text-stone-400 hover:text-stone-100"
              }`}
            >
              <Leaf className="h-3.5 w-3.5 text-emerald-400" /> Greenhouse
            </button>
            <button
              onClick={() => setActiveSubspace("snow")}
              className={`px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ease-out flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeSubspace === "snow"
                  ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-sm"
                  : "text-stone-400 hover:text-stone-100"
              }`}
            >
              <Snowflake className="h-3.5 w-3.5 text-cyan-300 animate-pulse" /> Snow
            </button>
            <button
              onClick={() => {
                soundEngine.playMechanicalClick("soft");
                setActiveSubspace("lantern");
              }}
              className={`px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ease-out flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeSubspace === "lantern"
                  ? "bg-amber-500/20 text-amber-200 border border-amber-400/40 shadow-sm"
                  : "text-stone-400 hover:text-stone-100"
              }`}
            >
              <Moon className="h-3.5 w-3.5 text-amber-300" /> Lantern Drift
            </button>
            <button
              onClick={() => {
                soundEngine.playMechanicalClick("soft");
                setActiveSubspace("aquarium");
              }}
              className={`px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ease-out flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeSubspace === "aquarium"
                  ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 shadow-sm"
                  : "text-stone-400 hover:text-stone-100"
              }`}
            >
              <Fish className="h-3.5 w-3.5 text-emerald-300" /> Aquarium
            </button>
          </div>
        )}

        {space.id === "lofi" && (
          <div className="hidden md:flex items-center bg-[#0d0e15]/80 border border-white/10 p-1 rounded-full backdrop-blur-2xl shadow-xl overflow-x-auto no-scrollbar min-w-0">
            <button
              onClick={() => setActiveSubspace("hud")}
              className={`px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ease-out flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeSubspace === "hud"
                  ? "bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-sm"
                  : "text-stone-400 hover:text-stone-100"
              }`}
            >
              <Compass className="h-3.5 w-3.5" /> HUD
            </button>
            <button
              onClick={() => setActiveSubspace("study")}
              className={`px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ease-out flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeSubspace === "study"
                  ? "bg-purple-500/15 text-purple-300 border border-purple-500/30 shadow-sm"
                  : "text-stone-400 hover:text-stone-100"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" /> Study
            </button>
            <button
              onClick={() => {
                soundEngine.playMechanicalClick("crisp");
                setActiveSubspace("window");
              }}
              className={`px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ease-out flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeSubspace === "window"
                  ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 shadow-sm"
                  : "text-stone-400 hover:text-stone-100"
              }`}
            >
              <Flower2 className="h-3.5 w-3.5 text-emerald-300" /> Window
            </button>
            <button
              onClick={() => handleOpenDrawer("notes")}
              className="px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ease-out flex items-center gap-1.5 whitespace-nowrap shrink-0 text-stone-400 hover:text-amber-300 cursor-pointer"
            >
              <PenTool className="h-3.5 w-3.5 text-amber-400" /> Notes Drawer
            </button>
          </div>
        )}

        {space.id === "ghibli" && (
          <div className="hidden md:flex items-center bg-[#0d0e15]/80 border border-white/10 p-1 rounded-full backdrop-blur-2xl shadow-xl overflow-x-auto">
            <button
              onClick={() => {
                soundEngine.playMechanicalClick("soft");
                setActiveSubspace("hud");
              }}
              className={`px-3 sm:px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ease-out flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeSubspace === "hud"
                  ? "bg-pink-500/15 text-[#ffade0] border border-pink-500/30 shadow-sm"
                  : "text-stone-400 hover:text-stone-100"
              }`}
            >
              <Compass className="h-3.5 w-3.5" /> Sanctuary HUD
            </button>
            <button
              onClick={() => {
                soundEngine.playMechanicalClick("crisp");
                setActiveSubspace("aichat");
              }}
              className={`px-3 sm:px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ease-out flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeSubspace === "aichat"
                  ? "bg-pink-500/20 text-pink-300 border border-pink-500/40 shadow-sm"
                  : "text-stone-400 hover:text-stone-100"
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" /> AI Chat
            </button>
            <button
              onClick={() => {
                soundEngine.playMechanicalClick("soft");
                setActiveSubspace("yapping");
              }}
              className={`px-3 sm:px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ease-out flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeSubspace === "yapping"
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm"
                  : "text-stone-400 hover:text-stone-100"
              }`}
            >
              <Coffee className="h-3.5 w-3.5" /> Yapping
            </button>
            <button
              onClick={() => {
                soundEngine.playMechanicalClick("soft");
                setActiveSubspace("sandart");
              }}
              className={`px-3 sm:px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ease-out flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeSubspace === "sandart"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm"
                  : "text-stone-400 hover:text-stone-100"
              }`}
            >
              <PenTool className="h-3.5 w-3.5" /> Sandart
            </button>
            <button
              onClick={() => {
                soundEngine.playMechanicalClick("crisp");
                setActiveSubspace("sketch");
              }}
              className={`px-3 sm:px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ease-out flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeSubspace === "sketch"
                  ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/40 shadow-sm"
                  : "text-stone-400 hover:text-stone-100"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" /> Sketch Zone
            </button>
            <button
              onClick={() => {
                soundEngine.playMechanicalClick("crisp");
                setActiveSubspace("orbit");
              }}
              className={`px-3 sm:px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ease-out flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeSubspace === "orbit"
                  ? "bg-indigo-500/20 text-cyan-200 border border-cyan-400/40 shadow-sm"
                  : "text-stone-400 hover:text-stone-100"
              }`}
            >
              <Orbit className="h-3.5 w-3.5 text-cyan-300" /> Harmonic Orbit
            </button>
          </div>
        )}

        <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0">
          {(space.id === "library" || space.id === "ghibli" || space.id === "lofi") && (
            <AudioSettingsDropdown
              mixer={mixer}
              onChangeMixer={onUpdateMixer}
            />
          )}
          <span className="hidden md:inline-flex bg-[#0d0e15]/80 border border-white/10 text-[9px] font-mono font-bold px-3 py-1.5 rounded-full uppercase tracking-widest text-amber-300 truncate max-w-none">
            <span>Active Space: {space.name}</span>
          </span>
        </div>
      </div>

      <Suspense fallback={<ObsidianSanctuaryLoader />}>
      <AnimatePresence mode="wait">
        {space.id === "library" && activeSubspace === "greenhouse" ? (
          <motion.div
            key="greenhouse-subspace"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <TheWhisperingGreenhouse onExitSubspace={() => setActiveSubspace("hud")} />
          </motion.div>
        ) : space.id === "library" && activeSubspace === "snow" ? (
          <motion.div
            key="snow-subspace"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <AlpineCabinContainer onExitSubspace={() => setActiveSubspace("hud")} />
          </motion.div>
        ) : space.id === "library" && activeSubspace === "lantern" ? (
          <motion.div
            key="lantern-subspace"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <SomaticLanternDrift
              onExitSubspace={() => setActiveSubspace("hud")}
              breathingPattern={breathingPatternOverride || breathingPattern}
              visitorName={visitorName}
            />
          </motion.div>
        ) : space.id === "library" && activeSubspace === "aquarium" ? (
          <motion.div
            key="aquarium-subspace"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <GrandAquariumSanctuary onExitSubspace={() => setActiveSubspace("hud")} />
          </motion.div>
        ) : space.id === "ghibli" && activeSubspace === "aichat" ? (
          <motion.div
            key="aichat-subspace"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <AIChatSubspace
              onExitSubspace={() => setActiveSubspace("hud")}
              initialCompanionId={selectedCompanionId}
              exitLabel="HUD"
              showFloatingBackButton={false}
              hasMobileBottomDock={true}
            />
          </motion.div>
        ) : space.id === "ghibli" && activeSubspace === "yapping" ? (
          <motion.div
            key="yapping-subspace"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <CozyYappingLounge onExitSubspace={() => setActiveSubspace("hud")} />
          </motion.div>
        ) : space.id === "ghibli" && activeSubspace === "sandart" ? (
          <motion.div
            key="sandart-subspace"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <ZenSandartLibrary onExitSubspace={() => setActiveSubspace("hud")} />
          </motion.div>
        ) : space.id === "ghibli" && activeSubspace === "sketch" ? (
          <motion.div
            key="sketch-subspace"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <LuminousSketchCanvas onExitSubspace={() => setActiveSubspace("hud")} />
          </motion.div>
        ) : space.id === "ghibli" && activeSubspace === "orbit" ? (
          <motion.div
            key="orbit-subspace"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <HarmonicOrbitSandbox onExitSubspace={() => setActiveSubspace("hud")} />
          </motion.div>
        ) : space.id === "lofi" && activeSubspace === "window" ? (
          <motion.div
            key="window-subspace"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <UnifiedWindowSanctuary
              onExitSubspace={() => setActiveSubspace("hud")}
              initialMode={initialWindowMode}
              visitorName={visitorName}
            />
          </motion.div>
        ) : space.id === "library" && activeSubspace === "relax" ? (
          <motion.div
            key="relax-subspace"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <RelaxTogether
              onExitSubspace={() => {
                setShouldResumeStream(false);
                setActiveSubspace("hud");
              }}
              ambientSoundsEnabled={ambientSoundsEnabled}
              onToggleAmbientSounds={handleToggleAmbientSounds}
              resumeCachedStream={shouldResumeStream}
            />
          </motion.div>
        ) : space.id === "lofi" && activeSubspace === "study" ? (
          <motion.div
            key="study-subspace"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <StudySection
              onExitSubspace={() => setActiveSubspace("hud")}
              ambientSoundsEnabled={ambientSoundsEnabled}
              onToggleAmbientSounds={handleToggleAmbientSounds}
            />
          </motion.div>
        ) : space.id === "lofi" ? (
          <motion.div
            key="hud-study-subspace"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="w-full px-4 md:px-8 space-y-6 pb-24 md:pb-12"
          >
            {/* Architectural Oak & Charcoal Overhead Desk (#primary-hud-center) */}
            <div className="w-full">
              <TouchLapDeskSandbox
                onTriggerLofi={handleTriggerLofi}
                onOpenDrawer={handleOpenDrawer}
                onExitSanctuary={onExit}
                isDrawerOpen={notesDrawerOpen}
                activeDrawerTab={drawerTab}
              />
            </div>

            {/* Unified 8-Channel Organic Weather & Sanctuary Soundboard */}
            <ProceduralAcousticsSoundboard variant="study-hud" />
          </motion.div>
        ) : space.id === "library" ? (
          <motion.div
            key="library-hud-subspace"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col justify-between min-h-[calc(100dvh-220px)] space-y-8"
          >
            {/* Center Focus: 3 Horizontally Aligned Subspace Cards */}
            <div className="flex-1 flex flex-col items-center justify-center pt-2">
              <ReflectingSubspaceCards
                onSelectSubspace={(subspaceId) => {
                  setActiveSubspace(subspaceId);
                }}
              />
            </div>

            {/* Permanent Business-Structured Activity History Bar at the bottom of Reflecting HUD */}
            <div className="w-full">
              <ReflectingActivityBar
                onResumeSubspace={(subspaceId, resumeStream) => {
                  setShouldResumeStream(!!resumeStream);
                  setActiveSubspace(subspaceId);
                }}
                isDeepFocus={deepFocusEnabled}
                currentSubspace={activeSubspace}
              />
            </div>

            {/* Extreme Bottom: Session Intentions Bar */}
            <div className="w-full">
              <SessionIntentionsBar
                todos={todos}
                onAddTodo={handleAddTodo}
                onToggleTodo={toggleTodo}
                onDeleteTodo={deleteTodo}
                newTodo={newTodo}
                setNewTodo={setNewTodo}
              />
            </div>
          </motion.div>
        ) : space.id === "ghibli" ? (
          <motion.div
            key="chat-hud-subspace"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col justify-center min-h-[calc(100dvh-220px)]"
          >
            {/* Center Focus: 3 Horizontally Aligned Chat Subspace Cards */}
            <div className="w-full flex items-center justify-center">
              <ChatSubspaceCards
                onSelectSubspace={(subspaceId, botId) => {
                  if (botId) setSelectedCompanionId(botId);
                  setActiveSubspace(subspaceId);
                }}
              />
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="hud-subspace"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Left Column (Visualizer, Timer, Quote, checklist) */}
            <div className="lg:col-span-4 space-y-6">
              {/* Visual card */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-xl space-y-4">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-[#ffade0]" />
                  <h2 className="text-sm font-semibold text-white tracking-wide uppercase">
                    {space.name} Ambient HUD
                  </h2>
                </div>
                {renderRoomVisualizer()}
                <p className="text-[11px] text-gray-400 leading-relaxed italic text-center px-2">
                  "{space.quote}"
                </p>
              </div>

              {/* Pomodoro Timer */}
              <FocusTimer
                onCompleteSession={onLogMinutes}
                spaceName={space.name}
                deepFocusEnabled={deepFocusEnabled}
                onToggleDeepFocus={onToggleDeepFocus}
              />

              {/* Task Checklist */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-xl">
                <div className="flex items-center gap-2 border-b border-white/10 pb-3 mb-3">
                  <CheckSquare className="h-4 w-4 text-cyan-400" />
                  <span className="font-semibold text-xs text-white uppercase tracking-wider">Session Intentions</span>
                </div>

                <form onSubmit={handleAddTodo} className="flex gap-2 mb-3">
                  <input
                    type="text"
                    placeholder="Declare active intention..."
                    value={newTodo}
                    onChange={(e) => setNewTodo(e.target.value)}
                    className="flex-1 bg-black/40 border border-white/10 rounded-full px-3.5 py-2 text-[11px] text-white focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    type="submit"
                    className="p-2 bg-cyan-400 hover:bg-cyan-300 text-black rounded-full transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </form>

                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {todos.length === 0 ? (
                    <div className="text-center py-6 text-gray-500 text-[10px]">
                      No active intentions declared. Complete a goal!
                    </div>
                  ) : (
                    todos.map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center justify-between p-2.5 bg-black/30 border border-white/5 rounded-xl text-xs"
                      >
                        <label className="flex items-center gap-2.5 cursor-pointer flex-1">
                          <input
                            type="checkbox"
                            checked={t.completed}
                            onChange={() => toggleTodo(t.id)}
                            className="rounded border-white/10 text-cyan-400 bg-black/40 focus:ring-0 cursor-pointer h-3.5 w-3.5"
                          />
                          <span className={`text-[11px] select-none ${t.completed ? "line-through text-gray-500" : "text-gray-200"}`}>
                            {t.text}
                          </span>
                        </label>
                        <button
                          onClick={() => deleteTodo(t.id)}
                          className="text-gray-500 hover:text-red-400 transition-colors p-1"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Middle Column (Full Soundscape Levels) */}
            <div className="lg:col-span-5">
              <SoundscapeMixer
                mixer={mixer}
                onChangeMixer={onUpdateMixer}
                onApplyPreset={handleApplyPresetPattern}
                fluidAnimationEnabled={fluidAnimationEnabled}
                onToggleFluidAnimation={onToggleFluidAnimation}
              />
            </div>

            {/* Right Column (Breathing Guide) */}
            <div className="lg:col-span-3">
              <BreathingGuide initialPattern={breathingPattern} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </Suspense>

      {/* Global Notes & Stationery Drawer Component */}
      <NotesStationeryDrawer
        isOpen={notesDrawerOpen}
        activeTab={drawerTab}
        onClose={() => setNotesDrawerOpen(false)}
        onTabChange={setDrawerTab}
      />

      {/* ========================================================================= */}
      {/* MOBILE-ONLY: Standardized Fixed Bottom Glass Dock (< 768px)             */}
      {/* ========================================================================= */}
      {space.id === "library" && (
        <nav
          aria-label="Reflecting space navigation"
          className="fixed bottom-0 left-0 right-0 z-50 md:hidden h-[calc(64px+env(safe-area-inset-bottom))] flex items-center justify-around gap-0.5 px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] bg-[#0a0c12]/94 border-t border-white/15 backdrop-blur-2xl shadow-[0_-12px_40px_rgba(0,0,0,0.85)] overflow-x-auto no-scrollbar"
        >
          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("crisp");
              setActiveSubspace("hud");
            }}
            className={`flex-1 min-h-[44px] min-w-[44px] py-1.5 px-1 flex flex-col items-center justify-center gap-1 rounded-xl transition-all cursor-pointer ${
              activeSubspace === "hud"
                ? "bg-amber-500/20 text-amber-300 font-bold border border-amber-400/40 shadow-sm"
                : "text-stone-400 hover:text-stone-200"
            }`}
          >
            <Compass className="w-4 h-4" />
            <span className="text-[9px] font-mono uppercase tracking-wider">Hub</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("crisp");
              setActiveSubspace("relax");
            }}
            className={`flex-1 min-h-[44px] min-w-[44px] py-1.5 px-1 flex flex-col items-center justify-center gap-1 rounded-xl transition-all cursor-pointer ${
              activeSubspace === "relax"
                ? "bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-400/40 shadow-sm"
                : "text-stone-400 hover:text-stone-200"
            }`}
          >
            <TreePine className="w-4 h-4 text-cyan-300" />
            <span className="text-[9px] font-mono uppercase tracking-wider">Nature</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("crisp");
              setActiveSubspace("greenhouse");
            }}
            className={`flex-1 min-h-[44px] min-w-[44px] py-1.5 px-1 flex flex-col items-center justify-center gap-1 rounded-xl transition-all cursor-pointer ${
              activeSubspace === "greenhouse"
                ? "bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-400/40 shadow-sm"
                : "text-stone-400 hover:text-stone-200"
            }`}
          >
            <Leaf className="w-4 h-4 text-emerald-400" />
            <span className="text-[9px] font-mono uppercase tracking-wider">Garden</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("crisp");
              setActiveSubspace("snow");
            }}
            className={`flex-1 min-h-[44px] min-w-[44px] py-1.5 px-1 flex flex-col items-center justify-center gap-1 rounded-xl transition-all cursor-pointer ${
              activeSubspace === "snow"
                ? "bg-blue-500/20 text-blue-300 font-bold border border-blue-400/40 shadow-sm"
                : "text-stone-400 hover:text-stone-200"
            }`}
          >
            <Snowflake className="w-4 h-4 text-blue-300" />
            <span className="text-[9px] font-mono uppercase tracking-wider">Snow</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("soft");
              setActiveSubspace("lantern");
            }}
            className={`flex-1 min-h-[44px] min-w-[44px] py-1.5 px-1 flex flex-col items-center justify-center gap-1 rounded-xl transition-all cursor-pointer ${
              activeSubspace === "lantern"
                ? "bg-amber-500/20 text-amber-200 font-bold border border-amber-400/40 shadow-sm"
                : "text-stone-400 hover:text-stone-200"
            }`}
          >
            <Moon className="w-4 h-4 text-amber-300" />
            <span className="text-[9px] font-mono uppercase tracking-wider">Lantern</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("soft");
              setActiveSubspace("aquarium");
            }}
            className={`flex-1 min-h-[44px] min-w-[44px] py-1.5 px-1 flex flex-col items-center justify-center gap-1 rounded-xl transition-all cursor-pointer ${
              activeSubspace === "aquarium"
                ? "bg-emerald-500/20 text-emerald-200 font-bold border border-emerald-400/40 shadow-sm"
                : "text-stone-400 hover:text-stone-200"
            }`}
          >
            <Fish className="w-4 h-4 text-emerald-300" />
            <span className="text-[9px] font-mono uppercase tracking-wider">Tank</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("soft");
              onExit();
            }}
            className="flex-1 min-h-[44px] min-w-[44px] py-1.5 px-1 flex flex-col items-center justify-center gap-1 rounded-xl text-stone-400 hover:text-amber-300 transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-[9px] font-mono uppercase tracking-wider">Leave</span>
          </button>
        </nav>
      )}

      {space.id === "ghibli" && (
        <nav
          aria-label="Chat space navigation"
          className="fixed bottom-0 left-0 right-0 z-50 md:hidden h-[calc(64px+env(safe-area-inset-bottom))] flex items-center justify-around gap-1 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] bg-[#0a0c12]/94 border-t border-white/15 backdrop-blur-2xl shadow-[0_-12px_40px_rgba(0,0,0,0.85)]"
        >
          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("soft");
              setActiveSubspace("hud");
            }}
            className={`flex-1 min-h-[44px] min-w-[44px] py-1.5 px-1 flex flex-col items-center justify-center gap-1 rounded-xl transition-all cursor-pointer ${
              activeSubspace === "hud"
                ? "bg-pink-500/20 text-[#ffade0] font-bold border border-pink-400/40 shadow-sm"
                : "text-stone-400 hover:text-stone-200"
            }`}
          >
            <Compass className="w-4 h-4" />
            <span className="text-[9px] font-mono uppercase tracking-wider">Hub</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("crisp");
              setActiveSubspace("aichat");
            }}
            className={`flex-1 min-h-[44px] min-w-[44px] py-1.5 px-1 flex flex-col items-center justify-center gap-1 rounded-xl transition-all cursor-pointer ${
              activeSubspace === "aichat"
                ? "bg-pink-500/20 text-pink-300 font-bold border border-pink-400/40 shadow-sm"
                : "text-stone-400 hover:text-stone-200"
            }`}
          >
            <MessageSquare className="w-4 h-4 text-pink-300" />
            <span className="text-[9px] font-mono uppercase tracking-wider">Chat</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("soft");
              setActiveSubspace("yapping");
            }}
            className={`flex-1 min-h-[44px] min-w-[44px] py-1.5 px-1 flex flex-col items-center justify-center gap-1 rounded-xl transition-all cursor-pointer ${
              activeSubspace === "yapping"
                ? "bg-amber-500/20 text-amber-300 font-bold border border-amber-400/40 shadow-sm"
                : "text-stone-400 hover:text-stone-200"
            }`}
          >
            <Coffee className="w-4 h-4 text-amber-300" />
            <span className="text-[9px] font-mono uppercase tracking-wider">Yap</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("soft");
              setActiveSubspace("sandart");
            }}
            className={`flex-1 min-h-[44px] min-w-[44px] py-1.5 px-1 flex flex-col items-center justify-center gap-1 rounded-xl transition-all cursor-pointer ${
              activeSubspace === "sandart"
                ? "bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-400/40 shadow-sm"
                : "text-stone-400 hover:text-stone-200"
            }`}
          >
            <PenTool className="w-4 h-4 text-emerald-300" />
            <span className="text-[9px] font-mono uppercase tracking-wider">Sand</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("crisp");
              setActiveSubspace("sketch");
            }}
            className={`flex-1 min-h-[44px] min-w-[44px] py-1.5 px-1 flex flex-col items-center justify-center gap-1 rounded-xl transition-all cursor-pointer ${
              activeSubspace === "sketch"
                ? "bg-cyan-500/20 text-cyan-200 font-bold border border-cyan-400/40 shadow-sm"
                : "text-stone-400 hover:text-stone-200"
            }`}
          >
            <Sparkles className="w-4 h-4 text-cyan-300" />
            <span className="text-[9px] font-mono uppercase tracking-wider">Sketch</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("crisp");
              setActiveSubspace("orbit");
            }}
            className={`flex-1 min-h-[44px] min-w-[44px] py-1.5 px-1 flex flex-col items-center justify-center gap-1 rounded-xl transition-all cursor-pointer ${
              activeSubspace === "orbit"
                ? "bg-indigo-500/20 text-cyan-200 font-bold border border-cyan-400/40 shadow-sm"
                : "text-stone-400 hover:text-stone-200"
            }`}
          >
            <Orbit className="w-4 h-4 text-cyan-300" />
            <span className="text-[9px] font-mono uppercase tracking-wider">Orbit</span>
          </button>
        </nav>
      )}

      {space.id === "lofi" && (
        <nav
          aria-label="Study space navigation"
          className="fixed bottom-0 left-0 right-0 z-50 md:hidden h-[calc(64px+env(safe-area-inset-bottom))] flex items-center justify-around gap-0.5 px-1.5 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] bg-[#0a0c12]/94 border-t border-white/15 backdrop-blur-2xl shadow-[0_-12px_40px_rgba(0,0,0,0.85)] overflow-x-auto no-scrollbar"
        >
          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("crisp");
              setActiveSubspace("hud");
            }}
            className={`flex-1 min-h-[44px] min-w-[44px] py-1.5 px-1 flex flex-col items-center justify-center gap-1 rounded-xl transition-all cursor-pointer ${
              activeSubspace === "hud"
                ? "bg-amber-500/20 text-amber-300 font-bold border border-amber-400/40 shadow-sm"
                : "text-stone-400 hover:text-stone-200"
            }`}
          >
            <Compass className="w-4 h-4" />
            <span className="text-[9px] font-mono uppercase tracking-wider">HUD</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("crisp");
              setActiveSubspace("study");
            }}
            className={`flex-1 min-h-[44px] min-w-[44px] py-1.5 px-1 flex flex-col items-center justify-center gap-1 rounded-xl transition-all cursor-pointer ${
              activeSubspace === "study"
                ? "bg-purple-500/20 text-purple-300 font-bold border border-purple-400/40 shadow-sm"
                : "text-stone-400 hover:text-stone-200"
            }`}
          >
            <BookOpen className="w-4 h-4 text-purple-300" />
            <span className="text-[9px] font-mono uppercase tracking-wider">Study</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("crisp");
              setActiveSubspace("window");
            }}
            className={`flex-1 min-h-[44px] min-w-[44px] py-1.5 px-1 flex flex-col items-center justify-center gap-1 rounded-xl transition-all cursor-pointer ${
              activeSubspace === "window"
                ? "bg-emerald-500/20 text-emerald-200 font-bold border border-emerald-400/40 shadow-sm"
                : "text-stone-400 hover:text-stone-200"
            }`}
          >
            <Flower2 className="w-4 h-4 text-emerald-300" />
            <span className="text-[9px] font-mono uppercase tracking-wider">Window</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("soft");
              handleOpenDrawer("notes");
            }}
            className={`flex-1 min-h-[44px] min-w-[44px] py-1.5 px-1 flex flex-col items-center justify-center gap-1 rounded-xl transition-all cursor-pointer ${
              notesDrawerOpen
                ? "bg-cyan-500/20 text-cyan-200 font-bold border border-cyan-400/40 shadow-sm"
                : "text-stone-400 hover:text-stone-200"
            }`}
          >
            <PenTool className="w-4 h-4 text-amber-300" />
            <span className="text-[9px] font-mono uppercase tracking-wider">Notes</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("soft");
              onExit();
            }}
            className="flex-1 min-h-[44px] min-w-[44px] py-1.5 px-1 flex flex-col items-center justify-center gap-1 rounded-xl text-stone-400 hover:text-amber-300 transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-[9px] font-mono uppercase tracking-wider">Leave</span>
          </button>
        </nav>
      )}
    </div>
  );
}
