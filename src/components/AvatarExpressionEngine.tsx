import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Brain, Heart, Eye, HelpCircle, Moon, Sun, Terminal, BookOpen, Smile, Flame } from "lucide-react";

export type CompanionId = "stella" | "luna" | "aero" | "nico" | "sophia";

export type AvatarExpression =
  | "LISTENING_ATTENTIVE"
  | "THOUGHTFUL_PONDERING"
  | "WARM_COMFORTING"
  | "SURPRISED_CURIOUS"
  | "DEEP_EMPATHY"
  | "CONCERNED";

export interface AvatarExpressionEngineProps {
  companionId: CompanionId;
  expression?: AvatarExpression | string;
  isThinking?: boolean;
  isSpeaking?: boolean;
  className?: string;
  customOverlayText?: string;
}

// Detailed Studio-Ghibli / Cyberpunk-Soft 2D Anime Artwork & Expression Configs
const COMPANION_PORTRAITS: Record<CompanionId, Record<AvatarExpression, { url: string; aura: string; badge: string; accentColor: string; ghibliGradient: string; avatarSymbol: string }>> = {
  stella: {
    LISTENING_ATTENTIVE: {
      url: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80",
      aura: "from-amber-500/30 via-indigo-900/40 to-black/90",
      badge: "Attentive",
      accentColor: "#f59e0b",
      ghibliGradient: "from-amber-400 via-indigo-600 to-indigo-950",
      avatarSymbol: "✨",
    },
    THOUGHTFUL_PONDERING: {
      url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80",
      aura: "from-purple-600/35 via-indigo-950/50 to-black/95",
      badge: "Pondering",
      accentColor: "#a855f7",
      ghibliGradient: "from-purple-400 via-indigo-800 to-slate-950",
      avatarSymbol: "🤔",
    },
    WARM_COMFORTING: {
      url: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80",
      aura: "from-amber-400/35 via-rose-900/30 to-black/90",
      badge: "Warm Smile",
      accentColor: "#fbbf24",
      ghibliGradient: "from-amber-300 via-rose-500 to-indigo-900",
      avatarSymbol: "😊",
    },
    SURPRISED_CURIOUS: {
      url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
      aura: "from-cyan-500/30 via-amber-600/30 to-black/90",
      badge: "Curious",
      accentColor: "#06b6d4",
      ghibliGradient: "from-cyan-300 via-amber-400 to-indigo-900",
      avatarSymbol: "✨",
    },
    DEEP_EMPATHY: {
      url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80",
      aura: "from-rose-500/30 via-indigo-900/40 to-black/90",
      badge: "Deep Empathy",
      accentColor: "#f43f5e",
      ghibliGradient: "from-rose-400 via-purple-700 to-indigo-950",
      avatarSymbol: "💖",
    },
    CONCERNED: {
      url: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80",
      aura: "from-amber-600/30 via-rose-950/40 to-black/90",
      badge: "Concerned",
      accentColor: "#f59e0b",
      ghibliGradient: "from-amber-500 via-rose-800 to-slate-950",
      avatarSymbol: "😟",
    },
  },
  luna: {
    LISTENING_ATTENTIVE: {
      url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
      aura: "from-sky-500/30 via-slate-900/40 to-black/90",
      badge: "Attentive",
      accentColor: "#38bdf8",
      ghibliGradient: "from-sky-400 via-indigo-800 to-slate-950",
      avatarSymbol: "🌙",
    },
    THOUGHTFUL_PONDERING: {
      url: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80",
      aura: "from-purple-500/35 via-slate-950/50 to-black/95",
      badge: "Pondering",
      accentColor: "#c084fc",
      ghibliGradient: "from-purple-400 via-sky-800 to-slate-950",
      avatarSymbol: "🤔",
    },
    WARM_COMFORTING: {
      url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
      aura: "from-indigo-400/30 via-slate-900/40 to-black/90",
      badge: "Warm Smile",
      accentColor: "#818cf8",
      ghibliGradient: "from-indigo-300 via-purple-600 to-slate-950",
      avatarSymbol: "😊",
    },
    SURPRISED_CURIOUS: {
      url: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=800&q=80",
      aura: "from-teal-400/30 via-sky-900/30 to-black/90",
      badge: "Curious",
      accentColor: "#2dd4bf",
      ghibliGradient: "from-teal-300 via-indigo-600 to-slate-950",
      avatarSymbol: "✨",
    },
    DEEP_EMPATHY: {
      url: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80",
      aura: "from-fuchsia-500/30 via-purple-950/40 to-black/90",
      badge: "Deep Empathy",
      accentColor: "#e879f9",
      ghibliGradient: "from-fuchsia-400 via-indigo-900 to-black",
      avatarSymbol: "💖",
    },
    CONCERNED: {
      url: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80",
      aura: "from-sky-600/30 via-slate-950/40 to-black/90",
      badge: "Concerned",
      accentColor: "#0284c7",
      ghibliGradient: "from-sky-500 via-indigo-900 to-black",
      avatarSymbol: "😟",
    },
  },
  aero: {
    LISTENING_ATTENTIVE: {
      url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80",
      aura: "from-emerald-500/30 via-teal-950/40 to-black/90",
      badge: "Attentive",
      accentColor: "#10b981",
      ghibliGradient: "from-emerald-400 via-teal-700 to-zinc-950",
      avatarSymbol: "🍃",
    },
    THOUGHTFUL_PONDERING: {
      url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80",
      aura: "from-amber-500/30 via-emerald-950/50 to-black/95",
      badge: "Pondering",
      accentColor: "#f59e0b",
      ghibliGradient: "from-amber-400 via-emerald-800 to-slate-950",
      avatarSymbol: "🤔",
    },
    WARM_COMFORTING: {
      url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80",
      aura: "from-emerald-400/35 via-teal-900/40 to-black/90",
      badge: "Warm Smile",
      accentColor: "#34d399",
      ghibliGradient: "from-emerald-300 via-amber-400 to-teal-950",
      avatarSymbol: "😊",
    },
    SURPRISED_CURIOUS: {
      url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80",
      aura: "from-cyan-400/30 via-emerald-900/30 to-black/90",
      badge: "Curious",
      accentColor: "#22d3ee",
      ghibliGradient: "from-cyan-300 via-emerald-500 to-zinc-950",
      avatarSymbol: "✨",
    },
    DEEP_EMPATHY: {
      url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80",
      aura: "from-teal-500/30 via-emerald-950/40 to-black/90",
      badge: "Deep Empathy",
      accentColor: "#14b8a6",
      ghibliGradient: "from-teal-400 via-emerald-800 to-black",
      avatarSymbol: "💖",
    },
    CONCERNED: {
      url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80",
      aura: "from-emerald-600/30 via-teal-950/40 to-black/90",
      badge: "Concerned",
      accentColor: "#059669",
      ghibliGradient: "from-emerald-500 via-teal-800 to-black",
      avatarSymbol: "😟",
    },
  },
  nico: {
    LISTENING_ATTENTIVE: {
      url: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80",
      aura: "from-cyan-500/30 via-zinc-900/50 to-black/90",
      badge: "Attentive",
      accentColor: "#06b6d4",
      ghibliGradient: "from-cyan-400 via-blue-700 to-zinc-950",
      avatarSymbol: "⚡",
    },
    THOUGHTFUL_PONDERING: {
      url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
      aura: "from-blue-600/35 via-zinc-950/60 to-black/95",
      badge: "Pondering",
      accentColor: "#3b82f6",
      ghibliGradient: "from-blue-400 via-cyan-800 to-black",
      avatarSymbol: "🤔",
    },
    WARM_COMFORTING: {
      url: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80",
      aura: "from-amber-400/30 via-zinc-900/40 to-black/90",
      badge: "Warm Smile",
      accentColor: "#f59e0b",
      ghibliGradient: "from-amber-300 via-cyan-600 to-zinc-950",
      avatarSymbol: "😊",
    },
    SURPRISED_CURIOUS: {
      url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
      aura: "from-cyan-400/35 via-blue-900/40 to-black/90",
      badge: "Curious",
      accentColor: "#22d3ee",
      ghibliGradient: "from-cyan-300 via-blue-600 to-black",
      avatarSymbol: "✨",
    },
    DEEP_EMPATHY: {
      url: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80",
      aura: "from-indigo-500/30 via-zinc-900/40 to-black/90",
      badge: "Deep Empathy",
      accentColor: "#6366f1",
      ghibliGradient: "from-indigo-400 via-blue-900 to-black",
      avatarSymbol: "💖",
    },
    CONCERNED: {
      url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
      aura: "from-cyan-600/30 via-blue-950/40 to-black/90",
      badge: "Concerned",
      accentColor: "#0284c7",
      ghibliGradient: "from-cyan-500 via-blue-800 to-black",
      avatarSymbol: "😟",
    },
  },
  sophia: {
    LISTENING_ATTENTIVE: {
      url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80",
      aura: "from-amber-600/30 via-stone-900/40 to-black/90",
      badge: "Attentive",
      accentColor: "#d97706",
      ghibliGradient: "from-amber-500 via-stone-700 to-stone-950",
      avatarSymbol: "📖",
    },
    THOUGHTFUL_PONDERING: {
      url: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=800&q=80",
      aura: "from-amber-700/35 via-stone-950/50 to-black/95",
      badge: "Pondering",
      accentColor: "#b45309",
      ghibliGradient: "from-amber-600 via-yellow-800 to-black",
      avatarSymbol: "🤔",
    },
    WARM_COMFORTING: {
      url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80",
      aura: "from-orange-500/30 via-stone-900/40 to-black/90",
      badge: "Warm Smile",
      accentColor: "#f97316",
      ghibliGradient: "from-orange-400 via-amber-600 to-stone-950",
      avatarSymbol: "😊",
    },
    SURPRISED_CURIOUS: {
      url: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=800&q=80",
      aura: "from-amber-400/30 via-yellow-900/30 to-black/90",
      badge: "Curious",
      accentColor: "#eab308",
      ghibliGradient: "from-amber-300 via-rose-500 to-stone-950",
      avatarSymbol: "✨",
    },
    DEEP_EMPATHY: {
      url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80",
      aura: "from-rose-600/30 via-stone-900/40 to-black/90",
      badge: "Deep Empathy",
      accentColor: "#e11d48",
      ghibliGradient: "from-rose-400 via-amber-800 to-stone-950",
      avatarSymbol: "💖",
    },
    CONCERNED: {
      url: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=800&q=80",
      aura: "from-amber-600/30 via-rose-900/40 to-black/90",
      badge: "Concerned",
      accentColor: "#d97706",
      ghibliGradient: "from-amber-500 via-rose-800 to-black",
      avatarSymbol: "😟",
    },
  },
};

