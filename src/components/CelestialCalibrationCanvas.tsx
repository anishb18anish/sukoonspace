import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  Play, 
  RotateCcw, 
  Volume2, 
  Activity, 
  Zap, 
  Flame, 
  Compass, 
  CheckCircle2,
  Moon,
  Sparkle,
  Star,
  Crosshair,
  Wind
} from "lucide-react";
import { soundEngine } from "../lib/soundEngine";
import Aura3DBubbleGame from "./Aura3DBubbleGame";

export type CalibrationMode = "orb-dissolve" | "luminous-connection" | "rhythm-balance";

export interface StarNode {
  id: number;
  sequenceIndex: number;
  name: string;
  starType: string;
  connected: boolean;
  color: string;
}

export interface TwinkleStar {
  id: number;
  top: number; // %
  left: number; // %
  size: number;
  delay: number;
}

export interface CelestialCalibrationCanvasProps {
  activeMode: CalibrationMode;
  onCalibrationComplete?: (score: number) => void;
  className?: string;
}

export default function CelestialCalibrationCanvas({
  activeMode,
  onCalibrationComplete,
  className = ""
}: CelestialCalibrationCanvasProps) {
  // Kinetic interaction tracker
  const [cps, setCps] = useState<number>(0);
  const clickTimestamps = useRef<number[]>([]);

  const registerClick = (e?: React.MouseEvent) => {
    const now = Date.now();
    clickTimestamps.current.push(now);
    clickTimestamps.current = clickTimestamps.current.filter(t => now - t <= 1500);
    setCps(Math.round((clickTimestamps.current.length / 1.5) * 10) / 10);
  };

  // =========================================================================
  // CELESTIAL BACKGROUND: TWINKLE STARS WITH GLASS CHIMES
  // =========================================================================
  const twinkleStars = useMemo<TwinkleStar[]>(() => {
    return Array.from({ length: 28 }, (_, i) => ({
      id: i,
      top: 6 + Math.random() * 84,
      left: 6 + Math.random() * 88,
      size: 2 + Math.random() * 3,
      delay: Math.random() * 4,
    }));
  }, []);

  const handleStarClick = (starId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    registerClick(e);
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(10);
    }
    soundEngine.playHaloChime();
  };

  // =========================================================================
  // MODE 2: LUMINOUS CONNECTION (528Hz • Sequential Constellation Nodes)
  // [1: Alpha Cygnus] -> [2: Vega Apex] -> [3: Polaris] -> [4: Sirius Prime]
  // =========================================================================
  const INITIAL_STAR_NODES: StarNode[] = [
    { id: 1, sequenceIndex: 1, name: "Alpha Cygnus", starType: "Supergiant", connected: false, color: "#38bdf8" },
    { id: 2, sequenceIndex: 2, name: "Vega Apex", starType: "Blue Luminary", connected: false, color: "#818cf8" },
    { id: 3, sequenceIndex: 3, name: "Polaris", starType: "North Anchor", connected: false, color: "#fbbf24" },
    { id: 4, sequenceIndex: 4, name: "Sirius Prime", starType: "Binary Crown", connected: false, color: "#f43f5e" },
  ];

  const [constellationNodes, setConstellationNodes] = useState<StarNode[]>(INITIAL_STAR_NODES);
  const [constellationScore, setConstellationScore] = useState<number>(0);

  const handleConnectNode = (sequenceIndex: number, e: React.MouseEvent) => {
    e.stopPropagation();
    registerClick(e);

    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(10);
    }

    const targetNode = constellationNodes.find(n => n.sequenceIndex === sequenceIndex);
    if (!targetNode || targetNode.connected) return;

    // Strict sequence check
    const prevNode = constellationNodes.find(n => n.sequenceIndex === sequenceIndex - 1);
    if (sequenceIndex > 1 && (!prevNode || !prevNode.connected)) {
      soundEngine.playLockoutBuzz();
      return;
    }

    soundEngine.playAuraHarmonic("positive", 0.7);
    soundEngine.playHaloChime();
    setConstellationScore(prev => prev + 10);

    const nextNodes = constellationNodes.map(n => 
      n.sequenceIndex === sequenceIndex ? { ...n, connected: true } : n
    );
    setConstellationNodes(nextNodes);

    if (nextNodes.every(n => n.connected)) {
      soundEngine.playHaloChime();
      if (onCalibrationComplete) onCalibrationComplete(constellationScore + 10);
      setTimeout(() => {
        setConstellationNodes(INITIAL_STAR_NODES);
      }, 1200);
    }
  };

  // =========================================================================
  // MODE 3: RHYTHM BALANCE (417Hz • Interactive 4-4-4-4 Box Breathing Ring)
  // =========================================================================
  const [boxPhase, setBoxPhase] = useState<"INHALE" | "HOLD_IN" | "EXHALE" | "HOLD_OUT">("INHALE");
  const [phaseSecondsRemaining, setPhaseSecondsRemaining] = useState<number>(4);
  const [isHoldingResonator, setIsHoldingResonator] = useState<boolean>(false);
  const [rhythmContinuityScore, setRhythmContinuityScore] = useState<number>(0);

  useEffect(() => {
    let interval: any = null;
    if (activeMode === "rhythm-balance") {
      interval = setInterval(() => {
        setPhaseSecondsRemaining(prev => {
          if (prev <= 1) {
            setBoxPhase(current => {
              if (current === "INHALE") {
                soundEngine.playAuraHarmonic("neutral", 0.5);
                return "HOLD_IN";
              }
              if (current === "HOLD_IN") {
                soundEngine.playAuraHarmonic("neutral", 0.5);
                return "EXHALE";
              }
              if (current === "EXHALE") {
                soundEngine.playAuraHarmonic("neutral", 0.5);
                return "HOLD_OUT";
              }
              soundEngine.playHaloChime();
              return "INHALE";
            });
            return 4;
          }
          return prev - 1;
        });

        if (isHoldingResonator) {
          setRhythmContinuityScore(s => s + 1);
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeMode, isHoldingResonator]);

  return (
    <div 
      onClick={registerClick}
      className={`w-full relative overflow-x-hidden ${className}`}
    >
      <AnimatePresence mode="wait">
        
        {/* =================================================================== */}
        {/* DISCIPLINE 1: 🔮 ORB DISSOLVE (3D Spherical Bubbles)               */}
        {/* =================================================================== */}
        {activeMode === "orb-dissolve" && (
          <motion.div
            key="orb-dissolve"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3 }}
          >
            <Aura3DBubbleGame
              onAllCleared={() => {
                soundEngine.playHaloChime();
                if (onCalibrationComplete) onCalibrationComplete(100);
              }}
            />
          </motion.div>
        )}

        {/* =================================================================== */}
        {/* DISCIPLINE 2: ✨ LUMINOUS CONNECTION (Constellation Node Linking)   */}
        {/* =================================================================== */}
        {activeMode === "luminous-connection" && (
          <motion.div
            key="luminous-connection"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3 }}
            className="rounded-[36px] backdrop-blur-3xl bg-black/80 border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.9)] p-5 sm:p-8 relative overflow-hidden min-h-[520px] flex flex-col justify-between"
          >
            {/* Glowing Moon Backdrop in Upper Right */}
            <div className="absolute top-6 right-8 w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-br from-amber-100 via-amber-200 to-amber-400/40 opacity-80 blur-[1px] shadow-[0_0_50px_rgba(251,191,36,0.5)] pointer-events-none z-0">
              <div className="w-full h-full rounded-full border border-amber-300/40" />
            </div>

            {/* Clickable Twinkling Stars in Night Sky (44x44 touch target around visual star) */}
            {twinkleStars.map(s => (
              <button
                key={s.id}
                type="button"
                onClick={(e) => handleStarClick(s.id, e)}
                style={{
                  top: `${s.top}%`,
                  left: `${s.left}%`,
                }}
                aria-label="Tap star for starlight chime"
                className="absolute -translate-x-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer z-0 group"
                title="Tap star for starlight chime"
              >
                <span
                  style={{
                    width: `${s.size}px`,
                    height: `${s.size}px`,
                    animationDelay: `${s.delay}s`,
                  }}
                  className="rounded-full bg-white animate-ping group-hover:scale-150 transition-transform opacity-70 pointer-events-none"
                />
              </button>
            ))}

            {/* Header Instructions */}
            <div className="relative z-10 space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-purple-300 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30">
                  CONSTELLATION HARMONICS • 528HZ
                </span>
                <span className="text-[10px] font-mono text-stone-400">
                  Score: {constellationScore}
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-white uppercase tracking-tight">
                Luminous Connection
              </h2>

              <p className="text-xs text-stone-300 font-light max-w-lg">
                Link star nodes in strict harmonic sequence: <strong>[1: Alpha Cygnus] ➔ [2: Vega Apex] ➔ [3: Polaris] ➔ [4: Sirius Prime]</strong>.
              </p>
            </div>

            {/* Anti-Overlap Constellation Grid: [1] -> [2] -> [3] -> [4] */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 md:gap-12 items-center justify-items-center relative z-10 my-auto py-6">
              {constellationNodes.map((node) => {
                const isNextInLine = !node.connected && (node.sequenceIndex === 1 || constellationNodes.find(n => n.sequenceIndex === node.sequenceIndex - 1)?.connected);

                return (
                  <motion.button
                    key={node.id}
                    onClick={(e) => handleConnectNode(node.sequenceIndex, e)}
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.94 }}
                    className={`w-full max-w-[180px] sm:max-w-[200px] p-4 sm:p-5 rounded-3xl flex flex-col items-center justify-center text-center transition-all duration-300 cursor-pointer relative overflow-hidden backdrop-blur-2xl min-h-[44px] ${
                      node.connected
                        ? "bg-purple-500/30 border-2 border-purple-300 shadow-[0_0_35px_rgba(168,85,247,0.6)] text-white"
                        : isNextInLine
                        ? "bg-amber-500/20 border-2 border-amber-400/70 shadow-[0_0_25px_rgba(251,191,36,0.5)] text-amber-200 animate-pulse"
                        : "bg-black/60 border border-white/15 text-stone-400 hover:border-white/30"
                    }`}
                  >
                    <div 
                      className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center text-lg font-mono font-bold mb-2 shadow-lg transition-colors"
                      style={{
                        background: node.connected ? node.color : isNextInLine ? "#fbbf24" : "rgba(255,255,255,0.08)",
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
                      {node.connected ? "LINKED" : isNextInLine ? "TAP TO CONNECT" : `STEP ${node.sequenceIndex}`}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            {/* Bottom Status */}
            <div className="flex items-center justify-between border-t border-white/10 pt-3 text-[10px] font-mono text-stone-400 relative z-10">
              <div className="flex items-center gap-2">
                <Star className="w-3.5 h-3.5 text-amber-300" />
                <span>Tap scattered background stars for glass chimes</span>
              </div>

              <button
                onClick={() => setConstellationNodes(INITIAL_STAR_NODES)}
                className="text-stone-400 hover:text-white flex items-center gap-1 cursor-pointer min-h-[44px] px-2"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>
          </motion.div>
        )}

        {/* =================================================================== */}
        {/* DISCIPLINE 3: 🌀 RHYTHM BALANCE (4-4-4-4 Box Breathing Ring)       */}
        {/* =================================================================== */}
        {activeMode === "rhythm-balance" && (
          <motion.div
            key="rhythm-balance"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3 }}
            className="rounded-[36px] backdrop-blur-3xl bg-black/80 border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.9)] p-5 sm:p-8 relative overflow-hidden min-h-[520px] flex flex-col justify-between items-center text-center"
          >
            {/* Header */}
            <div className="space-y-1 z-10 max-w-xl">
              <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-amber-300 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30">
                4-4-4-4 BOX BREATHING • 417HZ
              </span>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-white uppercase tracking-tight">
                Rhythm Balance
              </h2>
              <p className="text-xs text-stone-300 font-light max-w-md mx-auto">
                Press and hold the acoustic resonator ring while breathing in sync with the halo to steady racing thoughts.
              </p>
            </div>

            {/* Centered Ring Container (max-w-[280px] md:max-w-[320px] with clear vertical spacing) */}
            <div className="w-full flex-1 flex flex-col items-center justify-center my-4 py-2 z-10">
              
              <div className="w-full max-w-[280px] md:max-w-[320px] aspect-square flex items-center justify-center relative mb-6">
                <motion.div
                  animate={{
                    scale: boxPhase === "INHALE" || boxPhase === "HOLD_IN" ? 1.08 : 0.92,
                    borderColor: isHoldingResonator ? "#fbbf24" : "#a855f7",
                  }}
                  transition={{ duration: 4, ease: "easeInOut" }}
                  className={`w-full h-full rounded-full border-4 flex flex-col items-center justify-center text-center transition-all duration-300 backdrop-blur-2xl p-4 shadow-[0_0_50px_rgba(251,191,36,0.3)] ${
                    isHoldingResonator ? "bg-amber-500/20" : "bg-purple-500/10"
                  }`}
                >
                  <span className="text-xs sm:text-sm md:text-base font-semibold uppercase tracking-widest text-amber-300 mb-1">
                    {isHoldingResonator
                      ? rhythmContinuityScore >= 12
                        ? "RESONANCE SYNCHRONIZED"
                        : "SYNCHRONIZING..."
                      : `PHASE: ${boxPhase.replace("_", " ")}`}
                  </span>

                  <span className="text-3xl sm:text-4xl md:text-5xl font-black text-white font-mono my-1">
                    {phaseSecondsRemaining}s
                  </span>

                  <span className="text-[10px] sm:text-xs font-mono text-stone-300 mt-1 max-w-[200px] leading-tight">
                    {isHoldingResonator ? (
                      <span className="text-amber-200">Continuous Lock: {rhythmContinuityScore}s</span>
                    ) : boxPhase === "INHALE" ? (
                      "Breathe in deeply..."
                    ) : boxPhase === "HOLD_IN" ? (
                      "Hold full breath..."
                    ) : boxPhase === "EXHALE" ? (
                      "Release steadily..."
                    ) : (
                      "Hold stillness..."
                    )}
                  </span>
                </motion.div>
              </div>

              {/* Synchronize Acoustic Halo Pill Button */}
              <button
                type="button"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  soundEngine.playScribeTick();
                  if (typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate(10);
                  setIsHoldingResonator(true);
                }}
                onPointerUp={() => setIsHoldingResonator(false)}
                onPointerCancel={() => setIsHoldingResonator(false)}
                className={`px-8 py-3.5 rounded-full text-xs font-mono font-bold uppercase tracking-widest cursor-pointer transition-all active:scale-95 shadow-lg min-h-[44px] flex items-center justify-center touch-none select-none ${
                  isHoldingResonator
                    ? "bg-amber-400 text-stone-950 shadow-[0_0_30px_rgba(251,191,36,0.6)]"
                    : "bg-white/10 hover:bg-white/20 border border-white/20 text-white"
                }`}
              >
                {isHoldingResonator ? "SYNCHRONIZING ACOUSTIC HALO (ACTIVE)" : "SYNCHRONIZE ACOUSTIC HALO"}
              </button>

            </div>

            {/* Bottom Status Footer */}
            <div className="flex items-center justify-between w-full border-t border-white/10 pt-3 text-[10px] font-mono text-stone-400 z-10">
              <span>Tactile Continuity: {rhythmContinuityScore}s</span>
              <span>Solfeggio Frequency: 417 Hz</span>
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
