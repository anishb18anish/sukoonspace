import React, { useState, useEffect, useRef } from "react";
import { Volume2, VolumeX, Flame, Wind, Bell, Coffee, Music, Play, Pause } from "lucide-react";

interface Track {
  id: string;
  label: string;
  icon: React.ReactNode;
  color: string;
  defaultVal: number;
}

const TRACKS: Track[] = [
  { id: "hearth", label: "Hearth & Bonfire Crackle", icon: <Flame className="h-4 w-4" />, color: "text-orange-400", defaultVal: 50 },
  { id: "blizzard", label: "Whistling Alpine Blizzard", icon: <Wind className="h-4 w-4" />, color: "text-blue-300", defaultVal: 30 },
  { id: "chimes", label: "Village Chimes & Echoes", icon: <Bell className="h-4 w-4" />, color: "text-amber-300", defaultVal: 25 },
  { id: "coffee", label: "Steaming Coffee Mug Sim", icon: <Coffee className="h-4 w-4" />, color: "text-[#d7ccc8]", defaultVal: 20 },
  { id: "guitar", label: "Lofi Winter Acoustic", icon: <Music className="h-4 w-4" />, color: "text-pink-300", defaultVal: 40 },
];

interface BlizzardAudioEngineProps {
  isNightMode: boolean;
}

