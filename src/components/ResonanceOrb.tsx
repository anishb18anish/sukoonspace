import React, { useState, useRef, useEffect } from "react";
import { useResonance, ResonanceState } from "../context/ResonanceContext";
import { Sparkles, Activity, MousePointer, Keyboard, Clock, RefreshCw, Zap, ShieldAlert, Waves } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function ResonanceOrb() {
  const {
    resonanceState,
    manualOverrideState,
    metrics,
    setManualOverrideState,
    triggerSanctuaryPulse,
  } = useResonance();

  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  // Close popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const getStateConfig = (state: ResonanceState) => {
    switch (state) {
      case "HIGH_STRESS":
        return {
          label: "SOOTHING MODE",
          shortLabel: "SOOTHING",
          orbGradient: "from-amber-400 via-amber-500 to-orange-500",
          glowColor: "rgba(245, 158, 11, 0.6)",
          textColor: "text-amber-300",
          bgColor: "bg-amber-500/10",
          borderColor: "border-amber-400/40",
          badgeBg: "bg-amber-400/20 border-amber-400/50 text-amber-300",
          iconColor: "text-amber-400",
          description: "Calm, grounding visuals & ultra-concise bot responses to prevent sensory overload.",
        };
      case "DEEP_FLOW":
        return {
          label: "DEEP FLOW",
          shortLabel: "DEEP FLOW",
          orbGradient: "from-purple-400 via-fuchsia-500 to-emerald-400",
          glowColor: "rgba(168, 85, 247, 0.7)",
          textColor: "text-purple-300",
          bgColor: "bg-purple-500/10",
          borderColor: "border-purple-400/40",
          badgeBg: "bg-purple-400/20 border-purple-400/50 text-purple-300",
          iconColor: "text-purple-300",
          description: "Amethyst halos, rich glass blurs & deep reflective AI companionship.",
        };
      default:
        return {
          label: "UNWINDING",
          shortLabel: "UNWINDING",
          orbGradient: "from-cyan-400 via-emerald-400 to-indigo-500",
          glowColor: "rgba(6, 182, 212, 0.6)",
          textColor: "text-cyan-300",
          bgColor: "bg-cyan-500/10",
          borderColor: "border-cyan-400/40",
          badgeBg: "bg-cyan-400/20 border-cyan-400/50 text-cyan-300",
          iconColor: "text-cyan-400",
          description: "Balanced ambient lighting, fluid interaction, and supportive sanctuary space.",
        };
    }
  };

  const config = getStateConfig(resonanceState);

  const formatDwellTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  };

  return (
    <div className="relative inline-block" ref={popoverRef}>
      {/* 3D Glass Pulsing Badge Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border backdrop-blur-xl transition-all duration-300 active:scale-95 cursor-pointer shadow-lg hover:border-white/40 ${config.bgColor} ${config.borderColor}`}
        title="View Real-Time Behavioral Resonance Sync Status"
      >
        {/* Pulsing 3D Glass Orb */}
        <div className="relative flex items-center justify-center w-3.5 h-3.5">
          <motion.div
            animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0.2, 0.6] }}
            transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
            className={`absolute inset-0 rounded-full bg-gradient-to-r ${config.orbGradient} blur-[3px]`}
          />
          <div className={`w-2.5 h-2.5 rounded-full bg-gradient-to-r ${config.orbGradient} shadow-[0_0_10px_rgba(255,255,255,0.8)]`} />
        </div>

        {/* Text Label */}
        <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider">
          <Sparkles className={`h-3 w-3 ${config.iconColor} animate-pulse`} />
          <span className="text-stone-300 hidden sm:inline">RESONANCE:</span>
          <span className={`${config.textColor} drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]`}>
            {config.shortLabel}
          </span>
          {manualOverrideState && (
            <span className="text-[8px] px-1.5 py-0.2 rounded bg-white/10 text-stone-300 border border-white/20">
              MANUAL
            </span>
          )}
        </div>
      </button>

      {/* Real-time Telemetry Dashboard Popover */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 mt-3 w-80 sm:w-96 p-5 bg-[#0b0c14]/95 border border-white/15 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.8)] backdrop-blur-2xl z-50 text-left space-y-4 font-sans"
          >
            {/* Popover Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <div className={`p-2 rounded-xl bg-gradient-to-br ${config.orbGradient} text-black font-bold`}>
                  <Activity className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                    Resonance Sync Engine
                  </h4>
                  <p className="text-[10px] text-stone-400">Behavioral Telemetry & Adaptive Morphing</p>
                </div>
              </div>

              <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full border ${config.badgeBg}`}>
                {manualOverrideState ? "OVERRIDDEN" : "AUTO-SYNC ACTIVE"}
              </span>
            </div>

            {/* Current State Indicator */}
            <div className={`p-3 rounded-2xl border ${config.borderColor} ${config.bgColor} space-y-1`}>
              <div className="flex items-center justify-between">
                <span className={`text-xs font-bold ${config.textColor} flex items-center gap-1.5`}>
                  <Zap className="h-3.5 w-3.5" /> {config.label}
                </span>
                <span className="text-[9px] font-mono text-stone-400">Morphing over 3.0s</span>
              </div>
              <p className="text-[11px] text-stone-300 leading-snug">{config.description}</p>
            </div>

            {/* Behavioral Telemetry Metrics Grid */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-stone-400 flex items-center gap-1">
                <Activity className="h-3 w-3 text-cyan-400" /> Interaction Metrics
              </span>

              <div className="grid grid-cols-2 gap-2 text-xs">
                {/* Cursor Rhythm */}
                <div className="p-2.5 bg-black/50 border border-white/10 rounded-xl space-y-0.5">
                  <div className="flex items-center justify-between text-stone-400 text-[10px]">
                    <span className="flex items-center gap-1">
                      <MousePointer className="h-3 w-3 text-cyan-400" /> Cursor Speed
                    </span>
                  </div>
                  <div className="font-mono font-bold text-white text-xs">
                    {metrics.cursorVelocityPxSec} px/s
                  </div>
                  <div className="text-[9px] text-stone-400">{metrics.cursorRhythm}</div>
                </div>

                {/* Keystroke Cadence */}
                <div className="p-2.5 bg-black/50 border border-white/10 rounded-xl space-y-0.5">
                  <div className="flex items-center justify-between text-stone-400 text-[10px]">
                    <span className="flex items-center gap-1">
                      <Keyboard className="h-3 w-3 text-purple-400" /> Typing Cadence
                    </span>
                  </div>
                  <div className="font-mono font-bold text-white text-xs">
                    {metrics.typingSpeedMs} ms delay
                  </div>
                  <div className="text-[9px] text-stone-400">{metrics.typingCadence}</div>
                </div>

                {/* Dwell Time */}
                <div className="p-2.5 bg-black/50 border border-white/10 rounded-xl space-y-0.5">
                  <div className="flex items-center justify-between text-stone-400 text-[10px]">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3 text-amber-400" /> Dwell Time
                    </span>
                  </div>
                  <div className="font-mono font-bold text-white text-xs">
                    {formatDwellTime(metrics.dwellTimeSec)}
                  </div>
                  <div className="text-[9px] text-stone-400">Sanctuary Station</div>
                </div>

                {/* Nav Switches */}
                <div className="p-2.5 bg-black/50 border border-white/10 rounded-xl space-y-0.5">
                  <div className="flex items-center justify-between text-stone-400 text-[10px]">
                    <span className="flex items-center gap-1">
                      <Zap className="h-3 w-3 text-emerald-400" /> Nav Velocity
                    </span>
                  </div>
                  <div className="font-mono font-bold text-white text-xs">
                    {metrics.navigationCount} / min
                  </div>
                  <div className="text-[9px] text-stone-400">Space Switches</div>
                </div>
              </div>
            </div>

            {/* Manual Override Controls */}
            <div className="space-y-2 pt-1 border-t border-white/10">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-stone-400">
                  Select Resonance Aura Mode
                </span>
                {manualOverrideState && (
                  <button
                    onClick={() => setManualOverrideState(null)}
                    className="text-[10px] text-cyan-400 hover:underline font-mono flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="h-2.5 w-2.5" /> Resume Auto-Sync
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "HIGH_STRESS", label: "Soothing", color: "hover:border-amber-400 text-amber-300" },
                  { id: "NEUTRAL", label: "Unwinding", color: "hover:border-cyan-400 text-cyan-300" },
                  { id: "DEEP_FLOW", label: "Deep Flow", color: "hover:border-purple-400 text-purple-300" },
                ].map((item) => {
                  const isSelected = resonanceState === item.id && manualOverrideState === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setManualOverrideState(item.id as ResonanceState)}
                      className={`px-2.5 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                        isSelected
                          ? "bg-white/15 border-amber-400 text-white shadow-[0_0_12px_rgba(245,158,11,0.3)]"
                          : `bg-black/40 border-white/10 ${item.color}`
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Trigger Shared Sanctuary Ripple Button */}
            <button
              onClick={() => triggerSanctuaryPulse()}
              className="w-full py-2.5 bg-gradient-to-r from-purple-500 via-cyan-500 to-emerald-400 text-black font-bold text-xs rounded-xl shadow-lg hover:opacity-95 transition-all active:scale-98 flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider"
            >
              <Waves className="h-4 w-4" /> Emit Shared Sanctuary Pulse
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
