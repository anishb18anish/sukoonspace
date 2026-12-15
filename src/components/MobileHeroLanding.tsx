import React from "react";
import { motion } from "motion/react";
import { 
  Sparkles, 
  MessageSquare, 
  Music, 
  Compass, 
  Flame, 
  Wind, 
  ArrowRight,
  BookOpen,
  Headphones,
  HeartHandshake
} from "lucide-react";
import { soundEngine } from "../lib/soundEngine";

export interface MobileHeroLandingProps {
  onSelectSpace: (space: "calibrate" | "talk" | "ambiance" | "focus") => void;
  className?: string;
}

export default function MobileHeroLanding({
  onSelectSpace,
  className = ""
}: MobileHeroLandingProps) {
  return (
    <div className={`w-full max-w-md mx-auto px-4 py-6 flex flex-col justify-center min-h-[75vh] space-y-6 ${className}`}>
      
      {/* Pristine Brand Header & Gentle Prompt */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center space-y-2"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono text-amber-300 uppercase tracking-widest">
          <Sparkles className="w-3 h-3 text-amber-300 animate-spin" style={{ animationDuration: "10s" }} />
          <span>SUKOONSPACE SANCTUARY</span>
        </div>

        <h1 className="text-2xl font-black tracking-tight text-white px-2">
          Where would you like to find peace today?
        </h1>
        <p className="text-xs text-stone-400 font-light max-w-xs mx-auto">
          Choose a path to center your awareness, talk with a gentle presence, or immerse in sound.
        </p>
      </motion.div>

      {/* ========================================== */}
      {/* 3 CLEAR, BEAUTIFULLY TOUCHABLE LARGE CARDS */}
      {/* ========================================== */}
      <div className="space-y-4">
        
        {/* 1. 🧘 Aura Resonance Lab ("Calm & Align Mind") */}
        <motion.button
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          onClick={() => {
            soundEngine.playAuraHarmonic("neutral", 0.5);
            onSelectSpace("calibrate");
          }}
          className="w-full text-left p-5 rounded-[24px] bg-gradient-to-br from-amber-500/15 via-purple-500/10 to-black/60 border border-amber-400/30 hover:border-amber-300/60 transition-all duration-300 active:scale-[0.98] cursor-pointer shadow-lg relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-400/10 rounded-full blur-2xl pointer-events-none group-hover:bg-amber-400/20 transition-all" />
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-amber-300 text-xl shadow-[0_0_15px_rgba(251,191,36,0.3)]">
                🧘
              </div>
              <div className="space-y-0.5">
                <span className="text-[9px] font-mono uppercase tracking-widest text-amber-300 font-bold block">
                  SPATIAL CALIBRATION
                </span>
                <h3 className="text-base font-bold text-white group-hover:text-amber-200 transition-colors">
                  Aura Resonance Lab
                </h3>
                <p className="text-[11px] text-stone-400 font-light">
                  Calm & align mind with the fluid 3D orb.
                </p>
              </div>
            </div>

            <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-stone-400 group-hover:text-white group-hover:bg-amber-400/20 transition-all">
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </motion.button>

        {/* 2. 💬 Companion Cabins ("Talk to a Friend") */}
        <motion.button
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          onClick={() => {
            soundEngine.playScribeTick();
            onSelectSpace("talk");
          }}
          className="w-full text-left p-5 rounded-[24px] bg-gradient-to-br from-indigo-500/15 via-pink-500/10 to-black/60 border border-indigo-400/30 hover:border-indigo-300/60 transition-all duration-300 active:scale-[0.98] cursor-pointer shadow-lg relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-400/10 rounded-full blur-2xl pointer-events-none group-hover:bg-indigo-400/20 transition-all" />
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-indigo-400/20 border border-indigo-400/40 flex items-center justify-center text-indigo-300 text-xl shadow-[0_0_15px_rgba(129,140,248,0.3)]">
                💬
              </div>
              <div className="space-y-0.5">
                <span className="text-[9px] font-mono uppercase tracking-widest text-indigo-300 font-bold block">
                  NEURAL PRESENCE
                </span>
                <h3 className="text-base font-bold text-white group-hover:text-indigo-200 transition-colors">
                  Companion Cabins
                </h3>
                <p className="text-[11px] text-stone-400 font-light">
                  Talk to a warm, empathetic friend.
                </p>
              </div>
            </div>

            <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-stone-400 group-hover:text-white group-hover:bg-indigo-400/20 transition-all">
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </motion.button>

        {/* 3. 🎧 Sound Sanctuary ("Listen to Cozy Ambiance") */}
        <motion.button
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          onClick={() => {
            onSelectSpace("ambiance");
          }}
          className="w-full text-left p-5 rounded-[24px] bg-gradient-to-br from-emerald-500/15 via-teal-500/10 to-black/60 border border-emerald-400/30 hover:border-emerald-300/60 transition-all duration-300 active:scale-[0.98] cursor-pointer shadow-lg relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-400/10 rounded-full blur-2xl pointer-events-none group-hover:bg-emerald-400/20 transition-all" />
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-400/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 text-xl shadow-[0_0_15px_rgba(52,211,153,0.3)]">
                🎧
              </div>
              <div className="space-y-0.5">
                <span className="text-[9px] font-mono uppercase tracking-widest text-emerald-300 font-bold block">
                  ACOUSTIC LAYERS
                </span>
                <h3 className="text-base font-bold text-white group-hover:text-emerald-200 transition-colors">
                  Sound Sanctuary
                </h3>
                <p className="text-[11px] text-stone-400 font-light">
                  Listen to rain, crackling fire & lofi jazz.
                </p>
              </div>
            </div>

            <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-stone-400 group-hover:text-white group-hover:bg-emerald-400/20 transition-all">
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </motion.button>
      </div>

      {/* Subtle Micro-Quote Pill */}
      <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-center">
        <p className="text-[11px] text-stone-300 font-light italic">
          "Stillness is not the absence of sound, but the presence of sovereign awareness."
        </p>
      </div>
    </div>
  );
}
