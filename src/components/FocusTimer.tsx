import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, SkipForward, Coffee, Flame, Sparkles, FileText, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useResonance } from "../context/ResonanceContext";

interface FocusTimerProps {
  onCompleteSession: (minutes: number, notes?: string) => void;
  spaceName: string;
  deepFocusEnabled?: boolean;
  onToggleDeepFocus?: (enabled: boolean) => void;
}

type TimerMode = "work" | "shortBreak" | "longBreak";

export default function FocusTimer({
  onCompleteSession,
  spaceName,
  deepFocusEnabled = false,
  onToggleDeepFocus,
}: FocusTimerProps) {
  const { triggerSanctuaryPulse } = useResonance();
  const [mode, setMode] = useState<TimerMode>("work");
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes default
  const [duration, setDuration] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [reflectionData, setReflectionData] = useState<{ minutes: number } | null>(null);
  const [reflectionNote, setReflectionNote] = useState("");
  const timerRef = useRef<any>(null);

  // Synchronize duration when mode or standard durations change
  const modeTimes = {
    work: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60,
  };

  const handleModeChange = (newMode: TimerMode, customSeconds?: number) => {
    setIsActive(false);
    clearInterval(timerRef.current);
    const secs = customSeconds ?? modeTimes[newMode];
    setMode(newMode);
    setTimeLeft(secs);
    setDuration(secs);
  };

  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setIsActive(false);
            playCompletionSound();
            triggerSanctuaryPulse("rgba(16, 185, 129, 0.4)");
            if (deepFocusEnabled && onToggleDeepFocus) {
              onToggleDeepFocus(false); // auto restore HUD on completion
            }
            if (mode === "work") {
              const mins = Math.max(1, Math.round(duration / 60));
              setReflectionData({ minutes: mins });
              setReflectionNote("");
              handleModeChange("shortBreak");
            } else {
              handleModeChange("work");
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }

    return () => clearInterval(timerRef.current);
  }, [isActive, mode, duration, deepFocusEnabled, onToggleDeepFocus]);

  const handleSaveReflection = () => {
    if (reflectionData) {
      onCompleteSession(reflectionData.minutes, reflectionNote);
      setReflectionData(null);
      setReflectionNote("");
    }
  };

  const handleSkipReflection = () => {
    if (reflectionData) {
      onCompleteSession(reflectionData.minutes);
      setReflectionData(null);
      setReflectionNote("");
    }
  };

  // Synthesizes a beautiful cyber-zen chime when the timer finishes
  const playCompletionSound = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      const now = ctx.currentTime;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      const delay = ctx.createDelay();
      const feedback = ctx.createGain();

      osc1.type = "sine";
      osc1.frequency.setValueAtTime(523.25, now); // C5
      osc1.frequency.exponentialRampToValueAtTime(1046.50, now + 0.3); // C6 sweep

      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(659.25, now); // E5
      osc2.frequency.exponentialRampToValueAtTime(1318.51, now + 0.4); // E6 sweep

      gain.gain.setValueAtTime(0.0, now);
      gain.gain.linearRampToValueAtTime(0.3, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

      // Cyber delayed echo effect
      delay.delayTime.setValueAtTime(0.25, now);
      feedback.gain.setValueAtTime(0.4, now);

      osc1.connect(gain);
      osc2.connect(gain);
      
      gain.connect(ctx.destination);
      gain.connect(delay);
      delay.connect(feedback);
      feedback.connect(delay);
      delay.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.5);
      osc2.stop(now + 1.5);
    } catch (e) {
      console.warn("Could not play synthesized alarm chime:", e);
    }
  };

  const handleToggle = () => {
    setIsActive(!isActive);
  };

  const handleReset = () => {
    setIsActive(false);
    setTimeLeft(duration);
  };

  const handleQuickDuration = (minutes: number) => {
    setIsActive(false);
    setTimeLeft(minutes * 60);
    setDuration(minutes * 60);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // SVG Circular Dash Logic
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (timeLeft / duration) * circumference;

  const getThemeColors = () => {
    switch (mode) {
      case "work":
        return {
          stroke: "stroke-[#ecb1ff]",
          glow: "drop-shadow-[0_0_8px_rgba(236,177,255,0.6)]",
          text: "text-[#ecb1ff]",
          bg: "bg-[#ecb1ff]/10 border-[#ecb1ff]/20",
        };
      case "shortBreak":
        return {
          stroke: "stroke-[#ddfcff]",
          glow: "drop-shadow-[0_0_8px_rgba(221,252,255,0.6)]",
          text: "text-cyan-300",
          bg: "bg-cyan-500/10 border-cyan-500/20",
        };
      case "longBreak":
        return {
          stroke: "stroke-emerald-400",
          glow: "drop-shadow-[0_0_8px_rgba(52,211,153,0.6)]",
          text: "text-emerald-300",
          bg: "bg-emerald-500/10 border-emerald-500/20",
        };
    }
  };

  const colors = getThemeColors();

  return (
    <div id="focus-timer-card" className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-xl flex flex-col items-center">
      {/* Mode Switches */}
      <div className="flex bg-black/40 p-1 rounded-full border border-white/5 mb-6 w-full max-w-xs">
        <button
          onClick={() => handleModeChange("work")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-full text-[10px] font-medium uppercase tracking-wider transition-all ${
            mode === "work" ? "bg-white/10 text-white shadow" : "text-gray-400 hover:text-white"
          }`}
        >
          <Flame className="h-3 w-3" /> Focus
        </button>
        <button
          onClick={() => handleModeChange("shortBreak")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-full text-[10px] font-medium uppercase tracking-wider transition-all ${
            mode === "shortBreak" ? "bg-white/10 text-white shadow" : "text-gray-400 hover:text-white"
          }`}
        >
          <Coffee className="h-3 w-3" /> Break
        </button>
        <button
          onClick={() => handleModeChange("longBreak")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-full text-[10px] font-medium uppercase tracking-wider transition-all ${
            mode === "longBreak" ? "bg-white/10 text-white shadow" : "text-gray-400 hover:text-white"
          }`}
        >
          <Coffee className="h-3 w-3" /> Long Break
        </button>
      </div>

      {/* Circle Clock HUD */}
      <div className="relative flex items-center justify-center w-48 h-48 mb-6">
        <svg className="w-full h-full transform -rotate-90">
          {/* Base track circle */}
          <circle
            cx="96"
            cy="96"
            r={radius}
            className="stroke-white/5"
            strokeWidth="6"
            fill="transparent"
          />
          {/* Active progress track */}
          <circle
            cx="96"
            cy="96"
            r={radius}
            className={`${colors.stroke} ${colors.glow} transition-all duration-300`}
            strokeWidth="6"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={isNaN(strokeDashoffset) ? 0 : strokeDashoffset}
            strokeLinecap="round"
          />
        </svg>

        {/* Inner timer text overlay */}
        <div className="absolute text-center flex flex-col items-center">
          <motion.span
            key={timeLeft}
            initial={{ opacity: 0.8 }}
            animate={{ opacity: 1 }}
            className={`text-3xl font-mono font-semibold tracking-tight ${colors.text}`}
          >
            {formatTime(timeLeft)}
          </motion.span>
          <span className="text-[9px] text-gray-400 uppercase tracking-widest mt-1">
            {mode === "work" ? "Concentrate" : "Rest Mind"}
          </span>
          <span className="text-[8px] font-medium text-gray-500 max-w-[100px] truncate mt-0.5">
            {spaceName}
          </span>
        </div>
      </div>

      {/* Core Controls */}
      <div className="flex items-center gap-4 mb-5">
        <button
          onClick={handleReset}
          title="Reset timer"
          className="p-2 bg-white/5 border border-white/5 rounded-full text-gray-300 hover:bg-white/10 hover:text-white transition-all active:scale-95"
        >
          <RotateCcw className="h-4 w-4" />
        </button>

        <button
          onClick={handleToggle}
          className={`p-4 rounded-full flex items-center justify-center transition-all active:scale-95 shadow-lg ${
            isActive
              ? "bg-red-500/20 text-red-300 hover:bg-red-500/30 border border-red-500/30"
              : "bg-white text-black hover:bg-gray-100 shadow-[0_0_20px_rgba(255,255,255,0.2)]"
          }`}
        >
          {isActive ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 fill-black" />}
        </button>

        <button
          onClick={() => {
            if (mode === "work") {
              const elapsedMins = Math.max(1, Math.round((duration - timeLeft) / 60) || 1);
              setReflectionData({ minutes: elapsedMins });
              setReflectionNote("");
              handleModeChange("shortBreak");
            } else {
              handleModeChange("work");
            }
          }}
          title="Skip section"
          className="p-2 bg-white/5 border border-white/5 rounded-full text-gray-300 hover:bg-white/10 hover:text-white transition-all active:scale-95"
        >
          <SkipForward className="h-4 w-4" />
        </button>
      </div>

      {/* Focus Length Customizers */}
      {mode === "work" && (
        <div className="flex gap-2 w-full justify-center">
          {[15, 25, 45, 60].map((mins) => (
            <button
              key={mins}
              onClick={() => handleQuickDuration(mins)}
              className={`px-3 py-1 bg-black/40 hover:bg-white/5 border text-[10px] font-semibold font-mono rounded-full tracking-wider transition-all ${
                duration === mins * 60
                  ? "text-cyan-300 border-cyan-500/30 bg-cyan-500/5 shadow-[0_0_10px_rgba(0,241,254,0.1)]"
                  : "text-gray-400 border-white/5"
              }`}
            >
              {mins}M
            </button>
          ))}
        </div>
      )}

      {/* Deep Focus Toggle Switch */}
      <div className="mt-5 pt-4 border-t border-white/5 w-full flex items-center justify-between px-2">
        <div className="flex flex-col">
          <span className="text-[10px] font-bold text-white uppercase tracking-wider">Deep Focus Mode</span>
          <span className="text-[8px] text-gray-400 font-mono">Hides HUD and navigation</span>
        </div>
        <button
          onClick={() => onToggleDeepFocus?.(!deepFocusEnabled)}
          className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
            deepFocusEnabled ? "bg-[#ecb1ff]" : "bg-white/10"
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-[#131315] shadow-lg ring-0 transition duration-200 ease-in-out ${
              deepFocusEnabled ? "translate-x-4" : "translate-x-0"
            }`}
          />
        </button>
      </div>

      {/* Post-Session Reflection Modal */}
      <AnimatePresence>
        {reflectionData && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
          >
            <div className="bg-[#12141d] border border-cyan-500/30 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
              
              <div className="flex items-center gap-3">
                <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-300">
                  <Sparkles className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white uppercase tracking-wider">
                    Session Synthesized!
                  </h3>
                  <p className="text-xs text-gray-400">
                    +{reflectionData.minutes} mins logged in <span className="text-cyan-300 font-semibold">{spaceName}</span>
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-300 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-cyan-400" /> Session Reflection & Notes
                  </span>
                  <span className="text-[10px] font-normal text-gray-500 font-mono">Optional</span>
                </label>
                <textarea
                  value={reflectionNote}
                  onChange={(e) => setReflectionNote(e.target.value)}
                  placeholder="What did you accomplish or observe during this focus run?"
                  rows={3}
                  autoFocus
                  className="w-full bg-black/50 border border-white/10 focus:border-cyan-400/60 rounded-xl p-3 text-xs text-white placeholder-gray-500 focus:outline-none transition-colors resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleSkipReflection}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
                >
                  Skip Note
                </button>
                <button
                  type="button"
                  onClick={handleSaveReflection}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-cyan-400 hover:bg-cyan-300 text-black shadow-[0_0_15px_rgba(6,182,212,0.4)] transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <CheckCircle2 className="h-4 w-4" /> Save Reflection
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
