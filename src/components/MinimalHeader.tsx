import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Heart,
  Settings,
  Volume2,
  VolumeX,
  Sparkles,
  ArrowRight,
  Radio,
  Home,
  Music,
  MessageSquare,
  Activity,
  User,
  Download,
  Clock,
  TreePine,
  Headphones,
} from "lucide-react";
import { soundEngine } from "../lib/soundEngine";
import { getRecentHistory, RecentActivityItem } from "../lib/activityTracker";
import { SoundMixer } from "../types";
import OperatorProfileDrawer from "./OperatorProfileDrawer";
import { usePWAInstall } from "../hooks/usePWAInstall";

export interface MinimalHeaderProps {
  visitorName?: string;
  onChangeVisitorName?: (name: string) => void;
  activeTab?: string;
  onSelectTab?: (tab: "vault" | "calibrate" | "studio" | "soundboard" | "mixer" | "chat") => void;
  onNavigateHome?: () => void;
  onOpenSpatialStudio?: () => void;
  fluidAnimationEnabled?: boolean;
  onToggleFluidAnimation?: (val: boolean) => void;
  onSelectSpace?: (spaceId: "lofi" | "library" | "ghibli") => void;
  onSelectSpaceWithSubspace?: (spaceId: "lofi" | "library" | "ghibli", subspaceId: string) => void;
  isAudioPlaying?: boolean;
  onToggleAudio?: () => void;
  onSelectSoundRecipe?: (mix: SoundMixer) => void;
  activeMoodLabel?: string;
  isFixedTop?: boolean;
}

