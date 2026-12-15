import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Volume2,
  VolumeX,
  Play,
  Pause,
  Compass,
  Radio,
  Sparkles,
  RotateCcw,
  Sliders,
  Wind,
  Flame,
  CloudRain,
  Zap,
  Clock,
  Bell,
  Waves,
  Disc3,
  Headphones,
  Maximize2,
  X,
  ChevronRight,
} from "lucide-react";
import { soundEngine } from "../lib/soundEngine";

interface ProceduralAcousticsSoundboardProps {
  onClose?: () => void;
  isEmbedded?: boolean;
  variant?: "full" | "study-hud";
}

export default function ProceduralAcousticsSoundboard({
  onClose,
  isEmbedded = false,
  variant = "full",
}: ProceduralAcousticsSoundboardProps) {
  // Bowl State
  const [bowlTuning, setBowlTuning] = useState<number>(432);
  const [bowlVelocity, setBowlVelocity] = useState<number>(80);
  const [isBowlStriking, setIsBowlStriking] = useState(false);
  const [isRimSinging, setIsRimSinging] = useState(false);

  // Gong State
  const [gongVelocity, setGongVelocity] = useState<number>(85);
  const [isGongStriking, setIsGongStriking] = useState(false);

  // Bell State
  const [bellNote, setBellNote] = useState<"C5" | "432" | "A4">("C5");
  const [bellVolume, setBellVolume] = useState<number>(75);
  const [isBellChiming, setIsBellChiming] = useState(false);

  // Clock State
  const [isClockActive, setIsClockActive] = useState(false);
  const [clockBpm, setClockBpm] = useState<number>(60);
  const [clockVolume, setClockVolume] = useState<number>(50);
  const [pendulumSide, setPendulumSide] = useState<"left" | "right">("left");

  // Thunder State
  const [isThunderRumbling, setIsThunderRumbling] = useState(false);

  // Ambient Weather Expansions
  const [weatherVolumes, setWeatherVolumes] = useState<{
    oceanWaves: number;
    rain: number;
    wind: number;
    fire: number;
    nightCrickets: number;
  }>({
    oceanWaves: 25,
    rain: 20,
    wind: 15,
    fire: 0,
    nightCrickets: 10,
  });

  // Chrome Spatial Audio & Head Tracking State
  const [isHeadTrackingEnabled, setIsHeadTrackingEnabled] = useState(false);
  const [isCursorTrackingEnabled, setIsCursorTrackingEnabled] = useState(false);
  const [yaw, setYaw] = useState<number>(0);
  const [pitch, setPitch] = useState<number>(0);
  const [activeSpatialInstrument, setActiveSpatialInstrument] = useState<string | null>(null);

  const radarRef = useRef<HTMLDivElement>(null);
  const isDraggingRadar = useRef(false);

  // Synchronize state with soundEngine on mount
  useEffect(() => {
    soundEngine.init();
    setIsRimSinging(soundEngine.isSingingBowlRimActive());
    setIsClockActive(soundEngine.isClockTickingActive());
    setClockBpm(soundEngine.getClockBpm());
    const headOri = soundEngine.getHeadOrientation();
    setYaw(Math.round(headOri.yaw));
    setPitch(Math.round(headOri.pitch));

    return () => {
      // Don't kill background ambient, but detach listeners
      soundEngine.removeDeviceOrientation();
    };
  }, []);

  // Clock Pendulum Visual Ticker
  useEffect(() => {
    if (!isClockActive) return;
    const intervalMs = (60 / clockBpm) * 1000;
    const interval = setInterval(() => {
      setPendulumSide((prev) => (prev === "left" ? "right" : "left"));
    }, intervalMs);
    return () => clearInterval(interval);
  }, [isClockActive, clockBpm]);

  // Handle Chrome Device Orientation Head Tracking
  const toggleDeviceHeadTracking = () => {
    soundEngine.init();
    if (isHeadTrackingEnabled) {
      soundEngine.removeDeviceOrientation();
      setIsHeadTrackingEnabled(false);
    } else {
      const supported = soundEngine.setupDeviceOrientation((newYaw, newPitch) => {
        setYaw(Math.round(newYaw));
        setPitch(Math.round(newPitch));
      });
      if (supported) {
        setIsHeadTrackingEnabled(true);
        setIsCursorTrackingEnabled(false);
      }
    }
  };

  // Cursor Spatial Tracking for Desktop Chrome
  useEffect(() => {
    if (!isCursorTrackingEnabled) return;

    const handleMouseMove = (e: MouseEvent) => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      // Map cursor X (0 to width) to -90 to +90 degrees yaw
      const normX = (e.clientX / width - 0.5) * 2;
      const normY = (e.clientY / height - 0.5) * 2;
      const targetYaw = Math.round(normX * 90);
      const targetPitch = Math.round(-normY * 30);

      const normalizedYaw = (targetYaw + 360) % 360;
      setYaw(normalizedYaw);
      setPitch(targetPitch);
      soundEngine.setHeadOrientation(normalizedYaw, targetPitch, 0);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [isCursorTrackingEnabled]);

  // Interactive Radar Dragging
  const handleRadarPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!radarRef.current) return;
    const rect = radarRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const dx = e.clientX - centerX;
    const dy = e.clientY - centerY;

    let angle = (Math.atan2(dx, -dy) * 180) / Math.PI;
    if (angle < 0) angle += 360;

    const roundedAngle = Math.round(angle);
    setYaw(roundedAngle);
    soundEngine.setHeadOrientation(roundedAngle, pitch, 0);
  };

  // Trigger Tibetan Bowl Strike
  const handleStrikeBowl = () => {
    soundEngine.init();
    soundEngine.resume();
    setIsBowlStriking(true);
    setActiveSpatialInstrument("bowl");
    soundEngine.strikeTibetanBowl({
      freq: bowlTuning,
      velocity: Math.max(0.1, bowlVelocity / 100),
    });
    setTimeout(() => setIsBowlStriking(false), 900);
  };

  // Toggle Continuous Singing Rim
  const handleToggleRim = () => {
    soundEngine.init();
    soundEngine.resume();
    if (isRimSinging) {
      soundEngine.stopSingingBowlRim();
      setIsRimSinging(false);
    } else {
      soundEngine.startSingingBowlRim(bowlTuning);
      setIsRimSinging(true);
      setActiveSpatialInstrument("bowl");
    }
  };

  // Trigger Metal Temple Gong Strike
  const handleStrikeGong = () => {
    soundEngine.init();
    soundEngine.resume();
    setIsGongStriking(true);
    setActiveSpatialInstrument("gong");
    soundEngine.strikeMetalGong(Math.max(0.1, gongVelocity / 100));
    setTimeout(() => setIsGongStriking(false), 1200);
  };

  // Trigger Cathedral Church Bell Chime
  const handleStrikeBell = () => {
    soundEngine.init();
    soundEngine.resume();
    setIsBellChiming(true);
    setActiveSpatialInstrument("bell");
    soundEngine.strikeChurchBell(bellNote, Math.max(0.1, bellVolume / 100));
    setTimeout(() => setIsBellChiming(false), 800);
  };

  // Toggle Somatic Clock Ticking
  const handleToggleClock = () => {
    soundEngine.init();
    soundEngine.resume();
    const nextState = !isClockActive;
    setIsClockActive(nextState);
    if (nextState) setActiveSpatialInstrument("clock");
    soundEngine.setClockTicking(nextState, clockBpm, clockVolume / 100);
  };

  const handleClockBpmChange = (bpm: number) => {
    setClockBpm(bpm);
    if (isClockActive) {
      soundEngine.setClockTicking(true, bpm, clockVolume / 100);
    }
  };

  const handleClockVolumeChange = (vol: number) => {
    setClockVolume(vol);
    if (isClockActive) {
      soundEngine.setClockTicking(true, clockBpm, vol / 100);
    }
  };

  // Trigger Rolling Thunder
  const handleTriggerThunder = () => {
    soundEngine.init();
    soundEngine.resume();
    setIsThunderRumbling(true);
    setActiveSpatialInstrument("thunder");
    soundEngine.triggerRollingThunder(0.85);
    setTimeout(() => setIsThunderRumbling(false), 3000);
  };

  // Update Weather Slider Volumes
  const handleWeatherChange = (
    channel: keyof typeof weatherVolumes,
    val: number
  ) => {
    soundEngine.init();
    soundEngine.resume();
    const updated = { ...weatherVolumes, [channel]: val };
    setWeatherVolumes(updated);
    soundEngine.setVolume(channel, val);
  };

  // Reset Head Orientation to Center (0 deg)
  const handleResetOrientation = () => {
    setYaw(0);
    setPitch(0);
    soundEngine.setHeadOrientation(0, 0, 0);
  };

  if (variant === "study-hud") {
    const weatherChannels: {
      id: "oceanWaves" | "rain" | "wind" | "fire";
      label: string;
      accent: string;
      icon: React.ReactNode;
    }[] = [
      {
        id: "oceanWaves",
        label: "Shoreline Ocean Tides",
        accent: "accent-cyan-400",
        icon: <Waves className="h-4 w-4 text-cyan-300 shrink-0" />,
      },
      {
        id: "rain",
        label: "Continuous Rainfall",
        accent: "accent-sky-400",
        icon: <CloudRain className="h-4 w-4 text-sky-300 shrink-0" />,
      },
      {
        id: "wind",
        label: "Alpine Forest Wind",
        accent: "accent-emerald-400",
        icon: <Wind className="h-4 w-4 text-emerald-300 shrink-0" />,
      },
      {
        id: "fire",
        label: "Campfire Embers & Crackle",
        accent: "accent-amber-400",
        icon: <Flame className="h-4 w-4 text-amber-300 shrink-0" />,
      },
    ];

    return (
      <section
        aria-label="Organic Weather and Sanctuary Soundboard"
        className="w-full rounded-3xl backdrop-blur-3xl bg-black/60 border border-white/10 p-5 sm:p-6 shadow-[0_20px_60px_rgba(0,0,0,0.65)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-white/10">
          <div>
            <h2 className="text-sm sm:text-base font-semibold text-white tracking-wide">
              Organic Weather &amp; Sanctuary Soundboard
            </h2>
            <p className="text-xs text-stone-400 mt-0.5">
              8 local Web Audio channels — isolated for zero-lag playback alongside Open Lo-Fi.
            </p>
          </div>
          <span className="text-[11px] font-mono text-stone-400">
            8 Channels · Local DSP
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Channels 1–4: Weather & Nature */}
          {weatherChannels.map((w) => {
            const vol = weatherVolumes[w.id];
            return (
              <div
                key={w.id}
                className="flex flex-col justify-between gap-2.5 p-3.5 rounded-2xl bg-white/[0.03] border border-white/10"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {w.icon}
                    <span className="text-xs font-medium text-stone-100 truncate">
                      {w.label}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono tabular-nums text-stone-400 shrink-0">
                    {vol}%
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleWeatherChange(w.id, vol > 0 ? 0 : 35)}
                    aria-label={vol > 0 ? `Mute ${w.label}` : `Unmute ${w.label}`}
                    className={`min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer shrink-0 ${
                      vol > 0
                        ? "bg-white/10 border-white/20 text-cyan-300"
                        : "bg-black/40 border-white/10 text-stone-500 hover:text-stone-300"
                    }`}
                  >
                    {vol > 0 ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={vol}
                    onChange={(e) => handleWeatherChange(w.id, Number(e.target.value))}
                    aria-label={`${w.label} volume`}
                    className={`w-full h-1.5 rounded-lg bg-white/15 cursor-pointer ${w.accent}`}
                  />
                </div>
              </div>
            );
          })}

          {/* Channel 5: Tibetan Singing Bowl */}
          <div className="flex flex-col justify-between gap-2.5 p-3.5 rounded-2xl bg-white/[0.03] border border-white/10">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Disc3 className="h-4 w-4 text-amber-300 shrink-0" />
                <span className="text-xs font-medium text-stone-100 truncate">
                  Tibetan Singing Bowl ({bowlTuning} Hz)
                </span>
              </div>
              <span className="text-[11px] font-mono tabular-nums text-stone-400 shrink-0">
                {bowlVelocity}%
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleStrikeBowl}
                className={`px-3 min-h-[36px] rounded-xl border text-xs font-medium transition-all cursor-pointer shrink-0 ${
                  isBowlStriking
                    ? "bg-amber-400 text-black border-amber-300 font-semibold"
                    : "bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border-amber-400/35"
                }`}
              >
                Strike
              </button>
              <input
                type="range"
                min={10}
                max={100}
                value={bowlVelocity}
                onChange={(e) => setBowlVelocity(Number(e.target.value))}
                aria-label="Tibetan Singing Bowl volume"
                className="w-full h-1.5 rounded-lg bg-white/15 accent-amber-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Channel 6: Metal Temple Gong */}
          <div className="flex flex-col justify-between gap-2.5 p-3.5 rounded-2xl bg-white/[0.03] border border-white/10">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Waves className="h-4 w-4 text-orange-300 shrink-0" />
                <span className="text-xs font-medium text-stone-100 truncate">
                  Metal Temple Gong
                </span>
              </div>
              <span className="text-[11px] font-mono tabular-nums text-stone-400 shrink-0">
                {gongVelocity}%
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleStrikeGong}
                className={`px-3 min-h-[36px] rounded-xl border text-xs font-medium transition-all cursor-pointer shrink-0 ${
                  isGongStriking
                    ? "bg-orange-400 text-black border-orange-300 font-semibold"
                    : "bg-orange-500/15 hover:bg-orange-500/25 text-orange-200 border-orange-400/35"
                }`}
              >
                Strike
              </button>
              <input
                type="range"
                min={10}
                max={100}
                value={gongVelocity}
                onChange={(e) => setGongVelocity(Number(e.target.value))}
                aria-label="Metal Temple Gong volume"
                className="w-full h-1.5 rounded-lg bg-white/15 accent-orange-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Channel 7: Cathedral Church Bell */}
          <div className="flex flex-col justify-between gap-2.5 p-3.5 rounded-2xl bg-white/[0.03] border border-white/10">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Bell className="h-4 w-4 text-cyan-300 shrink-0" />
                <span className="text-xs font-medium text-stone-100 truncate">
                  Cathedral Church Bell
                </span>
              </div>
              <span className="text-[11px] font-mono tabular-nums text-stone-400 shrink-0">
                {bellVolume}%
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleStrikeBell}
                className={`px-3 min-h-[36px] rounded-xl border text-xs font-medium transition-all cursor-pointer shrink-0 ${
                  isBellChiming
                    ? "bg-cyan-400 text-black border-cyan-300 font-semibold"
                    : "bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 border-cyan-400/35"
                }`}
              >
                Chime
              </button>
              <input
                type="range"
                min={10}
                max={100}
                value={bellVolume}
                onChange={(e) => setBellVolume(Number(e.target.value))}
                aria-label="Cathedral Church Bell volume"
                className="w-full h-1.5 rounded-lg bg-white/15 accent-cyan-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Channel 8: Somatic Zen Clock */}
          <div className="flex flex-col justify-between gap-2.5 p-3.5 rounded-2xl bg-white/[0.03] border border-white/10">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Clock className="h-4 w-4 text-emerald-300 shrink-0" />
                <span className="text-xs font-medium text-stone-100 truncate">
                  Somatic Zen Clock ({clockBpm} BPM)
                </span>
              </div>
              <span className="text-[11px] font-mono tabular-nums text-stone-400 shrink-0">
                {clockVolume}%
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleToggleClock}
                className={`px-3 min-h-[36px] rounded-xl border text-xs font-medium transition-all cursor-pointer shrink-0 ${
                  isClockActive
                    ? "bg-emerald-400 text-black border-emerald-300 font-semibold"
                    : "bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border-emerald-400/35"
                }`}
              >
                {isClockActive ? "Ticking" : "Tick"}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={clockVolume}
                onChange={(e) => handleClockVolumeChange(Number(e.target.value))}
                aria-label="Somatic Zen Clock volume"
                className="w-full h-1.5 rounded-lg bg-white/15 accent-emerald-400 cursor-pointer"
              />
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div
      className={`relative w-full ${
        isEmbedded
          ? "p-4 sm:p-6"
          : "min-h-[85vh] p-4 sm:p-8 max-w-6xl mx-auto backdrop-blur-3xl bg-black/60 border border-white/10 rounded-3xl shadow-2xl overflow-hidden"
      }`}
    >
      {/* Background Volumetric Glows */}
      <div className="absolute -top-32 -left-32 w-80 h-80 bg-amber-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5 mb-8">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-widest bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Acoustic Sanctuary Lab
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-widest bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 flex items-center gap-1">
              <Radio className="h-3 w-3 animate-pulse" /> Chrome HRTF 3D
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-light tracking-wide text-white flex items-center gap-2">
            Procedural Acoustic Soundboard & 3D Spatial Instruments
          </h2>
          <p className="text-xs sm:text-sm text-stone-400 max-w-2xl">
            Zero-buffering Web Audio physical modeling of ceremonial singing bowls, temple gongs,
            cathedral bells, somatic ticking, and real-time head-tracked 3D spatial positioning.
          </p>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-stone-400 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
        {/* ================================================================= */}
        {/* LEFT & CENTER: PROCEDURAL INSTRUMENTS (8 Cols) */}
        {/* ================================================================= */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. TIBETAN SINGING BOWL */}
          <div className="relative p-5 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-xl overflow-hidden hover:border-amber-500/30 transition-all group">
            <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-300">
                  <Disc3
                    className={`h-5 w-5 ${
                      isRimSinging ? "animate-spin text-amber-400" : ""
                    }`}
                    style={{ animationDuration: "2.5s" }}
                  />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white tracking-wide flex items-center gap-2">
                    Tibetan Singing Bowl
                    {isRimSinging && (
                      <span className="text-[10px] font-mono px-2 py-0.2 rounded-full bg-amber-400/20 text-amber-300 animate-pulse">
                        Sustained Rim Singing
                      </span>
                    )}
                  </h3>
                  <p className="text-xs text-stone-400">
                    Modeled bronze shell with non-harmonic modes and organic beating
                  </p>
                </div>
              </div>

              {/* Solfeggio Tuning Selector */}
              <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/5">
                {[
                  { freq: 432, label: "432 Hz" },
                  { freq: 528, label: "528 Hz" },
                  { freq: 216, label: "216 Hz" },
                ].map((t) => (
                  <button
                    key={t.freq}
                    onClick={() => setBowlTuning(t.freq)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-mono transition-all ${
                      bowlTuning === t.freq
                        ? "bg-amber-500 text-black font-bold shadow-md shadow-amber-500/30"
                        : "text-stone-400 hover:text-white"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Bowl Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                onClick={handleStrikeBowl}
                className={`relative px-4 py-3 rounded-xl border font-medium text-xs flex items-center justify-center gap-2 transition-all active:scale-95 ${
                  isBowlStriking
                    ? "bg-amber-400 text-black border-amber-300 shadow-lg shadow-amber-500/40 scale-102"
                    : "bg-amber-500/10 hover:bg-amber-500/20 text-amber-200 border-amber-500/30"
                }`}
              >
                <Sparkles className="h-4 w-4" />
                <span>Strike with Padded Mallet</span>
              </button>

              <button
                onClick={handleToggleRim}
                className={`px-4 py-3 rounded-xl border font-medium text-xs flex items-center justify-center gap-2 transition-all active:scale-95 ${
                  isRimSinging
                    ? "bg-amber-500 text-black border-amber-400 shadow-lg shadow-amber-500/30 font-bold"
                    : "bg-white/5 hover:bg-white/10 text-stone-200 border-white/10"
                }`}
              >
                {isRimSinging ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                <span>{isRimSinging ? "Pause Singing Rim" : "Rub Rim (Continuous Singing)"}</span>
              </button>
            </div>

            {/* Velocity Slider */}
            <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between gap-4 text-xs">
              <span className="text-[11px] text-stone-400 font-mono">Mallet Velocity</span>
              <div className="flex items-center gap-3 flex-1 max-w-xs">
                <input
                  type="range"
                  min="20"
                  max="100"
                  value={bowlVelocity}
                  onChange={(e) => setBowlVelocity(Number(e.target.value))}
                  className="w-full accent-amber-400 bg-white/10 rounded-lg h-1.5 cursor-pointer"
                />
                <span className="text-[10px] font-mono text-amber-300 w-8 text-right">
                  {bowlVelocity}%
                </span>
              </div>
            </div>
          </div>

          {/* 2. METAL TEMPLE GONG */}
          <div className="relative p-5 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-xl overflow-hidden hover:border-orange-500/30 transition-all group">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-orange-300">
                  <Waves className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white tracking-wide flex items-center gap-2">
                    Metal Temple Gong
                    {isGongStriking && (
                      <span className="text-[10px] font-mono px-2 py-0.2 rounded-full bg-orange-400/20 text-orange-300 animate-pulse">
                        Cavernous 65Hz Sub-Bass Bloom
                      </span>
                    )}
                  </h3>
                  <p className="text-xs text-stone-400">
                    Heavy bronze disc with discordant overtones and 16-second decay
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-xs">
                <button
                  onClick={() => setGongVelocity(50)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-mono border ${
                    gongVelocity === 50
                      ? "bg-orange-500 text-black border-orange-400 font-bold"
                      : "text-stone-400 border-white/5 hover:text-white"
                  }`}
                >
                  Gentle (50%)
                </button>
                <button
                  onClick={() => setGongVelocity(90)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-mono border ${
                    gongVelocity === 90
                      ? "bg-orange-500 text-black border-orange-400 font-bold"
                      : "text-stone-400 border-white/5 hover:text-white"
                  }`}
                >
                  Deep Strike (90%)
                </button>
              </div>
            </div>

            <button
              onClick={handleStrikeGong}
              className={`w-full py-3.5 rounded-xl border font-medium text-xs flex items-center justify-center gap-2 transition-all active:scale-98 ${
                isGongStriking
                  ? "bg-orange-500 text-black border-orange-400 shadow-xl shadow-orange-500/40 font-bold"
                  : "bg-orange-500/10 hover:bg-orange-500/20 text-orange-200 border-orange-500/30"
              }`}
            >
              <Zap className="h-4 w-4" />
              <span>Strike Temple Gong</span>
            </button>
          </div>

          {/* 3. CATHEDRAL CHURCH BELL */}
          <div className="relative p-5 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-xl overflow-hidden hover:border-cyan-500/30 transition-all group">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-300">
                  <Bell className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white tracking-wide">
                    Cathedral Church Bell
                  </h3>
                  <p className="text-xs text-stone-400">
                    Five campanology partials (Hum, Strike, Tierce, Quint, Nominal)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/5">
                {(["C5", "432", "A4"] as const).map((note) => (
                  <button
                    key={note}
                    onClick={() => setBellNote(note)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-mono transition-all ${
                      bellNote === note
                        ? "bg-cyan-400 text-black font-bold shadow-md shadow-cyan-400/30"
                        : "text-stone-400 hover:text-white"
                    }`}
                  >
                    {note === "C5" ? "C5 (523Hz)" : note === "432" ? "432Hz" : "A4 (440Hz)"}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleStrikeBell}
              className={`w-full py-3.5 rounded-xl border font-medium text-xs flex items-center justify-center gap-2 transition-all active:scale-98 ${
                isBellChiming
                  ? "bg-cyan-400 text-black border-cyan-300 shadow-xl shadow-cyan-500/40 font-bold"
                  : "bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-200 border-cyan-500/30"
              }`}
            >
              <Bell className="h-4 w-4" />
              <span>Chime Cathedral Bell</span>
            </button>
          </div>

          {/* 4. SOMATIC ZEN CLOCK TICKING */}
          <div className="relative p-5 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-xl overflow-hidden hover:border-emerald-500/30 transition-all group">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-300">
                  <Clock
                    className={`h-5 w-5 ${
                      isClockActive ? "text-emerald-400" : ""
                    }`}
                  />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white tracking-wide flex items-center gap-2">
                    Somatic Zen Clock
                    {isClockActive && (
                      <span className="text-[10px] font-mono px-2 py-0.2 rounded-full bg-emerald-400/20 text-emerald-300">
                        {clockBpm} BPM Pacing Active
                      </span>
                    )}
                  </h3>
                  <p className="text-xs text-stone-400">
                    Alternating wooden tick-tock pendulum for parasympathetic calming
                  </p>
                </div>
              </div>

              {/* Pendulum Visual Graphic */}
              <div className="w-14 h-8 bg-black/40 rounded-xl border border-white/10 flex items-center justify-center relative overflow-hidden">
                <motion.div
                  animate={{
                    x: pendulumSide === "left" ? -14 : 14,
                  }}
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                  className={`w-2.5 h-2.5 rounded-full ${
                    isClockActive ? "bg-emerald-400 shadow-sm shadow-emerald-400" : "bg-stone-600"
                  }`}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              {/* Pacing Presets */}
              <div className="flex items-center gap-1.5">
                {[
                  { bpm: 48, label: "48 BPM • Deep Zen" },
                  { bpm: 60, label: "60 BPM • Resting Heart" },
                  { bpm: 72, label: "72 BPM • Focus" },
                ].map((p) => (
                  <button
                    key={p.bpm}
                    onClick={() => handleClockBpmChange(p.bpm)}
                    className={`px-2.5 py-1.5 rounded-xl text-[10px] font-mono border transition-all ${
                      clockBpm === p.bpm
                        ? "bg-emerald-500 text-black border-emerald-400 font-bold"
                        : "text-stone-400 border-white/5 hover:text-white"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <button
                onClick={handleToggleClock}
                className={`px-4 py-2 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition-all ${
                  isClockActive
                    ? "bg-emerald-500 text-black border-emerald-400 font-bold shadow-md shadow-emerald-500/30"
                    : "bg-white/5 hover:bg-white/10 text-stone-300 border-white/10"
                }`}
              >
                {isClockActive ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                <span>{isClockActive ? "Silence Ticking" : "Start Somatic Ticking"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* ================================================================= */}
        {/* RIGHT: CHROME 3D SPATIAL AUDIO RADAR & NATURE EXPANSIONS (5 Cols) */}
        {/* ================================================================= */}
        <div className="lg:col-span-5 space-y-6">
          {/* 3D SPATIAL RADAR & HEAD TRACKING */}
          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-xl relative overflow-hidden">
            <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <Headphones className="h-4 w-4 text-cyan-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                  Chrome 3D Spatial Audio & Gyro
                </h3>
              </div>
              <button
                onClick={handleResetOrientation}
                title="Reset head orientation to 0°"
                className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[10px] text-stone-400 hover:text-white border border-white/5"
              >
                <RotateCcw className="h-3 w-3" /> Center
              </button>
            </div>

            {/* Interactive 360° Radar Canvas */}
            <div className="flex flex-col items-center justify-center py-2">
              <div
                ref={radarRef}
                onPointerDown={(e) => {
                  isDraggingRadar.current = true;
                  handleRadarPointer(e);
                }}
                onPointerMove={(e) => {
                  if (isDraggingRadar.current) handleRadarPointer(e);
                }}
                onPointerUp={() => (isDraggingRadar.current = false)}
                className="w-48 h-48 sm:w-56 sm:h-56 rounded-full border-2 border-cyan-500/30 bg-black/60 relative cursor-crosshair flex items-center justify-center shadow-inner overflow-hidden select-none"
              >
                {/* Radar Grid Rings */}
                <div className="absolute inset-4 rounded-full border border-cyan-500/15 pointer-events-none" />
                <div className="absolute inset-12 rounded-full border border-cyan-500/10 pointer-events-none" />
                <div className="absolute inset-20 rounded-full border border-cyan-500/10 pointer-events-none" />
                {/* Cardinal Crosshairs */}
                <div className="absolute inset-x-0 top-1/2 h-[1px] bg-cyan-500/20 pointer-events-none" />
                <div className="absolute inset-y-0 left-1/2 w-[1px] bg-cyan-500/20 pointer-events-none" />

                {/* Spatial Instrument Nodes positioned in 3D field */}
                {/* Tibetan Bowl: Front-Left (-1.8, -1.5) */}
                <div
                  className={`absolute top-10 left-10 p-1.5 rounded-full border text-[9px] font-mono transition-transform ${
                    activeSpatialInstrument === "bowl" || isRimSinging
                      ? "bg-amber-400 text-black border-amber-300 scale-125 shadow-lg shadow-amber-400/50"
                      : "bg-amber-500/20 text-amber-300 border-amber-500/40"
                  }`}
                  title="Tibetan Bowl (Front-Left)"
                >
                  🥣 Bowl
                </div>

                {/* Temple Gong: Front-Right (2.2, -2.5) */}
                <div
                  className={`absolute top-10 right-8 p-1.5 rounded-full border text-[9px] font-mono transition-transform ${
                    activeSpatialInstrument === "gong"
                      ? "bg-orange-400 text-black border-orange-300 scale-125 shadow-lg shadow-orange-400/50"
                      : "bg-orange-500/20 text-orange-300 border-orange-500/40"
                  }`}
                  title="Temple Gong (Front-Right)"
                >
                  🔘 Gong
                </div>

                {/* Cathedral Bell: Front Top Center (0, -4.0) */}
                <div
                  className={`absolute top-3 left-1/2 -translate-x-1/2 p-1.5 rounded-full border text-[9px] font-mono transition-transform ${
                    activeSpatialInstrument === "bell"
                      ? "bg-cyan-400 text-black border-cyan-300 scale-125 shadow-lg shadow-cyan-400/50"
                      : "bg-cyan-500/20 text-cyan-300 border-cyan-500/40"
                  }`}
                  title="Church Bell (Overhead)"
                >
                  🔔 Bell
                </div>

                {/* Zen Clock: Desk Left (-1.2, 0.8) */}
                <div
                  className={`absolute bottom-10 left-8 p-1.5 rounded-full border text-[9px] font-mono transition-transform ${
                    isClockActive
                      ? "bg-emerald-400 text-black border-emerald-300 scale-125 shadow-lg shadow-emerald-400/50"
                      : "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                  }`}
                  title="Zen Clock (Desk Left)"
                >
                  ⏱️ Clock
                </div>

                {/* Center Listener Head with Directional Cone */}
                <motion.div
                  style={{ rotate: yaw }}
                  className="w-10 h-10 rounded-full bg-cyan-500/30 border-2 border-cyan-400 flex items-center justify-center relative shadow-lg shadow-cyan-500/30 z-20 pointer-events-none"
                >
                  {/* Direction pointer needle */}
                  <div className="absolute -top-3 w-1.5 h-3 bg-cyan-300 rounded-full shadow-[0_0_8px_#00f1fe]" />
                  <Headphones className="h-5 w-5 text-white" />
                </motion.div>
              </div>

              {/* Degrees Readout */}
              <div className="flex items-center gap-6 mt-3 text-xs font-mono">
                <div className="flex items-center gap-1.5 text-cyan-300">
                  <Compass className="h-3.5 w-3.5" />
                  <span>Yaw: {yaw}°</span>
                </div>
                <div className="text-stone-400">
                  <span>Pitch: {pitch}°</span>
                </div>
              </div>
            </div>

            {/* Tracking Toggle Buttons */}
            <div className="space-y-2 mt-4 pt-4 border-t border-white/5">
              <button
                onClick={toggleDeviceHeadTracking}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-medium border flex items-center justify-center gap-2 transition-all ${
                  isHeadTrackingEnabled
                    ? "bg-cyan-500 text-black border-cyan-400 font-bold shadow-md shadow-cyan-500/30"
                    : "bg-white/5 hover:bg-white/10 text-stone-200 border-white/10"
                }`}
              >
                <Radio className={`h-3.5 w-3.5 ${isHeadTrackingEnabled ? "animate-pulse" : ""}`} />
                <span>
                  {isHeadTrackingEnabled
                    ? "Device Gyro Tracking Connected"
                    : "Connect Chrome Device Orientation (AirPods/Mobile)"}
                </span>
              </button>

              <button
                onClick={() => {
                  setIsCursorTrackingEnabled(!isCursorTrackingEnabled);
                  if (!isCursorTrackingEnabled) setIsHeadTrackingEnabled(false);
                }}
                className={`w-full py-2 px-3 rounded-xl text-xs font-medium border flex items-center justify-center gap-2 transition-all ${
                  isCursorTrackingEnabled
                    ? "bg-white/15 text-white border-white/30 font-bold"
                    : "bg-black/40 hover:bg-white/5 text-stone-400 border-white/5"
                }`}
              >
                <span>
                  {isCursorTrackingEnabled
                    ? "Desktop Cursor Spatial Tracking Active (Move Mouse)"
                    : "Enable Desktop Cursor Head Tracking (Drag or Move Mouse)"}
                </span>
              </button>
            </div>
          </div>

          {/* ORGANIC WEATHER & NATURE SOUNDBOARD EXPANSIONS */}
          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
              <div className="flex items-center gap-2">
                <CloudRain className="h-4 w-4 text-blue-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                  Organic Weather Soundboard
                </h3>
              </div>
              <button
                onClick={handleTriggerThunder}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-[10px] font-mono border transition-all ${
                  isThunderRumbling
                    ? "bg-amber-400 text-black border-amber-300 font-bold shadow-md shadow-amber-400/40"
                    : "bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border-amber-500/30"
                }`}
              >
                <Zap className="h-3 w-3" />
                <span>Rolling Thunder</span>
              </button>
            </div>

            {/* Weather Sliders */}
            <div className="space-y-3 pt-1">
              {[
                {
                  id: "oceanWaves" as const,
                  label: "Shoreline Ocean Tides",
                  icon: <Waves className="h-3.5 w-3.5 text-cyan-400" />,
                },
                {
                  id: "rain" as const,
                  label: "Continuous Rainfall",
                  icon: <CloudRain className="h-3.5 w-3.5 text-blue-400" />,
                },
                {
                  id: "wind" as const,
                  label: "Alpine Forest Wind",
                  icon: <Wind className="h-3.5 w-3.5 text-emerald-400" />,
                },
                {
                  id: "fire" as const,
                  label: "Campfire Embers & Crackle",
                  icon: <Flame className="h-3.5 w-3.5 text-amber-400" />,
                },
              ].map((w) => {
                const vol = weatherVolumes[w.id];
                return (
                  <div key={w.id} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-2 text-stone-300 font-medium">
                        {w.icon}
                        <span>{w.label}</span>
                      </div>
                      <span className="text-[10px] font-mono text-stone-500">{vol}%</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleWeatherChange(w.id, vol > 0 ? 0 : 35)}
                        className={`p-1.5 rounded-lg border transition-all ${
                          vol > 0
                            ? "bg-white/10 border-white/20 text-cyan-300"
                            : "bg-black/30 border-white/5 text-stone-600"
                        }`}
                      >
                        {vol > 0 ? (
                          <Volume2 className="h-3 w-3" />
                        ) : (
                          <VolumeX className="h-3 w-3" />
                        )}
                      </button>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={vol}
                        onChange={(e) =>
                          handleWeatherChange(w.id, Number(e.target.value))
                        }
                        className="w-full accent-cyan-400 bg-white/10 rounded-lg h-1.5 cursor-pointer"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
