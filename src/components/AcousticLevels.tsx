import React, { useState, useEffect } from "react";
import { SoundMixer } from "../types";
import { Sliders, Plus, X, Volume2, Sparkles } from "lucide-react";

export interface TrackRegistryItem {
  id: string;        // ID alias e.g. 'lofiChords'
  key: string;       // Mixer property e.g. 'beats'
  label: string;     // UI label e.g. 'Lofi Chords'
  color: string;     // Gradient CSS class
  description: string;
}

export const MASTER_TRACK_REGISTRY: TrackRegistryItem[] = [
  { id: "lofiChords", key: "beats", label: "Lofi Chords", color: "from-[#ecb1ff] to-[#bf00ff] shadow-[0_0_10px_rgba(236,177,255,0.5)]", description: "Soft warm lofi synth progression" },
  { id: "heavyRain", key: "rain", label: "Heavy Rain", color: "from-[#ddfcff] to-[#00f1fe] shadow-[0_0_10px_rgba(221,252,255,0.5)]", description: "Soothing rooftop downpour" },
  { id: "campfire", key: "fire", label: "Campfire / Hearth", color: "from-amber-400 to-red-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]", description: "Cracking timber & embers" },
  { id: "cozyCafe", key: "coffee", label: "Cozy Cafe", color: "from-orange-300 to-amber-700 shadow-[0_0_10px_rgba(217,119,6,0.5)]", description: "Bistro chatter & coffee machine" },
  { id: "mechanicalKeyboard", key: "typing", label: "Mechanical Keyboard", color: "from-[#ffade0] to-[#c93ba6] shadow-[0_0_10px_rgba(255,173,224,0.5)]", description: "Clicky switch developer rhythm" },
  { id: "whisperingWind", key: "wind", label: "Whispering Wind", color: "from-emerald-400 to-teal-600 shadow-[0_0_10px_rgba(52,211,153,0.5)]", description: "High-altitude alpine breeze" },
  { id: "distantTrain", key: "distantTrain", label: "Distant Train", color: "from-blue-400 to-indigo-600 shadow-[0_0_10px_rgba(96,165,250,0.5)]", description: "Night train chugging on distant tracks" },
  { id: "oceanWaves", key: "oceanWaves", label: "Ocean Waves", color: "from-cyan-400 to-teal-500 shadow-[0_0_10px_rgba(34,211,238,0.5)]", description: "Rhythmic tide surging on shore" },
  { id: "nightCrickets", key: "nightCrickets", label: "Night Crickets", color: "from-lime-400 to-emerald-600 shadow-[0_0_10px_rgba(163,230,53,0.5)]", description: "Quiet summer night insect chirps" },
  { id: "oldiesInAnotherRoom", key: "vintageOldies", label: "Oldies in Another Room", color: "from-amber-300 to-yellow-600 shadow-[0_0_10px_rgba(251,191,36,0.5)]", description: "1940s gramophone melody through wall" },
  { id: "softTyping", key: "deskTyping", label: "Soft Typing", color: "from-purple-400 to-indigo-600 shadow-[0_0_10px_rgba(168,85,247,0.5)]", description: "Quiet membrane desk keys" },
  { id: "softHumming", key: "softHumming", label: "Soft Humming", color: "from-sky-300 to-blue-600 shadow-[0_0_10px_rgba(56,189,248,0.5)]", description: "Gentle human vocal resonance" },
  { id: "distantGroupLaughter", key: "distantGroupLaughter", label: "Distant Group Chatter", color: "from-amber-300 to-orange-500 shadow-[0_0_10px_rgba(251,191,36,0.5)]", description: "Soft casual talk & distant porch laughter" },
  { id: "cricketsChorus", key: "cricketsChorus", label: "Cricket Chorus", color: "from-lime-300 to-emerald-500 shadow-[0_0_10px_rgba(190,242,100,0.5)]", description: "Continuous night cricket harmonic ensemble" },
  { id: "monsoonFrogs", key: "monsoonFrogs", label: "Monsoon Frogs", color: "from-teal-300 to-cyan-600 shadow-[0_0_10px_rgba(45,212,191,0.5)]", description: "Gentle croaking near rainy waters" },
  { id: "dawnQuietBirds", key: "dawnQuietBirds", label: "Dawn Birds", color: "from-sky-300 to-indigo-500 shadow-[0_0_10px_rgba(125,211,252,0.5)]", description: "Crisp, sparse morning chirps" },
];

interface AcousticLevelsProps {
  mixer: SoundMixer;
  onSliderChange: (channelKey: string, val: number) => void;
}

