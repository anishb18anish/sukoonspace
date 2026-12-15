import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  MessageSquare, 
  Moon, 
  Heart, 
  ArrowRight, 
  Volume2, 
  Compass, 
  Radio, 
  ShieldCheck,
  Star,
  CheckCircle2,
  RefreshCw,
  Waves,
  Eye
} from "lucide-react";
import { soundEngine } from "../lib/soundEngine";
import { useResonance } from "../context/ResonanceContext";
import { DiagnosticProfile, getSavedDailyProfile } from "../lib/BehavioralTelemetry";
import { AuraShaderPreset } from "./AuraShaderCanvas";

export interface AuraCuratorHostProps {
  onStart1MinCheckin: () => void;
  onEnterCelestialVault: (preset?: AuraShaderPreset) => void;
  onNavigateToSpace?: (spaceId: "talk" | "ambiance" | "focus" | "vault") => void;
  activePreset?: AuraShaderPreset;
  onSelectPreset?: (preset: AuraShaderPreset) => void;
  className?: string;
}

export default function AuraCuratorHost({
  onStart1MinCheckin,
  onEnterCelestialVault,
  onNavigateToSpace,
  activePreset = "celestial-vault",
  onSelectPreset,
  className = ""
}: AuraCuratorHostProps) {
  const { triggerSanctuaryPulse, recordNavigation } = useResonance();
  const [activeHost, setActiveHost] = useState<"Stella" | "Luna">("Stella");
  const [curatorMessage, setCuratorMessage] = useState<string>(
    "Welcome to your sanctuary. I am Stella, your sanctuary curator. Settle into the 3D acoustic field and choose how you wish to calibrate today."
  );
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  const savedProfile: DiagnosticProfile | null = getSavedDailyProfile();

  const handleSelectOption = (optionType: "unwind" | "analyze" | "vault" | "frequencies") => {
    soundEngine.playScribeTick();
    setSelectedTopic(optionType);
    setIsSpeaking(true);

    if (optionType === "unwind") {
      setCuratorMessage(
        activeHost === "Stella"
          ? "Unwinding begins by giving your nervous system permission to pause. Step into Verdant Tide waves or allow our 432Hz stream to restore your flow."
          : "Take a slow, nourishing breath with me. Release any tension in your shoulders. We can float through ambient soundscapes together."
      );
      triggerSanctuaryPulse("#818cf8");
      setTimeout(() => setIsSpeaking(false), 800);
    } else if (optionType === "analyze") {
      setCuratorMessage(
        "Initiating automated behavioral telemetry. Simply interact naturally with the 3D starlight field — no forms or manual inputs required."
      );
      triggerSanctuaryPulse("#fbbf24");
      setTimeout(() => {
        setIsSpeaking(false);
        onStart1MinCheckin();
      }, 900);
    } else if (optionType === "vault") {
      setCuratorMessage(
        "Transitioning you into The Celestial Vault subspace — a quiet realm of kinetic particles, starlight chimes, and timeless Solfeggio resonance."
      );
      triggerSanctuaryPulse("#c084fc");
      setTimeout(() => {
        setIsSpeaking(false);
        onEnterCelestialVault(activePreset);
      }, 800);
    } else if (optionType === "frequencies") {
      setCuratorMessage(
        "We tune each room to Solfeggio resonance: 432Hz for autonomic grounding, 528Hz for neuroplastic recovery, and 417Hz for detangling racing thoughts."
      );
      triggerSanctuaryPulse("#34d399");
      setTimeout(() => setIsSpeaking(false), 800);
    }
  };

  const handleToggleHost = () => {
    soundEngine.playScribeTick();
    const nextHost = activeHost === "Stella" ? "Luna" : "Stella";
    setActiveHost(nextHost);
    setSelectedTopic(null);
    setCuratorMessage(
      nextHost === "Stella"
        ? "Hello, I am Stella. I am here to guide you with calm clarity and gentle presence."
        : "Warm greetings, I am Luna. I will hold a soft, compassionate space for your thoughts today."
    );
    triggerSanctuaryPulse(nextHost === "Stella" ? "#fbbf24" : "#a855f7");
  };

  const handleSwitchPreset = (preset: AuraShaderPreset) => {
    if (preset === "aethel-prism") {
      soundEngine.playAuraHarmonic("positive", 0.6);
    } else {
      soundEngine.playScribeTick();
    }
    if (onSelectPreset) {
      onSelectPreset(preset);
    }
    triggerSanctuaryPulse(preset === "celestial-vault" ? "#fbbf24" : preset === "verdant-tide" ? "#2dd4bf" : "#f472b6");
  };

  return (
    <div className={`w-full p-6 sm:p-8 rounded-[36px] bg-gradient-to-b from-[#101320]/85 via-[#0c0e18]/90 to-[#06070e]/90 border border-white/15 backdrop-blur-2xl shadow-2xl relative overflow-hidden text-left ${className}`}>
      
      {/* Background Starlight & Ambient Haze */}
      <div 
        className="absolute top-0 right-1/4 w-80 h-80 rounded-full blur-[100px] pointer-events-none opacity-25 transition-all duration-700"
        style={{ background: activeHost === "Stella" ? "#fbbf24" : "#a855f7" }}
      />

      {/* Top Header & Host Persona Switcher */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-4 mb-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-400/20 border border-amber-400/30 flex items-center justify-center text-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.25)]">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-mono uppercase tracking-widest text-amber-300 font-bold px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30">
                AI SANCTUARY CURATOR
              </span>
              <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                Live Presence
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight mt-0.5">
              Host: {activeHost === "Stella" ? "Stella (Calm & Clear)" : "Luna (Warm & Restorative)"}
            </h3>
          </div>
        </div>

        {/* Switch Persona Pill */}
        <button
          onClick={handleToggleHost}
          className="px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-stone-300 hover:text-white text-xs font-mono flex items-center gap-2 transition-all cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5 text-amber-300" />
          <span>Switch Host ({activeHost === "Stella" ? "Meet Luna" : "Meet Stella"})</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* 3D ACTIVITY PRESET SWITCHING BUTTONS: CELESTIAL, VERDANT, AETHEL PRISM   */}
      {/* ========================================================================= */}
      <div className="mb-6 p-3 rounded-2xl bg-black/50 border border-white/10 backdrop-blur-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 relative z-10">
        <span className="text-[10px] font-mono uppercase tracking-widest text-stone-400 font-bold px-2">
          3D ACTIVITY PRESET:
        </span>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {/* Preset 1: Celestial Vault */}
          <button
            onClick={() => handleSwitchPreset("celestial-vault")}
            className={`px-4 py-2 rounded-xl text-xs font-mono transition-all cursor-pointer flex items-center gap-2 ${
              activePreset === "celestial-vault"
                ? "bg-purple-500/30 border border-purple-400/60 text-purple-200 font-bold shadow-[0_0_20px_rgba(168,85,247,0.3)]"
                : "bg-white/5 hover:bg-white/10 text-stone-400 hover:text-white"
            }`}
          >
            <Moon className="w-3.5 h-3.5 text-amber-300" />
            <span>[ 🌌 Celestial Vault ]</span>
          </button>

          {/* Preset 2: Verdant Tide */}
          <button
            onClick={() => handleSwitchPreset("verdant-tide")}
            className={`px-4 py-2 rounded-xl text-xs font-mono transition-all cursor-pointer flex items-center gap-2 ${
              activePreset === "verdant-tide"
                ? "bg-teal-500/30 border border-teal-400/60 text-teal-200 font-bold shadow-[0_0_20px_rgba(45,212,191,0.3)]"
                : "bg-white/5 hover:bg-white/10 text-stone-400 hover:text-white"
            }`}
          >
            <Waves className="w-3.5 h-3.5 text-cyan-300" />
            <span>[ 🌊 Verdant Tide ]</span>
          </button>

          {/* Preset 3: Aethel Prism */}
          <button
            onClick={() => handleSwitchPreset("aethel-prism")}
            className={`px-4 py-2 rounded-xl text-xs font-mono transition-all cursor-pointer flex items-center gap-2 ${
              activePreset === "aethel-prism"
                ? "bg-pink-500/30 border border-pink-400/60 text-pink-200 font-bold shadow-[0_0_20px_rgba(244,114,182,0.3)]"
                : "bg-white/5 hover:bg-white/10 text-stone-400 hover:text-white"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-pink-300" />
            <span>[ 🔮 Aethel Prism ]</span>
          </button>
        </div>
      </div>

      {/* Main Host Presentation Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10 items-center">
        
        {/* Left: Animated Holographic Host Avatar */}
        <div className="lg:col-span-4 flex flex-col items-center justify-center p-6 rounded-3xl bg-black/60 border border-white/10 backdrop-blur-md relative overflow-hidden">
          
          {/* Animated 3D Floating Avatar Orb */}
          <div className="relative my-2 flex items-center justify-center">
            <motion.div
              animate={{ 
                scale: [1, 1.05, 1],
                rotate: [0, 5, -5, 0]
              }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              className="w-28 h-28 rounded-full p-[3px] shadow-[0_0_40px_rgba(251,191,36,0.3)] relative z-10"
              style={{
                background: activeHost === "Stella" 
                  ? "conic-gradient(from 0deg, #fbbf24, #f59e0b, #6366f1, #fbbf24)"
                  : "conic-gradient(from 0deg, #c084fc, #ec4899, #38bdf8, #c084fc)"
              }}
            >
              <div className="w-full h-full rounded-full bg-[#0d0e15] flex flex-col items-center justify-center text-4xl shadow-inner">
                {activeHost === "Stella" ? "✨" : "🌙"}
              </div>
            </motion.div>

            {/* Glowing Sound Wave Ring */}
            <div 
              className="absolute inset-0 rounded-full animate-ping opacity-25 pointer-events-none"
              style={{ background: activeHost === "Stella" ? "#fbbf24" : "#a855f7" }}
            />
          </div>

          <div className="text-center mt-3 space-y-1">
            <h4 className="text-base font-bold text-white">
              {activeHost}
            </h4>
            <span className="text-[10px] font-mono text-stone-400 uppercase tracking-widest block">
              {activeHost === "Stella" ? "Autonomous Flow Curator" : "Empathetic Presence"}
            </span>
          </div>

          {/* Active 24H Aura Badge Preview if calibrated */}
          {savedProfile && (
            <div className="mt-4 pt-3 border-t border-white/10 w-full text-center">
              <span className="text-[8px] font-mono uppercase text-stone-400 block tracking-wider">
                Assigned 24H Profile
              </span>
              <span 
                className="text-xs font-mono font-bold mt-0.5 inline-block px-2.5 py-0.5 rounded-full border border-white/20 text-white"
                style={{ background: savedProfile.primaryColor + "33" }}
              >
                {savedProfile.badgeEmoji} {savedProfile.name} Aura
              </span>
            </div>
          )}
        </div>

        {/* Right: Gentle Dialogue & Interactive Prompts */}
        <div className="lg:col-span-8 space-y-5">
          
          {/* Dialogue Message Box */}
          <div className="p-5 sm:p-6 rounded-3xl bg-black/70 border border-white/10 backdrop-blur-md relative overflow-hidden">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[9px] font-mono uppercase tracking-widest text-amber-300 font-bold">
                {activeHost}'S SANCTUARY GUIDANCE
              </span>
              {isSpeaking && (
                <span className="text-[9px] font-mono text-cyan-300 animate-pulse">
                  ● speaking...
                </span>
              )}
            </div>

            <p className="text-sm sm:text-base text-stone-200 font-light leading-relaxed min-h-[55px]">
              "{curatorMessage}"
            </p>
          </div>

          {/* 3 Core Interactive Prompts requested by User */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            
            {/* Prompt 1: How can I help you unwind */}
            <button
              onClick={() => handleSelectOption("unwind")}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-2 ${
                selectedTopic === "unwind"
                  ? "bg-indigo-500/20 border-indigo-400/50 shadow-[0_0_20px_rgba(99,102,241,0.3)] text-white"
                  : "bg-white/5 border-white/10 hover:bg-white/10 text-stone-300"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">💬</span>
                <span className="text-[10px] font-mono uppercase tracking-widest text-indigo-300 font-bold">
                  UNWIND & REST
                </span>
              </div>
              <p className="text-xs font-bold leading-snug">
                "How can I help you unwind right now?"
              </p>
            </button>

            {/* Prompt 2: Analyze My Aura State (1-Min Check-In) */}
            <button
              onClick={() => handleSelectOption("analyze")}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-2 ${
                selectedTopic === "analyze"
                  ? "bg-amber-500/20 border-amber-400/50 shadow-[0_0_20px_rgba(251,191,36,0.3)] text-white"
                  : "bg-white/5 border-white/10 hover:bg-white/10 text-stone-300"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">🔮</span>
                <span className="text-[10px] font-mono uppercase tracking-widest text-amber-300 font-bold">
                  AUTO-TELEMETRY
                </span>
              </div>
              <p className="text-xs font-bold leading-snug">
                "Analyze My Aura State (1-Min Check-In)"
              </p>
            </button>

            {/* Prompt 3: Enter The Celestial Vault */}
            <button
              onClick={() => handleSelectOption("vault")}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-2 ${
                selectedTopic === "vault"
                  ? "bg-purple-500/20 border-purple-400/50 shadow-[0_0_20px_rgba(168,85,247,0.3)] text-white"
                  : "bg-white/5 border-white/10 hover:bg-white/10 text-stone-300"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">🌌</span>
                <span className="text-[10px] font-mono uppercase tracking-widest text-purple-300 font-bold">
                  LUXURY SUBSPACE
                </span>
              </div>
              <p className="text-xs font-bold leading-snug">
                "Enter The Celestial Vault Subspace"
              </p>
            </button>

          </div>

        </div>

      </div>

    </div>
  );
}
