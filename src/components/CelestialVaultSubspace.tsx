import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  Play, 
  RotateCcw, 
  Volume2, 
  VolumeX,
  Activity, 
  Moon, 
  CheckCircle2, 
  Radio, 
  ArrowLeft,
  Flame,
  Zap,
  Compass,
  Star,
  Sparkle,
  Waves,
  Eye,
  Crosshair
} from "lucide-react";
import { soundEngine } from "../lib/soundEngine";
import { useResonance } from "../context/ResonanceContext";
import AuraAudioPlayer from "./AuraAudioPlayer";
import AuraShaderCanvas, { AuraShaderPreset } from "./AuraShaderCanvas";
import Aura3DBubbleGame from "./Aura3DBubbleGame";
import { 
  TelemetrySample, 
  DiagnosticProfile, 
  analyzeTelemetrySamples 
} from "../lib/BehavioralTelemetry";

export type VaultGameDiscipline = "3d-orb-burst" | "luminous-connection" | "rhythm-balance";

export interface StarObject {
  id: number;
  x: number; // %
  y: number; // %
  size: number; // px
  shimmer: boolean;
  color: string;
  delay: number;
}

export interface ConstellationNode {
  id: number;
  sequenceIndex: number;
  name: string;
  starType: string;
  connected: boolean;
}

export interface CelestialVaultSubspaceProps {
  onExitVault?: () => void;
  onCalibrationComplete?: (profile: DiagnosticProfile) => void;
  className?: string;
  initialPreset?: AuraShaderPreset;
}

