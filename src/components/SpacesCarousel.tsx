import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { StudySpace } from "../types";
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Music,
  Flame,
  MessageSquare,
  Sparkles
} from "lucide-react";
import { soundEngine } from "../lib/soundEngine";

export interface SpacesCarouselProps {
  spaces: StudySpace[];
  onEnterSpace: (space: StudySpace) => void;
  className?: string;
}

export default function SpacesCarousel({
  spaces,
  onEnterSpace,
  className = "",
}: SpacesCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const handlePrev = useCallback(() => {
    soundEngine.playMechanicalClick("soft");
    setActiveIndex((prev) => (prev === 0 ? spaces.length - 1 : prev - 1));
  }, [spaces.length]);

  const handleNext = useCallback(() => {
    soundEngine.playMechanicalClick("soft");
    setActiveIndex((prev) => (prev === spaces.length - 1 ? 0 : prev + 1));
  }, [spaces.length]);

  // Keyboard navigation support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handlePrev, handleNext]);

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

  const getGlowBorder = (id: string, isCenter: boolean) => {
    if (!isCenter) return "border-white/10 hover:border-white/20";
    if (id === "lofi") return "border-purple-400/60 shadow-[0_0_35px_rgba(236,177,255,0.25)]";
    if (id === "library") return "border-amber-400/60 shadow-[0_0_35px_rgba(251,191,36,0.25)]";
    return "border-cyan-400/60 shadow-[0_0_35px_rgba(0,243,255,0.25)]";
  };

  return (
    <div className={`relative w-full max-w-5xl mx-auto flex flex-col items-center select-none ${className}`}>
      {/* Subtle Spatial Focus Indicator */}
      <div className="flex items-center gap-2 mb-6">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
        <span className="text-[10px] font-mono tracking-[0.3em] uppercase text-stone-400">
          SELECT SANCTUARY SPACE
        </span>
      </div>

      {/* 3D Depth Carousel Container */}
      <div className="relative w-full h-[430px] sm:h-[460px] flex items-center justify-center perspective-[1200px] overflow-hidden py-4">
        {spaces.map((space, index) => {
          // Calculate relative position (-1: left, 0: center, 1: right)
          let position = index - activeIndex;
          if (position < -1) position += spaces.length;
          if (position > 1) position -= spaces.length;

          const isCenter = position === 0;
          const isLeft = position === -1;
          const isRight = position === 1;

          // Animation variations based on depth position
          let animateStyle = {};
          if (isCenter) {
            animateStyle = {
              x: 0,
              scale: 1,
              rotateY: 0,
              zIndex: 30,
              opacity: 1,
              filter: "blur(0px)",
            };
          } else if (isLeft) {
            animateStyle = {
              x: "-65%",
              scale: 0.85,
              rotateY: 20,
              zIndex: 10,
              opacity: 0.45,
              filter: "blur(2px)",
            };
          } else if (isRight) {
            animateStyle = {
              x: "65%",
              scale: 0.85,
              rotateY: -20,
              zIndex: 10,
              opacity: 0.45,
              filter: "blur(2px)",
            };
          } else {
            animateStyle = {
              scale: 0.7,
              zIndex: 0,
              opacity: 0,
            };
          }

          return (
            <motion.div
              key={space.id}
              initial={false}
              animate={animateStyle}
              transition={{
                duration: 0.55,
                ease: [0.16, 1, 0.3, 1], // Smooth Apple-grade bezier
              }}
              onClick={() => {
                if (isCenter) {
                  onEnterSpace(space);
                } else {
                  soundEngine.playMechanicalClick("soft");
                  setActiveIndex(index);
                }
              }}
              className={`absolute w-[290px] sm:w-[360px] md:w-[410px] h-[390px] sm:h-[420px] rounded-[32px] overflow-hidden backdrop-blur-2xl border transition-all duration-300 flex flex-col justify-between p-6 sm:p-7 cursor-pointer group shadow-2xl ${getGlowBorder(
                space.id,
                isCenter
              )}`}
              style={{
                transformStyle: "preserve-3d",
              }}
            >
              {/* Background Thumbnail Image */}
              {space.thumbnail && (
                <img
                  src={space.thumbnail}
                  alt={space.name}
                  className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105 opacity-40 group-hover:opacity-55"
                />
              )}

              {/* Multi-layered Frosted Gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#080a10] via-[#080a10]/80 to-[#080a10]/40 backdrop-blur-[2px]" />

              {/* Top Bar: Tag & Space Tone Icon */}
              <div className="relative z-10 flex items-center justify-between w-full">
                <span className="text-[9px] font-mono tracking-[0.25em] uppercase px-3 py-1.5 rounded-full bg-black/70 border border-white/10 text-stone-300 backdrop-blur-xl">
                  {space.tag || "SANCTUARY"}
                </span>
                <div className="w-8 h-8 rounded-full bg-black/60 border border-white/10 backdrop-blur-xl flex items-center justify-center text-stone-300">
                  {getSpaceIcon(space.id)}
                </div>
              </div>

              {/* Bottom Card Content */}
              <div className="relative z-10 space-y-4">
                <div>
                  <h3 className="font-sans font-black text-xl sm:text-2xl text-white tracking-wider uppercase drop-shadow-md">
                    {space.name}
                  </h3>
                  <p className="text-xs text-stone-300 mt-2 line-clamp-2 leading-relaxed font-light">
                    {space.description}
                  </p>
                </div>

                {/* Primary Action Button (Prominent when centered) */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onEnterSpace(space);
                  }}
                  className={`w-full py-3.5 px-6 rounded-full font-bold text-xs tracking-widest uppercase transition-all duration-300 active:scale-95 flex items-center justify-center gap-2 cursor-pointer ${
                    isCenter
                      ? "bg-white/15 hover:bg-white/25 border border-white/25 text-white shadow-[0_0_25px_rgba(255,255,255,0.15)] group-hover:border-cyan-400/50"
                      : "bg-white/5 border border-white/10 text-stone-400"
                  }`}
                >
                  <span>{isCenter ? "Enter Space" : "Focus Space"}</span>
                  <ArrowRight className="w-4 h-4 text-stone-300 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Navigation Controls: Arrows & Dots */}
      <div className="flex items-center gap-6 mt-4">
        {/* Previous Button */}
        <button
          onClick={handlePrev}
          aria-label="Previous Space"
          className="p-3 rounded-full bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 hover:border-white/20 text-stone-300 hover:text-white backdrop-blur-xl transition-all duration-200 active:scale-90 cursor-pointer shadow-md"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Carousel Dots */}
        <div className="flex items-center gap-2">
          {spaces.map((_, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={idx}
                onClick={() => {
                  soundEngine.playMechanicalClick("soft");
                  setActiveIndex(idx);
                }}
                aria-label={`Go to space ${idx + 1}`}
                className={`transition-all duration-300 rounded-full cursor-pointer ${
                  isActive
                    ? "w-7 h-2 bg-gradient-to-r from-cyan-400 to-purple-400 shadow-[0_0_10px_rgba(6,182,212,0.6)]"
                    : "w-2 h-2 bg-white/20 hover:bg-white/40"
                }`}
              />
            );
          })}
        </div>

        {/* Next Button */}
        <button
          onClick={handleNext}
          aria-label="Next Space"
          className="p-3 rounded-full bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 hover:border-white/20 text-stone-300 hover:text-white backdrop-blur-xl transition-all duration-200 active:scale-90 cursor-pointer shadow-md"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