export default function BlizzardAudioEngine({ isNightMode }: BlizzardAudioEngineProps) {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [volumes, setVolumes] = useState<Record<string, number>>(() =>
    TRACKS.reduce((acc, t) => ({ ...acc, [t.id]: t.defaultVal }), {})
  );

  // Web Audio Refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  
  // Node Refs
  const hearthGainNode = useRef<GainNode | null>(null);
  const blizzardGainNode = useRef<GainNode | null>(null);
  const chimesGainNode = useRef<GainNode | null>(null);
  const coffeeGainNode = useRef<GainNode | null>(null);
  const guitarGainNode = useRef<GainNode | null>(null);

  // Synthesizer loops running status
  const synthIntervalsRef = useRef<any[]>([]);

  const initAudio = () => {
    if (audioCtxRef.current) return;

    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtxClass();
      audioCtxRef.current = ctx;

      // Create Gain Nodes
      hearthGainNode.current = ctx.createGain();
      blizzardGainNode.current = ctx.createGain();
      chimesGainNode.current = ctx.createGain();
      coffeeGainNode.current = ctx.createGain();
      guitarGainNode.current = ctx.createGain();

      // Set initial volumes mapped from 0-100 to 0.0-1.0
      hearthGainNode.current.gain.value = (volumes.hearth / 100) * 0.15;
      blizzardGainNode.current.gain.value = (volumes.blizzard / 100) * 0.2;
      chimesGainNode.current.gain.value = (volumes.chimes / 100) * 0.12;
      coffeeGainNode.current.gain.value = (volumes.coffee / 100) * 0.08;
      guitarGainNode.current.gain.value = (volumes.guitar / 100) * 0.15;

      // Connect to destination
      hearthGainNode.current.connect(ctx.destination);
      blizzardGainNode.current.connect(ctx.destination);
      chimesGainNode.current.connect(ctx.destination);
      coffeeGainNode.current.connect(ctx.destination);
      guitarGainNode.current.connect(ctx.destination);

      // --- 1. Blizzard Sound (Brown noise with low-frequency sweep) ---
      const bufferSize = ctx.sampleRate * 2;
      const brownNoiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const brownData = brownNoiseBuffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        brownData[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = brownData[i];
        brownData[i] *= 3.5; // Gain compensation
      }

      const blizzardSource = ctx.createBufferSource();
      blizzardSource.buffer = brownNoiseBuffer;
      blizzardSource.loop = true;

      const blizzardFilter = ctx.createBiquadFilter();
      blizzardFilter.type = "lowpass";
      blizzardFilter.Q.value = 1.0;
      blizzardFilter.frequency.setValueAtTime(250, ctx.currentTime);

      blizzardSource.connect(blizzardFilter);
      blizzardFilter.connect(blizzardGainNode.current);
      blizzardSource.start(0);

      // Modulate wind howling
      const modulateWind = () => {
        if (!audioCtxRef.current || !blizzardFilter) return;
        const now = ctx.currentTime;
        const targetFreq = 180 + Math.random() * 220; // 180Hz to 400Hz howling
        const transitionTime = 2 + Math.random() * 3;
        blizzardFilter.frequency.exponentialRampToValueAtTime(targetFreq, now + transitionTime);
        const timer = setTimeout(modulateWind, transitionTime * 1000);
        synthIntervalsRef.current.push(timer);
      };
      modulateWind();

      // --- 2. Hearth Crackle (Impulses & clicks overlay) ---
      const createHearthCrackle = () => {
        if (!audioCtxRef.current || !isPlaying) return;
        
        // Dynamic schedule of cracks
        const now = ctx.currentTime;
        
        // Crackle - low thud/rumble
        if (Math.random() > 0.4) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(60 + Math.random() * 40, now);
          
          gain.gain.setValueAtTime(0.01 + Math.random() * 0.02, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
          
          osc.connect(gain);
          gain.connect(hearthGainNode.current!);
          osc.start(now);
          osc.stop(now + 0.16);
        }

        // Crackle - sharp high click
        if (Math.random() > 0.2) {
          const clickOsc = ctx.createOscillator();
          const clickGain = ctx.createGain();
          const filter = ctx.createBiquadFilter();
          
          filter.type = "highpass";
          filter.frequency.setValueAtTime(4000 + Math.random() * 3000, now);
          
          clickOsc.type = "sawtooth";
          clickOsc.frequency.setValueAtTime(1000, now);
          
          clickGain.gain.setValueAtTime(0.08 + Math.random() * 0.12, now);
          clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.015);
          
          clickOsc.connect(filter);
          filter.connect(clickGain);
          clickGain.connect(hearthGainNode.current!);
          clickOsc.start(now);
          clickOsc.stop(now + 0.02);
        }

        const nextTime = 60 + Math.random() * 300;
        const timer = setTimeout(createHearthCrackle, nextTime);
        synthIntervalsRef.current.push(timer);
      };
      setTimeout(createHearthCrackle, 50);

      // --- 3. Coffee Mug Sim (Gentle warmth hiss) ---
      const whiteNoiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const whiteData = whiteNoiseBuffer.getChannelData(0);
      for (let i = 0; i < ctx.sampleRate; i++) {
        whiteData[i] = Math.random() * 2 - 1;
      }
      
      const coffeeSource = ctx.createBufferSource();
      coffeeSource.buffer = whiteNoiseBuffer;
      coffeeSource.loop = true;

      const coffeeFilter = ctx.createBiquadFilter();
      coffeeFilter.type = "bandpass";
      coffeeFilter.frequency.setValueAtTime(1200, ctx.currentTime);
      coffeeFilter.Q.value = 4.0;

      coffeeSource.connect(coffeeFilter);
      coffeeFilter.connect(coffeeGainNode.current);
      coffeeSource.start(0);

      // --- 4. Village Chimes (Soft bell sweeps) ---
      const playChime = () => {
        if (!audioCtxRef.current || !isPlaying) return;
        const now = ctx.currentTime;
        
        // Pentatonic scale
        const notes = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];
        const pitch = notes[Math.floor(Math.random() * notes.length)];
        
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const chimeGain = ctx.createGain();
        
        osc1.type = "sine";
        osc1.frequency.setValueAtTime(pitch, now);
        
        // Harmonics
        osc2.type = "triangle";
        osc2.frequency.setValueAtTime(pitch * 1.5, now);
        
        chimeGain.gain.setValueAtTime(0, now);
        chimeGain.gain.linearRampToValueAtTime(0.04 + Math.random() * 0.03, now + 0.1);
        chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 4.0);
        
        osc1.connect(chimeGain);
        osc2.connect(chimeGain);
        chimeGain.connect(chimesGainNode.current!);
        
        osc1.start(now);
        osc1.stop(now + 4.1);
        osc2.start(now);
        osc2.stop(now + 4.1);

        const nextChime = 8000 + Math.random() * 12000;
        const timer = setTimeout(playChime, nextChime);
        synthIntervalsRef.current.push(timer);
      };
      const initialChimeTimer = setTimeout(playChime, 4000);
      synthIntervalsRef.current.push(initialChimeTimer);

      // --- 5. Lofi Acoustic Guitar (Soft warm arpeggiator) ---
      const chordProgression = [
        [130.81, 196.00, 261.63, 329.63], // C major (C3, G3, C4, E4)
        [146.83, 220.00, 293.66, 349.23], // D minor 7
        [164.81, 246.94, 329.63, 392.00], // E minor 7
        [174.61, 261.63, 349.23, 440.00]  // F major 7
      ];
      let chordIndex = 0;

      const playGuitarChord = () => {
        if (!audioCtxRef.current || !isPlaying) return;
        const now = ctx.currentTime;
        const chord = chordProgression[chordIndex];
        
        chord.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const noteGain = ctx.createGain();
          const noteFilter = ctx.createBiquadFilter();
          
          noteFilter.type = "lowpass";
          noteFilter.frequency.setValueAtTime(500, now);
          noteFilter.Q.value = 1.0;

          osc.type = "sine";
          // Add micro detuning for warm analog lofi flavor
          osc.frequency.setValueAtTime(freq + (Math.random() * 1.5 - 0.75), now);
          
          // Slight delay between picking strings (strumming effect)
          const strumDelay = idx * 0.06;
          
          noteGain.gain.setValueAtTime(0, now);
          noteGain.gain.setValueAtTime(0, now + strumDelay);
          noteGain.gain.linearRampToValueAtTime(0.04, now + strumDelay + 0.1);
          noteGain.gain.exponentialRampToValueAtTime(0.0001, now + strumDelay + 5.0);
          
          osc.connect(noteFilter);
          noteFilter.connect(noteGain);
          noteGain.connect(guitarGainNode.current!);
          
          osc.start(now + strumDelay);
          osc.stop(now + strumDelay + 5.1);
        });

        chordIndex = (chordIndex + 1) % chordProgression.length;
        const nextChord = 6000 + Math.random() * 2000;
        const timer = setTimeout(playGuitarChord, nextChord);
        synthIntervalsRef.current.push(timer);
      };
      const initialGuitarTimer = setTimeout(playGuitarChord, 1500);
      synthIntervalsRef.current.push(initialGuitarTimer);

    } catch (err) {
      console.error("Failed to initialize Snow Solitude synthesis engine", err);
    }
  };

  const handleTogglePlay = () => {
    if (!isPlaying) {
      initAudio();
      if (audioCtxRef.current) {
        audioCtxRef.current.resume();
      }
      setIsPlaying(true);
    } else {
      if (audioCtxRef.current) {
        audioCtxRef.current.suspend();
      }
      setIsPlaying(false);
    }
  };

  // Keep volumes synchronized in real-time
  useEffect(() => {
    if (audioCtxRef.current) {
      if (hearthGainNode.current) hearthGainNode.current.gain.setValueAtTime((volumes.hearth / 100) * 0.15, audioCtxRef.current.currentTime);
      if (blizzardGainNode.current) blizzardGainNode.current.gain.setValueAtTime((volumes.blizzard / 100) * 0.2, audioCtxRef.current.currentTime);
      if (chimesGainNode.current) chimesGainNode.current.gain.setValueAtTime((volumes.chimes / 100) * 0.12, audioCtxRef.current.currentTime);
      if (coffeeGainNode.current) coffeeGainNode.current.gain.setValueAtTime((volumes.coffee / 100) * 0.08, audioCtxRef.current.currentTime);
      if (guitarGainNode.current) guitarGainNode.current.gain.setValueAtTime((volumes.guitar / 100) * 0.15, audioCtxRef.current.currentTime);
    }
  }, [volumes]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      synthIntervalsRef.current.forEach(timer => clearTimeout(timer));
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
      }
    };
  }, []);

  const handleVolumeChange = (id: string, val: number) => {
    setVolumes(prev => ({ ...prev, [id]: val }));
  };

  return (
    <div className={`p-5 rounded-2xl border backdrop-blur-2xl transition-all duration-700 ${
      isNightMode 
        ? "bg-black/50 border-amber-500/10 text-gray-200" 
        : "bg-white/5 border-slate-300/10 text-slate-800"
    }`}>
      
      {/* Deck Header */}
      <div className="flex items-center justify-between border-b border-white/5 pb-3.5 mb-4">
        <div>
          <span className="text-[9px] uppercase font-bold tracking-widest text-pink-400 block mb-0.5">Alpine Sanctuary Mixer</span>
          <h4 className={`text-xs font-bold uppercase tracking-wider ${isNightMode ? "text-amber-400" : "text-slate-800"}`}>
            Acoustic Telemetry Deck
          </h4>
        </div>

        <button
          onClick={handleTogglePlay}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider border transition-all active:scale-95 ${
            isPlaying
              ? "bg-amber-500/10 border-amber-500/30 text-amber-300 shadow-md shadow-amber-500/10"
              : "bg-white/5 border-white/5 text-gray-400 hover:text-white"
          }`}
        >
          {isPlaying ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          {isPlaying ? "Deactivate Synth" : "Activate Synthesizer"}
        </button>
      </div>

      {/* Mixer Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3.5">
        {TRACKS.map((track) => (
          <div 
            key={track.id} 
            className={`p-3 rounded-xl border flex flex-col justify-between space-y-3 transition-colors ${
              isNightMode 
                ? "bg-[#0b0f19]/80 border-white/5" 
                : "bg-black/5 border-black/5"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`p-1.5 rounded-lg bg-white/5 ${track.color}`}>
                {track.icon}
              </span>
              <span className="text-[10px] font-mono font-bold opacity-80">{volumes[track.id]}%</span>
            </div>
            
            <div className="space-y-1">
              <span className={`text-[10px] font-bold tracking-tight block truncate ${
                isNightMode ? "text-white" : "text-slate-700"
              }`}>
                {track.label.split(" & ").pop()}
              </span>
              <input
                type="range"
                min="0"
                max="100"
                value={volumes[track.id]}
                onChange={(e) => handleVolumeChange(track.id, Number(e.target.value))}
                className={`w-full h-1 appearance-none rounded-full cursor-pointer transition-all focus:outline-none ${
                  isNightMode 
                    ? "bg-amber-950/40 accent-amber-500" 
                    : "bg-slate-300/40 accent-slate-600"
                }`}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
