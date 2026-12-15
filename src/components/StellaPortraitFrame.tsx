import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Brain, Heart, Smile } from "lucide-react";
import {
  StellaExpression,
  STELLA_EXPRESSIONS,
} from "./StellaPersonaEngine";

interface StellaPortraitFrameProps {
  expression: StellaExpression;
  isThinking?: boolean;
  isSpeaking?: boolean;
  className?: string;
}

export const StellaPortraitFrame: React.FC<StellaPortraitFrameProps> = ({
  expression = "STELLA_ATTENTIVE",
  isThinking = false,
  isSpeaking = false,
  className = "",
}) => {
  const activeConfig = STELLA_EXPRESSIONS[expression] || STELLA_EXPRESSIONS.STELLA_ATTENTIVE;

  return (
    <div className={`relative flex flex-col items-center justify-center ${className}`}>
      {/* Sleek, Minimalist, Organic Portrait Capsule */}
      <div className="relative w-64 h-84 sm:w-72 sm:h-96 rounded-3xl p-3.5 overflow-hidden border border-amber-500/20 bg-black/70 shadow-[0_0_50px_rgba(0,0,0,0.85)] backdrop-blur-2xl flex flex-col items-center justify-between z-10 transition-all duration-500">
        
        {/* Dynamic Background Aura */}
        <div className={`absolute inset-0 bg-gradient-to-b ${activeConfig.aura} transition-all duration-700 pointer-events-none`} />

        {/* Ambient Subtle Particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full opacity-40 bg-amber-200"
              style={{
                width: `${Math.random() * 2.5 + 1.5}px`,
                height: `${Math.random() * 2.5 + 1.5}px`,
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
              }}
              animate={{
                y: [-8, -25, -8],
                opacity: [0.2, 0.6, 0.2],
              }}
              transition={{
                duration: 3 + Math.random() * 2,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.5,
              }}
            />
          ))}
        </div>

        {/* Top Minimalist Header Badge (Clean & Organic) */}
        <div className="relative z-20 w-full flex items-center justify-between px-1 pt-1 text-xs">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 border border-amber-500/20 text-stone-200 backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span className="font-medium text-[11px] tracking-wide text-amber-100">{activeConfig.badge}</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 border border-white/10 text-[10px] text-emerald-400 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-stone-300">Grounded</span>
          </div>
        </div>

        {/* Main High-Resolution Realistic Portrait Image with 0.35s Cross-Fade FX */}
        <div className="relative z-10 w-full flex-1 my-2.5 rounded-2xl overflow-hidden border border-white/10 bg-stone-950 flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeConfig.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: "easeInOut" }}
              className="absolute inset-0 w-full h-full flex items-center justify-center overflow-hidden"
            >
              <img
                src={activeConfig.url}
                alt={`Stella - ${activeConfig.badge}`}
                className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-105"
                loading="eager"
                referrerPolicy="no-referrer"
              />

              {/* Lighting & Vignette Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 pointer-events-none" />

              {/* Subtle Expression Status Pill */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between bg-black/70 border border-white/15 backdrop-blur-md px-3 py-1.5 rounded-xl text-[10px] font-medium text-amber-200">
                <span className="flex items-center gap-1.5">
                  {expression === "STELLA_WARM_SMILE" && <Smile className="w-3.5 h-3.5 text-amber-400" />}
                  {expression === "STELLA_DEEP_EMPATHY" && <Heart className="w-3.5 h-3.5 text-rose-400" />}
                  {expression === "STELLA_PONDERING" && <Brain className="w-3.5 h-3.5 text-purple-400" />}
                  {expression === "STELLA_CONCERNED" && <Heart className="w-3.5 h-3.5 text-rose-300" />}
                  {expression === "STELLA_CURIOUS" && <Sparkles className="w-3.5 h-3.5 text-cyan-400" />}
                  {expression === "STELLA_ATTENTIVE" && <Sparkles className="w-3.5 h-3.5 text-amber-300" />}
                  <span>{activeConfig.title}</span>
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Audio Waveform & Status Bar */}
        <div className="relative z-20 w-full flex flex-col items-center gap-1 bg-black/70 border border-white/10 rounded-2xl p-2.5 backdrop-blur-md">
          <div className="w-full flex items-center justify-between text-xs px-1">
            <span className="font-semibold text-white tracking-wide">Stella (24)</span>
            <span
              className="text-[10px] font-mono tracking-tight font-medium uppercase"
              style={{ color: activeConfig.accentColor }}
            >
              {isThinking ? "Reflecting..." : isSpeaking ? "Speaking..." : "Listening"}
            </span>
          </div>

          {/* Acoustic Equalizer Bars */}
          <div className="w-full flex items-center justify-center gap-1.5 h-3 mt-1">
            {[...Array(12)].map((_, i) => (
              <motion.div
                key={i}
                className="w-1 rounded-full"
                style={{ backgroundColor: activeConfig.accentColor }}
                animate={{
                  height: isSpeaking ? [3, 14, 3] : isThinking ? [2, 8, 2] : 3,
                  opacity: isSpeaking ? [0.6, 1, 0.6] : 0.4,
                }}
                transition={{
                  duration: isSpeaking ? 0.2 + (i % 4) * 0.08 : 0.8,
                  repeat: Infinity,
                  delay: i * 0.05,
                }}
              />
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default StellaPortraitFrame;
