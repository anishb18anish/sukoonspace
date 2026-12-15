import React, { useState } from "react";
import { motion } from "motion/react";
import { Flame, CloudRain, Coffee, Volume2, VolumeX, Sparkles, Sliders } from "lucide-react";
import soundEngine from "../lib/soundEngine";

export interface AudioPreset {
  id: "candle" | "rain" | "hearth";
  label: string;
  icon: string;
  badge: string;
  gradient: string;
  volumes: Record<string, number>;
}

export const AMBIENT_PRESETS: AudioPreset[] = [
  {
    id: "candle",
    label: "CANDLE",
    icon: "🕯️",
    badge: "🕯️ CANDLE SANCTUARY ACTIVE",
    gradient: "from-amber-500/20 to-orange-500/10 border-amber-500/30 text-amber-300",
    volumes: { fire: 60, beats: 30, coffee: 20, rain: 0, wind: 0, typing: 0 },
  },
  {
    id: "rain",
    label: "RAIN",
    icon: "🌧️",
    badge: "🌧️ RAIN SANCTUARY ACTIVE",
    gradient: "from-sky-500/20 to-indigo-500/10 border-sky-500/30 text-sky-300",
    volumes: { rain: 70, beats: 25, wind: 30, fire: 0, coffee: 0, typing: 0 },
  },
  {
    id: "hearth",
    label: "HEARTH",
    icon: "☕",
    badge: "💤 COZY READING SANCTUARY ACTIVE",
    gradient: "from-orange-500/20 to-amber-600/10 border-orange-500/30 text-orange-300",
    volumes: { fire: 80, coffee: 40, beats: 20, rain: 0, wind: 0, typing: 0 },
  },
];

export interface CabinAudioToggleBarProps {
  className?: string;
  onPresetChange?: (preset: AudioPreset) => void;
}

export const CabinAudioToggleBar: React.FC<CabinAudioToggleBarProps> = ({
  className = "",
  onPresetChange,
}) => {
  const [activePreset, setActivePreset] = useState<AudioPreset>(AMBIENT_PRESETS[2]); // Hearth default
  const [isMuted, setIsMuted] = useState(false);
  const [masterVolume, setMasterVolume] = useState(0.8);

  const handleTogglePreset = (preset: AudioPreset) => {
    setActivePreset(preset);
    soundEngine.init();
    soundEngine.resume();
    if (!isMuted) {
      soundEngine.setAllVolumes(preset.volumes);
    }
    if (onPresetChange) {
      onPresetChange(preset);
    }
  };

  const handleToggleMute = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    if (nextMute) {
      soundEngine.setAllVolumes({ fire: 0, rain: 0, wind: 0, beats: 0, coffee: 0, typing: 0 });
    } else {
      soundEngine.setAllVolumes(activePreset.volumes);
    }
  };

  const handleVolumeChange = (newVol: number) => {
    setMasterVolume(newVol);
    if (!isMuted) {
      // Scale current preset volumes by masterVolume multiplier
      const scaledVolumes: Record<string, number> = {};
      Object.entries(activePreset.volumes).forEach(([key, val]) => {
        scaledVolumes[key] = Math.round(val * newVol);
      });
      soundEngine.setAllVolumes(scaledVolumes);
    }
  };

  return (
    <div
      className={`w-full rounded-2xl bg-black/60 border border-white/10 backdrop-blur-2xl p-3.5 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3 ${className}`}
    >
      {/* Left: Active Sanctuary Badge */}
      <div className="flex items-center gap-2.5">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 shadow-inner">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[10px] font-mono font-bold tracking-widest text-amber-300 uppercase">
            {activePreset.badge}
          </span>
        </div>
      </div>

      {/* Center: Quick-Toggle Preset Pills */}
      <div className="flex items-center gap-2">
        {AMBIENT_PRESETS.map((preset) => {
          const isActive = activePreset.id === preset.id && !isMuted;
          return (
            <motion.button
              key={preset.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleTogglePreset(preset)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                isActive
                  ? `bg-gradient-to-r ${preset.gradient} shadow-[0_0_20px_rgba(245,158,11,0.25)] border-amber-400/60 text-white`
                  : "bg-white/5 border-white/10 text-stone-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="text-sm">{preset.icon}</span>
              <span>{preset.label}</span>
            </motion.button>
          );
        })}
      </div>

      {/* Right: Master Volume Controls */}
      <div className="flex items-center gap-2.5 px-3 py-1 rounded-full bg-black/40 border border-white/10">
        <button
          onClick={handleToggleMute}
          className="text-stone-300 hover:text-amber-300 transition-colors p-1 cursor-pointer"
          title={isMuted ? "Unmute Ambient Audio" : "Mute Ambient Audio"}
        >
          {isMuted ? (
            <VolumeX className="h-4 w-4 text-rose-400" />
          ) : (
            <Volume2 className="h-4 w-4 text-emerald-400" />
          )}
        </button>

        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={isMuted ? 0 : masterVolume}
          onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
          className="w-16 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-amber-400"
        />
      </div>
    </div>
  );
};

export default CabinAudioToggleBar;