export default function AcousticLevels({ mixer, onSliderChange }: AcousticLevelsProps) {
  // Pinned keys manually added by user
  const [manuallyAddedKeys, setManuallyAddedKeys] = useState<Set<string>>(new Set());
  const [showAddMenu, setShowAddMenu] = useState(false);

  // Helper to read track value from mixer using key or alias
  const getTrackValue = (track: TrackRegistryItem): number => {
    if (typeof mixer[track.key] === "number") return mixer[track.key] as number;
    if (typeof mixer[track.id] === "number") return mixer[track.id] as number;
    return 0;
  };

  // Compute active visible tracks dynamically
  // Filter condition: Value > 0 OR manually added by user OR default 6 tracks if mixer is brand new
  const visibleTracks = MASTER_TRACK_REGISTRY.filter((track) => {
    const val = getTrackValue(track);
    if (val > 0) return true;
    if (manuallyAddedKeys.has(track.key) || manuallyAddedKeys.has(track.id)) return true;
    
    // Default fallback: show top 6 standard tracks if everything is 0
    const isDefaultSix = ["beats", "rain", "fire", "coffee", "typing", "wind"].includes(track.key);
    const hasAnyActiveTrack = MASTER_TRACK_REGISTRY.some((t) => getTrackValue(t) > 0);
    if (!hasAnyActiveTrack && isDefaultSix) return true;

    return false;
  });

  const hiddenTracks = MASTER_TRACK_REGISTRY.filter((track) => !visibleTracks.some((vt) => vt.key === track.key));

  const handleAddTrack = (track: TrackRegistryItem) => {
    setManuallyAddedKeys((prev) => new Set(prev).add(track.key));
    onSliderChange(track.key, 35); // Start at pleasant 35% default
    setShowAddMenu(false);
  };

  const handleRemoveTrack = (track: TrackRegistryItem) => {
    setManuallyAddedKeys((prev) => {
      const next = new Set(prev);
      next.delete(track.key);
      next.delete(track.id);
      return next;
    });
    onSliderChange(track.key, 0);
  };

  return (
    <div className="bg-[#0d0e15]/75 border border-white/5 hover:border-amber-500/20 rounded-[28px] p-6 backdrop-blur-2xl space-y-4 shadow-2xl transition-all duration-300">
      {/* Header with Title and Add Track Button */}
      <div className="flex items-center justify-between border-b border-white/5 pb-3.5 mb-2 relative">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-amber-300" />
          <span className="font-bold text-xs text-stone-200 uppercase tracking-widest">
            Acoustic Levels ({visibleTracks.length}/{MASTER_TRACK_REGISTRY.length} Channels)
          </span>
        </div>

        {/* Dynamic Add Track Button */}
        {hiddenTracks.length > 0 && (
          <div className="relative">
            <button
              onClick={() => setShowAddMenu(!showAddMenu)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all active:scale-95 cursor-pointer"
            >
              <Plus className="h-3 w-3" /> Add Track
            </button>

            {/* Hidden Tracks Selector Popover */}
            {showAddMenu && (
              <div className="absolute right-0 top-full mt-2 w-64 bg-[#12141d] border border-amber-500/30 rounded-2xl p-3 shadow-2xl z-50 backdrop-blur-xl space-y-2">
                <div className="flex items-center justify-between border-b border-white/10 pb-1.5 px-1">
                  <span className="text-[10px] font-bold text-stone-300 uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-amber-400" /> Dynamic Track Registry
                  </span>
                  <button onClick={() => setShowAddMenu(false)} className="text-stone-400 hover:text-white">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="max-h-56 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                  {hiddenTracks.map((track) => (
                    <button
                      key={track.key}
                      onClick={() => handleAddTrack(track)}
                      className="w-full text-left p-2 hover:bg-amber-500/10 border border-transparent hover:border-amber-500/20 rounded-xl transition-all group flex items-center justify-between cursor-pointer"
                    >
                      <div>
                        <span className="text-xs font-semibold text-stone-200 group-hover:text-amber-300 block">
                          {track.label}
                        </span>
                        <span className="text-[9px] text-stone-400 block line-clamp-1">{track.description}</span>
                      </div>
                      <Plus className="h-3.5 w-3.5 text-stone-500 group-hover:text-amber-400 shrink-0 ml-2" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Dynamic Active Sliders List */}
      <div className="space-y-4">
        {visibleTracks.map((track) => {
          const val = getTrackValue(track);
          return (
            <div key={track.key} className="space-y-1.5 group">
              <div className="flex justify-between items-center text-xs">
                <span className="text-stone-300 font-medium tracking-wide flex items-center gap-1.5">
                  {track.label}
                  {val === 0 && (
                    <button
                      onClick={() => handleRemoveTrack(track)}
                      title="Hide channel"
                      className="text-stone-500 hover:text-stone-300 transition-colors cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </span>
                <span className="text-amber-300/90 font-mono text-[11px] font-bold">{val}%</span>
              </div>

              <div className="relative group flex items-center">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={val}
                  onChange={(e) => onSliderChange(track.key, parseInt(e.target.value))}
                  className="w-full h-1 bg-stone-800 rounded-lg appearance-none cursor-pointer outline-none accent-amber-400 relative z-10"
                />
                {/* Glowing bar behind range input */}
                <div
                  style={{ width: `${val}%` }}
                  className={`absolute top-1/2 -translate-y-1/2 left-0 h-1 rounded-l-lg pointer-events-none bg-gradient-to-r ${track.color}`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
