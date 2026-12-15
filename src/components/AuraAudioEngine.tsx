import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Sliders, 
  RotateCcw, 
  Sparkles, 
  Radio, 
  Headphones,
  Maximize2,
  Minimize2,
  Check,
  Disc3,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { soundEngine } from "../lib/soundEngine";

export type AudioEQPreset = "solfeggio-432" | "lofi-sanctuary" | "theta-clarity" | "warm-rain" | "crystal-focus";

export interface AuraAudioEngineProps {
  videoId?: string;
  initialStartTime?: number; // in seconds
  autoPlay?: boolean;
  className?: string;
}

export const EQ_PRESETS: { id: AudioEQPreset; name: string; tag: string; freq: string; desc: string }[] = [
  {
    id: "solfeggio-432",
    name: "432Hz Solfeggio",
    tag: "AURA ALIGNMENT",
    freq: "432 Hz",
    desc: "Natural harmonic tuning to ease autonomic tension and balance circadian rhythm."
  },
  {
    id: "lofi-sanctuary",
    name: "Lofi Sanctuary",
    tag: "COZY MELLOW",
    freq: "Warm Tape",
    desc: "Gentle low-pass filtered beats with subtle harmonic vinyl warmth."
  },
  {
    id: "theta-clarity",
    name: "Theta Clarity",
    tag: "DEEP MEDITATION",
    freq: "6.5 Hz Wave",
    desc: "Binaural entrainment frequency to soothe rapid overactive Beta brainwaves."
  },
  {
    id: "warm-rain",
    name: "Warm Rain & Hearth",
    tag: "ACOUSTIC ISOLATION",
    freq: "Pink Noise",
    desc: "Continuous organic rain condensation and gentle crackling ember backdrop."
  },
  {
    id: "crystal-focus",
    name: "Crystal Resonance",
    tag: "HIGH SYNAPSE",
    freq: "528 Hz",
    desc: "Miracle tone associated with cellular balance and crystalline cognitive clarity."
  },
];

/**
 * Native Offline-Resilient Web Audio DSP Synthesizer Engine
 * 100% Buffer-Free, Zero Network Dependencies, Smooth Exponential Crossfades
 */
