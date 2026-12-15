import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  Activity, 
  ShieldCheck, 
  Moon, 
  Music, 
  MessageSquare, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  Radio,
  Zap,
  Flame,
  Volume2
} from "lucide-react";
import { DiagnosticProfile } from "../lib/BehavioralTelemetry";
import { soundEngine } from "../lib/soundEngine";
import { useResonance } from "../context/ResonanceContext";

export interface AuraResonanceReportProps {
  isOpen: boolean;
  onClose: () => void;
  profile: DiagnosticProfile;
  onEnterCelestialVault?: () => void;
  onNavigateToSpace?: (spaceId: "talk" | "ambiance" | "focus" | "vault") => void;
}

export default function AuraResonanceReport({
  isOpen,
  onClose,
  profile,
  onEnterCelestialVault,
  onNavigateToSpace
}: AuraResonanceReportProps) {
  const { triggerSanctuaryPulse, recordNavigation } = useResonance();

  if (!isOpen || !profile) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-2xl overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 25 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 25 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-2xl my-auto rounded-[36px] bg-gradient-to-b from-[#13151f] via-[#0d0e14] to-[#050608] border border-white/15 p-6 sm:p-8 shadow-[0_25px_90px_rgba(0,0,0,0.9)] relative overflow-hidden text-left select-none"
      >
        {/* Dynamic Multi-Color Glow Atmosphere behind modal */}
        <div 
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-[480px] h-60 rounded-full blur-[90px] pointer-events-none opacity-40 transition-all duration-700"
          style={{ background: profile.primaryColor }}
        />

        {/* Top Header Badge & Close Button */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6 relative z-10">
          <div className="flex items-center gap-3">
            <div 
              className="w-10 h-10 rounded-2xl flex items-center justify-center text-white text-lg shadow-lg border border-white/20"
              style={{ background: profile.primaryColor }}
            >
              {profile.badgeEmoji}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-mono uppercase tracking-widest text-amber-300 font-bold px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30">
                  DAILY 24-HOUR RESONANCE REPORT
                </span>
                <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Telemetry Locked
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight mt-0.5">
                Aura State: {profile.name}
              </h2>
            </div>
          </div>

          <button
            onClick={() => {
              soundEngine.playScribeTick();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-stone-400 hover:text-white flex items-center justify-center text-xs font-mono transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* ================================================================= */}
        {/* 1. ANIMATED 24-HOUR RGB PROFILE AURA RING ASSIGNED BADGE          */}
        {/* ================================================================= */}
        <div className="p-5 rounded-3xl bg-black/60 border border-white/10 backdrop-blur-md relative overflow-hidden flex flex-col sm:flex-row items-center gap-5 z-10">
          
          {/* Animated 360 RGB Glowing Aura Avatar Ring */}
          <div className="relative flex-shrink-0 flex items-center justify-center">
            {/* Continuous Rotating Multi-Color Ring */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
              className="w-24 h-24 rounded-full p-[3px] shadow-2xl"
              style={{
                background: profile.rgbGradient || `conic-gradient(from 0deg, ${profile.primaryColor}, ${profile.secondaryColor}, #fbbf24, ${profile.primaryColor})`,
                boxShadow: profile.glowShadow
              }}
            >
              <div className="w-full h-full rounded-full bg-[#0d0e14] flex items-center justify-center text-2xl">
                {profile.badgeEmoji}
              </div>
            </motion.div>

            {/* Pulsing Starlight Shimmer */}
            <div className="absolute inset-0 rounded-full animate-ping opacity-20 pointer-events-none" style={{ background: profile.primaryColor }} />
          </div>

          {/* Aura State Metadata */}
          <div className="space-y-1.5 text-center sm:text-left flex-1">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <span className="text-[10px] font-mono uppercase tracking-widest text-amber-300 font-bold">
                {profile.auraTitle}
              </span>
              <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-emerald-300">
                ACTIVE FOR 24H
              </span>
            </div>
            <h3 className="text-lg font-black text-white">
              {profile.name} Frequency Profile
            </h3>
            <p className="text-xs text-stone-300 font-light leading-relaxed">
              {profile.recommendation}
            </p>
          </div>
        </div>

        {/* ================================================================= */}
        {/* 2. TELEMETRY METRICS BREAKDOWN                                   */}
        {/* ================================================================= */}
        <div className="my-5 grid grid-cols-2 sm:grid-cols-4 gap-3 relative z-10">
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <span className="text-[8px] font-mono uppercase tracking-wider text-stone-400 block">
              Kinetic Velocity
            </span>
            <span className="text-xs font-mono font-bold text-amber-300 block">
              {profile.nervousSystemVelocity}
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <span className="text-[8px] font-mono uppercase tracking-wider text-stone-400 block">
              Jitter Index (σ)
            </span>
            <span className="text-xs font-mono font-bold text-cyan-300 block">
              {profile.jitterIndex} σ
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <span className="text-[8px] font-mono uppercase tracking-wider text-stone-400 block">
              Interaction Latency
            </span>
            <span className="text-xs font-mono font-bold text-purple-300 block">
              {profile.clickLatencyMs} ms
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
            <span className="text-[8px] font-mono uppercase tracking-wider text-stone-400 block">
              Rhythm Continuity
            </span>
            <span className="text-xs font-mono font-bold text-emerald-300 block">
              {profile.rhythmContinuityPct}% Coherence
            </span>
          </div>
        </div>

        {/* ================================================================= */}
        {/* 3. RECOMMENDED SOLFEGGIO ACOUSTIC TUNING                          */}
        {/* ================================================================= */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-950/20 via-purple-950/20 to-black/50 border border-amber-400/20 flex items-center justify-between relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
              <Radio className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[9px] font-mono uppercase tracking-widest text-amber-300 block">
                RECOMMENDED ACOUSTIC TUNING
              </span>
              <span className="text-xs font-bold text-white">
                {profile.frequencyName} ({profile.soundHertz}Hz)
              </span>
            </div>
          </div>

          <span className="text-[10px] font-mono text-stone-400 uppercase">
            Suggested Next: <strong className="text-amber-200">{profile.suggestedSpace}</strong>
          </span>
        </div>

        {/* ================================================================= */}
        {/* 4. ACTION CONTROLS                                                */}
        {/* ================================================================= */}
        <div className="pt-6 flex flex-wrap items-center justify-between gap-3 relative z-10">
          
          <button
            onClick={() => {
              soundEngine.playScribeTick();
              triggerSanctuaryPulse(profile.primaryColor);
              recordNavigation();
              onClose();
            }}
            className="px-5 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-stone-300 text-xs font-mono uppercase tracking-wider transition-all cursor-pointer"
          >
            Acknowledge & Close
          </button>

          <div className="flex items-center gap-2">
            {onEnterCelestialVault && (
              <button
                onClick={() => {
                  soundEngine.playHaloChime();
                  triggerSanctuaryPulse("#fbbf24");
                  recordNavigation();
                  onClose();
                  onEnterCelestialVault();
                }}
                className="px-6 py-3 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-amber-400 text-white font-bold text-xs uppercase tracking-widest flex items-center gap-2 shadow-[0_0_30px_rgba(168,85,247,0.4)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                <Moon className="w-3.5 h-3.5" />
                <span>Enter The Celestial Vault</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            {onNavigateToSpace && (
              <button
                onClick={() => {
                  soundEngine.playAuraHarmonic("positive", 0.6);
                  triggerSanctuaryPulse(profile.primaryColor);
                  recordNavigation();
                  onClose();
                  onNavigateToSpace("talk");
                }}
                className="px-5 py-3 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5 text-amber-300" />
                <span>Talk with Host</span>
              </button>
            )}
          </div>
        </div>

      </motion.div>
    </div>
  );
}