const COMPANION_NAMES: Record<CompanionId, { name: string; title: string }> = {
  stella: { name: "Stella", title: "Celestial Grounded Friend (24)" },
  luna: { name: "Luna", title: "Intuitive Night Companion (23)" },
  aero: { name: "Aero", title: "Grounded Alpine Companion (25)" },
  nico: { name: "Nico", title: "Chill Dev Friend (24)" },
  sophia: { name: "Sophia", title: "Artistic Philosopher (26)" },
};

export const AvatarExpressionEngine: React.FC<AvatarExpressionEngineProps> = ({
  companionId = "stella",
  expression = "LISTENING_ATTENTIVE",
  isThinking = false,
  isSpeaking = false,
  className = "",
  customOverlayText,
}) => {
  // Normalize expression string
  let currentExpr: AvatarExpression = "LISTENING_ATTENTIVE";
  if (isThinking) {
    currentExpr = "THOUGHTFUL_PONDERING";
  } else if (typeof expression === "string") {
    const uppercase = expression.toUpperCase();
    if (uppercase.includes("PONDERING") || uppercase.includes("THOUGHTFUL") || uppercase.includes("ANALYZING")) {
      currentExpr = "THOUGHTFUL_PONDERING";
    } else if (uppercase.includes("COMFORTING") || uppercase.includes("WARM") || uppercase.includes("SMILE")) {
      currentExpr = "WARM_COMFORTING";
    } else if (uppercase.includes("SURPRISED") || uppercase.includes("CURIOUS") || uppercase.includes("INSPIRED")) {
      currentExpr = "SURPRISED_CURIOUS";
    } else if (uppercase.includes("EMPATHY") || uppercase.includes("DEEP") || uppercase.includes("SOLACE")) {
      currentExpr = "DEEP_EMPATHY";
    } else if (uppercase.includes("CONCERNED") || uppercase.includes("WORRIED") || uppercase.includes("ANXIOUS")) {
      currentExpr = "CONCERNED";
    } else {
      currentExpr = "LISTENING_ATTENTIVE";
    }
  }

  const portraitConfig =
    COMPANION_PORTRAITS[companionId]?.[currentExpr] ||
    COMPANION_PORTRAITS.stella.LISTENING_ATTENTIVE;

  const info = COMPANION_NAMES[companionId] || COMPANION_NAMES.stella;

  return (
    <div className={`relative flex flex-col items-center justify-center ${className}`}>
      {/* Akinator-Style 3D Glassmorphic Avatar Capsule Container */}
      <div className="relative w-64 h-84 sm:w-72 sm:h-96 rounded-3xl p-3.5 overflow-hidden border border-white/15 bg-black/60 shadow-[0_0_40px_rgba(0,0,0,0.8)] backdrop-blur-2xl transition-all duration-700 flex flex-col items-center justify-between z-10">
        {/* Dynamic Background Ambient Gradient */}
        <div className={`absolute inset-0 bg-gradient-to-b ${portraitConfig.aura} transition-all duration-700 pointer-events-none`} />

        {/* Ambient Floating Dust Particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full opacity-50 bg-amber-200"
              style={{
                width: `${Math.random() * 3 + 2}px`,
                height: `${Math.random() * 3 + 2}px`,
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
              }}
              animate={{
                y: [-10, -35, -10],
                x: [-5, 5, -5],
                opacity: [0.2, 0.7, 0.2],
              }}
              transition={{
                duration: 3 + Math.random() * 2,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.4,
              }}
            />
          ))}
        </div>

        {/* Top Header Badge */}
        <div className="relative z-20 w-full flex items-center justify-between px-1 pt-1 text-xs">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/50 border border-white/15 text-stone-200 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-semibold text-[11px] tracking-wider text-white uppercase">{info.name} • Nighttime Unwinding</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 border border-white/10 text-[10px] text-amber-300 font-mono">
            <Sparkles className="w-3 h-3 text-amber-300 animate-pulse" />
            <span>{portraitConfig.badge}</span>
          </div>
        </div>

        {/* Main High-Resolution Studio-Ghibli 2D Anime Portrait with Smooth 0.3s Cross-Fade Animation */}
        <div className="relative z-10 w-full flex-1 my-2 rounded-2xl overflow-hidden border border-white/10 bg-slate-950 flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${companionId}-${currentExpr}`}
              initial={{ opacity: 0, scale: 0.96, filter: "blur(4px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 1.04, filter: "blur(4px)" }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="relative w-full h-full flex items-center justify-center overflow-hidden"
            >
              {/* Studio Ghibli Soft Glow Fallback Backdrop */}
              <div className={`absolute inset-0 bg-gradient-to-tr ${portraitConfig.ghibliGradient} opacity-90 flex items-center justify-center`}>
                <div className="text-center space-y-2 p-4">
                  <span className="text-4xl block drop-shadow-[0_0_15px_rgba(255,255,255,0.6)] animate-pulse">
                    {portraitConfig.avatarSymbol}
                  </span>
                  <span className="text-[10px] font-mono font-bold tracking-widest text-amber-200 uppercase block">
                    {info.name} • 2D Anime Art
                  </span>
                </div>
              </div>

              {/* High Resolution Studio-Ghibli / Cyberpunk-Soft Anime Portrait Artwork Image */}
              <img
                src={portraitConfig.url}
                alt={`${info.name} - ${currentExpr}`}
                className={`absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 ${
                  currentExpr === "THOUGHTFUL_PONDERING"
                    ? "scale-105 rotate-1"
                    : currentExpr === "WARM_COMFORTING"
                    ? "scale-100"
                    : "scale-102"
                }`}
                loading="eager"
              />

              {/* Expression Lighting & Vignette Overlay matching Cabin Theme */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/20 pointer-events-none" />

              {/* Akinator Pondering Pose Overlay (Hand near chin / head tilt indicator) */}
              {currentExpr === "THOUGHTFUL_PONDERING" && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute bottom-3 right-3 bg-black/80 border border-purple-500/50 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-bold text-purple-300 flex items-center gap-1.5 shadow-lg"
                >
                  <Brain className="w-3.5 h-3.5 text-purple-400 animate-bounce" />
                  <span>🤔 Chin Pose • Pondering</span>
                </motion.div>
              )}

              {/* Warm Comforting Reassuring Glow Overlay */}
              {currentExpr === "WARM_COMFORTING" && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute bottom-3 right-3 bg-black/80 border border-amber-500/50 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-bold text-amber-300 flex items-center gap-1.5 shadow-lg"
                >
                  <Smile className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                  <span>😊 Warm Reassuring Smile</span>
                </motion.div>
              )}

              {/* Deep Empathy Heart Glow Overlay */}
              {currentExpr === "DEEP_EMPATHY" && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute bottom-3 right-3 bg-black/80 border border-rose-500/50 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-bold text-rose-300 flex items-center gap-1.5 shadow-lg"
                >
                  <Heart className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
                  <span>💖 Deep Solace & Empathy</span>
                </motion.div>
              )}

              {/* Surprised Curious Sparkle Overlay */}
              {currentExpr === "SURPRISED_CURIOUS" && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute bottom-3 right-3 bg-black/80 border border-cyan-500/50 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-bold text-cyan-300 flex items-center gap-1.5 shadow-lg"
                >
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
                  <span>✨ Curious Sparkle</span>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Status & Acoustic Waveform Bar */}
        <div className="relative z-20 w-full flex flex-col items-center gap-1 bg-black/60 border border-white/10 rounded-2xl p-2.5 backdrop-blur-md">
          <div className="w-full flex items-center justify-between text-xs">
            <span className="font-bold text-white tracking-wider">{info.name}</span>
            <span
              className="text-[10px] font-mono tracking-tight font-semibold uppercase"
              style={{ color: portraitConfig.accentColor }}
            >
              {isThinking ? "Thinking..." : isSpeaking ? "Speaking" : portraitConfig.badge}
            </span>
          </div>

          {/* Dynamic Audio Reaction Equalizer */}
          <div className="w-full flex items-center justify-center gap-1 h-3 mt-0.5">
            {[...Array(11)].map((_, i) => (
              <motion.div
                key={i}
                className="w-1 rounded-full"
                style={{
                  backgroundColor: portraitConfig.accentColor,
                }}
                animate={{
                  height: isSpeaking ? [3, 14, 3] : isThinking ? [2, 9, 2] : 3,
                  opacity: isSpeaking ? [0.6, 1, 0.6] : 0.4,
                }}
                transition={{
                  duration: isSpeaking ? 0.25 + (i % 4) * 0.08 : 0.8,
                  repeat: Infinity,
                  delay: i * 0.06,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AvatarExpressionEngine;
