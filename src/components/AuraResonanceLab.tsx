import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  Activity, 
  Moon, 
  Radio, 
  ShieldCheck, 
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  Compass,
  CheckCircle2,
  Waves,
  Eye,
  Volume2,
  VolumeX,
  Crosshair,
  Star,
  Sparkle,
  Flame,
  Wind,
  RotateCcw,
  Zap,
  Sliders
} from "lucide-react";
import { soundEngine } from "../lib/soundEngine";
import { useResonance } from "../context/ResonanceContext";
import AuraAudioPlayer from "./AuraAudioPlayer";
import CelestialCalibrationCanvas, { CalibrationMode } from "./CelestialCalibrationCanvas";
import AuraCuratorHost from "./AuraCuratorHost";
import AuraResonanceReport from "./AuraResonanceReport";
import { 
  DiagnosticProfile, 
  DIAGNOSTIC_PROFILES, 
  getSavedDailyProfile, 
  TelemetrySample,
  analyzeTelemetrySamples
} from "../lib/BehavioralTelemetry";

export interface AuraResonanceLabProps {
  onNavigateToSpace?: (spaceId: "talk" | "ambiance" | "focus" | "vault" | "studio") => void;
  className?: string;
}

export default function AuraResonanceLab({
  onNavigateToSpace,
  className = ""
}: AuraResonanceLabProps) {
  const { triggerSanctuaryPulse, recordNavigation } = useResonance();

  // Active calibration mode: 1. Orb Dissolve, 2. Luminous Connection, 3. Rhythm Balance
  const [activeMode, setActiveMode] = useState<CalibrationMode>("orb-dissolve");

  // Subspace view tab: "calibration-lab" or "sanctuary-host"
  const [viewTab, setViewTab] = useState<"calibration-lab" | "sanctuary-host">("calibration-lab");

  // Post-Session Daily Resonance Report Modal State
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);
  const [activeReportProfile, setActiveReportProfile] = useState<DiagnosticProfile | null>(null);

  // Behavioral Diagnostics Kinetic Telemetry Collector
  const telemetrySamplesRef = useRef<TelemetrySample[]>([]);
  const clickTimestamps = useRef<number[]>([]);
  const [cps, setCps] = useState<number>(0);
  const [isHighEnergy, setIsHighEnergy] = useState<boolean>(false);
  const lastMousePos = useRef<{ x: number; y: number; time: number }>({ x: 0, y: 0, time: Date.now() });

  // Load any existing saved 24H Profile
  useEffect(() => {
    const saved = getSavedDailyProfile();
    if (saved) {
      setActiveReportProfile(saved);
    }
  }, []);

  // Kinetic Telemetry Recorder
  const registerInteraction = (e?: React.MouseEvent) => {
    const now = Date.now();
    const dt = Math.max(1, (now - lastMousePos.current.time) / 1000);
    let velocity = 150;
    let jitter = 0.25;

    if (e) {
      const dx = e.clientX - lastMousePos.current.x;
      const dy = e.clientY - lastMousePos.current.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      velocity = Math.min(1200, dist / dt);
      jitter = Math.min(1, Math.abs(Math.atan2(dy, dx)) / Math.PI);
      lastMousePos.current = { x: e.clientX, y: e.clientY, time: now };
    }

    clickTimestamps.current.push(now);
    clickTimestamps.current = clickTimestamps.current.filter(t => now - t <= 1500);

    const calculatedCps = Math.round((clickTimestamps.current.length / 1.5) * 10) / 10;
    setCps(calculatedCps);
    setIsHighEnergy(calculatedCps >= 2.5);

    telemetrySamplesRef.current.push({
      velocity,
      jitter,
      clickLatency: 1500 / Math.max(1, clickTimestamps.current.length),
      cps: calculatedCps,
      touchPressure: isHighEnergy ? 0.85 : 0.45,
      rhythmContinuity: isHighEnergy ? 65 : 92,
      timestamp: now
    });
  };

  const handleCalibrationComplete = (score: number) => {
    const profile = analyzeTelemetrySamples(telemetrySamplesRef.current);
    setActiveReportProfile(profile);
    setIsReportModalOpen(true);
    triggerSanctuaryPulse(profile.primaryColor);
    soundEngine.playHaloChime();
  };

  return (
    <div 
      onClick={registerInteraction}
      className={`w-full space-y-6 sm:space-y-8 px-2 sm:px-6 pt-28 pb-12 max-w-7xl mx-auto select-none relative overflow-x-hidden ${className}`}
    >
      {/* Unified Top-Left Return Pill -> Homepage Resonance Orb */}
      {onNavigateToSpace && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            soundEngine.playMechanicalClick("soft");
            onNavigateToSpace("vault");
          }}
          className="fixed top-[68px] left-3 z-40 bg-[#0B0E17]/80 backdrop-blur-md border border-white/10 rounded-full px-3 py-1.5 min-h-[36px] text-xs font-medium text-white/90 hover:text-white flex items-center gap-1.5 shadow-lg cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Sanctuary</span>
        </button>
      )}
      
      {/* ========================================================================= */}
      {/* 1. TOP HEADER WITH REFLECTING SPACE GLASSMORPHISM                         */}
      {/* ========================================================================= */}
      <div className="p-5 sm:p-8 rounded-[32px] sm:rounded-[36px] backdrop-blur-3xl bg-black/80 border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.9)] relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-5 sm:gap-6">
        
        {/* Dynamic ambient color light field */}
        <div 
          className="absolute top-0 right-1/4 w-96 h-36 rounded-full blur-[100px] pointer-events-none opacity-25 transition-all duration-700"
          style={{ background: activeReportProfile ? activeReportProfile.primaryColor : "#8b5cf6" }}
        />

        <div className="space-y-2 max-w-xl z-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-gradient-to-r from-purple-500/20 via-indigo-500/20 to-cyan-500/20 border border-purple-400/40 text-[9px] font-mono font-bold text-purple-300 uppercase tracking-widest flex items-center gap-1.5 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-purple-300 animate-spin" style={{ animationDuration: "12s" }} />
              AURA RESONANCE LAB • PRIMARY 432HZ ENGINE
            </span>
            <span className="text-[10px] font-mono text-stone-400">
              MOBILE-TOUCH OPTIMIZED
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white uppercase tracking-tight">
            Aura Resonance Laboratory
          </h1>

          <p className="text-xs sm:text-sm text-stone-300 font-light leading-relaxed">
            Targeted neuro-acoustic calibration disciplines. Select a frequency protocol from the left sidebar to dissolve agitation, dispel brain fog, or steady racing thoughts.
          </p>
        </div>

        {/* 24-Hour Profile Badge & Subspace Navigation */}
        <div className="w-full md:w-auto p-3.5 sm:p-4 rounded-3xl bg-black/70 border border-white/10 backdrop-blur-md space-y-3 z-10 flex flex-col items-start md:items-end">
          
          <div className="flex flex-wrap items-center gap-3">
            {activeReportProfile && (
              <div 
                onClick={() => setIsReportModalOpen(true)}
                className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 cursor-pointer transition-all min-h-[44px]"
              >
                <div 
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs shadow-md"
                  style={{ background: activeReportProfile.primaryColor }}
                >
                  {activeReportProfile.badgeEmoji}
                </div>
                <div className="text-left">
                  <span className="text-[7px] font-mono uppercase tracking-wider text-amber-300 block">
                    24H AURA
                  </span>
                  <span className="text-[11px] font-bold text-white">
                    {activeReportProfile.name}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Subspace Mode Tabs */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => {
                soundEngine.playScribeTick();
                setViewTab("calibration-lab");
              }}
              className={`flex-1 sm:flex-none px-3.5 py-2 rounded-full text-xs font-mono transition-all cursor-pointer min-h-[44px] flex items-center justify-center ${
                viewTab === "calibration-lab"
                  ? "bg-white/20 text-white font-bold border border-white/30"
                  : "bg-white/5 text-stone-400 hover:text-white"
              }`}
            >
              3 Calibration Modes
            </button>

            <button
              onClick={() => {
                soundEngine.playHaloChime();
                setViewTab("sanctuary-host");
              }}
              className={`flex-1 sm:flex-none px-3.5 py-2 rounded-full text-xs font-mono transition-all cursor-pointer flex items-center justify-center gap-1.5 min-h-[44px] ${
                viewTab === "sanctuary-host"
                  ? "bg-purple-500/30 text-purple-200 font-bold border border-purple-400/50 shadow-[0_0_20px_rgba(168,85,247,0.3)]"
                  : "bg-white/5 text-stone-400 hover:text-white"
              }`}
            >
              <Moon className="w-3.5 h-3.5 text-purple-300" />
              <span>Sanctuary Host</span>
            </button>
          </div>

        </div>

      </div>

      {/* ========================================================================= */}
      {/* 2. DEDICATED PRIMARY AURA AUDIO ENGINE DOCKED INSIDE AURA LAB             */}
      {/* ========================================================================= */}
      <div className="w-full">
        <AuraAudioPlayer
          videoId="wltaygS3ROU"
          initialStartTime={1079}
          autoPlay={true}
        />
      </div>

      {/* ========================================================================= */}
      {/* 3. DYNAMIC WORKSPACE: 3-CARD SIDEBAR + ACTIVE STAGE                        */}
      {/* ========================================================================= */}
      {viewTab === "sanctuary-host" ? (
        <AuraCuratorHost
          onStart1MinCheckin={() => setViewTab("calibration-lab")}
          onEnterCelestialVault={() => setViewTab("calibration-lab")}
          onNavigateToSpace={onNavigateToSpace}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          
          {/* ===================================================================== */}
          {/* LEFT SIDEBAR: 3 RESTORED CALIBRATION MODE CARDS                       */}
          {/* ===================================================================== */}
          <div className="lg:col-span-4 space-y-3 sm:space-y-4">
            
            {/* Card 1: 🔮 ORB DISSOLVE (432Hz • For Agitation & Survival) */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                soundEngine.playScribeTick();
                soundEngine.playBubblePopASMR(1.0);
                setActiveMode("orb-dissolve");
                triggerSanctuaryPulse("#06b6d4");
              }}
              className={`p-4 sm:p-6 rounded-3xl transition-all duration-300 cursor-pointer relative overflow-hidden backdrop-blur-3xl min-h-[44px] ${
                activeMode === "orb-dissolve"
                  ? "bg-black/85 border-2 border-cyan-400 shadow-[0_0_35px_rgba(6,182,212,0.4)]"
                  : "bg-black/60 hover:bg-black/75 border border-white/10"
              }`}
            >
              <div className="flex items-start gap-3.5 sm:gap-4">
                <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center text-xl sm:text-2xl shrink-0 shadow-lg ${
                  activeMode === "orb-dissolve"
                    ? "bg-cyan-500/25 border border-cyan-300 text-cyan-200"
                    : "bg-white/5 border border-white/10 text-stone-400"
                }`}>
                  🔮
                </div>

                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[8px] font-mono font-bold uppercase tracking-wider text-cyan-300 px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-500/30">
                      432Hz • FOR AGITATION
                    </span>
                    {activeMode === "orb-dissolve" && (
                      <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                    )}
                  </div>

                  <h3 className="text-sm sm:text-base font-bold text-white uppercase tracking-tight">
                    1. Orb Dissolve
                  </h3>

                  <p className="text-xs text-stone-300 font-light leading-relaxed">
                    3D Spherical Color-Match Bubble Burst. 360° touch/drag to pop active color clusters.
                  </p>

                  <div className="flex items-center gap-2 pt-1.5 text-[9px] font-mono text-cyan-300">
                    <Crosshair className="w-3 h-3" />
                    <span>360° Touch Orbit • ASMR Acoustic Pops</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Card 2: ✨ LUMINOUS CONNECTION (528Hz • For Brain Fog & Fatigue) */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                soundEngine.playScribeTick();
                soundEngine.playHaloChime();
                setActiveMode("luminous-connection");
                triggerSanctuaryPulse("#818cf8");
              }}
              className={`p-4 sm:p-6 rounded-3xl transition-all duration-300 cursor-pointer relative overflow-hidden backdrop-blur-3xl min-h-[44px] ${
                activeMode === "luminous-connection"
                  ? "bg-black/85 border-2 border-purple-400 shadow-[0_0_35px_rgba(168,85,247,0.4)]"
                  : "bg-black/60 hover:bg-black/75 border border-white/10"
              }`}
            >
              <div className="flex items-start gap-3.5 sm:gap-4">
                <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center text-xl sm:text-2xl shrink-0 shadow-lg ${
                  activeMode === "luminous-connection"
                    ? "bg-purple-500/25 border border-purple-300 text-purple-200"
                    : "bg-white/5 border border-white/10 text-stone-400"
                }`}>
                  ✨
                </div>

                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[8px] font-mono font-bold uppercase tracking-wider text-purple-300 px-2 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/30">
                      528Hz • BRAIN FOG & FATIGUE
                    </span>
                    {activeMode === "luminous-connection" && (
                      <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping" />
                    )}
                  </div>

                  <h3 className="text-sm sm:text-base font-bold text-white uppercase tracking-tight">
                    2. Luminous Connection
                  </h3>

                  <p className="text-xs text-stone-300 font-light leading-relaxed">
                    Constellation Node Linking in sequential order: [1: Alpha Cygnus] ➔ [2: Vega] ➔ [3: Polaris] ➔ [4: Sirius].
                  </p>

                  <div className="flex items-center gap-2 pt-1.5 text-[9px] font-mono text-purple-300">
                    <Star className="w-3 h-3" />
                    <span>Touch Hitboxes (44px) • Solfeggio Chimes</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Card 3: 🌀 RHYTHM BALANCE (417Hz • For Overthinking & Speed) */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                soundEngine.playScribeTick();
                soundEngine.playAuraHarmonic("neutral", 0.6);
                setActiveMode("rhythm-balance");
                triggerSanctuaryPulse("#fbbf24");
              }}
              className={`p-4 sm:p-6 rounded-3xl transition-all duration-300 cursor-pointer relative overflow-hidden backdrop-blur-3xl min-h-[44px] ${
                activeMode === "rhythm-balance"
                  ? "bg-black/85 border-2 border-amber-400 shadow-[0_0_35px_rgba(251,191,36,0.4)]"
                  : "bg-black/60 hover:bg-black/75 border border-white/10"
              }`}
            >
              <div className="flex items-start gap-3.5 sm:gap-4">
                <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center text-xl sm:text-2xl shrink-0 shadow-lg ${
                  activeMode === "rhythm-balance"
                    ? "bg-amber-500/25 border border-amber-300 text-amber-200"
                    : "bg-white/5 border border-white/10 text-stone-400"
                }`}>
                  🌀
                </div>

                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[8px] font-mono font-bold uppercase tracking-wider text-amber-300 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30">
                      417Hz • OVERTHINKING & SPEED
                    </span>
                    {activeMode === "rhythm-balance" && (
                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                    )}
                  </div>

                  <h3 className="text-sm sm:text-base font-bold text-white uppercase tracking-tight">
                    3. Rhythm Balance
                  </h3>

                  <p className="text-xs text-stone-300 font-light leading-relaxed">
                    Interactive "Press & Hold Ring" pulsing with 4-4-4-4 box breathing and subtle touch haptics.
                  </p>

                  <div className="flex items-center gap-2 pt-1.5 text-[9px] font-mono text-amber-300">
                    <Wind className="w-3 h-3" />
                    <span>4-4-4-4 Box Breath • Tactile Haptics</span>
                  </div>
                </div>
              </div>
            </motion.div>

          </div>

          {/* ===================================================================== */}
          {/* RIGHT MAIN STAGE: SELECTED CALIBRATION DISCIPLINE CANVAS              */}
          {/* ===================================================================== */}
          <div className="lg:col-span-8 w-full overflow-hidden">
            <CelestialCalibrationCanvas
              activeMode={activeMode}
              onCalibrationComplete={handleCalibrationComplete}
            />
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. POST-SESSION DAILY RESONANCE REPORT POPUP MODAL                        */}
      {/* ========================================================================= */}
      {activeReportProfile && (
        <AuraResonanceReport
          isOpen={isReportModalOpen}
          onClose={() => setIsReportModalOpen(false)}
          profile={activeReportProfile}
          onEnterCelestialVault={() => {
            setIsReportModalOpen(false);
            setViewTab("calibration-lab");
          }}
          onNavigateToSpace={onNavigateToSpace}
        />
      )}

    </div>
  );
}
