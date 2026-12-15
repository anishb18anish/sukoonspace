import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Moon, Zap, Terminal, BookOpen, ArrowLeft, Heart, Shield } from "lucide-react";
import { StellaCabin } from "./StellaCabin";
import { LunaCabin } from "./LunaCabin";
import { AeroCabin } from "./AeroCabin";
import { NicoCabin } from "./NicoCabin";
import { SophiaCabin } from "./SophiaCabin";

export interface CompanionInfo {
  id: "stella" | "luna" | "aero" | "nico" | "sophia";
  name: string;
  emoji: string;
  tagline: string;
  description: string;
  portraitUrl: string;
  accentColor: string;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
  glowShadow: string;
  gradient: string;
}

export const PERSONALIZED_COMPANIONS: CompanionInfo[] = [
  {
    id: "stella",
    name: "STELLA",
    emoji: "✨",
    tagline: "DEEP FOCUS & CLARITY",
    description: "Perceptive and grounded friend. Excellent for unraveling complex worries and finding quiet clarity.",
    portraitUrl: "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=800&q=80",
    accentColor: "#f59e0b",
    badgeBg: "bg-amber-500/10",
    badgeBorder: "border-amber-500/30",
    badgeText: "text-amber-300",
    glowShadow: "hover:shadow-[0_0_30px_rgba(245,158,11,0.35)] hover:border-amber-400/60",
    gradient: "from-amber-400/20 via-yellow-500/10 to-indigo-900/30",
  },
  {
    id: "luna",
    name: "LUNA",
    emoji: "🌙",
    tagline: "NIGHTTIME UNWINDING",
    description: "Gentle and intuitive observer. Here for late-night overthinking, emotional decompression, and quiet solace.",
    portraitUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
    accentColor: "#38bdf8",
    badgeBg: "bg-sky-500/10",
    badgeBorder: "border-sky-500/30",
    badgeText: "text-sky-300",
    glowShadow: "hover:shadow-[0_0_30px_rgba(56,189,248,0.35)] hover:border-sky-400/60",
    gradient: "from-sky-400/20 via-indigo-500/10 to-slate-900/40",
  },
  {
    id: "aero",
    name: "AERO",
    emoji: "🍃",
    tagline: "ENERGY RESET & MINDSET",
    description: "Grounded and encouraging companion. Turning doubts and procrastination into clear, confident action.",
    portraitUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80",
    accentColor: "#10b981",
    badgeBg: "bg-emerald-500/10",
    badgeBorder: "border-emerald-500/30",
    badgeText: "text-emerald-300",
    glowShadow: "hover:shadow-[0_0_30px_rgba(16,185,129,0.35)] hover:border-emerald-400/60",
    gradient: "from-emerald-400/20 via-teal-500/10 to-amber-900/20",
  },
  {
    id: "nico",
    name: "NICO",
    emoji: "💻",
    tagline: "TECH FLOW & LOGIC",
    description: "Sharp and witty tech buddy. Untangling complex logic, coding blocks, and systemic problems with ease.",
    portraitUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80",
    accentColor: "#06b6d4",
    badgeBg: "bg-cyan-500/10",
    badgeBorder: "border-cyan-500/30",
    badgeText: "text-cyan-300",
    glowShadow: "hover:shadow-[0_0_30px_rgba(6,182,212,0.35)] hover:border-cyan-400/60",
    gradient: "from-cyan-400/20 via-blue-500/10 to-zinc-900/40",
  },
  {
    id: "sophia",
    name: "SOPHIA",
    emoji: "📜",
    tagline: "PHILOSOPHICAL THOUGHTS",
    description: "Wise and creative friend. Helping you articulate deep abstract thoughts and creative ideas into perspective.",
    portraitUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80",
    accentColor: "#d97706",
    badgeBg: "bg-amber-600/10",
    badgeBorder: "border-amber-600/30",
    badgeText: "text-amber-200",
    glowShadow: "hover:shadow-[0_0_30px_rgba(217,119,6,0.35)] hover:border-amber-500/60",
    gradient: "from-amber-600/20 via-rose-900/10 to-stone-900/40",
  },
];

export interface CompanionSelectorProps {
  onSelectCompanion?: (companionId: string) => void;
  selectedCompanionId?: string | null;
}

