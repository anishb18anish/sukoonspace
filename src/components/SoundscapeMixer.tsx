import React, { useState } from "react";
import { SoundMixer } from "../types";
import { soundEngine } from "../lib/soundEngine";
import AiAmbianceCraftsman from "./AiAmbianceCraftsman";
import AcousticLevels from "./AcousticLevels";
import ProceduralAcousticsSoundboard from "./ProceduralAcousticsSoundboard";
import { Volume2, Sliders, Play, Pause, Disc3, Radio, Sparkles } from "lucide-react";

interface SoundscapeMixerProps {
  mixer: SoundMixer;
  onChangeMixer: (newMixer: SoundMixer) => void;
  onApplyPreset?: (pattern: string) => void;
  fluidAnimationEnabled: boolean;
  onToggleFluidAnimation: (enabled: boolean) => void;
}

export default function SoundscapeMixer({
  mixer,
  onChangeMixer,
  onApplyPreset,
  fluidAnimationEnabled,
  onToggleFluidAnimation,
}: SoundscapeMixerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [mixerMode, setMixerMode] = useState<"soundboard" | "ambiance">("soundboard");

  // Initialize engine on first interaction
  const handleTogglePlay = () => {
    soundEngine.init();
    if (isPlaying) {
      soundEngine.suspend();
      setIsPlaying(false);
    } else {
      soundEngine.resume();
      // Apply current volumes
      Object.entries(mixer).forEach(([chan, val]) => {
        soundEngine.setVolume(chan, val);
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

  const [isAnotherRoom, setIsAnotherRoom] = useState(false);
  const [wallCutoff, setWallCutoff] = useState(550);

  const handleToggleAnotherRoom = (enabled: boolean) => {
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

  const getChannelColor = (channel: string) => {
    switch (channel) {
      case "beats":
        return "from-[#ecb1ff] to-[#bf00ff] shadow-[0_0_10px_rgba(236,177,255,0.5)]";
      case "rain":
        return "from-[#ddfcff] to-[#00f1fe] shadow-[0_0_10px_rgba(221,252,255,0.5)]";
      case "fire":
        return "from-amber-400 to-red-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]";
      case "coffee":
        return "from-orange-300 to-amber-700 shadow-[0_0_10px_rgba(217,119,6,0.5)]";
      case "typing":
        return "from-[#ffade0] to-[#c93ba6] shadow-[0_0_10px_rgba(255,173,224,0.5)]";
      case "wind":
        return "from-emerald-400 to-teal-600 shadow-[0_0_10px_rgba(52,211,153,0.5)]";
      case "deskTyping":
        return "from-purple-400 to-indigo-600 shadow-[0_0_10px_rgba(168,85,247,0.5)]";
      case "distantTalking":
        return "from-amber-500 to-rose-600 shadow-[0_0_10px_rgba(244,63,94,0.5)]";
      case "vintageOldies":
        return "from-amber-300 to-yellow-600 shadow-[0_0_10px_rgba(251,191,36,0.5)]";
      case "softHumming":
        return "from-cyan-300 to-blue-600 shadow-[0_0_10px_rgba(56,189,248,0.5)]";
      default:
        return "from-blue-500 to-indigo-500";
    }
  };

  const getChannelLabel = (channel: string) => {
    switch (channel) {
      case "beats":
        return "Lofi Chords";
      case "rain":
        return "Heavy Rain";
      case "fire":
        return "Campfire";
      case "coffee":
        return "Cozy Cafe";
      case "typing":
        return "Mechanical Keyboard";
      case "wind":
        return "Whispering Wind";
      case "deskTyping":
        return "Soft Desk Typing";
      case "distantTalking":
        return "Distant Strangers Talking";
      case "vintageOldies":
        return "1940s Vintage Oldies";
      case "softHumming":
        return "Soft Human Humming";
      default:
        return channel;
    }
  };

  return (
    <div id="soundscape-mixer" className="space-y-6 font-sans">
      {/* Play/Stop Master Button & Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0d0e15]/80 border border-white/5 hover:border-amber-500/20 rounded-[24px] p-5 backdrop-blur-2xl shadow-xl transition-all duration-300">
        <div className="flex items-center gap-3.5">
          <div className={`p-2.5 rounded-2xl ${isPlaying ? "bg-amber-500/10 text-amber-300 animate-pulse border border-amber-500/20" : "bg-white/5 text-stone-400"}`}>
            <Volume2 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-stone-100 text-sm tracking-wide">Sanctuary Audio Engine</h3>
            <p className="text-xs text-stone-400 mt-0.5">{isPlaying ? "Active & Synthesizing" : "Standing By"}</p>
          </div>
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center gap-1.5 bg-black/50 p-1.5 rounded-2xl border border-white/10">
          <button
            onClick={() => setMixerMode("soundboard")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
              mixerMode === "soundboard"
                ? "bg-amber-500 text-black font-bold shadow-md shadow-amber-500/30"
                : "text-stone-400 hover:text-white"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>3D Instruments & Bowls</span>
          </button>
          <button
            onClick={() => setMixerMode("ambiance")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
              mixerMode === "ambiance"
                ? "bg-amber-500 text-black font-bold shadow-md shadow-amber-500/30"
                : "text-stone-400 hover:text-white"
            }`}
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>16-Track Ambiance Desk</span>
          </button>
        </div>

        <button
          onClick={handleTogglePlay}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-xs uppercase tracking-wider transition-all duration-300 active:scale-95 cursor-pointer ${
            isPlaying
              ? "bg-red-500/20 text-red-300 hover:bg-red-500/30 border border-red-500/30"
              : "bg-gradient-to-r from-amber-400 to-amber-500 text-black hover:from-amber-300 hover:to-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.3)]"
          }`}
        >
          {isPlaying ? (
            <>
              <Pause className="h-3.5 w-3.5" /> Suspend
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 fill-black" /> Begin Harmony
            </>
          )}
        </button>
      </div>

      {/* Conditionally Render Mode */}
      {mixerMode === "soundboard" ? (
        <ProceduralAcousticsSoundboard isEmbedded={true} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sliders Container (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
          <AcousticLevels
            mixer={mixer}
            onSliderChange={(channelKey, val) => handleSliderChange(channelKey as keyof SoundMixer, val)}
          />

          {/* WEB AUDIO API 'IN ANOTHER ROOM' LOW-PASS FILTER CARD */}
          <div className="bg-white/5 border border-amber-500/20 rounded-2xl p-5 backdrop-blur-xl hover:border-amber-500/40 transition-all space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <span className="font-semibold text-xs text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5" /> Web Audio Spatial Low-Pass Wall Filter
              </span>
              <span className="text-[10px] text-amber-400 font-mono">BiquadFilter (400-800Hz)</span>
            </div>

            <p className="text-xs text-stone-300 leading-relaxed">
              Simulates sound traveling through heavy wooden walls from an adjacent sanctuary room.
            </p>

            <div className="flex items-center justify-between p-3 bg-black/40 border border-white/10 rounded-xl">
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-white">In Another Room Mode</span>
                <span className="text-[10px] text-stone-400 mt-0.5">3D Spatial Panner (X: -6, Y: 1, Z: -8)</span>
              </div>

              <button
                type="button"
                onClick={() => handleToggleAnotherRoom(!isAnotherRoom)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  isAnotherRoom ? "bg-amber-400" : "bg-white/10"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-black shadow ring-0 transition duration-200 ease-in-out ${
                    isAnotherRoom ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {isAnotherRoom && (
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-xs font-mono text-stone-300">
                  <span>Low-Pass Wall Cutoff</span>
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

          {/* Performance & Aesthetics Settings */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-xl hover:border-[#ecb1ff]/10 transition-all">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
              <span className="font-medium text-xs text-white uppercase tracking-wider">
                Performance Optimization
              </span>
              <span className="text-[10px] text-emerald-400 font-mono">ECO-MODE</span>
            </div>
            
            <div className="space-y-3">
              <p className="text-xs text-stone-400 leading-relaxed">
                Disable the fluid acrylic background animation to reduce CPU/GPU workload.
              </p>
              
              <div className="flex items-center justify-between p-3 bg-black/40 border border-white/5 rounded-xl">
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-white">Fluid Acrylic Animation</span>
                  <span className="text-[10px] text-stone-500 mt-0.5">Smooth GPU blur effects</span>
                </div>
                
                <button
                  type="button"
                  onClick={() => onToggleFluidAnimation(!fluidAnimationEnabled)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    fluidAnimationEnabled ? "bg-amber-400" : "bg-white/10"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-black shadow ring-0 transition duration-200 ease-in-out ${
                      fluidAnimationEnabled ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* AI Ambiance Craftsman Generative Engine (7 cols) */}
        <div className="lg:col-span-7">
          <AiAmbianceCraftsman
            currentMixer={mixer}
            onChangeMixer={onChangeMixer}
            onApplyPresetPattern={onApplyPreset}
          />
        </div>
      </div>
      )}
    </div>
  );
}