class LocalSanctuarySynthesizer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private presetGain: GainNode | null = null;
  private solfeggioGain: GainNode | null = null;
  private currentPreset: AudioEQPreset = "solfeggio-432";
  private activeNodes: { stop?: () => void; disconnect: () => void }[] = [];
  private noiseBuffer: AudioBuffer | null = null;
  private lfoOsc: OscillatorNode | null = null;

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();

      // Master output gain
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      // Preset Sub-mix gain
      this.presetGain = this.ctx.createGain();
      this.presetGain.gain.setValueAtTime(0.75, this.ctx.currentTime);
      this.presetGain.connect(this.masterGain);

      // Dedicated 432Hz EQ Boost layer gain
      this.solfeggioGain = this.ctx.createGain();
      this.solfeggioGain.gain.setValueAtTime(0.35, this.ctx.currentTime);
      this.solfeggioGain.connect(this.masterGain);

      // Pre-allocate 4-second pink/white noise buffer for rain/wind/tape textures
      const bufferSize = this.ctx.sampleRate * 4;
      this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = this.noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
      }
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  public setVolume(vol: number) {
    if (!this.ctx || !this.masterGain) return;
    const target = Math.max(0.0001, Math.min(1.0, vol / 100));
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(target, now, 0.1);
  }

  public setMute(muted: boolean, previousVol = 75) {
    if (!this.ctx || !this.masterGain) return;
    const target = muted ? 0.0001 : Math.max(0.0001, Math.min(1.0, previousVol / 100));
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(target, now, 0.1);
  }

  public setSolfeggioBoost(enabled: boolean) {
    if (!this.ctx || !this.solfeggioGain) return;
    const target = enabled ? 0.35 : 0.0001;
    const now = this.ctx.currentTime;
    this.solfeggioGain.gain.cancelScheduledValues(now);
    this.solfeggioGain.gain.setTargetAtTime(target, now, 0.15);
  }

  public start(preset: AudioEQPreset = "solfeggio-432", volume = 75, solfeggioBoost = true) {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    this.currentPreset = preset;
    this.rebuildPresetNodes(preset);

    const now = this.ctx.currentTime;
    const targetMaster = Math.max(0.0001, Math.min(1.0, volume / 100));
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(targetMaster, now, 0.15);
    this.setSolfeggioBoost(solfeggioBoost);
  }

  public stop() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.0001, now, 0.12);
  }

  public switchPreset(preset: AudioEQPreset) {
    this.currentPreset = preset;
    if (!this.ctx) return;
    this.rebuildPresetNodes(preset);
  }

  private rebuildPresetNodes(preset: AudioEQPreset) {
    if (!this.ctx || !this.presetGain || !this.solfeggioGain) return;

    // Cleanly stop old active nodes
    this.activeNodes.forEach(node => {
      try {
        if (node.stop) node.stop();
        node.disconnect();
      } catch (e) {}
    });
    this.activeNodes = [];

    const now = this.ctx.currentTime;

    // 1. ALWAYS PRESENT: 432Hz Grounding Substrate for Solfeggio boost channel
    const osc432 = this.ctx.createOscillator();
    osc432.type = "sine";
    osc432.frequency.setValueAtTime(432, now);

    const osc216 = this.ctx.createOscillator();
    osc216.type = "sine";
    osc216.frequency.setValueAtTime(216, now);

    const osc434Detune = this.ctx.createOscillator();
    osc434Detune.type = "sine";
    osc434Detune.frequency.setValueAtTime(434, now); // 2Hz Delta Calm Binaural Beat

    const solfLowpass = this.ctx.createBiquadFilter();
    solfLowpass.type = "lowpass";
    solfLowpass.frequency.setValueAtTime(900, now);

    osc432.connect(solfLowpass);
    osc216.connect(solfLowpass);
    osc434Detune.connect(solfLowpass);
    solfLowpass.connect(this.solfeggioGain);

    osc432.start(now);
    osc216.start(now);
    osc434Detune.start(now);

    this.activeNodes.push(
      { stop: () => osc432.stop(), disconnect: () => osc432.disconnect() },
      { stop: () => osc216.stop(), disconnect: () => osc216.disconnect() },
      { stop: () => osc434Detune.stop(), disconnect: () => osc434Detune.disconnect() },
      { disconnect: () => solfLowpass.disconnect() }
    );

    // 2. PRESET-SPECIFIC SYNTHESIS LAYERS
    if (preset === "solfeggio-432") {
      // 432Hz Pure Harmonic Symphony
      const harmonic864 = this.ctx.createOscillator();
      harmonic864.type = "sine";
      harmonic864.frequency.setValueAtTime(864, now);

      const sub108 = this.ctx.createOscillator();
      sub108.type = "sine";
      sub108.frequency.setValueAtTime(108, now);

      const warmHearth = this.ctx.createBiquadFilter();
      warmHearth.type = "lowpass";
      warmHearth.frequency.setValueAtTime(650, now);

      harmonic864.connect(warmHearth);
      sub108.connect(warmHearth);
      warmHearth.connect(this.presetGain);

      harmonic864.start(now);
      sub108.start(now);

      this.activeNodes.push(
        { stop: () => harmonic864.stop(), disconnect: () => harmonic864.disconnect() },
        { stop: () => sub108.stop(), disconnect: () => sub108.disconnect() },
        { disconnect: () => warmHearth.disconnect() }
      );
    } else if (preset === "lofi-sanctuary") {
      // Warm Tape Chords & Vinyl Resonance
      const rootC = this.ctx.createOscillator();
      rootC.type = "triangle";
      rootC.frequency.setValueAtTime(130.81, now); // C3

      const thirdE = this.ctx.createOscillator();
      thirdE.type = "sine";
      thirdE.frequency.setValueAtTime(164.81, now); // E3

      const fifthG = this.ctx.createOscillator();
      fifthG.type = "sine";
      fifthG.frequency.setValueAtTime(196.00, now); // G3

      const seventhB = this.ctx.createOscillator();
      seventhB.type = "sine";
      seventhB.frequency.setValueAtTime(246.94, now); // B3 (Maj7 warmth)

      const tapeFilter = this.ctx.createBiquadFilter();
      tapeFilter.type = "lowpass";
      tapeFilter.frequency.setValueAtTime(750, now);
      tapeFilter.Q.setValueAtTime(1.2, now);

      rootC.connect(tapeFilter);
      thirdE.connect(tapeFilter);
      fifthG.connect(tapeFilter);
      seventhB.connect(tapeFilter);
      tapeFilter.connect(this.presetGain);

      rootC.start(now);
      thirdE.start(now);
      fifthG.start(now);
      seventhB.start(now);

      this.activeNodes.push(
        { stop: () => rootC.stop(), disconnect: () => rootC.disconnect() },
        { stop: () => thirdE.stop(), disconnect: () => thirdE.disconnect() },
        { stop: () => fifthG.stop(), disconnect: () => fifthG.disconnect() },
        { stop: () => seventhB.stop(), disconnect: () => seventhB.disconnect() },
        { disconnect: () => tapeFilter.disconnect() }
      );
    } else if (preset === "theta-clarity") {
      // 6.5Hz Theta Binaural Entrainment Drone
      const carrier = this.ctx.createOscillator();
      carrier.type = "sine";
      carrier.frequency.setValueAtTime(250, now);

      const thetaOffset = this.ctx.createOscillator();
      thetaOffset.type = "sine";
      thetaOffset.frequency.setValueAtTime(256.5, now); // +6.5Hz Theta Wave

      const thetaFilter = this.ctx.createBiquadFilter();
      thetaFilter.type = "bandpass";
      thetaFilter.frequency.setValueAtTime(250, now);
      thetaFilter.Q.setValueAtTime(2.0, now);

      carrier.connect(thetaFilter);
      thetaOffset.connect(thetaFilter);
      thetaFilter.connect(this.presetGain);

      carrier.start(now);
      thetaOffset.start(now);

      this.activeNodes.push(
        { stop: () => carrier.stop(), disconnect: () => carrier.disconnect() },
        { stop: () => thetaOffset.stop(), disconnect: () => thetaOffset.disconnect() },
        { disconnect: () => thetaFilter.disconnect() }
      );
    } else if (preset === "warm-rain") {
      // Pink Noise Rain + Ember Hearth
      if (this.noiseBuffer) {
        const rainSource = this.ctx.createBufferSource();
        rainSource.buffer = this.noiseBuffer;
        rainSource.loop = true;

        const rainFilter = this.ctx.createBiquadFilter();
        rainFilter.type = "bandpass";
        rainFilter.frequency.setValueAtTime(650, now);
        rainFilter.Q.setValueAtTime(1.0, now);

        const subRumble = this.ctx.createOscillator();
        subRumble.type = "sine";
        subRumble.frequency.setValueAtTime(68, now);

        rainSource.connect(rainFilter);
        rainFilter.connect(this.presetGain);
        subRumble.connect(this.presetGain);

        rainSource.start(now);
        subRumble.start(now);

        this.activeNodes.push(
          { stop: () => rainSource.stop(), disconnect: () => rainSource.disconnect() },
          { stop: () => subRumble.stop(), disconnect: () => subRumble.disconnect() },
          { disconnect: () => rainFilter.disconnect() }
        );
      }
    } else if (preset === "crystal-focus") {
      // 528Hz Cellular Clarity / Miracle Tone
      const osc528 = this.ctx.createOscillator();
      osc528.type = "sine";
      osc528.frequency.setValueAtTime(528, now);

      const osc264 = this.ctx.createOscillator();
      osc264.type = "sine";
      osc264.frequency.setValueAtTime(264, now);

      const osc792 = this.ctx.createOscillator();
      osc792.type = "sine";
      osc792.frequency.setValueAtTime(792, now); // Perfect 5th

      const crystalFilter = this.ctx.createBiquadFilter();
      crystalFilter.type = "lowpass";
      crystalFilter.frequency.setValueAtTime(1200, now);

      osc528.connect(crystalFilter);
      osc264.connect(crystalFilter);
      osc792.connect(crystalFilter);
      crystalFilter.connect(this.presetGain);

      osc528.start(now);
      osc264.start(now);
      osc792.start(now);

      this.activeNodes.push(
        { stop: () => osc528.stop(), disconnect: () => osc528.disconnect() },
        { stop: () => osc264.stop(), disconnect: () => osc264.disconnect() },
        { stop: () => osc792.stop(), disconnect: () => osc792.disconnect() },
        { disconnect: () => crystalFilter.disconnect() }
      );
    }
  }
}