export default function CelestialVaultSubspace({
  onExitVault,
  onCalibrationComplete,
  className = "",
  initialPreset = "celestial-vault",
}: CelestialVaultSubspaceProps) {
  const { triggerSanctuaryPulse, recordNavigation } = useResonance();

  // Active 3D Shader Preset
  const [activeShaderPreset, setActiveShaderPreset] = useState<AuraShaderPreset>(initialPreset);

  // Active game discipline inside the Celestial Vault
  const [activeGame, setActiveGame] = useState<VaultGameDiscipline>("3d-orb-burst");
  const [isSessionActive, setIsSessionActive] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);

  // 432Hz Solfeggio Universal State
  const [is432HzActive, setIs432HzActive] = useState<boolean>(false);

  // Dynamic Speed & Color Feedback Tracker (CPS)
  const clickTimestamps = useRef<number[]>([]);
  const [cps, setCps] = useState<number>(0);
  const [isHighEnergy, setIsHighEnergy] = useState<boolean>(false);

  // Behavioral Telemetry Collector
  const telemetrySamplesRef = useRef<TelemetrySample[]>([]);
  const lastInteractionRef = useRef<{ x: number; y: number; time: number }>({ x: 0, y: 0, time: Date.now() });

  // Record kinetic telemetry sample on interactions
  const registerInteraction = (e?: React.MouseEvent) => {
    const now = Date.now();
    const dt = Math.max(1, (now - lastInteractionRef.current.time) / 1000);
    
    let velocity = 150;
    let jitter = 0.25;

    if (e) {
      const dx = e.clientX - lastInteractionRef.current.x;
      const dy = e.clientY - lastInteractionRef.current.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      velocity = Math.min(1200, dist / dt);
      jitter = Math.min(1, Math.abs(Math.atan2(dy, dx)) / Math.PI);
      lastInteractionRef.current = { x: e.clientX, y: e.clientY, time: now };
    }

    clickTimestamps.current.push(now);
    clickTimestamps.current = clickTimestamps.current.filter(t => now - t <= 1500);

    const calculatedCps = Math.round((clickTimestamps.current.length / 1.5) * 10) / 10;
    setCps(calculatedCps);
    setIsHighEnergy(calculatedCps >= 2.5);

    // Push sample for the AI Diagnostic engine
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

  const handleToggle432Hz = () => {
    const running = soundEngine.toggleSolfeggio432Hz();
    setIs432HzActive(running);
    triggerSanctuaryPulse(running ? "#8b5cf6" : "#38bdf8");
  };

  // =========================================================================
  // GAME 2: LUMINOUS CONNECTION (Strict Sequential Ordering & Anti-Overlap Grid)
  // [1: Alpha Cygnus] -> [2: Vega Apex] -> [3: Polaris] -> [4: Sirius Prime]
  // =========================================================================
  const INITIAL_CONSTELLATIONS: ConstellationNode[] = [
    { id: 1, sequenceIndex: 1, name: "Alpha Cygnus", starType: "Supergiant", connected: false },
    { id: 2, sequenceIndex: 2, name: "Vega Apex", starType: "Blue Luminary", connected: false },
    { id: 3, sequenceIndex: 3, name: "Polaris", starType: "North Anchor", connected: false },
    { id: 4, sequenceIndex: 4, name: "Sirius Prime", starType: "Binary Crown", connected: false },
  ];

  const [constellations, setConstellations] = useState<ConstellationNode[]>(INITIAL_CONSTELLATIONS);

  const handleConnectNode = (sequenceIndex: number, e: React.MouseEvent) => {
    e.stopPropagation();
    registerInteraction(e);
    
    // Check if previous nodes in sequence are connected
    const targetNode = constellations.find(n => n.sequenceIndex === sequenceIndex);
    if (!targetNode || targetNode.connected) return;

    soundEngine.playAuraHarmonic(isHighEnergy ? "positive" : "neutral", 0.65);
    setScore(prev => prev + (isHighEnergy ? 5 : 3));

    const updated = constellations.map(n => n.sequenceIndex === sequenceIndex ? { ...n, connected: true } : n);
    setConstellations(updated);

    if (updated.every(n => n.connected)) {
      soundEngine.playHaloChime();
      triggerSanctuaryPulse("#38bdf8");
      setTimeout(() => {
        setConstellations(INITIAL_CONSTELLATIONS);
      }, 900);
    }
  };

  // =========================================================
  // GAME 3: RHYTHM BALANCE (Celestial Acoustic Halo)
  // =========================================================
  const [isHoldingBreathRing, setIsHoldingBreathRing] = useState<boolean>(false);
  const [haloScale, setHaloScale] = useState<number>(1);

  useEffect(() => {
    let timer: any = null;
    if (activeGame === "rhythm-balance") {
      timer = setInterval(() => {
        if (isHoldingBreathRing) {
          setHaloScale(prev => Math.min(1.65, prev + 0.05));
          setScore(prev => prev + 1);
        } else {
          setHaloScale(prev => Math.max(0.9, prev - 0.04));
        }
      }, 100);
    }
    return () => clearInterval(timer);
  }, [activeGame, isHoldingBreathRing]);

  return (
    <div 
      onClick={registerInteraction}
      className={`w-full space-y-6 select-none relative ${className}`}
    >
      
      {/* ========================================================================= */}
      {/* 1. LUXURY SUBSPACE BRANDING & THREE.JS PRESET SWITCHER                    */}
      {/* ========================================================================= */}
      <div className="p-6 sm:p-8 rounded-[36px] backdrop-blur-3xl bg-black/80 border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.9)] relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6 z-20">
        
        {/* Ambient Top Glow */}
        <div className="absolute top-0 right-1/3 w-96 h-36 bg-gradient-to-r from-purple-500/15 via-amber-400/15 to-cyan-400/15 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center gap-4 z-10">
          
          {/* Logo: Glowing 3D Glassmorphic Starlight Orb (✨ 🌌) */}
          <motion.div 
            animate={{ rotate: [0, 8, -8, 0], scale: [1, 1.05, 1] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="w-16 h-16 rounded-3xl bg-gradient-to-br from-indigo-500/30 via-purple-500/30 to-amber-500/30 border border-white/25 flex items-center justify-center text-2xl shadow-[0_0_35px_rgba(168,85,247,0.4)] backdrop-blur-md"
          >
            ✨ 🌌
          </motion.div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-mono uppercase tracking-widest text-amber-300 font-bold px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30">
                RECALIBRATED NOSTALGIC SUBSPACE
              </span>
              <span className="text-[10px] font-mono text-stone-400">
                3D WEBGL ENGINE ACTIVE
              </span>
            </div>

            {/* Animated RGB Coloured Shimmer Title: [ THE CELESTIAL VAULT ] */}
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight uppercase animate-rgb-shift-text select-none">
              [ THE CELESTIAL VAULT ]
            </h1>

            <p className="text-xs sm:text-sm text-stone-300 font-light italic">
              "A quiet realm of stars, moons, and timeless resonance."
            </p>
          </div>
        </div>

        {/* Action Controls & Universal 432Hz Header Switch */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 z-10 w-full md:w-auto">
          
          {/* Universal 432Hz Audio Toggle matching Reflecting Space */}
          <button
            onClick={handleToggle432Hz}
            className={`px-4 py-2.5 rounded-full border text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg ${
              is432HzActive
                ? "bg-purple-500/30 border-purple-400/60 text-purple-200 shadow-[0_0_25px_rgba(168,85,247,0.4)]"
                : "bg-white/5 hover:bg-white/10 border-white/15 text-stone-300"
            }`}
          >
            {is432HzActive ? <Volume2 className="w-4 h-4 text-purple-300 animate-pulse" /> : <VolumeX className="w-4 h-4 text-stone-400" />}
            <span>432Hz {is432HzActive ? "ON" : "OFF"}</span>
          </button>

          {/* 3 Activity Presets */}
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-black/60 border border-white/10 backdrop-blur-md">
            <button
              onClick={() => {
                soundEngine.playScribeTick();
                setActiveShaderPreset("celestial-vault");
              }}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-mono transition-all cursor-pointer flex items-center gap-1.5 ${
                activeShaderPreset === "celestial-vault"
                  ? "bg-purple-500/30 border border-purple-400/50 text-purple-200 font-bold shadow-md"
                  : "text-stone-400 hover:text-white"
              }`}
            >
              <Moon className="w-3 h-3 text-amber-300" />
              <span>Celestial</span>
            </button>

            <button
              onClick={() => {
                soundEngine.playScribeTick();
                setActiveShaderPreset("verdant-tide");
              }}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-mono transition-all cursor-pointer flex items-center gap-1.5 ${
                activeShaderPreset === "verdant-tide"
                  ? "bg-teal-500/30 border border-teal-400/50 text-teal-200 font-bold shadow-md"
                  : "text-stone-400 hover:text-white"
              }`}
            >
              <Waves className="w-3 h-3 text-cyan-300" />
              <span>Verdant</span>
            </button>

            <button
              onClick={() => {
                soundEngine.playAuraHarmonic("positive", 0.6);
                setActiveShaderPreset("aethel-prism");
              }}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-mono transition-all cursor-pointer flex items-center gap-1.5 ${
                activeShaderPreset === "aethel-prism"
                  ? "bg-pink-500/30 border border-pink-400/50 text-pink-200 font-bold shadow-md"
                  : "text-stone-400 hover:text-white"
              }`}
            >
              <Sparkles className="w-3 h-3 text-pink-300" />
              <span>Aethel</span>
            </button>
          </div>

          {onExitVault && (
            <button
              onClick={() => {
                soundEngine.playScribeTick();
                onExitVault();
              }}
              className="px-4 py-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-stone-300 hover:text-white text-xs font-mono flex items-center gap-2 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Exit Vault</span>
            </button>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. DISCIPLINE SWITCHER PILLS                                              */}
      {/* ========================================================================= */}
      <div className="flex items-center justify-between p-2 rounded-2xl bg-black/60 border border-white/10 backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              soundEngine.playScribeTick();
              setActiveGame("3d-orb-burst");
            }}
            className={`px-4 py-2 rounded-xl text-xs font-mono transition-all cursor-pointer flex items-center gap-2 ${
              activeGame === "3d-orb-burst"
                ? "bg-cyan-500/30 border border-cyan-400/60 text-cyan-200 font-bold shadow-[0_0_20px_rgba(6,182,212,0.4)]"
                : "text-stone-400 hover:text-white"
            }`}
          >
            <Crosshair className="w-3.5 h-3.5" />
            <span>3D Orbital Bubbles (Color-Locked)</span>
          </button>

          <button
            onClick={() => {
              soundEngine.playScribeTick();
              setActiveGame("luminous-connection");
            }}
            className={`px-4 py-2 rounded-xl text-xs font-mono transition-all cursor-pointer flex items-center gap-2 ${
              activeGame === "luminous-connection"
                ? "bg-purple-500/30 border border-purple-400/60 text-purple-200 font-bold shadow-[0_0_20px_rgba(168,85,247,0.4)]"
                : "text-stone-400 hover:text-white"
            }`}
          >
            <Star className="w-3.5 h-3.5" />
            <span>Constellations (1➔2➔3➔4)</span>
          </button>

          <button
            onClick={() => {
              soundEngine.playScribeTick();
              setActiveGame("rhythm-balance");
            }}
            className={`px-4 py-2 rounded-xl text-xs font-mono transition-all cursor-pointer flex items-center gap-2 ${
              activeGame === "rhythm-balance"
                ? "bg-amber-500/30 border border-amber-400/60 text-amber-200 font-bold shadow-[0_0_20px_rgba(251,191,36,0.4)]"
                : "text-stone-400 hover:text-white"
            }`}
          >
            <Sparkle className="w-3.5 h-3.5" />
            <span>Acoustic Breath Halo</span>
          </button>
        </div>

        <span className="text-[10px] font-mono text-stone-400 px-3 hidden md:inline-block">
          No Timers • Calibrate Freely
        </span>
      </div>

      {/* ========================================================================= */}
      {/* 3. DISCIPLINE RENDERING: 3D ORBITAL BUBBLE BURST vs CONSTELLATIONS       */}
      {/* ========================================================================= */}
      {activeGame === "3d-orb-burst" && (
        <Aura3DBubbleGame
          onAllCleared={() => {
            const analyzedProfile = analyzeTelemetrySamples(telemetrySamplesRef.current);
            if (onCalibrationComplete) {
              onCalibrationComplete(analyzedProfile);
            }
          }}
        />
      )}

      {activeGame === "luminous-connection" && (
        <div className="relative w-full min-h-[520px] rounded-[36px] overflow-hidden border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.9)] bg-black">
          <div className="absolute inset-0 z-0">
            <AuraShaderCanvas
              preset={activeShaderPreset}
              cps={cps}
              onClickCanvas={(e) => registerInteraction(e as any)}
            />
          </div>

          <div className="relative z-10 w-full h-full min-h-[520px] p-6 sm:p-8 flex flex-col justify-between backdrop-blur-[2px] bg-black/30">
            <div className="text-center mb-6">
              <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-300 font-bold px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30">
                CONSTELLATION SEQUENCE PROTOCOL
              </span>
              <p className="text-xs text-stone-300 mt-1">
                Connect star nodes in strict harmonic order: <strong>[1: Alpha Cygnus] ➔ [2: Vega Apex] ➔ [3: Polaris] ➔ [4: Sirius Prime]</strong>
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 items-center justify-items-center relative z-10 my-auto">
              {constellations.map((node) => {
                const isNextInLine = !node.connected && (node.sequenceIndex === 1 || constellations.find(n => n.sequenceIndex === node.sequenceIndex - 1)?.connected);

                return (
                  <motion.button
                    key={node.id}
                    onClick={(e) => handleConnectNode(node.sequenceIndex, e)}
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.94 }}
                    className={`w-full max-w-[200px] p-5 rounded-3xl flex flex-col items-center justify-center text-center transition-all duration-300 cursor-pointer relative overflow-hidden backdrop-blur-xl ${
                      node.connected
                        ? "bg-cyan-500/25 border-2 border-cyan-300 shadow-[0_0_35px_rgba(56,189,248,0.6)] text-white"
                        : isNextInLine
                        ? "bg-amber-500/15 border-2 border-amber-400/60 shadow-[0_0_25px_rgba(251,191,36,0.4)] text-amber-200 animate-pulse"
                        : "bg-black/60 border border-white/15 text-stone-400 hover:border-white/30"
                    }`}
                  >
                    <div 
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-mono font-bold mb-2 shadow-lg transition-colors"
                      style={{
                        background: node.connected ? "#38bdf8" : isNextInLine ? "#fbbf24" : "rgba(255,255,255,0.08)",
                        color: node.connected || isNextInLine ? "#0d0e15" : "#ffffff"
                      }}
                    >
                      {node.connected ? "✓" : node.sequenceIndex}
                    </div>

                    <span className="text-xs font-black uppercase tracking-tight text-white block">
                      {node.name}
                    </span>

                    <span className="text-[9px] font-mono text-stone-400 mt-0.5 block">
                      {node.starType}
                    </span>

                    <span className={`text-[8px] font-mono uppercase mt-2 px-2 py-0.5 rounded-full border ${
                      node.connected
                        ? "bg-emerald-500/20 border-emerald-400/40 text-emerald-300 font-bold"
                        : isNextInLine
                        ? "bg-amber-500/20 border-amber-400/40 text-amber-300 font-bold"
                        : "bg-white/5 border-white/10 text-stone-500"
                    }`}>
                      {node.connected ? "LOCKED" : isNextInLine ? "TAP TO CONNECT" : `LOCKED (STEP ${node.sequenceIndex})`}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-3 text-[10px] font-mono text-stone-400">
              <span>Constellation Sequence Mode</span>
              <span className="text-amber-300 font-bold">{score} pts</span>
            </div>
          </div>
        </div>
      )}

      {activeGame === "rhythm-balance" && (
        <div className="relative w-full min-h-[520px] rounded-[36px] overflow-hidden border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.9)] bg-black flex flex-col items-center justify-center p-8">
          <motion.div
            style={{
              transform: `scale(${haloScale})`,
            }}
            className={`w-48 h-48 sm:w-56 sm:h-56 rounded-full border-4 flex items-center justify-center transition-all duration-100 backdrop-blur-xl ${
              isHoldingBreathRing 
                ? "border-purple-400 bg-purple-500/25 shadow-[0_0_60px_rgba(168,85,247,0.7)]" 
                : "border-white/20 bg-black/60"
            }`}
          >
            <div className="text-center">
              <span className="text-sm font-mono font-bold text-white block">
                {isHoldingBreathRing ? "RESONANCE LOCKED" : "HOLD TO BREATHE"}
              </span>
              <span className="text-[10px] font-mono text-purple-300 mt-1 block">
                432Hz Acoustic Halo
              </span>
            </div>
          </motion.div>

          <div className="mt-8">
            <button
              onMouseDown={() => setIsHoldingBreathRing(true)}
              onMouseUp={() => setIsHoldingBreathRing(false)}
              onTouchStart={() => setIsHoldingBreathRing(true)}
              onTouchEnd={() => setIsHoldingBreathRing(false)}
              className="px-8 py-3.5 rounded-full bg-purple-500/25 border border-purple-400/50 text-purple-200 text-xs font-mono uppercase tracking-widest cursor-pointer active:scale-95 transition-all shadow-[0_0_25px_rgba(168,85,247,0.4)]"
            >
              Press & Hold Acoustic Ring
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. INTEGRATED YOUTUBE AUDIO STREAM WITH GLASS BAR & EQ                    */}
      {/* ========================================================================= */}
      <div className="pt-2">
        <AuraAudioPlayer
          videoId="wltaygS3ROU"
          initialStartTime={1079}
          autoPlay={false}
        />
      </div>

    </div>
  );
}
