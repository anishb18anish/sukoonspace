import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Coffee, Shuffle, Copy, Check, Sparkles, Heart, MessageCircle, Flame } from "lucide-react";
import { soundEngine } from "../lib/soundEngine";

interface CozyYappingLoungeProps {
  onExitSubspace: () => void;
}

const YAPPING_SPARKS = [
  {
    topic: "Childhood Nostalgia",
    prompt: "What is an oddly specific snack or cartoon intro that immediately transports you back to being eight years old?",
    tag: "Lighthearted",
  },
  {
    topic: "Shower Philosophy",
    prompt: "What is an absurdly specific or completely inconsequential hill you are willing to die on?",
    tag: "Playful",
  },
  {
    topic: "Tiny Victories",
    prompt: "What tiny, seemingly ordinary thing went right for you today that nobody else probably noticed?",
    tag: "Warmth",
  },
  {
    topic: "Sensory Coziness",
    prompt: "Describe your absolute ultimate cozy setup: weather outside, hot beverage, lighting, and what's playing in the background.",
    tag: "Comfort",
  },
  {
    topic: "Unfiltered Vent",
    prompt: "If you could yap for 15 unbroken minutes about one hyper-niche hobby or obsession, what would it be?",
    tag: "Deep Dive",
  },
  {
    topic: "Gentle Confession",
    prompt: "What is a basic life skill that you had to learn way later than everyone else, but you're proud you know now?",
    tag: "Vulnerable",
  },
];

export default function CozyYappingLounge({ onExitSubspace }: CozyYappingLoungeProps) {
  const [sparkIndex, setSparkIndex] = useState(0);
  const [yapText, setYapText] = useState(() => {
    return localStorage.getItem("sukoon_yapping_scratchpad") || "";
  });
  const [copied, setCopied] = useState(false);
  const [savedBadge, setSavedBadge] = useState(false);

  useEffect(() => {
    localStorage.setItem("sukoon_yapping_scratchpad", yapText);
  }, [yapText]);

  const handleShuffleSpark = () => {
    soundEngine.playMechanicalClick("crisp");
    setSparkIndex((prev) => (prev + 1) % YAPPING_SPARKS.length);
  };

  const handleCopy = () => {
    if (!yapText.trim()) return;
    soundEngine.playMechanicalClick("soft");
    navigator.clipboard.writeText(yapText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const currentSpark = YAPPING_SPARKS[sparkIndex];

  return (
    <div className="w-full max-w-6xl mx-auto px-2 sm:px-4 py-2 space-y-4">
      {/* Top Header Bar */}
      <div className="flex items-center justify-between gap-4 p-3.5 bg-black/60 border border-white/10 rounded-2xl backdrop-blur-xl">
        <div className="flex items-center gap-3 text-xs">
          <span className="text-amber-400 font-mono tracking-wider uppercase text-[10px]">
            Unfiltered Chatter Den
          </span>
          <span className="text-white font-medium">Cozy Yapping Lounge</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleShuffleSpark}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-xs text-amber-300 hover:bg-amber-500/25 transition-colors"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Shuffle Spark</span>
          </button>
        </div>
      </div>

      {/* Main Responsive Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Interactive Spark Card & Ambiance */}
        <div className="lg:col-span-5 flex flex-col space-y-4">
          {/* Spark Card */}
          <div className="p-6 bg-gradient-to-b from-amber-950/20 via-black/40 to-black/60 border border-amber-500/20 rounded-3xl backdrop-blur-xl relative overflow-hidden space-y-4 shadow-xl">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-amber-300 font-medium">
                <Coffee className="h-4 w-4" />
                <span>{currentSpark.topic}</span>
              </span>
              <span className="text-[10px] font-mono text-stone-400 uppercase tracking-widest">
                {currentSpark.tag}
              </span>
            </div>

            <div className="py-4 min-h-[140px] flex items-center">
              <AnimatePresence mode="wait">
                <motion.p
                  key={sparkIndex}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="text-base sm:text-lg text-stone-100 font-serif leading-relaxed"
                >
                  "{currentSpark.prompt}"
                </motion.p>
              </AnimatePresence>
            </div>

            <div className="pt-2 flex items-center justify-between border-t border-white/5">
              <span className="text-[10px] text-stone-400 font-mono">
                Prompt {sparkIndex + 1} of {YAPPING_SPARKS.length}
              </span>
              <button
                onClick={handleShuffleSpark}
                className="text-xs text-amber-300 hover:text-amber-200 transition-colors flex items-center gap-1.5"
              >
                <span>Another topic</span>
                <Shuffle className="h-3 w-3" />
              </button>
            </div>
          </div>

          {/* Cozy Atmosphere Micro-Guide */}
          <div className="p-4 bg-black/40 border border-white/10 rounded-2xl text-xs space-y-2">
            <div className="flex items-center gap-2 text-amber-300 font-medium">
              <Flame className="h-3.5 w-3.5" />
              <span>Zero-Judgment Rule</span>
            </div>
            <p className="text-[11px] text-stone-300 leading-relaxed">
              This space is intentionally designed for messy, unedited thoughts. Don't worry about punctuation, coherence, or sounding polished. Just let the words spill out.
            </p>
          </div>
        </div>

        {/* Right Column: Freeform Yapping Scratchpad */}
        <div className="lg:col-span-7 flex flex-col space-y-3">
          <div className="flex items-center justify-between px-2">
            <span className="text-xs text-stone-300 font-medium flex items-center gap-2">
              <MessageCircle className="h-3.5 w-3.5 text-amber-400" />
              <span>Freeform Stream of Consciousness</span>
            </span>
            <div className="flex items-center gap-2">
              {yapText.trim() && (
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/5 border border-white/10 text-xs text-stone-300 hover:text-white transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              )}
              {yapText.trim() && (
                <button
                  onClick={() => {
                    soundEngine.playMechanicalClick("drawer");
                    setYapText("");
                  }}
                  className="px-2.5 py-1 rounded-xl bg-white/5 text-[11px] text-stone-400 hover:text-rose-400 transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="relative flex-1 min-h-[360px] sm:min-h-[420px] rounded-3xl border border-white/10 bg-black/50 backdrop-blur-xl p-4 flex flex-col shadow-2xl">
            <textarea
              value={yapText}
              onChange={(e) => setYapText(e.target.value)}
              placeholder="Dump whatever random thought, funny story, or mild obsession is currently bouncing around in your head..."
              className="w-full flex-1 bg-transparent text-sm sm:text-base text-stone-100 placeholder:text-stone-500 focus:outline-none resize-none leading-relaxed font-sans"
            />

            <div className="pt-3 border-t border-white/5 flex items-center justify-between text-[11px] text-stone-400 font-mono">
              <span>{yapText.trim().split(/\s+/).filter(Boolean).length} words</span>
              <span className="text-stone-500">Auto-saved to local memory</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
