import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  MessageSquare, 
  Music, 
  BookOpen, 
  Calendar, 
  Activity, 
  Grid,
  Sparkle
} from "lucide-react";
import AuraResonanceLab from "./AuraResonanceLab";
import AIChatSubspace from "./AIChatSubspace";
import SoundscapeMixer from "./SoundscapeMixer";
import StudySection from "./StudySection";
import AssistantPlanner from "./AssistantPlanner";
import ActivityDashboard from "./ActivityDashboard";
import SpaceViewer from "./SpaceViewer";
import MobileHeroLanding from "./MobileHeroLanding";
import { StudySpace, SoundMixer } from "../types";
import { soundEngine } from "../lib/soundEngine";
import { useResonance } from "../context/ResonanceContext";

export type NavTabId = "mobile-home" | "calibrate" | "talk" | "ambiance" | "focus" | "planner" | "activity" | "vault";

export interface SpaceRouterProps {
  initialTab?: NavTabId;
  onExitSubspace?: () => void;
  className?: string;
}

export default function SpaceRouter({
  initialTab = "vault",
  onExitSubspace,
  className = ""
}: SpaceRouterProps) {
  const { recordNavigation } = useResonance();
  const [activeTab, setActiveTab] = useState<NavTabId>(initialTab);
  const [activeStudySpace, setActiveStudySpace] = useState<StudySpace | null>(null);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [mixer, setMixer] = useState<SoundMixer>({
    beats: 40,
    rain: 25,
    fire: 0,
    coffee: 0,
    typing: 15,
    wind: 0,
  });
  const [fluidAnimationEnabled, setFluidAnimationEnabled] = useState<boolean>(true);

  // Responsive screen listener
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const handleTabChange = (tabId: NavTabId) => {
    setActiveTab(tabId);
    setActiveStudySpace(null);
    recordNavigation();
  };

  const handleEnterSpaceWithMixer = (spaceId: string, customMixer?: Partial<SoundMixer>) => {
    if (customMixer) {
      setMixer(prev => ({ ...prev, ...customMixer }));
    }
    setActiveTab("focus");
  };

  const navItems = [
    {
      id: "calibrate" as NavTabId,
      label: "Calibrate",
      icon: Sparkles,
      color: "text-amber-400",
      activeBg: "bg-amber-500/20 border-amber-400/50 text-amber-300",
    },
    {
      id: "talk" as NavTabId,
      label: "Talk",
      icon: MessageSquare,
      color: "text-indigo-400",
      activeBg: "bg-indigo-500/20 border-indigo-400/50 text-indigo-300",
    },
    {
      id: "ambiance" as NavTabId,
      label: "Ambiance",
      icon: Music,
      color: "text-emerald-400",
      activeBg: "bg-emerald-500/20 border-emerald-400/50 text-emerald-300",
    },
    {
      id: "focus" as NavTabId,
      label: "Focus",
      icon: BookOpen,
      color: "text-cyan-400",
      activeBg: "bg-cyan-500/20 border-cyan-400/50 text-cyan-300",
    },
  ];

  return (
    <div className={`relative min-h-[100dvh] w-full overflow-x-clip pb-24 md:pb-12 ${className}`}>
      
      {/* Dynamic Content View Router with Fluid Transitions */}
      <AnimatePresence mode="wait">
        {activeTab === "mobile-home" && (
          <motion.div
            key="mobile-home"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3 }}
            className="w-full"
          >
            <MobileHeroLanding
              onSelectSpace={(space) => {
                handleTabChange(space);
              }}
            />
          </motion.div>
        )}

        {activeTab === "calibrate" && (
          <motion.div
            key="calibrate"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35 }}
            className="w-full max-w-7xl mx-auto pt-2"
          >
            <AuraResonanceLab
              onNavigateToSpace={(spaceId) => handleTabChange(spaceId as NavTabId)}
            />
          </motion.div>
        )}

        {activeTab === "talk" && (
          <motion.div
            key="talk"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35 }}
            className="w-full max-w-7xl mx-auto pt-2"
          >
            <AIChatSubspace 
              onExitSubspace={() => handleTabChange(isMobile ? "mobile-home" : "vault")} 
            />
          </motion.div>
        )}

        {activeTab === "ambiance" && (
          <motion.div
            key="ambiance"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35 }}
            className="w-full max-w-5xl mx-auto pt-2 px-4"
          >
            <SoundscapeMixer
              mixer={mixer}
              onChangeMixer={setMixer}
              fluidAnimationEnabled={fluidAnimationEnabled}
              onToggleFluidAnimation={setFluidAnimationEnabled}
            />
          </motion.div>
        )}

        {activeTab === "focus" && (
          <motion.div
            key="focus"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35 }}
            className="w-full max-w-7xl mx-auto pt-2"
          >
            <StudySection
              onExitSubspace={() => handleTabChange(isMobile ? "mobile-home" : "vault")}
              ambientSoundsEnabled={true}
              onToggleAmbientSounds={() => {}}
            />
          </motion.div>
        )}

        {activeTab === "planner" && (
          <motion.div
            key="planner"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35 }}
            className="w-full max-w-6xl mx-auto pt-2 px-4"
          >
            <AssistantPlanner
              onEnterSpaceWithMixer={handleEnterSpaceWithMixer}
            />
          </motion.div>
        )}

        {activeTab === "activity" && (
          <motion.div
            key="activity"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35 }}
            className="w-full max-w-6xl mx-auto pt-2 px-4"
          >
            <ActivityDashboard />
          </motion.div>
        )}

        {activeTab === "vault" && (
          <motion.div
            key="vault"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35 }}
            className="w-full max-w-7xl mx-auto pt-2"
          >
            {activeStudySpace ? (
              <SpaceViewer
                space={activeStudySpace}
                mixer={mixer}
                onUpdateMixer={setMixer}
                onLogMinutes={() => {}}
                fluidAnimationEnabled={fluidAnimationEnabled}
                onToggleFluidAnimation={setFluidAnimationEnabled}
                onExit={() => setActiveStudySpace(null)}
              />
            ) : (
              <div className="space-y-8 px-4">
                {/* Desktop Hero banner leading to Aura Resonance Lab */}
                <div 
                  onClick={() => handleTabChange("calibrate")}
                  className="p-6 md:p-8 rounded-[32px] bg-gradient-to-r from-amber-950/40 via-purple-950/30 to-black/80 border border-amber-400/30 hover:border-amber-300/60 cursor-pointer group transition-all duration-300 shadow-2xl relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-80 h-80 bg-amber-400/10 rounded-full blur-3xl pointer-events-none group-hover:bg-amber-400/20 transition-all" />
                  
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
                    <div className="space-y-2 max-w-xl">
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-[9px] font-mono font-bold text-amber-300 uppercase tracking-widest flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-amber-300" />
                          AURA RESONANCE LAB
                        </span>
                        <span className="text-[10px] font-mono text-stone-400">SIGNATURE CALIBRATION</span>
                      </div>
                      <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight group-hover:text-amber-200 transition-colors">
                        Calibrate Your Inner Frequency
                      </h2>
                      <p className="text-xs md:text-sm text-stone-300 font-light leading-relaxed">
                        Transmute emotional turbulence into crystal-clear flow using the 3D fluid resonance orb, 20 human emotional states, and 432Hz/528Hz Solfeggio harmonics.
                      </p>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTabChange("calibrate");
                      }}
                      className="px-6 py-3 rounded-full bg-gradient-to-r from-amber-400 to-amber-300 text-stone-950 font-bold text-xs uppercase tracking-widest shadow-xl group-hover:scale-105 transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <Sparkles className="h-4 w-4 text-stone-950" />
                      ENTER LAB
                    </button>
                  </div>
                </div>

                {/* Subspaces grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div 
                    onClick={() => handleTabChange("talk")}
                    className="p-6 rounded-[28px] bg-black/40 border border-white/10 hover:border-indigo-400/50 backdrop-blur-xl cursor-pointer group transition-all duration-300 flex flex-col justify-between space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-3xl">💬</span>
                      <span className="text-[9px] font-mono text-indigo-300 uppercase tracking-widest px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/30">
                        NEURAL CHAT
                      </span>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white group-hover:text-indigo-300 transition-colors">
                        Companion Cabins
                      </h3>
                      <p className="text-xs text-stone-400 font-light mt-1">
                        Connect with friendly AI souls offering grounding presence and gentle conversation.
                      </p>
                    </div>
                    <span className="text-xs font-mono text-indigo-400 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      Open Cabins ➔
                    </span>
                  </div>

                  <div 
                    onClick={() => handleTabChange("ambiance")}
                    className="p-6 rounded-[28px] bg-black/40 border border-white/10 hover:border-emerald-400/50 backdrop-blur-xl cursor-pointer group transition-all duration-300 flex flex-col justify-between space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-3xl">🎧</span>
                      <span className="text-[9px] font-mono text-emerald-300 uppercase tracking-widest px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30">
                        16 TRACKS
                      </span>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white group-hover:text-emerald-300 transition-colors">
                        Sound Sanctuary
                      </h3>
                      <p className="text-xs text-stone-400 font-light mt-1">
                        Synthesize rain on glass, crackling hearth fire, mechanical typing, and vintage vinyls.
                      </p>
                    </div>
                    <span className="text-xs font-mono text-emerald-400 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      Tune Mixer ➔
                    </span>
                  </div>

                  <div 
                    onClick={() => handleTabChange("focus")}
                    className="p-6 rounded-[28px] bg-black/40 border border-white/10 hover:border-cyan-400/50 backdrop-blur-xl cursor-pointer group transition-all duration-300 flex flex-col justify-between space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-3xl">📖</span>
                      <span className="text-[9px] font-mono text-cyan-300 uppercase tracking-widest px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30">
                        MONOLITH
                      </span>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors">
                        Study Monolith
                      </h3>
                      <p className="text-xs text-stone-400 font-light mt-1">
                        Immersive spatial focus timer with breathing ring halo, rain condensation and lofi study loops.
                      </p>
                    </div>
                    <span className="text-xs font-mono text-cyan-400 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      Enter Monolith ➔
                    </span>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========================================== */}
      {/* FLOATING GLASS DOCK (BOTTOM NAVIGATION BAR) */}
      {/* ========================================== */}
      <div className="fixed bottom-3 sm:bottom-6 left-0 right-0 z-40 flex justify-center px-4 pointer-events-none pb-safe">
        <nav className="pointer-events-auto flex items-center gap-1 sm:gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-full bg-black/60 backdrop-blur-2xl border border-white/15 shadow-[0_10px_35px_rgba(0,0,0,0.6)] ring-1 ring-white/5 max-w-md w-full justify-around">
          
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleTabChange(item.id)}
                className={`flex-1 flex flex-col items-center justify-center py-1 px-2 rounded-2xl transition-all duration-200 active:scale-95 cursor-pointer relative min-h-[44px] ${
                  isActive
                    ? `${item.activeBg} shadow-sm`
                    : "text-stone-400 hover:text-stone-200 hover:bg-white/5"
                }`}
                title={item.label}
              >
                <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${isActive ? item.color : "text-current"}`} />
                <span className="text-[10px] sm:text-[11px] font-medium tracking-wide mt-0.5">
                  {item.label}
                </span>

                {isActive && (
                  <motion.div
                    layoutId="dock-indicator"
                    className="absolute -bottom-1 w-4 h-1 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
