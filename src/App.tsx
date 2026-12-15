import React, { useState, useEffect, Suspense, lazy } from "react";
import { StudySpace, SoundMixer, FocusSession } from "./types";
import { STUDY_SPACES } from "./data";
import { MOOD_PRESETS, DEFAULT_MOOD_PRESET, MoodPreset } from "./data/moodPresets";
import ThreeDBackground from "./components/ThreeDBackground";
import HomepageHero from "./components/HomepageHero";
import MinimalHeader from "./components/MinimalHeader";
import HorizontalSpacesGrid from "./components/HorizontalSpacesGrid";
import { useResonance } from "./context/ResonanceContext";
import { soundEngine, LofiEngineState, LofiEqPreset } from "./lib/soundEngine";
import { CheckCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const SoundscapeMixer = lazy(() => import("./components/SoundscapeMixer"));
const AIChatSubspace = lazy(() => import("./components/AIChatSubspace"));
const AssistantPlanner = lazy(() => import("./components/AssistantPlanner"));
const SpaceViewer = lazy(() => import("./components/SpaceViewer"));
const StatsDashboard = lazy(() => import("./components/StatsDashboard"));
const ActivityDashboard = lazy(() => import("./components/ActivityDashboard"));
const AuraResonanceLab = lazy(() => import("./components/AuraResonanceLab"));
const SpatialEnvironmentStudio = lazy(() => import("./components/SpatialEnvironmentStudio"));
const ProceduralAcousticsSoundboard = lazy(() => import("./components/ProceduralAcousticsSoundboard"));

const ObsidianRouteFallback = () => (
  <div className="w-full min-h-[320px] flex flex-col items-center justify-center p-8">
    <div className="w-8 h-8 rounded-full border-2 border-cyan-400/25 border-t-cyan-400 animate-spin" />
    <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-stone-400 mt-3">
      Entering Sanctuary...
    </span>
  </div>
);

export default function App() {
  const { recordNavigation, setManualOverrideState } = useResonance();
  const [activeTab, setActiveTab] = useState<
    "vault" | "chat" | "planner" | "mixer" | "profile" | "space" | "activity" | "calibrate" | "studio" | "soundboard"
  >("vault");
  const [activeSpace, setActiveSpace] = useState<StudySpace | null>(null);
  const [initialSubspace, setInitialSubspace] = useState<string | null>(null);
  const [initialWindowMode, setInitialWindowMode] = useState<"garden" | "rain">("garden");

  useEffect(() => {
    recordNavigation();
  }, [activeTab, activeSpace]);

  const [fluidAnimationEnabled, setFluidAnimationEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem("fluid_animation_enabled_v1");
    return saved !== null ? saved === "true" : true;
  });

  const [deepFocusEnabled, setDeepFocusEnabled] = useState<boolean>(false);

  const [visitorName, setVisitorName] = useState<string>(() => {
    return localStorage.getItem("sukoon_visitor_name_v1") || "";
  });

  const [activeMood, setActiveMood] = useState<MoodPreset | null>(() => {
    const savedId = localStorage.getItem("sukoon_arrival_mood_v1");
    if (!savedId) return null;
    return MOOD_PRESETS.find((m) => m.id === savedId) || null;
  });

  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [masterVolume, setMasterVolume] = useState<number>(75);
  const [lofiState, setLofiState] = useState<LofiEngineState>(() =>
    soundEngine.getLofiState()
  );

  const [breathingPattern, setBreathingPattern] = useState<string>(() => {
    return localStorage.getItem("sukoon_breathing_pattern") || "4-4-4";
  });

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isCanvasSubspaceActive, setIsCanvasSubspaceActive] = useState<boolean>(false);

  useEffect(() => {
    const unsubscribeLofi = soundEngine.subscribeLofi((nextState) => {
      setLofiState(nextState);
      setIsAudioPlaying(nextState.isPlaying);
    });

    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    const handlePatternChanged = () => {
      setBreathingPattern(localStorage.getItem("sukoon_breathing_pattern") || "4-4-4");
    };
    window.addEventListener("sukoon_breathing_pattern_changed", handlePatternChanged);

    return () => {
      unsubscribeLofi();
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("sukoon_breathing_pattern_changed", handlePatternChanged);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem("fluid_animation_enabled_v1", String(fluidAnimationEnabled));
  }, [fluidAnimationEnabled]);

  useEffect(() => {
    localStorage.setItem("sukoon_visitor_name_v1", visitorName);
  }, [visitorName]);

  // Apply saved mood theme tokens & Lo-Fi preview track on initial mount (without forcing autoplay before gesture)
  useEffect(() => {
    if (activeMood) {
      setManualOverrideState(activeMood.resonanceOverride);
      const root = document.documentElement;
      root.style.setProperty("--halo-glow-color", activeMood.glowRgba);
      root.style.setProperty("--bg-aura-color", activeMood.auraRgba);
      root.style.setProperty("--border-accent-glow", activeMood.borderRgba);
      soundEngine.previewLofiCategory(activeMood.lofiCategory);
    } else {
      soundEngine.previewLofiCategory("focus");
    }
  }, []);

  const [mixer, setMixer] = useState<SoundMixer>({
    beats: 0,
    rain: 0,
    fire: 0,
    coffee: 0,
    typing: 0,
    wind: 0,
  });

  const [notification, setNotification] = useState<string | null>(null);

  const triggerNotification = (message: string) => {
    setNotification(message);
    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  // Smoothly apply a mood preset (morphs gradient/bokeh, sets resonance & starts/crossfades Lo-Fi music)
  const handleSelectMood = (mood: MoodPreset) => {
    const prevCategory = activeMood?.lofiCategory;
    setActiveMood(mood);
    localStorage.setItem("sukoon_arrival_mood_v1", mood.id);

    setManualOverrideState(mood.resonanceOverride);
    setBreathingPattern(mood.breathingPattern);
    localStorage.setItem("sukoon_breathing_pattern", mood.breathingPattern);

    const root = document.documentElement;
    root.style.setProperty("--halo-glow-color", mood.glowRgba);
    root.style.setProperty("--bg-aura-color", mood.auraRgba);
    root.style.setProperty("--border-accent-glow", mood.borderRgba);

    soundEngine.init();
    soundEngine.resume();
    soundEngine.setMasterVolume(masterVolume);
    soundEngine.setAmbientFoleyOverlay(lofiState.ambientOverlay);
    soundEngine.playLofiForCategory(mood.lofiCategory, {
      crossfadeSec: 2.5,
      forceNew: prevCategory === mood.lofiCategory && isAudioPlaying,
    });
    setIsAudioPlaying(true);
  };

  const handleToggleAudio = () => {
    if (isAudioPlaying) {
      soundEngine.pauseLofi();
      setIsAudioPlaying(false);
    } else {
      const targetCategory = activeMood?.lofiCategory || "focus";
      soundEngine.init();
      soundEngine.resume();
      soundEngine.setMasterVolume(masterVolume);
      soundEngine.setAmbientFoleyOverlay(lofiState.ambientOverlay);
      soundEngine.playLofiForCategory(targetCategory, {
        crossfadeSec: 2.5,
        resumeIfSame: true,
      });
      setIsAudioPlaying(true);
    }
  };

  const handleChangeMasterVolume = (val: number) => {
    setMasterVolume(val);
    soundEngine.setMasterVolume(val);
    if (!isAudioPlaying && val > 0) {
      const targetCategory = activeMood?.lofiCategory || "focus";
      soundEngine.init();
      soundEngine.resume();
      soundEngine.setAmbientFoleyOverlay(lofiState.ambientOverlay);
      soundEngine.playLofiForCategory(targetCategory, {
        crossfadeSec: 2.5,
        resumeIfSame: true,
      });
      setIsAudioPlaying(true);
    }
  };

  const handleSkipLofiTrack = () => {
    soundEngine.init();
    soundEngine.resume();
    soundEngine.setMasterVolume(masterVolume);
    soundEngine.skipLofiTrack(2.5);
    setIsAudioPlaying(true);
  };

  const handleSelectEqPreset = (preset: LofiEqPreset) => {
    soundEngine.setLofiEqPreset(preset);
  };

  const handleChangeAmbientOverlay = (val: number) => {
    soundEngine.setAmbientFoleyOverlay(val);
  };

  const handleCompleteSession = (minutes: number, notes?: string) => {
    if (!activeSpace) return;

    const newSession: FocusSession = {
      id: Date.now().toString(),
      spaceId: activeSpace.id,
      spaceName: activeSpace.name,
      durationMinutes: minutes,
      date: new Date().toISOString(),
      completed: true,
      notes: notes?.trim() || undefined,
    };

    const saved = localStorage.getItem("chill_zone_history_v1");
    let list: FocusSession[] = [];
    if (saved) {
      try {
        list = JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    list.push(newSession);
    localStorage.setItem("chill_zone_history_v1", JSON.stringify(list));

    const noteSnippet = notes?.trim() ? " Reflection saved." : "";
    triggerNotification(`Saved +${minutes} focus minutes in ${activeSpace.name}.${noteSnippet}`);
  };

  const handleEnterSpaceWithMixer = (spaceId: "lofi" | "library" | "ghibli", initialMixer: SoundMixer) => {
    setInitialSubspace(null);
    const selected = STUDY_SPACES.find((s) => s.id === spaceId) || STUDY_SPACES[0];
    setActiveSpace(selected);
    setMixer(initialMixer);
    setActiveTab("space");

    soundEngine.init();
    soundEngine.resume();
    soundEngine.setMasterVolume(masterVolume);
    soundEngine.crossFadeTo(initialMixer as unknown as Record<string, number>, 1.2);
    setIsAudioPlaying(true);
  };

  const handleEnterSpace = (
    space: StudySpace,
    subspaceOverride: string | null = null,
    windowModeOverride: "garden" | "rain" = "garden"
  ) => {
    setInitialSubspace(subspaceOverride);
    setInitialWindowMode(windowModeOverride);
    setActiveSpace(space);
    setActiveTab("space");

    let startingMixer: SoundMixer;
    if (space.id === "lofi") {
      startingMixer = { beats: 65, rain: 35, fire: 0, coffee: 10, typing: 20, wind: 15 };
    } else if (space.id === "library") {
      startingMixer = { beats: 20, rain: 15, fire: 70, coffee: 5, typing: 45, wind: 15 };
    } else {
      startingMixer = { beats: 25, rain: 30, fire: 0, coffee: 15, typing: 0, wind: 70 };
    }

    setMixer(startingMixer);
    soundEngine.init();
    soundEngine.resume();
    soundEngine.setMasterVolume(masterVolume);
    soundEngine.crossFadeTo(startingMixer as unknown as Record<string, number>, 1.2);
    setIsAudioPlaying(true);
  };

  const handleEnterSpaceById = (spaceId: "lofi" | "library" | "ghibli") => {
    const found = STUDY_SPACES.find((s) => s.id === spaceId);
    if (found) handleEnterSpace(found, null);
  };

  const handleEnterSpaceWithSubspace = (
    spaceId: "lofi" | "library" | "ghibli",
    subspaceId:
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
      | "window",
    windowModeHint?: "garden" | "rain"
  ) => {
    const found = STUDY_SPACES.find((s) => s.id === spaceId);
    if (found) {
      handleEnterSpace(found, subspaceId, windowModeHint || activeMood?.recommendedWindowMode || "garden");
    }
  };

  const meshPrimary = activeMood?.meshPrimary || "rgba(6, 182, 212, 0.14)";
  const meshSecondary = activeMood?.meshSecondary || "rgba(168, 85, 247, 0.13)";

  return (
    <div
      className={`relative isolate min-h-[100dvh] flex flex-col justify-between overflow-x-clip bg-[#06070b] text-[#e5e1e4] font-sans antialiased pb-[max(1rem,env(safe-area-inset-bottom))] transition-colors duration-700 ${
        deepFocusEnabled ? "bg-[#040508]" : ""
      }`}
    >
      {/* Multi-Layered Reactive Mesh Gradient Backdrop */}
      <div className="fixed inset-0 -z-20 pointer-events-none overflow-hidden">
        <div
          className="absolute -top-1/4 -left-1/4 w-[70vw] h-[70vw] rounded-full blur-[130px] transition-colors duration-1000"
          style={{ background: meshPrimary }}
        />
        <div
          className="absolute -bottom-1/4 -right-1/4 w-[65vw] h-[65vw] rounded-full blur-[140px] transition-colors duration-1000"
          style={{ background: meshSecondary }}
        />
      </div>

      {/* Optimized 3D Bokeh & Frosted Glass Background Canvas */}
      <ThreeDBackground
        mousePos={mousePos}
        fluidAnimationEnabled={fluidAnimationEnabled}
        moodBokehRgb={activeMood?.bokehRgb || [6, 182, 212]}
        paused={isCanvasSubspaceActive}
      />

      {/* Subtle Viewport Breathing Sync Horizon Line */}
      <motion.div
        animate={
          fluidAnimationEnabled
            ? {
                opacity: [0.25, 0.8, 0.8, 0.25, 0.25],
              }
            : { opacity: 0.4 }
        }
        transition={
          fluidAnimationEnabled
            ? {
                duration: breathingPattern === "4-7-8" ? 19 : breathingPattern === "5-5" ? 10 : 16,
                times:
                  breathingPattern === "4-7-8"
                    ? [0, 0.21, 0.58, 1, 1]
                    : breathingPattern === "5-5"
                    ? [0, 0.5, 0.5, 1, 1]
                    : [0, 0.25, 0.5, 0.75, 1],
                repeat: Infinity,
                ease: "easeInOut",
              }
            : undefined
        }
        className="fixed top-0 left-0 right-0 h-[2px] bg-rgb-aura z-50 pointer-events-none"
      />

      {/* Main Container Wrapper */}
      <div
        className={`relative z-10 w-full mx-auto pt-[env(safe-area-inset-top)] flex-1 flex flex-col justify-between gap-3 ${
          activeTab === "space" || activeTab === "chat" || activeTab === "vault"
            ? "max-w-none px-0"
            : "max-w-7xl px-3 sm:px-4 md:px-8"
        }`}
      >
        {/* Streamlined 3-Zone Header */}
        {!deepFocusEnabled ? (
          <MinimalHeader
            visitorName={visitorName}
            onChangeVisitorName={setVisitorName}
            activeTab={activeTab}
            onSelectTab={(tab) => {
              setActiveSpace(null);
              setActiveTab(tab);
            }}
            onNavigateHome={() => {
              setActiveSpace(null);
              setActiveTab("vault");
            }}
            onOpenSpatialStudio={() => {
              setActiveSpace(null);
              setActiveTab("studio");
            }}
            fluidAnimationEnabled={fluidAnimationEnabled}
            onToggleFluidAnimation={setFluidAnimationEnabled}
            onSelectSpace={handleEnterSpaceById}
            onSelectSpaceWithSubspace={(spaceId, subspaceId) =>
              handleEnterSpaceWithSubspace(spaceId, subspaceId as any)
            }
            isAudioPlaying={isAudioPlaying}
            onToggleAudio={handleToggleAudio}
            onSelectSoundRecipe={(recipeMix) => {
              const nextMixer: SoundMixer = {
                beats: recipeMix.beats ?? 0,
                rain: recipeMix.rain ?? 0,
                fire: recipeMix.fire ?? 0,
                coffee: recipeMix.coffee ?? 0,
                typing: recipeMix.typing ?? 0,
                wind: recipeMix.wind ?? 0,
              };
              setMixer(nextMixer);
              soundEngine.init();
              soundEngine.resume();
              soundEngine.setMasterVolume(masterVolume);
              soundEngine.crossFadeTo(nextMixer as unknown as Record<string, number>, 1.2);
              setIsAudioPlaying(true);
            }}
            activeMoodLabel={activeMood?.label}
            isFixedTop={activeTab === "space" || activeTab === "chat" || activeTab === "calibrate"}
          />
        ) : (
          <div className="flex items-center justify-center py-2 px-5 bg-black/80 border border-emerald-500/30 rounded-full text-xs text-emerald-300 font-medium mx-auto backdrop-blur-2xl">
            Deep Focus Active
          </div>
        )}

        {/* Floating Notification Toast */}
        <AnimatePresence>
          {notification && (
            <motion.div
              initial={{ opacity: 0, y: -24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.96 }}
              className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-5 py-3 bg-black/90 border border-emerald-500/30 text-xs text-white rounded-2xl flex items-center gap-3 shadow-2xl backdrop-blur-xl"
            >
              <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>{notification}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content Router */}
        <main
          className={`flex-1 flex flex-col justify-start md:justify-center ${
            activeTab === "vault" ? "pb-24" : ""
          }`}
        >
          <Suspense fallback={<ObsidianRouteFallback />}>
          <AnimatePresence mode="wait">
            {activeTab === "vault" && (
              <motion.div
                key="vault-screen"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 1.03, filter: "blur(6px)" }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-3 w-full flex flex-col items-center justify-center py-0"
              >
                <HomepageHero
                  activeMood={activeMood}
                  onSelectMood={handleSelectMood}
                  isAudioPlaying={isAudioPlaying}
                  onToggleAudio={handleToggleAudio}
                  masterVolume={masterVolume}
                  onChangeMasterVolume={handleChangeMasterVolume}
                  currentTrack={lofiState.currentTrack}
                  eqPreset={lofiState.eqPreset}
                  onSelectEqPreset={handleSelectEqPreset}
                  ambientOverlay={lofiState.ambientOverlay}
                  onChangeAmbientOverlay={handleChangeAmbientOverlay}
                  onSkipTrack={handleSkipLofiTrack}
                  visitorName={visitorName}
                  onOpenRecommendedSpace={handleEnterSpaceById}
                  onOpenRecommendedSubspace={handleEnterSpaceWithSubspace}
                  onOpenTab={(tab) => {
                    setActiveSpace(null);
                    setInitialSubspace(null);
                    setActiveTab(tab);
                  }}
                  fluidAnimationEnabled={fluidAnimationEnabled}
                />

                <HorizontalSpacesGrid
                  spaces={STUDY_SPACES}
                  onEnterSpace={(s) => handleEnterSpace(s, null)}
                  activeMood={activeMood}
                  fluidAnimationEnabled={fluidAnimationEnabled}
                />
              </motion.div>
            )}

            {/* Portal Zoom Transition into Active Space */}
            {activeTab === "space" && activeSpace && (
              <motion.div
                key={`active-space-${activeSpace.id}`}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <SpaceViewer
                  space={activeSpace}
                  mixer={mixer}
                  onUpdateMixer={setMixer}
                  onExit={() => {
                    setIsCanvasSubspaceActive(false);
                    soundEngine.suspend();
                    setIsAudioPlaying(false);
                    setActiveSpace(null);
                    setInitialSubspace(null);
                    setInitialWindowMode("garden");
                    setActiveTab("vault");
                    setDeepFocusEnabled(false);
                  }}
                  onLogMinutes={handleCompleteSession}
                  fluidAnimationEnabled={fluidAnimationEnabled}
                  onToggleFluidAnimation={setFluidAnimationEnabled}
                  deepFocusEnabled={deepFocusEnabled}
                  onToggleDeepFocus={setDeepFocusEnabled}
                  initialSubspace={initialSubspace}
                  initialWindowMode={initialWindowMode}
                  visitorName={visitorName}
                  breathingPatternOverride={breathingPattern}
                  onFullBleedChange={setIsCanvasSubspaceActive}
                />
              </motion.div>
            )}

            {activeTab === "calibrate" && (
              <motion.div
                key="calibrate-tab"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="max-w-7xl mx-auto w-full"
              >
                <AuraResonanceLab
                  onNavigateToSpace={(spaceId) => {
                    if (spaceId === "talk") setActiveTab("chat");
                    else if (spaceId === "ambiance") setActiveTab("mixer");
                    else if (spaceId === "focus") handleEnterSpace(STUDY_SPACES[0]);
                    else if (spaceId === "vault") setActiveTab("vault");
                    else if (spaceId === "studio") setActiveTab("studio");
                  }}
                />
              </motion.div>
            )}

            {activeTab === "studio" && (
              <motion.div
                key="studio-tab"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="max-w-7xl mx-auto w-full"
              >
                <SpatialEnvironmentStudio
                  onExit={() => {
                    setActiveSpace(null);
                    setActiveTab("vault");
                  }}
                />
              </motion.div>
            )}

            {activeTab === "chat" && (
              <motion.div
                key="chat-tab"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="w-full pt-16"
              >
                <AIChatSubspace
                  onExitSubspace={() => setActiveTab("vault")}
                  exitLabel="Sanctuary"
                  showFloatingBackButton={true}
                  hasMobileBottomDock={false}
                />
              </motion.div>
            )}

            {activeTab === "planner" && (
              <motion.div
                key="planner-tab"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="max-w-xl mx-auto w-full"
              >
                <AssistantPlanner onEnterSpaceWithMixer={handleEnterSpaceWithMixer} />
              </motion.div>
            )}

            {activeTab === "mixer" && (
              <motion.div
                key="mixer-tab"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="max-w-4xl mx-auto w-full"
              >
                <SoundscapeMixer
                  mixer={mixer}
                  onChangeMixer={setMixer}
                  fluidAnimationEnabled={fluidAnimationEnabled}
                  onToggleFluidAnimation={setFluidAnimationEnabled}
                />
              </motion.div>
            )}

            {activeTab === "soundboard" && (
              <motion.div
                key="soundboard-tab"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="max-w-6xl mx-auto w-full"
              >
                <ProceduralAcousticsSoundboard
                  onClose={() => {
                    setActiveSpace(null);
                    setActiveTab("vault");
                  }}
                />
              </motion.div>
            )}

            {activeTab === "activity" && (
              <motion.div
                key="activity-tab"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="max-w-7xl mx-auto w-full"
              >
                <ActivityDashboard />
              </motion.div>
            )}

            {activeTab === "profile" && (
              <motion.div
                key="profile-tab"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="max-w-3xl mx-auto w-full"
              >
                <StatsDashboard />
              </motion.div>
            )}
          </AnimatePresence>
          </Suspense>
        </main>
      </div>
    </div>
  );
}
