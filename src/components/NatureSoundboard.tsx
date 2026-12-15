import React from "react";
import { Volume2, VolumeX, Leaf, Flame, Droplets, HelpCircle, Bird, Music } from "lucide-react";

interface NatureSoundboardProps {
  volumes: {
    raindrops: number;
    foliage: number;
    wildlife: number;
    flute: number;
  };
  onVolumeChange: (channel: "raindrops" | "foliage" | "wildlife" | "flute", value: number) => void;
  audioEnabled: boolean;
  onToggleAudio: () => void;
}

export default function NatureSoundboard({
  volumes,
  onVolumeChange,
  audioEnabled,
  onToggleAudio,
}: NatureSoundboardProps) {
  const channels = [
    {
      id: "raindrops" as const,
      label: "Glass Roof Raindrops",
      icon: <Droplets className="h-4 w-4 text-cyan-400" />,
      color: "from-cyan-500 to-blue-500",
    },
    {
      id: "foliage" as const,
      label: "Rustling Autumn Foliage",
      icon: <Leaf className="h-4 w-4 text-amber-400" />,
      color: "from-amber-500 to-orange-500",
    },
    {
      id: "wildlife" as const,
      label: "Forest Wildlife & Crickets",
      icon: <Bird className="h-4 w-4 text-emerald-400" />,
      color: "from-emerald-500 to-teal-500",
    },
    {
      id: "flute" as const,
      label: "Therapeutic Ambient Flute",
      icon: <Music className="h-4 w-4 text-purple-400" />,
      color: "from-purple-500 to-pink-500",
    },
  ];

  return (
    <div id="nature-soundboard-container" className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-xl relative overflow-hidden space-y-4">
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <div className="flex items-center gap-2">
          <Volume2 className="h-4 w-4 text-emerald-400" />
          <span className="font-bold text-xs text-white uppercase tracking-wider">Botanical Audio Desk</span>
        </div>
        <button
          onClick={onToggleAudio}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider border transition-all active:scale-95 ${
            audioEnabled
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300 shadow-sm"
              : "bg-black/40 border-white/5 text-gray-400 hover:text-white"
          }`}
        >
          {audioEnabled ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
          {audioEnabled ? "Synth Active" : "Synth Offline"}
        </button>
      </div>

      <div className="space-y-4">
        {channels.map((ch) => {
          const currentVol = volumes[ch.id];
          return (
            <div key={ch.id} className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-2 text-gray-300 font-medium">
                  {ch.icon}
                  <span>{ch.label}</span>
                </div>
                <span className="text-[10px] font-mono text-gray-500">{currentVol}%</span>
              </div>
              
              <div className="flex items-center gap-3">
                <button
                  onClick={() => onVolumeChange(ch.id, currentVol > 0 ? 0 : 50)}
                  disabled={!audioEnabled}
                  className={`p-1.5 rounded-lg border transition-all ${
                    !audioEnabled
                      ? "opacity-30 cursor-not-allowed text-gray-600 border-transparent"
                      : currentVol > 0
                      ? "bg-white/5 border-white/10 text-emerald-400"
                      : "bg-black/20 border-white/5 text-gray-500"
                  }`}
                >
                  {currentVol > 0 ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={currentVol}
                  onChange={(e) => onVolumeChange(ch.id, parseInt(e.target.value))}
                  disabled={!audioEnabled}
                  className={`w-full h-1 bg-white/5 rounded-lg appearance-none cursor-pointer focus:outline-none accent-emerald-400 transition-opacity ${
                    !audioEnabled ? "opacity-30 cursor-not-allowed" : "opacity-100"
                  }`}
                  style={{
                    background: `linear-gradient(to right, rgb(52, 211, 153) ${currentVol}%, rgba(255, 255, 255, 0.05) ${currentVol}%)`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {!audioEnabled && (
        <div className="absolute inset-0 bg-[#070b09]/80 backdrop-blur-sm flex flex-col items-center justify-center text-center p-4">
          <Music className="h-8 w-8 text-emerald-500/40 animate-pulse mb-2" />
          <h5 className="text-xs font-bold text-white uppercase tracking-wider">Audio Synth Suspended</h5>
          <p className="text-[10px] text-gray-400 max-w-[200px] mt-1 leading-relaxed">
            Activate the synthesizer to experience dynamic, procedurally synthesized botanical soundwaves.
          </p>
          <button
            onClick={onToggleAudio}
            className="mt-3 px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-[#0b1411] font-bold text-[10px] rounded-full transition-all uppercase tracking-wider"
          >
            Start Synth
          </button>
        </div>
      )}
    </div>
  );
}