// Global Singleton Instance of the Local Sanctuary Synthesizer
const localSynthesizer = new LocalSanctuarySynthesizer();

export default function AuraAudioEngine({
  videoId = "wltaygS3ROU",
  initialStartTime = 1079,
  autoPlay = true,
  className = ""
}: AuraAudioEngineProps) {
  const [isPlaying, setIsPlaying] = useState<boolean>(autoPlay);
  const [currentTime, setCurrentTime] = useState<number>(initialStartTime);
  const [duration, setDuration] = useState<number>(3600); // 1 hour continuous loop
  const [volume, setVolume] = useState<number>(75);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [selectedEQ, setSelectedEQ] = useState<AudioEQPreset>("solfeggio-432");
  const [isEqActive, setIsEqActive] = useState<boolean>(true);
  const [showEQMenu, setShowEQMenu] = useState<boolean>(false);
  const [isExpanded, setIsExpanded] = useState<boolean>(true);

  const timerRef = useRef<any>(null);

  // Time formatting helper (mm:ss)
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Autoplay and local synthesizer startup
  useEffect(() => {
    if (autoPlay) {
      localSynthesizer.start(selectedEQ, volume, isEqActive);
    }

    return () => {
      // Graceful unmount cleanup
      localSynthesizer.stop();
    };
  }, []);

  // Continuous Progress Ticker (0 network buffering, silky smooth thread timekeeper)
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= duration) return initialStartTime;
          return prev + 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, duration, initialStartTime]);

  // Handle Play/Pause with Smooth DSP Crossfade
  const togglePlay = () => {
    soundEngine.playScribeTick();
    const nextState = !isPlaying;
    setIsPlaying(nextState);

    if (nextState) {
      localSynthesizer.start(selectedEQ, isMuted ? 0 : volume, isEqActive);
    } else {
      localSynthesizer.stop();
    }
  };

  // Handle Seek Change (Seamless local timekeeper repositioning)
  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = Number(e.target.value);
    setCurrentTime(newTime);
  };

  // Handle Volume Change with Smooth Exponential Crossfade
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = Number(e.target.value);
    setVolume(newVol);
    if (isMuted && newVol > 0) setIsMuted(false);

    localSynthesizer.setVolume(newVol);
    soundEngine.setMasterVolume(newVol);
  };

  // Handle Mute Toggle with Smooth Decoupling
  const toggleMute = () => {
    soundEngine.playScribeTick();
    const nextMute = !isMuted;
    setIsMuted(nextMute);

    localSynthesizer.setMute(nextMute, volume);
    soundEngine.setMasterVolume(nextMute ? 0 : volume);
  };

  // Handle EQ Boost Toggle with Smooth Crossfade
  const toggleEQ = () => {
    soundEngine.playScribeTick();
    setIsEqActive(prev => {
      const next = !prev;
      localSynthesizer.setSolfeggioBoost(next);
      return next;
    });
  };

  const handleSelectEQ = (presetId: AudioEQPreset) => {
    soundEngine.playScribeTick();
    setSelectedEQ(presetId);
    localSynthesizer.switchPreset(presetId);
    setShowEQMenu(false);
  };

  return (
    <div className={`w-full select-none ${className}`}>

      {/* Floating Glassmorphic Player Surface (100% Preserved UI Structure) */}
      <div className="p-4 sm:p-5 rounded-3xl backdrop-blur-3xl bg-black/85 border border-white/15 shadow-[0_10px_40px_rgba(0,0,0,0.9),0_0_25px_rgba(168,85,247,0.25)] relative overflow-hidden pb-safe">
        
        {/* Subtle Ambient Color Wave */}
        <div 
          className="absolute -top-10 left-1/3 w-64 h-24 rounded-full blur-3xl pointer-events-none opacity-20 transition-all duration-700"
          style={{ background: isPlaying ? (isEqActive ? "#8b5cf6" : "#06b6d4") : "transparent" }}
        />

        <div className="flex flex-col gap-3 relative z-10">
          
          {/* Main Top Row */}
          <div className="flex items-center justify-between gap-3">
            
            {/* Left: Track Information & Rotating Vinyl Disc */}
            <div className="flex items-center gap-3 min-w-0 max-w-[240px] sm:max-w-xs md:max-w-md">
              <motion.div
                animate={isPlaying ? { rotate: 360 } : { rotate: 0 }}
                transition={isPlaying ? { duration: 8, repeat: Infinity, ease: "linear" } : { duration: 0.5 }}
                className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border transition-all ${
                  isPlaying
                    ? "bg-purple-500/25 border-purple-400/50 shadow-[0_0_20px_rgba(168,85,247,0.5)] text-purple-300"
                    : "bg-white/5 border-white/10 text-stone-500"
                }`}
              >
                <Disc3 className="w-5 h-5" />
              </motion.div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[8px] font-mono font-bold uppercase tracking-wider text-purple-300 px-1.5 py-0.2 rounded bg-purple-500/15 border border-purple-500/30 shrink-0">
                    NATIVE DSP SYNTH
                  </span>
                  {isPlaying && (
                    <span className="flex items-center gap-0.5">
                      <span className="w-1 h-2.5 bg-cyan-400 rounded-full animate-pulse" style={{ animationDelay: "0ms" }} />
                      <span className="w-1 h-3.5 bg-purple-400 rounded-full animate-pulse" style={{ animationDelay: "150ms" }} />
                      <span className="w-1 h-2 bg-amber-400 rounded-full animate-pulse" style={{ animationDelay: "300ms" }} />
                    </span>
                  )}
                </div>
                <h4 className="text-xs sm:text-sm font-bold text-white truncate mt-0.5">
                  432Hz Sanctuary Stream • Solfeggio Equilibrium
                </h4>
                <p className="text-[10px] text-stone-400 truncate">
                  Zero-Lag Buffer-Free Synth • 432Hz Local DSP
                </p>
              </div>
            </div>

            {/* Middle: Rewind & Play/Pause */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  soundEngine.playScribeTick();
                  setCurrentTime(prev => Math.max(0, prev - 15));
                }}
                className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 text-stone-400 hover:text-white transition-all cursor-pointer hidden md:flex items-center justify-center min-h-[44px] min-w-[44px]"
                title="Rewind 15s"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                onClick={togglePlay}
                className={`w-11 h-11 rounded-2xl flex items-center justify-center font-bold transition-all cursor-pointer shadow-lg min-h-[44px] min-w-[44px] ${
                  isPlaying
                    ? "bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-[0_0_20px_rgba(168,85,247,0.6)] hover:scale-105"
                    : "bg-white text-stone-950 hover:bg-stone-200 hover:scale-105"
                }`}
                title={isPlaying ? "Pause Stream" : "Play Stream"}
              >
                {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
              </button>
            </div>

            {/* Right: EQ Toggle & Master Volume */}
            <div className="flex items-center gap-2">
              
              {/* EQ Toggle Button */}
              <button
                onClick={toggleEQ}
                className={`px-3 py-2 rounded-2xl border text-[10px] sm:text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer min-h-[44px] ${
                  isEqActive
                    ? "bg-purple-500/25 border-purple-400/50 text-purple-200 shadow-[0_0_15px_rgba(168,85,247,0.4)]"
                    : "bg-white/5 hover:bg-white/10 border-white/10 text-stone-400"
                }`}
                title="Toggle 432Hz Solfeggio Harmonic EQ"
              >
                <Sliders className="w-3.5 h-3.5 text-purple-300" />
                <span className="hidden sm:inline">432Hz EQ</span>
                <span className={`w-1.5 h-1.5 rounded-full ${isEqActive ? "bg-purple-400 animate-pulse" : "bg-stone-500"}`} />
              </button>

              {/* Volume & Mute Controls with smooth Web Audio crossfade */}
              <div className="items-center gap-2 hidden lg:flex bg-white/5 px-3 py-2 rounded-2xl border border-white/10 min-h-[44px]">
                <button
                  onClick={toggleMute}
                  className="text-stone-400 hover:text-white transition-colors cursor-pointer min-h-[44px] min-w-[28px] flex items-center justify-center"
                >
                  {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="w-16 h-1 bg-stone-700 rounded-lg appearance-none cursor-pointer accent-purple-400"
                />
              </div>

              {/* Expand/Collapse Toggle */}
              <button
                onClick={() => {
                  soundEngine.playScribeTick();
                  setIsExpanded(!isExpanded);
                }}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-stone-400 hover:text-white transition-all cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
                title={isExpanded ? "Collapse Seek Bar" : "Expand Seek Bar"}
              >
                {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
              </button>

            </div>

          </div>

          {/* Expanded Seek Bar & Status */}
          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
                className="space-y-1.5 pt-1 border-t border-white/10 overflow-hidden"
              >
                <div className="flex items-center gap-3">
                  <span className="text-[9px] font-mono text-stone-400 w-10 text-right">
                    {formatTime(currentTime)}
                  </span>

                  <div className="relative flex-1 group">
                    <input
                      type="range"
                      min="0"
                      max={duration}
                      value={currentTime}
                      onChange={handleSeek}
                      className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-purple-400 transition-all hover:h-2"
                    />
                    <div 
                      className="absolute top-0 left-0 h-1.5 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-lg pointer-events-none"
                      style={{ width: `${(currentTime / duration) * 100}%` }}
                    />
                  </div>

                  <span className="text-[9px] font-mono text-stone-400 w-10">
                    {formatTime(duration)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[9px] font-mono text-stone-400 px-1">
                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1 text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                      LOCAL DSP ENGINE ACTIVE • 100% BUFFER-FREE
                    </span>
                    <span>•</span>
                    <span>Solfeggio Equilibrium</span>
                  </div>

                  <button
                    onClick={() => setShowEQMenu(!showEQMenu)}
                    className="text-purple-300 hover:text-purple-200 underline cursor-pointer"
                  >
                    Presets ({selectedEQ})
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* EQ Preset Selector Dropdown */}
          <AnimatePresence>
            {showEQMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="mt-2 p-3 rounded-2xl bg-black/95 border border-white/15 backdrop-blur-2xl grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2"
              >
                {EQ_PRESETS.map((p) => {
                  const isSelected = selectedEQ === p.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => handleSelectEQ(p.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer min-h-[44px] ${
                        isSelected
                          ? "bg-purple-500/25 border-purple-400/60 text-white shadow-[0_0_15px_rgba(168,85,247,0.3)]"
                          : "bg-white/5 border-white/10 text-stone-300 hover:bg-white/10"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[8px] font-mono font-bold uppercase text-purple-300">
                          {p.tag}
                        </span>
                        {isSelected && <Check className="w-3 h-3 text-purple-300" />}
                      </div>
                      <h5 className="text-xs font-bold">{p.name}</h5>
                      <p className="text-[9px] text-stone-400 mt-0.5 line-clamp-1">{p.desc}</p>
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </div>

    </div>
  );
}
