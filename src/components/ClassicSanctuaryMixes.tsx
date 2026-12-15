import React from "react";
import { motion } from "motion/react";
import { Moon, Feather, CloudRain, Sparkles, Coffee, Compass } from "lucide-react";
import { SoundMixer } from "../types";
import { PRESETS, SoundPreset } from "../data";
import { soundEngine } from "../lib/soundEngine";

interface ClassicSanctuaryMixesProps {
  currentMixer: SoundMixer;
  onChangeMixer: (mixer: SoundMixer) => void;
  onApplyPresetPattern?: (pattern: "4-4-4" | "4-7-8" | "5-5") => void;
  className?: string;
}

export default function ClassicSanctuaryMixes({
  currentMixer,
  onChangeMixer,
  onApplyPresetPattern,
  className = "",
}: ClassicSanctuaryMixesProps) {

  const handleSelectPreset = (preset: SoundPreset) => {
    // Smooth 1.2-second Web Audio gain cross-fade across all channels
    soundEngine.crossFadeTo(preset.mixer, 1.2);
    onChangeMixer(preset.mixer);
    if (onApplyPresetPattern) {
      onApplyPresetPattern(preset.breathingPattern);
    }
  };

  const getPresetIcon = (iconName: string) => {
    switch (iconName) {
      case "Moon":
        return <Moon className="h-4 w-4 text-amber-300 shrink-0" />;
      case "Feather":
        return <Feather className="h-4 w-4 text-emerald-300 shrink-0" />;
      case "CloudRain":
        return <CloudRain className="h-4 w-4 text-teal-300 shrink-0" />;
      case "Sparkles":
        return <Sparkles className="h-4 w-4 text-purple-300 shrink-0" />;
      case "Coffee":
        return <Coffee className="h-4 w-4 text-amber-400 shrink-0" />;
      default:
        return <Compass className="h-4 w-4 text-stone-300 shrink-0" />;
    }
  };

  return (
    <div className={`bg-[#0d0e15]/80 border border-white/10 rounded-[24px] p-5 backdrop-blur-2xl space-y-4 shadow-xl ${className}`}>
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <span className="font-bold text-xs text-stone-200 uppercase tracking-widest font-sans">
          Classic Sanctuary Mixes
        </span>
        <span className="text-[10px] font-mono text-stone-400">
          5 Ultra-Soothing Presets
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {PRESETS.map((preset) => {
          // Check if current mixer matches this preset
          const isCardActive =
            (preset.mixer.vintageOldies ?? 0) === (currentMixer.vintageOldies ?? 0) &&
            (preset.mixer.dawnQuietBirds ?? 0) === (currentMixer.dawnQuietBirds ?? 0) &&
            (preset.mixer.distantGroupLaughter ?? 0) === (currentMixer.distantGroupLaughter ?? 0) &&
            (preset.mixer.cricketsChorus ?? 0) === (currentMixer.cricketsChorus ?? 0) &&
            (preset.mixer.deskTyping ?? 0) === (currentMixer.deskTyping ?? 0) &&
            preset.mixer.rain === currentMixer.rain &&
            preset.mixer.fire === currentMixer.fire &&
            preset.mixer.wind === currentMixer.wind &&
            preset.mixer.beats === currentMixer.beats;

          return (
            <motion.button
              key={preset.name}
              onClick={() => handleSelectPreset(preset)}
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
              className={`flex flex-col justify-between backdrop-blur-2xl bg-white/5 border rounded-2xl p-4 hover:border-amber-500/40 transition-all cursor-pointer text-left relative overflow-hidden ${
                isCardActive
                  ? "border-amber-500/80 bg-amber-500/10 shadow-[0_0_20px_rgba(245,158,11,0.25)] ring-1 ring-amber-400/50"
                  : "border-white/10"
              }`}
            >
              {/* Subtle Champagne Glow overlay when active */}
              {isCardActive && (
                <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 via-amber-400/5 to-transparent pointer-events-none" />
              )}

              <div>
                <div className="flex items-center justify-between w-full mb-1.5">
                  <div className="flex items-center gap-2">
                    {getPresetIcon(preset.icon)}
                    <span
                      className={`font-bold text-sm font-sans tracking-wide ${
                        isCardActive ? "text-amber-300 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]" : "text-white"
                      }`}
                    >
                      {preset.name}
                    </span>
                  </div>

                  {isCardActive && (
                    <span className="text-[9px] font-mono font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/50 px-2 py-0.5 rounded-full">
                      ACTIVE
                    </span>
                  )}
                </div>

                <p className="text-xs text-stone-300 leading-snug line-clamp-2 mt-1 font-sans font-light">
                  {preset.description}
                </p>
              </div>

              <div className="mt-3 pt-2.5 border-t border-white/5 text-[10px] font-mono text-stone-400 flex items-center justify-between">
                <span>{preset.soundBalance}</span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
