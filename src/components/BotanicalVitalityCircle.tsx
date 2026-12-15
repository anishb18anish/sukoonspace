import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Droplets,
  Sparkles,
  Wind,
  Heart,
  Send,
  CheckCircle2,
  Leaf,
  Sprout,
  Sun,
  Flame,
} from "lucide-react";
import { BotanicalPlant } from "../data/botanicalStreams";
import { soundEngine } from "../lib/soundEngine";
import { addPoints } from "../lib/activityTracker";

interface BotanicalVitalityCircleProps {
  plant: BotanicalPlant;
  growthStage: number; // 0 to 4
  growthProgress: number; // 0 to 100%
  waterLevel: number; // 0 to 100%
  onWaterPlant: () => void;
  onWhisperSubmitted?: (text: string) => void;
}

interface VaporParticle {
  id: number;
  text: string;
  xOffset: number;
}

export default function BotanicalVitalityCircle({
  plant,
  growthStage,
  growthProgress,
  waterLevel,
  onWaterPlant,
  onWhisperSubmitted,
}: BotanicalVitalityCircleProps) {
  const [breathingPhase, setBreathingPhase] = useState<"Inhale" | "Hold" | "Exhale">("Inhale");
  const [breathingCountdown, setBreathingCountdown] = useState<number>(4);
  const [whisperInput, setWhisperInput] = useState<string>("");
  const [vaporParticles, setVaporParticles] = useState<VaporParticle[]>([]);
  const [bloomCelebration, setBloomCelebration] = useState(false);

  // 4-4-4 Breathing rhythm synchronization
  useEffect(() => {
    let count = 4;
    let phase: "Inhale" | "Hold" | "Exhale" = "Inhale";

    const interval = setInterval(() => {
      count -= 1;
      if (count === 0) {
        if (phase === "Inhale") {
          phase = "Hold";
          count = 4;
        } else if (phase === "Hold") {
          phase = "Exhale";
          count = 4;
        } else {
          phase = "Inhale";
          count = 4;
        }
      }
      setBreathingPhase(phase);
      setBreathingCountdown(count);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleWaterClick = () => {
    soundEngine.playMechanicalClick("crisp");
    soundEngine.playAuraHarmonic("positive", 0.5);
    addPoints(15);
    onWaterPlant();

    // Trigger celebratory burst on high progress
    if (growthProgress >= 80) {
      setBloomCelebration(true);
      setTimeout(() => setBloomCelebration(false), 2000);
    }
  };

  const handleWhisperSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!whisperInput.trim()) return;

    soundEngine.playMechanicalClick("soft");
    const newVapor: VaporParticle = {
      id: Date.now(),
      text: whisperInput.trim(),
      xOffset: (Math.random() - 0.5) * 80,
    };

    setVaporParticles((prev) => [...prev, newVapor]);
    onWhisperSubmitted?.(whisperInput.trim());
    setWhisperInput("");

    setTimeout(() => {
      setVaporParticles((prev) => prev.filter((p) => p.id !== newVapor.id));
    }, 3500);
  };

  const getStageTitle = (stage: number) => {
    switch (stage) {
      case 0:
        return "Dormant Mineral Seed";
      case 1:
        return "Awakening Green Sprout";
      case 2:
        return "Leafing Foliage";
      case 3:
        return "Anchored Resilient Stalk";
      case 4:
        return "Radiant Full Blossom";
      default:
        return "Living Plant";
    }
  };

  // Render SVG illustration for the 5 growth stages
  const renderPlantStageVisual = () => {
    const { color } = plant;

    switch (growthStage) {
      case 0: // Seed
        return (
          <svg viewBox="0 0 100 100" className={`w-20 h-20 ${color} mx-auto drop-shadow-md`}>
            <path
              d="M20 85 Q50 75 80 85"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="text-stone-700"
            />
            <motion.ellipse
              animate={{ scale: [1, 1.15, 1], opacity: [0.75, 1, 0.75] }}
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
              cx="50"
              cy="80"
              rx="7"
              ry="4.5"
              fill="currentColor"
            />
          </svg>
        );

      case 1: // Sprout
        return (
          <svg viewBox="0 0 100 100" className={`w-20 h-20 ${color} mx-auto drop-shadow-md`}>
            <path
              d="M20 85 Q50 75 80 85"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="text-stone-700"
            />
            <motion.path
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              d="M50 80 Q48 68 53 60"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <motion.path
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2 }}
              d="M53 60 Q60 55 65 62"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        );

      case 2: // Foliage
        return (
          <svg viewBox="0 0 100 100" className={`w-20 h-20 ${color} mx-auto drop-shadow-md`}>
            <path
              d="M20 85 Q50 75 80 85"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="text-stone-700"
            />
            <path
              d="M50 82 Q48 60 50 45"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M50 65 Q35 58 36 48 Q46 54 50 62"
              fill="currentColor"
              opacity="0.85"
            />
            <path
              d="M50 54 Q65 48 64 38 Q54 44 50 51"
              fill="currentColor"
              opacity="0.85"
            />
          </svg>
        );

      case 3: // Stalk & Trellis
        return (
          <svg viewBox="0 0 100 100" className={`w-20 h-20 ${color} mx-auto drop-shadow-md`}>
            <path
              d="M20 85 Q50 75 80 85"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="text-stone-700"
            />
            <path
              d="M48 85 L48 30 M52 85 L52 30"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="2,2"
              className="text-stone-600"
            />
            <path
              d="M50 85 Q40 68 52 50 Q60 38 48 30"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <circle cx="48" cy="30" r="4" fill="currentColor" opacity="0.9" />
          </svg>
        );

      case 4: // Radiant Bloom
      default:
        return (
          <svg viewBox="0 0 100 100" className={`w-20 h-20 ${color} mx-auto drop-shadow-lg`}>
            <path
              d="M20 85 Q50 75 80 85"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="text-stone-700"
            />
            <path
              d="M50 85 Q48 58 50 40"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            {/* Blossoms */}
            <motion.g
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 45, ease: "linear" }}
              style={{ transformOrigin: "50px 35px" }}
            >
              {[0, 60, 120, 180, 240, 300].map((angle, i) => (
                <circle
                  key={i}
                  cx={50 + 10 * Math.cos((angle * Math.PI) / 180)}
                  cy={35 + 10 * Math.sin((angle * Math.PI) / 180)}
                  r="5"
                  fill="currentColor"
                  opacity="0.85"
                />
              ))}
              <circle cx="50" cy="35" r="4.5" fill="#fde047" />
            </motion.g>
          </svg>
        );
    }
  };

  return (
    <div className="w-full rounded-3xl bg-[#090b10]/90 border border-white/10 backdrop-blur-3xl p-5 sm:p-6 shadow-2xl relative overflow-hidden space-y-5">
      {/* Background Volumetric Glow */}
      <div
        className="absolute -top-16 -right-16 w-44 h-44 rounded-full blur-3xl pointer-events-none opacity-40"
        style={{ backgroundColor: plant.glowColor }}
      />

      {/* Floating Ascending Vapor Particles */}
      <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
        {vaporParticles.map((vp) => (
          <motion.div
            key={vp.id}
            initial={{ opacity: 0, y: 150, x: `calc(50% + ${vp.xOffset}px)`, scale: 0.8 }}
            animate={{ opacity: [0, 0.9, 0], y: -40, scale: 1.15 }}
            transition={{ duration: 3.2, ease: "easeOut" }}
            className="absolute px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[10px] font-mono shadow-[0_0_15px_rgba(52,211,153,0.4)]"
          >
            🌿 "{vp.text}"
          </motion.div>
        ))}
      </div>

      {/* Header: Plant Identity & Breathing Sync Halo */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <Sprout className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              {plant.name}
            </h4>
            <span className="text-[10px] font-mono text-stone-400 italic">
              {plant.scientificName}
            </span>
          </div>
        </div>

        {/* Breathing Guide Pill */}
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-300 font-bold">
            {breathingPhase} {breathingCountdown}s
          </span>
        </div>
      </div>

      {/* Center: Interactive Plant Growth Window with Breathing Halo Ring */}
      <div className="relative py-2 flex flex-col items-center justify-center">
        {/* Breathing Pulse Ring */}
        <motion.div
          animate={{
            scale: breathingPhase === "Inhale" ? 1.12 : breathingPhase === "Hold" ? 1.12 : 0.95,
            opacity: breathingPhase === "Inhale" ? 0.7 : breathingPhase === "Hold" ? 0.9 : 0.4,
          }}
          transition={{ duration: 3.8, ease: "easeInOut" }}
          className="absolute w-36 h-36 rounded-full border border-emerald-400/30 bg-emerald-500/5 shadow-[0_0_35px_rgba(52,211,153,0.15)] pointer-events-none"
        />

        {/* Central Plant Graphic */}
        <div className="relative z-10">{renderPlantStageVisual()}</div>

        {/* Stage Status Badge */}
        <div className="mt-2 text-center">
          <span className="text-xs font-bold font-mono text-white">
            Stage {growthStage + 1}/5: {getStageTitle(growthStage)}
          </span>
          <p className="text-[10px] font-mono text-stone-400 max-w-xs mt-0.5">
            {plant.stageDescriptions[growthStage]}
          </p>
        </div>
      </div>

      {/* Progress Bars: Hydration & Stage Maturity */}
      <div className="space-y-2.5 pt-1">
        {/* Hydration Bar */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10px] font-mono">
            <span className="text-stone-400 flex items-center gap-1">
              <Droplets className="w-3 h-3 text-cyan-400" /> Soil Hydration
            </span>
            <span className="text-cyan-300 font-bold">{waterLevel}%</span>
          </div>
          <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full transition-all duration-500"
              style={{ width: `${waterLevel}%` }}
            />
          </div>
        </div>

        {/* Growth Stage Maturity */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10px] font-mono">
            <span className="text-stone-400 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-emerald-400" /> Stage Maturity
            </span>
            <span className="text-emerald-300 font-bold">{growthProgress}%</span>
          </div>
          <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full transition-all duration-500"
              style={{ width: `${growthProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Action: Water Plant Button (+15 Pts) */}
      <button
        onClick={handleWaterClick}
        className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-stone-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(52,211,153,0.3)] active:scale-95 cursor-pointer"
      >
        <Droplets className="w-4 h-4 fill-current" />
        <span>Nurture &amp; Water Plant (+15 Pts)</span>
      </button>

      {/* Mindful Whisper Intention Input */}
      <form onSubmit={handleWhisperSubmit} className="pt-1 flex gap-2">
        <input
          type="text"
          value={whisperInput}
          onChange={(e) => setWhisperInput(e.target.value)}
          placeholder="Whisper a mindful intention to the soil..."
          className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-stone-500 focus:outline-none focus:border-emerald-400/50 font-mono"
        />
        <button
          type="submit"
          className="p-2 rounded-xl bg-white/10 hover:bg-emerald-500/20 text-emerald-300 border border-white/10 hover:border-emerald-400/40 transition-colors cursor-pointer"
          title="Release intention into the greenhouse air"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