export const CompanionSelector: React.FC<CompanionSelectorProps> = ({
  onSelectCompanion,
  selectedCompanionId: externalSelectedId,
}) => {
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(null);

  const activeCompanionId = externalSelectedId !== undefined ? externalSelectedId : internalSelectedId;

  const handleSelect = (id: string) => {
    if (onSelectCompanion) {
      onSelectCompanion(id);
    }
    setInternalSelectedId(id);
  };

  const handleBack = () => {
    if (onSelectCompanion) {
      onSelectCompanion("");
    }
    setInternalSelectedId(null);
  };

  const renderActiveCabin = () => {
    switch (activeCompanionId) {
      case "stella":
        return <StellaCabin />;
      case "luna":
        return <LunaCabin />;
      case "aero":
        return <AeroCabin />;
      case "nico":
        return <NicoCabin />;
      case "sophia":
        return <SophiaCabin />;
      default:
        return null;
    }
  };

  return (
    <div className="w-full space-y-6">
      <AnimatePresence mode="wait">
        {activeCompanionId ? (
          <motion.div
            key="active-cabin-wrapper"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            {/* Navigation Top Bar */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <button
                onClick={handleBack}
                className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-300 hover:text-white transition-all bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-full backdrop-blur-md cursor-pointer active:scale-95"
              >
                <ArrowLeft className="h-4 w-4 text-amber-400" />
                <span>← BACK TO COMPANIONS</span>
              </button>

              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-black/40 border border-white/10 text-[10px] text-stone-300 font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="uppercase tracking-widest font-bold">3D GLASSMORPHIC CABIN ACTIVE</span>
              </div>
            </div>

            {/* Active Companion Cabin View */}
            <div>{renderActiveCabin()}</div>
          </motion.div>
        ) : (
          <motion.div
            key="companion-selection-grid"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            {/* Header Title Section */}
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-pink-500/10 border border-pink-500/20 text-pink-300 text-[10px] font-mono font-bold uppercase tracking-widest">
                <Sparkles className="h-3.5 w-3.5 text-pink-400" />
                <span>SUKOONSPACE COMPANION SUBSPACE</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-wider uppercase drop-shadow-md">
                SELECT YOUR PERSONALIZED COMPANION
              </h2>
              <p className="text-xs text-stone-300 leading-relaxed font-light">
                Choose from 5 premium AI companions specialized in quiet presence, deep focus, and emotional clarity, ready to listen in their cozy 3D personal cabins.
              </p>
            </div>

            {/* Selection Grid Component */}
            {/* Desktop Grid & Mobile Horizontally Scrollable Snap-Grid (<768px) */}
            <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 md:grid md:grid-cols-5 md:overflow-visible md:pb-0 scrollbar-none">
              {PERSONALIZED_COMPANIONS.map((companion) => (
                <motion.div
                  key={companion.id}
                  whileHover={{ y: -6, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSelect(companion.id)}
                  className={`snap-center shrink-0 w-[240px] md:w-auto rounded-3xl bg-[#0B0E17]/90 md:bg-stone-900/60 md:backdrop-blur-2xl border border-white/10 ${companion.glowShadow} p-5 flex flex-col justify-between text-center cursor-pointer min-h-[360px] group relative overflow-hidden transition-all duration-300 shadow-2xl`}
                >
                  {/* Glassmorphic Background Gradient Glow */}
                  <div className={`absolute inset-0 bg-gradient-to-b ${companion.gradient} opacity-20 group-hover:opacity-40 transition-opacity pointer-events-none`} />

                  {/* Top Content Area */}
                  <div className="flex flex-col items-center relative z-10 space-y-3">
                    {/* Avatar High-Quality Portrait Thumbnail */}
                    <div className="relative w-20 h-20 sm:w-22 sm:h-22 rounded-2xl overflow-hidden border border-white/20 shadow-xl group-hover:scale-105 transition-transform duration-500 bg-black/60">
                      <img
                        src={companion.portraitUrl}
                        alt={companion.name}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-30 transition-opacity" />
                    </div>

                    {/* Companion Name & Emoji */}
                    <div>
                      <h3 className="text-base font-extrabold text-white uppercase tracking-wider flex items-center justify-center gap-1.5">
                        <span>{companion.name}</span>
                        <span className="text-sm">{companion.emoji}</span>
                      </h3>

                      {/* Tagline Badge */}
                      <span className={`inline-block mt-1.5 text-[9px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full border ${companion.badgeBg} ${companion.badgeBorder} ${companion.badgeText}`}>
                        {companion.tagline}
                      </span>
                    </div>

                    {/* Description */}
                    <p className="text-[11px] text-stone-300 leading-relaxed line-clamp-3 font-light px-1">
                      {companion.description}
                    </p>
                  </div>

                  {/* Bottom Action Button */}
                  <div className="mt-4 border-t border-white/10 pt-3 relative z-10">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelect(companion.id);
                      }}
                      className="w-full rounded-full py-2.5 px-4 text-[10px] font-bold text-stone-200 group-hover:text-amber-300 uppercase tracking-widest transition-all duration-300 bg-white/5 border border-white/10 hover:border-amber-400 shadow-md cursor-pointer flex items-center justify-center gap-1.5 active:scale-95"
                    >
                      <span>ENTER CABIN</span>
                      <span>→</span>
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CompanionSelector;
