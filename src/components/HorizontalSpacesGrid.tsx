import React from "react";
import { motion } from "motion/react";
import { StudySpace } from "../types";
import { ArrowRight, Music, Flame, MessageSquare } from "lucide-react";
import { soundEngine } from "../lib/soundEngine";
import { MoodPreset } from "../data/moodPresets";

export interface HorizontalSpacesGridProps {
  spaces: StudySpace[];
  onEnterSpace: (space: StudySpace) => void;
  activeMood?: MoodPreset | null;
  fluidAnimationEnabled?: boolean;
  className?: string;
}

export default function HorizontalSpacesGrid({
  spaces,
  onEnterSpace,
  activeMood = null,
  fluidAnimationEnabled = true,
  className = "",
}: HorizontalSpacesGridProps) {
  const getSpaceIcon = (id: string) => {
    switch (id) {
      case "lofi":
        return <Music className="w-4 h-4 text-[#ecb1ff]" />;
      case "library":
        return <Flame className="w-4 h-4 text-amber-400" />;
      case "ghibli":
      default:
        return <MessageSquare className="w-4 h-4 text-[#ffade0]" />;
    }
  };

  const getSpaceSubtitle = (id: string) => {
    switch (id) {
      case "lofi":
        return "Deep Focus · 432 Hz";
      case "library":
        return "Stillness · Hearth & Nature";
      case "ghibli":
      default:
        return "Companions · 5 Quiet Cabins";
    }
  };

  const getHoverClass = (id: string) => {
    switch (id) {
      case "lofi":
        return "hover:border-purple-400/45 hover:shadow-[0_20px_50px_rgba(168,85,247,0.22)]";
      case "library":
        return "hover:border-amber-400/45 hover:shadow-[0_20px_50px_rgba(245,158,11,0.22)]";
      case "ghibli":
      default:
        return "hover:border-cyan-400/45 hover:shadow-[0_20px_50px_rgba(34,211,238,0.22)]";
    }
  };

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const allowBob = fluidAnimationEnabled && !prefersReducedMotion;

  return (
    <section aria-label="Direct Sanctuary Rooms" className={`w-full px-4 md:px-8 pt-2 pb-28 md:pb-24 ${className}`}>
      <div className="flex items-center justify-between px-1 mb-3">
        <span className="text-xs font-medium text-stone-400 tracking-wide">
          Direct Sanctuary Rooms
        </span>
        {activeMood && (
          <span className="text-xs text-stone-400">
            Matched to{" "}
            <span className="font-medium" style={{ color: activeMood.accentHex }}>
              {activeMood.label}
            </span>
          </span>
        )}
      </div>

      <div
        className="grid grid-cols-1 md:grid-cols-3 gap-5 w-full"
      >
        {spaces.map((space, idx) => {
          const isRecommended = activeMood?.recommendedSpaceId === space.id;

          return (
            <motion.div
              key={space.id}
              animate={
                allowBob
                  ? {
                      y: [0, idx % 2 === 0 ? -5 : -3.5, 0],
                    }
                  : { y: 0 }
              }
              transition={
                allowBob
                  ? {
                      duration: 5.5 + idx * 0.9,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: idx * 0.6,
                    }
                  : undefined
              }
              whileHover={{ y: -6, scale: 1.012 }}
              whileTap={{ scale: 0.985 }}
              style={
                isRecommended && activeMood
                  ? {
                      borderColor: activeMood.borderRgba,
                      boxShadow: `0 18px 46px rgba(0,0,0,0.6), 0 0 32px ${activeMood.auraRgba}`,
                    }
                  : undefined
              }
              onClick={() => {
                soundEngine.playMechanicalClick("soft");
                onEnterSpace(space);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  soundEngine.playMechanicalClick("soft");
                  onEnterSpace(space);
                }
              }}
              className={`group relative min-h-[230px] md:min-h-[260px] rounded-[26px] overflow-hidden border border-white/12 bg-[#0B0E17]/90 md:bg-[#0a0c12]/80 md:backdrop-blur-2xl transition-[border-color,box-shadow] duration-300 shadow-2xl flex flex-col justify-between p-5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${getHoverClass(
                space.id
              )}`}
            >
              {/* Space Artwork Thumbnail with Fallback Gradient */}
              <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-[#0b0f19] to-black" />
              {space.thumbnail && (
                <img
                  src={space.thumbnail}
                  alt={space.name}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105 opacity-55 group-hover:opacity-75"
                />
              )}

              {/* Subtle Measured Contrast Scrim */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/20 transition-opacity duration-500" />

              {/* Top Row: Unboxed Subtitle & Crisp Mood Match Badge (Top-Left) + Icon (Top-Right) */}
              <div className="relative z-10 flex items-start justify-between gap-3 w-full">
                <div className="flex flex-col items-start gap-1.5">
                  <span className="text-[11px] font-medium text-stone-300/95 tracking-wide">
                    {getSpaceSubtitle(space.id)}
                  </span>
                  {isRecommended && activeMood && (
                    <span
                      className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-black/55 border backdrop-blur-md"
                      style={{
                        color: activeMood.accentHex,
                        borderColor: `${activeMood.accentHex}66`,
                        boxShadow: `0 0 14px ${activeMood.auraRgba}`,
                      }}
                    >
                      Matched to {activeMood.label}
                    </span>
                  )}
                </div>

                <div className="w-9 h-9 rounded-xl bg-black/75 md:bg-black/55 border border-white/12 md:backdrop-blur-xl flex items-center justify-center text-stone-200 group-hover:text-white transition-colors shrink-0">
                  {getSpaceIcon(space.id)}
                </div>
              </div>

              {/* Bottom Content: Title, Full 2-Line Description & Single-Line Action */}
              <div className="relative z-10 space-y-4">
                <div>
                  <h2 className="font-sans font-bold text-xl sm:text-2xl text-white tracking-tight group-hover:text-amber-50 transition-colors duration-200">
                    {space.name}
                  </h2>
                  <p className="text-xs sm:text-[13px] text-stone-300 mt-1.5 leading-relaxed font-light">
                    {space.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    soundEngine.playMechanicalClick("crisp");
                    onEnterSpace(space);
                  }}
                  style={
                    isRecommended && activeMood
                      ? {
                          backgroundColor: `${activeMood.accentHex}28`,
                          borderColor: `${activeMood.accentHex}66`,
                        }
                      : undefined
                  }
                  className="w-full py-2.5 px-5 min-h-[44px] rounded-xl bg-white/15 md:bg-white/10 hover:bg-white/20 border border-white/15 hover:border-white/30 md:backdrop-blur-2xl text-white font-semibold text-xs tracking-wide transition-all duration-200 active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <span>Enter Space</span>
                  <ArrowRight className="w-3.5 h-3.5 text-stone-200 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
