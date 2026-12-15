import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { SoundMixer } from "../types";
import { PRESETS } from "../data";
import { soundEngine } from "../lib/soundEngine";
import {
  Sliders,
  X,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Flame,
  Radio,
  Sparkles,
  Check
} from "lucide-react";

export interface AudioSettingsDropdownProps {
  mixer: SoundMixer;
  onChangeMixer: (newMixer: SoundMixer) => void;
  className?: string;
}

export default function AudioSettingsDropdown({
  mixer,
  onChangeMixer,
  className = "",
}: AudioSettingsDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isAnotherRoom, setIsAnotherRoom] = useState(Boolean(mixer.inAnotherRoom));
  const [wallCutoff, setWallCutoff] = useState(mixer.lowPassCutoff || 550);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleTogglePlay = () => {
    soundEngine.init();
    soundEngine.playMechanicalClick("crisp");
    if (isPlaying) {
      soundEngine.suspend();
      setIsPlaying(false);
    } else {
      soundEngine.resume();
      Object.entries(mixer).forEach(([chan, val]) => {
        soundEngine.setVolume(chan, Number(val));
      });
      setIsPlaying(true);
    }
  };

  const handleSliderChange = (channel: keyof SoundMixer, val: number) => {
    soundEngine.init();
    if (!isPlaying) {
      setIsPlaying(true);
      soundEngine.resume();
    }
    const updated = { ...mixer, [channel]: val };
    onChangeMixer(updated);
    soundEngine.setVolume(String(channel), val);
  };

  const handleToggleAnotherRoom = (enabled: boolean) => {
    soundEngine.playMechanicalClick("soft");
    setIsAnotherRoom(enabled);
    soundEngine.setAnotherRoomFilter(enabled, wallCutoff);
    const updated = {
      ...mixer,
      inAnotherRoom: enabled ? 1 : 0,
      lowPassCutoff: enabled ? wallCutoff : 20000,
    };
    onChangeMixer(updated);
  };

  const handleCutoffChange = (cutoffHz: number) => {
    setWallCutoff(cutoffHz);
    if (isAnotherRoom) {
      soundEngine.setAnotherRoomFilter(true, cutoffHz);
    }
    const updated = {
      ...mixer,
      lowPassCutoff: cutoffHz,
    };
    onChangeMixer(updated);
  };

  const handleSelectPreset = (presetMixer: SoundMixer) => {
    soundEngine.playMechanicalClick("crisp");
    soundEngine.init();
    if (!isPlaying) {
      setIsPlaying(true);
      soundEngine.resume();
    }
    onChangeMixer({ ...presetMixer });
    Object.entries(presetMixer).forEach(([chan, val]) => {
      soundEngine.setVolume(chan, Number(val));
    });
    if (presetMixer.inAnotherRoom) {
      setIsAnotherRoom(true);
      soundEngine.setAnotherRoomFilter(true, 550);
    } else {
      setIsAnotherRoom(false);
      soundEngine.setAnotherRoomFilter(false, 20000);
    }
  };

  // Channels to expose
  const primaryChannels: { key: keyof SoundMixer; label: string }[] = [
    { key: "fire", label: "Campfire Embers" },
    { key: "rain", label: "Heavy Rain" },
    { key: "wind", label: "Whispering Wind" },
    { key: "beats", label: "Lofi Chords" },
    { key: "coffee", label: "Cozy Cafe" },
    { key: "vintageOldies", label: "1940s Vintage Oldies" },
    { key: "deskTyping", label: "Soft Desk Typing" },
    { key: "softHumming", label: "Soft Humming" },
  ];

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* Top-Right Compact Audio Settings Button */}
      <button
        onClick={() => {
          soundEngine.playMechanicalClick("crisp");
          setIsOpen((prev) => !prev);
        }}
        className={`flex items-center gap-2 px-4 py-2 rounded-full border backdrop-blur-2xl transition-all duration-300 active:scale-95 text-xs font-bold uppercase tracking-wider cursor-pointer shadow-lg ${
          isOpen
            ? "bg-amber-400 text-black border-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.4)]"
            : "bg-black/50 hover:bg-black/70 border-white/10 hover:border-amber-400/50 text-stone-200 hover:text-white"
        }`}
      >
        <Sliders className={`w-3.5 h-3.5 ${isOpen ? "text-black" : "text-amber-400"}`} />
        <span>Audio Settings</span>
      </button>

      {/* Floating Ambient Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute right-0 top-full mt-3 w-80 sm:w-96 rounded-3xl bg-[#0a0c13]/95 border border-white/15 backdrop-blur-3xl shadow-[0_20px_60px_rgba(0,0,0,0.85),0_0_35px_rgba(245,158,11,0.15)] z-50 p-5 space-y-4 max-h-[80vh] overflow-y-auto"
          >
            {/* Header: Title & Close */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-amber-400" />
                <span className="font-sans font-bold text-xs uppercase tracking-widest text-white">
                  Sanctuary Audio Engine
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleTogglePlay}
                  className={`px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                    isPlaying
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                      : "bg-red-500/20 text-red-300 border border-red-500/40"
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3 h-3" />
                      <span>Live</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3 fill-current" />
                      <span>Muted</span>
                    </>
                  )}
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 rounded-full text-stone-400 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* SECTION 1: Classic Sanctuary Mixes (Quick Switchable) */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono tracking-widest uppercase text-stone-400 flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-amber-400" />
                Classic Sanctuary Mixes
              </span>
              <div className="grid grid-cols-2 gap-2">
                {PRESETS.slice(0, 4).map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSelectPreset(p.mixer)}
                    className="p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 hover:border-amber-400/40 text-left transition-all group cursor-pointer"
                  >
                    <div className="text-[11px] font-bold text-white group-hover:text-amber-300 transition-colors truncate">
                      {p.name}
                    </div>
                    <div className="text-[9px] font-mono text-stone-400 truncate mt-0.5">
                      {p.description}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* SECTION 2: In Another Room Low-Pass Filter Toggle */}
            <div className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white uppercase tracking-wider">
                    In Another Room
                  </div>
                  <div className="text-[9px] font-mono text-stone-400 mt-0.5">
                    Muffled acoustic wall simulation
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleAnotherRoom(!isAnotherRoom)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                    isAnotherRoom ? "bg-amber-400" : "bg-white/10"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-black shadow transition duration-200 ease-in-out ${
                      isAnotherRoom ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {isAnotherRoom && (
                <div className="space-y-1 pt-1.5 border-t border-white/5">
                  <div className="flex justify-between text-[10px] font-mono text-stone-300">
                    <span>Wall Cutoff</span>
                    <span className="text-amber-300 font-bold">{wallCutoff} Hz</span>
                  </div>
                  <input
                    type="range"
                    min="350"
                    max="1200"
                    step="10"
                    value={wallCutoff}
                    onChange={(e) => handleCutoffChange(parseInt(e.target.value))}
                    className="w-full h-1 bg-stone-800 rounded-lg appearance-none cursor-pointer outline-none accent-amber-400"
                  />
                </div>
              )}
            </div>

            {/* SECTION 3: Acoustic Channels Sliders */}
            <div className="space-y-2.5 pt-1">
              <span className="text-[10px] font-mono tracking-widest uppercase text-stone-400 flex items-center gap-1.5">
                <Radio className="w-3 h-3 text-cyan-400" />
                Acoustic Channels
              </span>

              <div className="space-y-2">
                {primaryChannels.map((chan) => {
                  const val = Number(mixer[chan.key] || 0);
                  return (
                    <div
                      key={chan.key}
                      className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between gap-3"
                    >
                      <div className="w-28 text-[11px] font-medium text-stone-300 truncate">
                        {chan.label}
                      </div>

                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={val}
                        onChange={(e) =>
                          handleSliderChange(chan.key, parseInt(e.target.value))
                        }
                        className="flex-1 h-1 bg-stone-800 rounded-lg appearance-none cursor-pointer outline-none accent-amber-400"
                      />

                      <div className="w-8 text-right text-[10px] font-mono text-amber-300">
                        {val}%
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
