import React, { useState, useEffect, useRef } from "react";
import { Wind, Play, Pause, ChevronDown, Volume2, VolumeX } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface BreathingGuideProps {
  initialPattern?: string; // "4-4-4" | "4-7-8" | "5-5"
}

interface PatternConfig {
  name: string;
  inhale: number;
  hold: number;
  exhale: number;
  pause: number;
  description: string;
}

const PATTERNS: Record<string, PatternConfig> = {
  "4-4-4": {
    name: "Box Breathing (Relax)",
    inhale: 4,
    hold: 4,
    exhale: 4,
    pause: 4,
    description: "Clears the nervous system and decreases stress levels rapidly.",
  },
  "4-7-8": {
    name: "Deep Calm Release",
    inhale: 4,
    hold: 7,
    exhale: 8,
    pause: 0,
    description: "An ancient yogic technique designed for deep mental deceleration.",
  },
  "5-5": {
    name: "Resonant Focus",
    inhale: 5,
    hold: 0,
    exhale: 5,
    pause: 0,
    description: "Coaches autonomic cohesion for high cognitive endurance.",
  },
};

export default function BreathingGuide({ initialPattern = "4-4-4" }: BreathingGuideProps) {
  const [patternKey, setPatternKey] = useState<string>(initialPattern);
  const [isPlaying, setIsPlaying] = useState(true);
  const [phase, setPhase] = useState<"Inhale" | "Hold" | "Exhale" | "Pause">("Inhale");
  const [secondsLeft, setSecondsLeft] = useState(PATTERNS[initialPattern]?.inhale || 4);
  const [showPatternSelector, setShowPatternSelector] = useState(false);
  const [audioCuesEnabled, setAudioCuesEnabled] = useState(false);

  const pattern = PATTERNS[patternKey] || PATTERNS["4-4-4"];
  const timerRef = useRef<any>(null);

  // Synthesizes beautifully subtle organic breathing pacing cues
  const playBreathingCue = (type: "heartbeat" | "chime") => {
    if (!audioCuesEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      const now = ctx.currentTime;
      const gain = ctx.createGain();

      if (type === "heartbeat") {
        // Soft, very quiet low organic thump for regular breathing seconds pacing
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(80, now);
        osc.frequency.exponentialRampToValueAtTime(30, now + 0.12);

        gain.gain.setValueAtTime(0.0, now);
        gain.gain.linearRampToValueAtTime(0.12, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.13);
      } else {
        // High soft melodic chime on phase transition
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();

        osc1.type = "sine";
        osc1.frequency.setValueAtTime(440, now); // A4
        osc1.frequency.exponentialRampToValueAtTime(880, now + 0.2);

        osc2.type = "sine";
        osc2.frequency.setValueAtTime(554.37, now); // C#5 harmonized
        osc2.frequency.exponentialRampToValueAtTime(1108.74, now + 0.2);

        gain.gain.setValueAtTime(0.0, now);
        gain.gain.linearRampToValueAtTime(0.08, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.6);
        osc2.stop(now + 0.6);
      }
    } catch (e) {
      console.warn("Could not play synthesized breathing audio cue:", e);
    }
  };

  // Sync state if pattern is changed externally
  useEffect(() => {
    if (PATTERNS[initialPattern]) {
      setPatternKey(initialPattern);
      resetBreathing(initialPattern);
    }
  }, [initialPattern]);

  const resetBreathing = (key: string) => {
    const config = PATTERNS[key] || PATTERNS["4-4-4"];
    setPhase("Inhale");
    setSecondsLeft(config.inhale);
  };

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            // Determine next phase
            let nextPhase: typeof phase = "Inhale";
            let nextSeconds = pattern.inhale;

            if (phase === "Inhale") {
              if (pattern.hold > 0) {
                nextPhase = "Hold";
                nextSeconds = pattern.hold;
              } else {
                nextPhase = "Exhale";
                nextSeconds = pattern.exhale;
              }
            } else if (phase === "Hold") {
              nextPhase = "Exhale";
              nextSeconds = pattern.exhale;
            } else if (phase === "Exhale") {
              if (pattern.pause > 0) {
                nextPhase = "Pause";
                nextSeconds = pattern.pause;
              } else {
                nextPhase = "Inhale";
                nextSeconds = pattern.inhale;
              }
            } else if (phase === "Pause") {
              nextPhase = "Inhale";
              nextSeconds = pattern.inhale;
            }

            setPhase(nextPhase);
            return nextSeconds;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }

    return () => clearInterval(timerRef.current);
  }, [isPlaying, phase, patternKey, pattern]);

  // Trigger organic heartbeats synchronized with pacing cycle seconds
  useEffect(() => {
    if (!isPlaying) return;
    if (phase === "Inhale" || phase === "Exhale") {
      playBreathingCue("heartbeat");
    }
  }, [secondsLeft, isPlaying]);

  // Phase transition chime alert
  useEffect(() => {
    if (!isPlaying) return;
    playBreathingCue("chime");
  }, [phase, isPlaying]);

  // Derive sizes and colors for pulsing circles
  const getPhaseStyles = () => {
    switch (phase) {
      case "Inhale":
        return {
          scale: 1.4,
          bgColor: "bg-cyan-500/10",
          ringColor: "border-cyan-400/40",
          glow: "shadow-[0_0_40px_rgba(34,211,238,0.4)]",
          instruction: "Breathe In",
          description: "Fill your lungs slowly with cyber-air",
          progressColor: "bg-cyan-400",
        };
      case "Hold":
        return {
          scale: 1.4,
          bgColor: "bg-[#ecb1ff]/10",
          ringColor: "border-[#ecb1ff]/40",
          glow: "shadow-[0_0_40px_rgba(236,177,255,0.4)]",
          instruction: "Hold Still",
          description: "Suspend your mind in absolute stillness",
          progressColor: "bg-[#ecb1ff]",
        };
      case "Exhale":
        return {
          scale: 0.95,
          bgColor: "bg-pink-500/10",
          ringColor: "border-pink-400/40",
          glow: "shadow-[0_0_30px_rgba(244,114,182,0.2)]",
          instruction: "Exhale Slowly",
          description: "Release tension and digital residue",
          progressColor: "bg-pink-400",
        };
      case "Pause":
        return {
          scale: 0.9,
          bgColor: "bg-stone-800/20",
          ringColor: "border-white/10",
          glow: "shadow-none",
          instruction: "Rest Empty",
          description: "Sit in the calm gap between thoughts",
          progressColor: "bg-gray-500",
        };
    }
  };

  const phaseStyle = getPhaseStyles();

  // Progress percentage calculation
  const totalDurationForPhase = () => {
    switch (phase) {
      case "Inhale": return pattern.inhale;
      case "Hold": return pattern.hold;
      case "Exhale": return pattern.exhale;
      case "Pause": return pattern.pause;
    }
  };
  const phaseProgress = ((totalDurationForPhase() - secondsLeft) / totalDurationForPhase()) * 100;

  return (
    <div id="breathing-guide-card" className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-xl flex flex-col items-center relative overflow-hidden">
      {/* Pattern Selector Pill */}
      <div className="relative mb-6 w-full">
        <button
          onClick={() => setShowPatternSelector(!showPatternSelector)}
          className="w-full flex items-center justify-between bg-black/40 border border-white/5 px-4 py-2.5 rounded-full text-xs text-white hover:border-white/10 transition-all"
        >
          <div className="flex items-center gap-2">
            <Wind className="h-3.5 w-3.5 text-cyan-400" />
            <span className="font-semibold">{pattern.name}</span>
          </div>
          <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${showPatternSelector ? "rotate-180" : ""}`} />
        </button>

        <AnimatePresence>
          {showPatternSelector && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute z-20 top-full mt-2 left-0 right-0 bg-[#17171a] border border-white/10 rounded-2xl p-2.5 shadow-2xl space-y-1"
            >
              {Object.entries(PATTERNS).map(([key, item]) => (
                <button
                  key={key}
                  onClick={() => {
                    setPatternKey(key);
                    resetBreathing(key);
                    setShowPatternSelector(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-all ${
                    patternKey === key
                      ? "bg-white/10 text-cyan-300 font-medium"
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <div className="font-semibold">{item.name}</div>
                  <div className="text-[10px] text-gray-500 mt-0.5 leading-relaxed">{item.description}</div>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Visual Pulsing Breath Orb */}
      <div className="relative flex items-center justify-center w-40 h-40 mb-6">
        {/* Outer glowing halo ring */}
        <motion.div
          animate={{
            scale: isPlaying ? phaseStyle.scale : 1.0,
          }}
          transition={{
            duration: totalDurationForPhase(),
            ease: "easeInOut",
          }}
          className={`absolute w-28 h-28 rounded-full border ${phaseStyle.ringColor} ${phaseStyle.bgColor} ${phaseStyle.glow} flex items-center justify-center`}
        />

        {/* Center core indicator */}
        <div className="absolute z-10 flex flex-col items-center text-center px-4">
          <AnimatePresence mode="wait">
            <motion.span
              key={phase}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="text-sm font-semibold tracking-wide text-white uppercase"
            >
              {phaseStyle.instruction}
            </motion.span>
          </AnimatePresence>
          <motion.span
            key={secondsLeft}
            initial={{ opacity: 0.7 }}
            animate={{ opacity: 1 }}
            className="text-2xl font-mono font-medium text-gray-300 mt-1"
          >
            {secondsLeft}s
          </motion.span>
        </div>
      </div>

      {/* Advice/Status block */}
      <div className="text-center mb-5 h-10 flex flex-col justify-center">
        <p className="text-[11px] text-gray-400 max-w-[240px] leading-relaxed mx-auto">
          {phaseStyle.description}
        </p>
      </div>

      {/* Progress timeline bar */}
      <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden mb-5">
        <div
          style={{ width: `${phaseProgress}%` }}
          className={`h-full transition-all duration-1000 ${phaseStyle.progressColor}`}
        />
      </div>

      {/* Audio Cues Toggle Switch */}
      <div className="w-full flex items-center justify-between px-2.5 mb-5 pt-4.5 border-t border-white/5">
        <div className="flex items-center gap-1.5">
          {audioCuesEnabled ? (
            <Volume2 className="h-3.5 w-3.5 text-[#ecb1ff] animate-pulse" />
          ) : (
            <VolumeX className="h-3.5 w-3.5 text-gray-500" />
          )}
          <div className="flex flex-col text-left">
            <span className="text-[10px] font-bold text-white uppercase tracking-wider">Audio Pacing</span>
            <span className="text-[8px] text-gray-400 font-mono">Chimes & heartbeats</span>
          </div>
        </div>
        <button
          onClick={() => setAudioCuesEnabled(!audioCuesEnabled)}
          className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
            audioCuesEnabled ? "bg-[#ecb1ff]" : "bg-white/10"
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-[#131315] shadow-lg ring-0 transition duration-200 ease-in-out ${
              audioCuesEnabled ? "translate-x-4" : "translate-x-0"
            }`}
          />
        </button>
      </div>

      {/* Play / Pause Toggle Button */}
      <button
        onClick={() => setIsPlaying(!isPlaying)}
        className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full border text-[10px] font-semibold uppercase tracking-wider transition-all ${
          isPlaying
            ? "border-white/10 text-gray-400 hover:text-white"
            : "border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/5 shadow-[0_0_15px_rgba(0,241,254,0.15)]"
        }`}
      >
        {isPlaying ? (
          <>
            <Pause className="h-3 w-3" /> Suspend Cycle
          </>
        ) : (
          <>
            <Play className="h-3 w-3 fill-cyan-300" /> Resume Breathing
          </>
        )}
      </button>
    </div>
  );
}
