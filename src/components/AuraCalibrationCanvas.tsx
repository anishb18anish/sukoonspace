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
  Sparkle
} from "lucide-react";
import { soundEngine } from "../lib/soundEngine";

export type MicroGameType = "orb-dissolve" | "luminous-connection" | "rhythm-balance" | "harmonic-flow";

export interface StarNode {
  id: number;
  x: number; // %
  y: number; // %
  size: number; // px
  shimmer: boolean;
  color: string;
  delay: number;
}

export interface CelestialParticle {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  glow: string;
  vx: number;
  vy: number;
  dissolving?: boolean;
}

export interface AuraCalibrationCanvasProps {
  activeGame: MicroGameType;
  isGameActive: boolean;
  isGameCompleted: boolean;
  gameTimeLeft: number;
  gameScore: number;
  onStartGame: (gameType?: MicroGameType) => void;
  onIncrementScore: (points?: number) => void;
  onGameFinish: () => void;
  onOpenMatrixModal?: () => void;
  className?: string;
}

export default function AuraCalibrationCanvas({
  activeGame,
  isGameActive,
  isGameCompleted,
  gameTimeLeft,
  gameScore,
  onStartGame,
  onIncrementScore,
  onGameFinish,
  onOpenMatrixModal,
  className = ""
}: AuraCalibrationCanvasProps) {
  // Click Frequency / CPS Tracker (Dynamic Speed Feedback)
  const clickTimestamps = useRef<number[]>([]);
  const [cps, setCps] = useState<number>(0); // Clicks Per Second
  const [isHighEnergy, setIsHighEnergy] = useState<boolean>(false);

  // Dynamic color palette based on speed/energy
  const dynamicPalette = useMemo(() => {
    if (isHighEnergy) {
      // Rapid/High-Energy clicking: Electric Magenta, Solar Amber, Neon Violet, Emerald Glow
      return [
        { bg: "rgba(236, 72, 153, 0.85)", glow: "rgba(236, 72, 153, 0.9)", name: "Electric Magenta" },
        { bg: "rgba(251, 146, 60, 0.9)", glow: "rgba(251, 146, 60, 0.95)", name: "Solar Amber" },
        { bg: "rgba(168, 85, 247, 0.9)", glow: "rgba(168, 85, 247, 0.9)", name: "Neon Violet" },
        { bg: "rgba(52, 211, 153, 0.9)", glow: "rgba(52, 211, 153, 0.95)", name: "Emerald Glow" }
      ];
    } else {
      // Slow/Calm clicking: Soothing Indigo & Soft Cyan
      return [
        { bg: "rgba(99, 102, 241, 0.75)", glow: "rgba(99, 102, 241, 0.6)", name: "Deep Indigo" },
        { bg: "rgba(56, 189, 248, 0.75)", glow: "rgba(56, 189, 248, 0.65)", name: "Soft Cyan" },
        { bg: "rgba(129, 140, 248, 0.7)", glow: "rgba(129, 140, 248, 0.5)", name: "Mellow Lavender" },
        { bg: "rgba(45, 212, 191, 0.7)", glow: "rgba(45, 212, 191, 0.6)", name: "Celestial Aqua" }
      ];
    }
  }, [isHighEnergy]);

  // Click-Interactive Star Layer (Persistent Night Sky)
  const [stars, setStars] = useState<StarNode[]>([]);
  const [starBurstTrails, setStarBurstTrails] = useState<{ id: number; x: number; y: number; color: string }[]>([]);

  // Initialize Celestial Starfield
  useEffect(() => {
    const starList: StarNode[] = Array.from({ length: 32 }).map((_, i) => ({
      id: i,
      x: Math.random() * 92 + 4,
      y: Math.random() * 88 + 6,
      size: Math.random() * 3 + 2,
      shimmer: false,
      color: Math.random() > 0.4 ? "rgba(255, 255, 255, 0.85)" : "rgba(251, 191, 36, 0.9)",
      delay: Math.random() * 4
    }));
    setStars(starList);
  }, []);

  // Update Click Frequency / CPS
  const registerClick = (e?: React.MouseEvent) => {
    const now = Date.now();
    clickTimestamps.current.push(now);
    // Keep only timestamps within last 1.5 seconds
    clickTimestamps.current = clickTimestamps.current.filter(t => now - t <= 1500);

    const calculatedCps = Math.round((clickTimestamps.current.length / 1.5) * 10) / 10;
    setCps(calculatedCps);
    setIsHighEnergy(calculatedCps >= 2.5);

    // Optional click particle burst trail
    if (e && isGameActive) {
      const rect = e.currentTarget.getBoundingClientRect();
      const clickX = ((e.clientX - rect.left) / rect.width) * 100;
      const clickY = ((e.clientY - rect.top) / rect.height) * 100;
      
      const burstId = Date.now() + Math.random();
      const burstColor = isHighEnergy ? "rgba(236, 72, 153, 0.9)" : "rgba(56, 189, 248, 0.8)";
      
      setStarBurstTrails(prev => [...prev.slice(-6), { id: burstId, x: clickX, y: clickY, color: burstColor }]);
      setTimeout(() => {
        setStarBurstTrails(prev => prev.filter(b => b.id !== burstId));
      }, 700);
    }
  };

  // Star Click interaction: Ethereal Shimmer + Chime
  const handleStarClick = (starId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    registerClick(e);
    
    // Play ethereal chime
    soundEngine.playScribeTick();
    onIncrementScore(1);

    // Set star shimmer burst
    setStars(prev => prev.map(s => s.id === starId ? { ...s, shimmer: true } : s));

    setTimeout(() => {
      setStars(prev => prev.map(s => s.id === starId ? { ...s, shimmer: false } : s));
    }, 1200);
  };

  // =========================================================
  // GAME 1: ORB DISSOLVE (Speed-Reactive Dynamic Orbs)
  // =========================================================
  const [orbs, setOrbs] = useState<CelestialParticle[]>([]);

  useEffect(() => {
    if (activeGame === "orb-dissolve" && isGameActive) {
      const initialOrbs: CelestialParticle[] = Array.from({ length: 14 }).map((_, i) => {
        const paletteChoice = dynamicPalette[i % dynamicPalette.length];
        return {
          id: i,
          x: Math.random() * 76 + 12,
          y: Math.random() * 65 + 15,
          size: Math.random() * 26 + 22,
          color: paletteChoice.bg,
          glow: paletteChoice.glow,
          vx: (Math.random() - 0.5) * (isHighEnergy ? 4 : 1.5),
          vy: (Math.random() - 0.5) * (isHighEnergy ? 4 : 1.5),
        };
      });
      setOrbs(initialOrbs);
    }
  }, [activeGame, isGameActive]);

  // Dynamic particle float animation loop
  useEffect(() => {
    let animFrame: number;
    if (activeGame === "orb-dissolve" && isGameActive && orbs.length > 0) {
      animFrame = requestAnimationFrame(() => {
        setOrbs(prev =>
          prev.map(orb => {
            let nextX = orb.x + orb.vx * (isHighEnergy ? 0.35 : 0.12);
            let nextY = orb.y + orb.vy * (isHighEnergy ? 0.35 : 0.12);
            let nextVx = orb.vx;
            let nextVy = orb.vy;

            // Bounce off boundaries
            if (nextX <= 8 || nextX >= 90) nextVx = -nextVx;
            if (nextY <= 10 || nextY >= 85) nextVy = -nextVy;

            return {
              ...orb,
              x: Math.max(6, Math.min(92, nextX)),
              y: Math.max(8, Math.min(88, nextY)),
              vx: nextVx,
              vy: nextVy
            };
          })
        );
      });
    }
    return () => cancelAnimationFrame(animFrame);
  }, [activeGame, isGameActive, orbs, isHighEnergy]);

  const handlePopOrb = (orbId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    registerClick(e);
    soundEngine.playScribeTick();
    onIncrementScore(isHighEnergy ? 3 : 2);

    // Remove popped orb and spawn replacement with speed-reactive coloring
    setOrbs(prev => prev.filter(o => o.id !== orbId));

    setTimeout(() => {
      const paletteChoice = dynamicPalette[Math.floor(Math.random() * dynamicPalette.length)];
      setOrbs(prev => [
        ...prev,
        {
          id: Date.now() + Math.random(),
          x: Math.random() * 76 + 12,
          y: Math.random() * 65 + 15,
          size: Math.random() * 24 + 20,
          color: paletteChoice.bg,
          glow: paletteChoice.glow,
          vx: (Math.random() - 0.5) * (isHighEnergy ? 4 : 1.5),
          vy: (Math.random() - 0.5) * (isHighEnergy ? 4 : 1.5),
        }
      ]);
    }, 280);
  };

  // =========================================================
  // GAME 2: LUMINOUS CONNECTION (Constellation Nodes)
  // =========================================================
  const [constellations, setConstellations] = useState<{ id: number; x: number; y: number; connected: boolean; name: string }[]>([
    { id: 1, x: 22, y: 35, connected: false, name: "Alpha Cygnus" },
    { id: 2, x: 78, y: 30, connected: false, name: "Polaris Anchor" },
    { id: 3, x: 48, y: 72, connected: false, name: "Vega Apex" },
    { id: 4, x: 82, y: 78, connected: false, name: "Sirius Prime" },
  ]);

  const handleConnectNode = (nodeId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    registerClick(e);
    soundEngine.playAuraHarmonic(isHighEnergy ? "positive" : "neutral", 0.6);
    onIncrementScore(isHighEnergy ? 4 : 3);

    const updated = constellations.map(n => n.id === nodeId ? { ...n, connected: true } : n);
    setConstellations(updated);

    if (updated.every(n => n.connected)) {
      setTimeout(() => {
        // Regenerate celestial constellation pattern
        setConstellations([
          { id: 1, x: Math.random() * 30 + 12, y: Math.random() * 30 + 18, connected: false, name: "Lyra Harmonic" },
          { id: 2, x: Math.random() * 30 + 58, y: Math.random() * 30 + 18, connected: false, name: "Orion Belt" },
          { id: 3, x: Math.random() * 30 + 18, y: Math.random() * 30 + 56, connected: false, name: "Cassiopeia" },
          { id: 4, x: Math.random() * 30 + 58, y: Math.random() * 30 + 56, connected: false, name: "Andromeda Core" },
        ]);
      }, 450);
    }
  };

  // =========================================================
  // GAME 3: RHYTHM BALANCE (Celestial Acoustic Halo)
  // =========================================================
  const [isHoldingBreathRing, setIsHoldingBreathRing] = useState<boolean>(false);
  const [haloScale, setHaloScale] = useState<number>(1);

  useEffect(() => {
    let timer: any = null;
    if (activeGame === "rhythm-balance" && isGameActive) {
      timer = setInterval(() => {
        if (isHoldingBreathRing) {
          setHaloScale(prev => Math.min(1.65, prev + 0.05));
          onIncrementScore(1);
        } else {
          setHaloScale(prev => Math.max(0.9, prev - 0.04));
        }
      }, 100);
    }
    return () => clearInterval(timer);
  }, [activeGame, isGameActive, isHoldingBreathRing]);

  return (
    <div 
      onClick={registerClick}
      className={`relative w-full h-full min-h-[460px] rounded-[32px] bg-gradient-to-b from-[#090b14] via-[#0b0e1a] to-[#04050a] border border-white/15 p-6 sm:p-8 flex flex-col justify-between overflow-hidden shadow-2xl select-none ${className}`}
    >
      
      {/* ========================================================= */}
      {/* 1. CONSTANT AMBIENT MOON BACKDROP (Glassmorphic + Soft Halo) */}
      {/* ========================================================= */}
      <div 
        className="absolute top-6 right-8 w-32 h-32 sm:w-40 sm:h-40 rounded-full pointer-events-none z-0"
        style={{
          background: "radial-gradient(circle at 35% 35%, rgba(254, 243, 199, 0.9) 0%, rgba(251, 191, 36, 0.4) 40%, rgba(217, 119, 6, 0.15) 70%, transparent 100%)",
          boxShadow: "0 0 70px rgba(251, 191, 36, 0.35), inset -10px -10px 30px rgba(0, 0, 0, 0.6)"
        }}
      >
        {/* Soft detailed lunar craters */}
        <div className="absolute top-6 left-8 w-6 h-6 rounded-full bg-amber-950/20 blur-[1px]" />
        <div className="absolute top-14 left-14 w-8 h-8 rounded-full bg-amber-950/25 blur-[1px]" />
        <div className="absolute bottom-6 right-10 w-5 h-5 rounded-full bg-amber-950/20 blur-[1px]" />
      </div>

      {/* Broad Celestial Nebula Atmosphere */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-30 transition-all duration-700"
        style={{
          background: isHighEnergy
            ? "radial-gradient(circle at 50% 50%, rgba(236,72,153,0.2) 0%, rgba(168,85,247,0.25) 40%, transparent 80%)"
            : "radial-gradient(circle at 50% 50%, rgba(99,102,241,0.2) 0%, rgba(56,189,248,0.15) 50%, transparent 80%)"
        }}
      />

      {/* ========================================================= */}
      {/* 2. CLICK-INTERACTIVE TWINKLING STARS LAYER                 */}
      {/* ========================================================= */}
      <div className="absolute inset-0 z-0 pointer-events-auto">
        {stars.map((star) => (
          <button
            key={star.id}
            onClick={(e) => handleStarClick(star.id, e)}
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.shimmer ? star.size * 3.5 : star.size}px`,
              height: `${star.shimmer ? star.size * 3.5 : star.size}px`,
              backgroundColor: star.shimmer ? "#ffffff" : star.color,
              boxShadow: star.shimmer 
                ? "0 0 25px rgba(255, 255, 255, 1), 0 0 40px rgba(251, 191, 36, 0.8)" 
                : `0 0 8px ${star.color}`,
              animationDelay: `${star.delay}s`
            }}
            className="absolute rounded-full cursor-pointer hover:scale-150 transition-all duration-300 p-0 border-none outline-none animate-pulse"
            title="Twinkling Star"
          />
        ))}

        {/* Dynamic Star Burst Shimmer Trails */}
        <AnimatePresence>
          {starBurstTrails.map((b) => (
            <motion.div
              key={b.id}
              initial={{ scale: 0.2, opacity: 1 }}
              animate={{ scale: 2.2, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              style={{
                left: `${b.x}%`,
                top: `${b.y}%`,
                borderColor: b.color,
                boxShadow: `0 0 30px ${b.color}`
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full border-2 pointer-events-none"
            />
          ))}
        </AnimatePresence>
      </div>

      {/* ========================================================= */}
      {/* 3. TOP STAGE BAR: COUNTDOWN, CPS TELEMETRY & SCORE        */}
      {/* ========================================================= */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-black/60 border border-white/15 backdrop-blur-md flex items-center justify-center font-mono font-bold text-white text-xs shadow-inner">
            {gameTimeLeft}s
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-mono text-stone-400 uppercase tracking-widest block">
                CELESTIAL CALIBRATION
              </span>
              {/* Dynamic Speed-Reactive Energy Indicator */}
              <span className={`text-[8px] font-mono font-bold px-2 py-0.2 rounded-full border uppercase transition-colors ${
                isHighEnergy
                  ? "bg-rose-500/20 border-rose-400/50 text-rose-300 animate-pulse"
                  : "bg-cyan-500/10 border-cyan-400/30 text-cyan-300"
              }`}>
                {isHighEnergy ? `⚡ HIGH VELOCITY (${cps} CPS)` : `🌌 CALM DRIFT (${cps} CPS)`}
              </span>
            </div>
            <span className="text-xs font-bold text-white">
              {isGameActive ? "Calibrating Neural Rhythm..." : isGameCompleted ? "Calibration Completed!" : "Standby — Press Start"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-[9px] font-mono text-stone-400 uppercase tracking-widest block">
              AURA RESONANCE
            </span>
            <span className="text-sm font-mono font-bold text-amber-300">
              {gameScore} pts
            </span>
          </div>

          {!isGameActive && (
            <button
              onClick={() => onStartGame(activeGame)}
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-400 via-amber-300 to-amber-200 text-stone-950 font-bold text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(251,191,36,0.4)] hover:scale-105 transition-all cursor-pointer flex items-center gap-2"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Start 60s Session</span>
            </button>
          )}
        </div>
      </div>

      {/* ========================================================= */}
      {/* 4. MAIN INTERACTIVE GAME ARENA (CELESTIAL VARIANTS)       */}
      {/* ========================================================= */}
      <div className="flex-1 my-4 flex items-center justify-center relative min-h-[280px] z-10">
        
        {/* GAME 1: ORB DISSOLVE */}
        {activeGame === "orb-dissolve" && (
          <div className="w-full h-full relative inset-0 flex items-center justify-center">
            {orbs.map((orb) => (
              <motion.div
                key={orb.id}
                onClick={(e) => handlePopOrb(orb.id, e)}
                initial={{ scale: 0 }}
                animate={{ scale: [1, 1.12, 1] }}
                transition={{ repeat: Infinity, duration: 2.2 }}
                style={{
                  position: "absolute",
                  left: `${orb.x}%`,
                  top: `${orb.y}%`,
                  width: `${orb.size}px`,
                  height: `${orb.size}px`,
                  background: orb.color,
                  boxShadow: `0 0 25px ${orb.glow}`,
                }}
                className="rounded-full cursor-pointer hover:scale-135 active:scale-90 transition-transform flex items-center justify-center text-[10px] text-white font-bold backdrop-blur-sm border border-white/30"
              >
                ✨
              </motion.div>
            ))}

            {!isGameActive && !isGameCompleted && (
              <div className="text-center space-y-2 p-4 rounded-2xl bg-black/60 border border-white/10 backdrop-blur-md z-10">
                <p className="text-stone-300 text-xs font-light">
                  Tap floating celestial orbs to transmute nervous tension into calm ripples.
                </p>
                <p className="text-[10px] font-mono text-stone-400">
                  Tip: Tap background stars at any time to trigger celestial harmonic chimes.
                </p>
              </div>
            )}
          </div>
        )}

        {/* GAME 2: LUMINOUS CONNECTION */}
        {activeGame === "luminous-connection" && (
          <div className="w-full h-full relative inset-0 flex items-center justify-center">
            {constellations.map((n) => (
              <motion.button
                key={n.id}
                onClick={(e) => handleConnectNode(n.id, e)}
                style={{
                  position: "absolute",
                  left: `${n.x}%`,
                  top: `${n.y}%`,
                }}
                animate={{ scale: n.connected ? [1, 1.15, 1] : 1 }}
                className={`p-3 rounded-2xl flex flex-col items-center justify-center font-mono font-bold transition-all cursor-pointer ${
                  n.connected
                    ? "bg-cyan-400 text-stone-950 shadow-[0_0_35px_rgba(56,189,248,0.85)] border-2 border-white"
                    : "bg-black/60 border border-cyan-400/40 text-cyan-200 hover:bg-cyan-400/20 backdrop-blur-md"
                }`}
              >
                <span className="text-xs">{n.id}</span>
                <span className="text-[8px] opacity-80 mt-0.5">{n.name}</span>
              </motion.button>
            ))}

            {!isGameActive && !isGameCompleted && (
              <div className="text-center space-y-2 p-4 rounded-2xl bg-black/60 border border-white/10 backdrop-blur-md z-10">
                <p className="text-stone-300 text-xs font-light">
                  Connect stellar constellation anchors in order to ignite synaptic clarity.
                </p>
              </div>
            )}
          </div>
        )}

        {/* GAME 3: RHYTHM BALANCE */}
        {activeGame === "rhythm-balance" && (
          <div className="w-full h-full relative inset-0 flex flex-col items-center justify-center">
            <motion.div
              style={{
                transform: `scale(${haloScale})`,
              }}
              className={`w-40 h-40 sm:w-48 sm:h-48 rounded-full border-4 flex items-center justify-center transition-all duration-100 backdrop-blur-md ${
                isHoldingBreathRing 
                  ? "border-purple-400 bg-purple-500/20 shadow-[0_0_50px_rgba(168,85,247,0.6)]" 
                  : "border-white/20 bg-black/50"
              }`}
            >
              <span className="text-xs font-mono font-bold text-white text-center px-2">
                {isHoldingBreathRing ? "RESONANCE SYNCHRONIZED" : "PRESS & HOLD RING"}
              </span>
            </motion.div>

            <div className="mt-6">
              <button
                onMouseDown={() => setIsHoldingBreathRing(true)}
                onMouseUp={() => setIsHoldingBreathRing(false)}
                onTouchStart={() => setIsHoldingBreathRing(true)}
                onTouchEnd={() => setIsHoldingBreathRing(false)}
                className="px-8 py-3.5 rounded-full bg-purple-500/20 border border-purple-400/50 text-purple-200 text-xs font-mono uppercase tracking-widest cursor-pointer active:scale-95 transition-all shadow-[0_0_20px_rgba(168,85,247,0.3)]"
              >
                Synchronize Acoustic Halo
              </button>
            </div>
          </div>
        )}

        {/* Game Completed Celebration Overlay */}
        {isGameCompleted && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-4 z-30 bg-black/95 p-8 rounded-3xl border border-emerald-400/40 shadow-2xl max-w-md mx-auto"
          >
            <div className="w-14 h-14 rounded-full bg-emerald-400/20 border border-emerald-400/50 flex items-center justify-center text-emerald-300 mx-auto shadow-[0_0_30px_rgba(52,211,153,0.4)]">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            
            <div>
              <span className="text-[9px] font-mono uppercase tracking-widest text-emerald-300 font-bold block">
                60S CELESTIAL EQUILIBRIUM ACHIEVED
              </span>
              <h3 className="text-xl font-black text-white mt-1">
                Aura Resonance Crystallized
              </h3>
              <p className="text-xs text-stone-300 font-light mt-1.5 leading-relaxed">
                Your nervous system is recalibrated to 432Hz harmonic flow. Proceed to your 24H Eisenhower Matrix sheet.
              </p>
            </div>

            <button
              onClick={onOpenMatrixModal}
              className="px-8 py-3 rounded-full bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300 text-stone-950 font-bold text-xs uppercase tracking-wider shadow-xl hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              Open 24H Eisenhower Sheet
            </button>
          </motion.div>
        )}
      </div>

      {/* ========================================================= */}
      {/* 5. BOTTOM STAGE FOOTER                                     */}
      {/* ========================================================= */}
      <div className="flex items-center justify-between border-t border-white/10 pt-3 text-[10px] font-mono text-stone-400 relative z-10">
        <span className="flex items-center gap-1.5">
          <Moon className="w-3.5 h-3.5 text-amber-300" />
          Celestial Night Sky Environment
        </span>
        <span className="text-stone-400">
          Click stars to trigger glass chimes
        </span>
      </div>
    </div>
  );
}