export default function MinimalHeader({
  visitorName = "",
  onChangeVisitorName,
  activeTab = "vault",
  onSelectTab,
  onNavigateHome,
  fluidAnimationEnabled = true,
  onToggleFluidAnimation,
  onSelectSpace,
  onSelectSpaceWithSubspace,
  isAudioPlaying = false,
  onToggleAudio,
  onSelectSoundRecipe,
  activeMoodLabel,
  isFixedTop = false,
}: MinimalHeaderProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [operatorProfileOpen, setOperatorProfileOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const dropdownTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [activeModal, setActiveModal] = useState<"favourites" | "settings" | "ios-install" | null>(null);
  const [nameDraft, setNameDraft] = useState(visitorName);
  const [recentActivity, setRecentActivity] = useState<RecentActivityItem[]>(() => getRecentHistory(6));
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  useEffect(() => {
    const refreshActivity = () => setRecentActivity(getRecentHistory(6));
    if (drawerOpen) refreshActivity();
    window.addEventListener("sukoon_activity_updated", refreshActivity);
    return () => window.removeEventListener("sukoon_activity_updated", refreshActivity);
  }, [drawerOpen]);

  const displayVisitor = visitorName.trim() || "Guest";
  const initials = displayVisitor
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join("") || "G";

  const handleMouseEnterProfile = () => {
    if (dropdownTimeoutRef.current) {
      clearTimeout(dropdownTimeoutRef.current);
      dropdownTimeoutRef.current = null;
    }
    setProfileDropdownOpen(true);
  };

  const handleMouseLeaveProfile = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setProfileDropdownOpen(false);
    }, 240);
  };

  const navItems: {
    id: "vault" | "mixer" | "calibrate" | "chat";
    label: string;
  }[] = [
    { id: "vault", label: "Sanctuary" },
    { id: "mixer", label: "Soundscape" },
    { id: "calibrate", label: "Aura Lab" },
    { id: "chat", label: "Companions" },
  ];

  return (
    <>
      <header
        className={`${
          isFixedTop
            ? "fixed top-0 left-0 right-0 z-45 bg-[#06070b]/92 backdrop-blur-2xl border-b border-white/10 px-3 sm:px-4 md:px-8"
            : "relative z-40 px-4 md:px-8"
        } w-full h-16 flex items-center justify-between gap-2 sm:gap-4 md:gap-8`}
      >
        {/* Zone 1: Menu Trigger + Clean Brand Wordmark */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("crisp");
              setDrawerOpen(true);
            }}
            aria-label="Open Navigation Drawer"
            className="group p-2.5 min-w-[44px] min-h-[44px] rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 hover:border-cyan-400/40 backdrop-blur-2xl transition-all duration-200 active:scale-95 flex flex-col justify-center items-center gap-1.5 cursor-pointer shrink-0"
          >
            <span className="w-4 h-0.5 bg-cyan-300 rounded-full transition-all duration-200 group-hover:w-5" />
            <span className="w-3.5 h-0.5 bg-stone-300 rounded-full transition-all duration-200 group-hover:w-5 group-hover:bg-white" />
            <span className="w-4 h-0.5 bg-stone-400 rounded-full transition-all duration-200 group-hover:w-5 group-hover:bg-cyan-200" />
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("soft");
              onNavigateHome?.();
            }}
            className="font-sans font-bold text-xs sm:text-base tracking-[0.16em] sm:tracking-[0.22em] uppercase text-white hover:text-cyan-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px] flex items-center"
          >
            SUKOONSPACE
          </button>
        </div>

        {/* Zone 2: Streamlined 4 Core Destinations (Desktop) */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  soundEngine.playMechanicalClick("crisp");
                  onSelectTab?.(item.id);
                }}
                className={`relative py-2 transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive ? "text-white font-semibold" : "text-stone-400 hover:text-stone-100"
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="header-active-underline"
                    className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-cyan-300"
                    transition={{ duration: 0.2 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Compact Play/Pause + Soundwave Pill & Visitor Profile */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("crisp");
              onToggleAudio?.();
            }}
            aria-label={isAudioPlaying ? "Pause calm ambient sound" : "Play calm ambient sound"}
            className={`hidden md:flex items-center gap-2 px-3.5 py-2 min-h-[44px] rounded-xl border text-xs font-medium transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
              isAudioPlaying
                ? "bg-cyan-500/15 border-cyan-400/40 text-cyan-200"
                : "bg-white/[0.04] hover:bg-white/[0.09] border-white/10 text-stone-300 hover:text-white"
            }`}
          >
            {isAudioPlaying ? (
              <Volume2 className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-stone-400 shrink-0" />
            )}
            <span>{isAudioPlaying ? "Sound On" : "Calm Sound"}</span>
          </button>

          <div
            className="relative"
            onMouseEnter={handleMouseEnterProfile}
            onMouseLeave={handleMouseLeaveProfile}
          >
            <button
              type="button"
              onClick={() => setProfileDropdownOpen((prev) => !prev)}
              aria-label="Open Sanctuary Profile Menu"
              className="flex items-center gap-2.5 px-2 sm:px-2.5 py-1.5 min-h-[44px] min-w-[44px] justify-center rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-white/25 backdrop-blur-2xl transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0"
            >
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-500/30 to-purple-500/30 border border-white/15 flex items-center justify-center font-mono font-semibold text-xs text-white">
                {initials}
              </div>
              <span className="hidden sm:inline text-xs font-medium text-stone-200 max-w-[110px] truncate">
                {displayVisitor}
              </span>
            </button>

            <AnimatePresence>
              {profileDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.97 }}
                  transition={{ duration: 0.16, ease: "easeOut" }}
                  className="absolute right-0 top-full mt-2 w-72 max-w-[calc(100vw-1.5rem)] rounded-2xl bg-[#0b0d13]/95 border border-white/12 backdrop-blur-3xl p-4 shadow-[0_20px_50px_rgba(0,0,0,0.75)] z-50 flex flex-col gap-3"
                >
                  <div className="pb-3 border-b border-white/[0.08] space-y-1">
                    <div className="text-xs font-semibold text-white">{displayVisitor}</div>
                    <div className="text-[11px] text-stone-400">
                      {activeMoodLabel ? `Current mood · ${activeMoodLabel}` : "Personal acoustic sanctuary"}
                    </div>
                  </div>

                  {/* Quick Sound Checks */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-stone-400">
                      <span className="flex items-center gap-1.5">
                        <Radio className="w-3.5 h-3.5 text-cyan-300" />
                        Quick Sound Check
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => soundEngine.playAuraHarmonic("positive", 0.55)}
                        className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-stone-200 hover:text-cyan-200 text-left transition-colors cursor-pointer whitespace-nowrap"
                      >
                        528 Hz Chime
                      </button>
                      <button
                        type="button"
                        onClick={() => soundEngine.playAuraHarmonic("neutral", 0.55)}
                        className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-stone-200 hover:text-amber-200 text-left transition-colors cursor-pointer whitespace-nowrap"
                      >
                        432 Hz Ground
                      </button>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="space-y-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playMechanicalClick("crisp");
                        setProfileDropdownOpen(false);
                        setOperatorProfileOpen(true);
                      }}
                      className="w-full py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <Activity className="w-3.5 h-3.5 text-amber-300" />
                      <span>24H Activity Profile</span>
                      <ArrowRight className="w-3.5 h-3.5 text-stone-300" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playMechanicalClick("soft");
                        setProfileDropdownOpen(false);
                        setNameDraft(visitorName);
                        setActiveModal("settings");
                      }}
                      className="w-full py-2 px-3 rounded-xl bg-transparent hover:bg-white/[0.05] text-stone-300 hover:text-white text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Settings className="w-3.5 h-3.5" />
                      <span>Name &amp; Preferences</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Slide-out Frosted Glass Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                soundEngine.playMechanicalClick("soft");
                setDrawerOpen(false);
              }}
              className="absolute inset-0 bg-black/75 backdrop-blur-md"
            />

            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="relative w-80 max-w-[88vw] sm:w-96 h-full bg-[#0a0c12]/95 border-r border-white/10 backdrop-blur-3xl shadow-[0_0_50px_rgba(0,0,0,0.9)] flex flex-col justify-between px-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] z-10 overflow-y-auto"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-white/10">
                  <span className="font-sans font-bold text-sm tracking-[0.2em] uppercase text-white">
                    SUKOONSPACE
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playMechanicalClick("soft");
                      setDrawerOpen(false);
                    }}
                    aria-label="Close Navigation Drawer"
                    className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-stone-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Core Spaces Navigation (especially helpful on Mobile) */}
                <div className="space-y-2">
                  <span className="text-xs font-medium text-stone-400 pl-1 block">
                    Core Spaces
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playMechanicalClick("crisp");
                        setDrawerOpen(false);
                        onSelectTab?.("vault");
                      }}
                      className={`p-3 rounded-xl border text-left text-xs font-medium flex items-center gap-2 transition-colors cursor-pointer ${
                        activeTab === "vault"
                          ? "bg-white/15 border-white/25 text-white"
                          : "bg-white/[0.03] border-white/5 text-stone-300 hover:text-white hover:bg-white/[0.07]"
                      }`}
                    >
                      <Home className="w-4 h-4 text-cyan-300 shrink-0" />
                      <span>Sanctuary</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playMechanicalClick("crisp");
                        setDrawerOpen(false);
                        onSelectTab?.("mixer");
                      }}
                      className={`p-3 rounded-xl border text-left text-xs font-medium flex items-center gap-2 transition-colors cursor-pointer ${
                        activeTab === "mixer"
                          ? "bg-white/15 border-white/25 text-white"
                          : "bg-white/[0.03] border-white/5 text-stone-300 hover:text-white hover:bg-white/[0.07]"
                      }`}
                    >
                      <Music className="w-4 h-4 text-purple-300 shrink-0" />
                      <span>Soundscape</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playMechanicalClick("crisp");
                        setDrawerOpen(false);
                        onSelectTab?.("calibrate");
                      }}
                      className={`p-3 rounded-xl border text-left text-xs font-medium flex items-center gap-2 transition-colors cursor-pointer ${
                        activeTab === "calibrate"
                          ? "bg-white/15 border-white/25 text-white"
                          : "bg-white/[0.03] border-white/5 text-stone-300 hover:text-white hover:bg-white/[0.07]"
                      }`}
                    >
                      <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                      <span>Aura Lab</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playMechanicalClick("crisp");
                        setDrawerOpen(false);
                        onSelectTab?.("chat");
                      }}
                      className={`p-3 rounded-xl border text-left text-xs font-medium flex items-center gap-2 transition-colors cursor-pointer ${
                        activeTab === "chat"
                          ? "bg-white/15 border-white/25 text-white"
                          : "bg-white/[0.03] border-white/5 text-stone-300 hover:text-white hover:bg-white/[0.07]"
                      }`}
                    >
                      <MessageSquare className="w-4 h-4 text-pink-300 shrink-0" />
                      <span>Companions</span>
                    </button>
                  </div>
                </div>

                {/* Live Recent Activity & Usage Feed */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-medium text-stone-400 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-cyan-300" />
                      Recent Activity &amp; Usage
                    </span>
                    <span className="text-[10px] font-mono text-stone-500">
                      {recentActivity.length} logged
                    </span>
                  </div>

                  <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                    {recentActivity.length === 0 ? (
                      <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 text-center text-xs text-stone-400">
                        Your sanctuary journey starts as soon as you enter a room.
                      </div>
                    ) : (
                      recentActivity.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playMechanicalClick("crisp");
                            setDrawerOpen(false);
                            if (onSelectSpaceWithSubspace) {
                              onSelectSpaceWithSubspace(item.spaceId, item.subspaceId);
                            } else {
                              onSelectSpace?.(item.spaceId);
                            }
                          }}
                          className="w-full p-3 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 hover:border-cyan-400/35 text-left transition-all duration-200 group flex items-center justify-between gap-2.5 cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center shrink-0">
                              {item.spaceId === "lofi" ? (
                                <Headphones className="w-3.5 h-3.5 text-purple-300" />
                              ) : item.spaceId === "library" ? (
                                <TreePine className="w-3.5 h-3.5 text-amber-300" />
                              ) : (
                                <MessageSquare className="w-3.5 h-3.5 text-pink-300" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-white truncate group-hover:text-cyan-200 transition-colors">
                                {item.actionLabel}
                              </div>
                              <div className="text-[10px] text-stone-400 flex items-center gap-1.5 truncate mt-0.5">
                                <span className="text-stone-300 font-medium">{item.spaceName}</span>
                                <span>•</span>
                                <span>{item.timestampLabel}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[10px] font-mono tabular-nums px-2 py-0.5 rounded-full bg-white/[0.05] border border-white/10 text-cyan-200">
                              {item.durationLabel}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-stone-500 group-hover:text-cyan-300 transition-colors" />
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>

                {/* Compact Utilities */}
                <div className="space-y-2 pt-1 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playMechanicalClick("crisp");
                      setActiveModal("favourites");
                    }}
                    className="w-full p-3 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 hover:border-rose-400/40 text-left transition-all duration-200 group flex items-center justify-between cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-300">
                        <Heart className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-white">Saved Mixes</div>
                        <div className="text-[11px] text-stone-400 mt-0.5">
                          Quick-access sound recipes
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-stone-500 group-hover:text-rose-300 transition-colors" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playMechanicalClick("crisp");
                      setNameDraft(visitorName);
                      setActiveModal("settings");
                    }}
                    className="w-full p-3 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 hover:border-purple-400/40 text-left transition-all duration-200 group flex items-center justify-between cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-300">
                        <Settings className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-white">Name &amp; Preferences</div>
                        <div className="text-[11px] text-stone-400 mt-0.5">
                          Display name &amp; 3D motion
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-stone-500 group-hover:text-purple-300 transition-colors" />
                  </button>
                </div>

                {!isInstalled && (isInstallable || isIOS) && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playMechanicalClick("crisp");
                      if (isInstallable) {
                        void install();
                        setDrawerOpen(false);
                      } else if (isIOS) {
                        setDrawerOpen(false);
                        setActiveModal("ios-install");
                      }
                    }}
                    className="w-full p-3.5 rounded-2xl bg-cyan-500/12 hover:bg-cyan-500/20 border border-cyan-400/35 text-left transition-all duration-200 group flex items-center justify-between cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
                        <Download className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-white">Install SukoonSpace</div>
                        <div className="text-[11px] text-cyan-200/80 mt-0.5">
                          Add standalone app to home screen
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-cyan-300 transition-colors" />
                  </button>
                )}
              </div>

              <div className="pt-5 border-t border-white/10 text-xs text-stone-400 font-light">
                Quiet space for deep focus, reflection, and stillness.
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Saved Mixes Modal */}
      <AnimatePresence>
        {activeModal === "favourites" && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveModal(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 12 }}
              className="relative w-full max-w-md bg-[#0c0e14] border border-rose-400/30 rounded-3xl p-6 shadow-2xl z-10 space-y-5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Heart className="w-5 h-5 text-rose-400" />
                  <h3 className="font-sans font-bold text-base text-white">
                    Saved Sound Recipes
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-stone-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2.5">
                {[
                  { name: "Rainy Kyoto Coffee Shop", tone: "Gentle Rain · Soft Cafe", freq: "432 Hz", mix: { rain: 50, coffee: 35, beats: 25, fire: 0, typing: 0, wind: 10 } },
                  { name: "Midnight Study Library", tone: "Fireplace Crackle · Warm Rain", freq: "528 Hz", mix: { fire: 55, rain: 30, wind: 15, beats: 15, coffee: 0, typing: 15 } },
                  { name: "Open Alpine Breeze", tone: "Mountain Wind · Soft Chords", freq: "639 Hz", mix: { wind: 55, beats: 25, rain: 15, fire: 0, coffee: 0, typing: 0 } },
                ].map((item, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      if (onSelectSoundRecipe) {
                        onSelectSoundRecipe(item.mix);
                      } else {
                        soundEngine.init();
                        soundEngine.resume();
                        soundEngine.crossFadeTo(item.mix);
                      }
                      soundEngine.playMechanicalClick("crisp");
                      setActiveModal(null);
                    }}
                    className="w-full p-3.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 hover:border-rose-400/40 flex items-center justify-between transition-all text-left cursor-pointer"
                  >
                    <div>
                      <div className="text-xs font-semibold text-white">{item.name}</div>
                      <div className="text-[11px] text-stone-400 mt-0.5">{item.tone}</div>
                    </div>
                    <span className="text-[11px] font-mono tabular-nums text-rose-300">
                      {item.freq}
                    </span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Close
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Settings & Visitor Name Modal */}
      <AnimatePresence>
        {activeModal === "settings" && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveModal(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 12 }}
              className="relative w-full max-w-md bg-[#0c0e14] border border-white/15 rounded-3xl p-6 shadow-2xl z-10 space-y-5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-cyan-300" />
                  <h3 className="font-sans font-bold text-base text-white">
                    Name &amp; Preferences
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-stone-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="visitor-name-input" className="text-xs font-medium text-stone-300 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-cyan-300" />
                    Preferred Name (Optional)
                  </label>
                  <input
                    id="visitor-name-input"
                    type="text"
                    placeholder="Leave blank for universal greeting"
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 focus:border-cyan-400/60 focus:outline-none text-xs text-white placeholder-stone-500"
                  />
                </div>

                <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white/[0.03] border border-white/10">
                  <div>
                    <div className="text-xs font-semibold text-white">Floating Atmosphere Motion</div>
                    <div className="text-[11px] text-stone-400 mt-0.5">Animated bokeh &amp; gently levitating cards</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleFluidAnimation?.(!fluidAnimationEnabled)}
                    aria-label="Toggle floating atmosphere motion"
                    className={`w-11 h-6 rounded-full transition-colors p-1 flex items-center cursor-pointer ${
                      fluidAnimationEnabled ? "bg-cyan-500 justify-end" : "bg-white/20 justify-start"
                    }`}
                  >
                    <div className="w-4 h-4 rounded-full bg-white shadow-md" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onChangeVisitorName?.(nameDraft.trim());
                    soundEngine.playMechanicalClick("crisp");
                    setActiveModal(null);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-stone-950 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Save Preferences
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-medium transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* iOS Safari Install Guide Modal */}
      <AnimatePresence>
        {activeModal === "ios-install" && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveModal(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 12 }}
              className="relative w-full max-w-sm bg-[#0c0e14] border border-cyan-400/30 rounded-3xl p-6 shadow-2xl z-10 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Download className="w-5 h-5 text-cyan-300" />
                  <h3 className="font-sans font-bold text-base text-white">
                    Install on iPhone / iPad
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-stone-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-stone-300 leading-relaxed">
                1. Tap the <strong className="text-white">Share</strong> button in Safari&apos;s toolbar.<br />
                2. Scroll down and tap <strong className="text-white">Add to Home Screen</strong>.
              </p>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Close
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 24-Hour Operator Profile Drawer */}
      <OperatorProfileDrawer
        isOpen={operatorProfileOpen}
        onClose={() => setOperatorProfileOpen(false)}
        onNavigateToSpace={onSelectSpace}
      />
    </>
  );
}
