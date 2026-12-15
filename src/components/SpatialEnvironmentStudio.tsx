import React, { useState, useEffect, useRef } from "react";
import * as THREE from "three";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  Sliders,
  Moon,
  Sun,
  Wind,
  Layers,
  Save,
  RotateCcw,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Eye,
  Check,
  Palette,
  Compass,
  ArrowRight,
  Flame,
  CloudFog,
  Sparkle,
  X
} from "lucide-react";
import { soundEngine } from "../lib/soundEngine";

export interface EnvironmentConfig {
  id: string;
  name: string;
  theme: "midnight" | "solar" | "forest" | "amethyst" | "rose";
  bgColor: string; // hex
  fogDensity: number; // 0.005 to 0.05
  starCount: number; // 400 to 2500
  starTwinkleSpeed: number; // 0.5 to 3.0
  celestialBody: "crescent-moon" | "full-moon" | "eclipse" | "nebula" | "none";
  moonGlowColor: string; // hex
  auroraIntensity: number; // 0 to 1
  auroraColor: string; // hex
  particleType: "stardust" | "fireflies" | "snow" | "dew";
  particleCount: number; // 50 to 500
  particleSpeed: number; // 0.2 to 2.5
  breathingPulseEnabled: boolean;
  breathingPattern: "4-4-4" | "4-7-8" | "5-5";
  solfeggioHz: number; // 432, 528, 417
}

export const DEFAULT_CONFIG: EnvironmentConfig = {
  id: "default-midnight",
  name: "Midnight Obsidian Sanctuary",
  theme: "midnight",
  bgColor: "#06070f",
  fogDensity: 0.02,
  starCount: 1400,
  starTwinkleSpeed: 1.2,
  celestialBody: "crescent-moon",
  moonGlowColor: "#38bdf8",
  auroraIntensity: 0.65,
  auroraColor: "#06b6d4",
  particleType: "stardust",
  particleCount: 220,
  particleSpeed: 0.8,
  breathingPulseEnabled: true,
  breathingPattern: "4-4-4",
  solfeggioHz: 432
};

export const PRESET_ENVIRONMENTS: EnvironmentConfig[] = [
  DEFAULT_CONFIG,
  {
    id: "solar-dusk",
    name: "Solar Horizon Retreat",
    theme: "solar",
    bgColor: "#140a04",
    fogDensity: 0.018,
    starCount: 1100,
    starTwinkleSpeed: 1.0,
    celestialBody: "full-moon",
    moonGlowColor: "#f59e0b",
    auroraIntensity: 0.8,
    auroraColor: "#f59e0b",
    particleType: "fireflies",
    particleCount: 180,
    particleSpeed: 0.6,
    breathingPulseEnabled: true,
    breathingPattern: "5-5",
    solfeggioHz: 528
  },
  {
    id: "kyoto-forest",
    name: "Kyoto Bamboo Mist",
    theme: "forest",
    bgColor: "#04120a",
    fogDensity: 0.026,
    starCount: 900,
    starTwinkleSpeed: 0.8,
    celestialBody: "crescent-moon",
    moonGlowColor: "#10b981",
    auroraIntensity: 0.9,
    auroraColor: "#10b981",
    particleType: "fireflies",
    particleCount: 260,
    particleSpeed: 0.7,
    breathingPulseEnabled: true,
    breathingPattern: "4-4-4",
    solfeggioHz: 432
  },
  {
    id: "amethyst-nebula",
    name: "Astral Amethyst Void",
    theme: "amethyst",
    bgColor: "#0c0617",
    fogDensity: 0.022,
    starCount: 2000,
    starTwinkleSpeed: 1.8,
    celestialBody: "nebula",
    moonGlowColor: "#a855f7",
    auroraIntensity: 0.85,
    auroraColor: "#c084fc",
    particleType: "stardust",
    particleCount: 320,
    particleSpeed: 1.2,
    breathingPulseEnabled: true,
    breathingPattern: "4-7-8",
    solfeggioHz: 417
  },
  {
    id: "himalayan-snow",
    name: "Himalayan Alpine Starlight",
    theme: "midnight",
    bgColor: "#050b14",
    fogDensity: 0.015,
    starCount: 1600,
    starTwinkleSpeed: 1.5,
    celestialBody: "full-moon",
    moonGlowColor: "#93c5fd",
    auroraIntensity: 0.7,
    auroraColor: "#38bdf8",
    particleType: "snow",
    particleCount: 350,
    particleSpeed: 1.1,
    breathingPulseEnabled: true,
    breathingPattern: "4-4-4",
    solfeggioHz: 432
  }
];

export interface SpatialEnvironmentStudioProps {
  onExit?: () => void;
  className?: string;
}

export default function SpatialEnvironmentStudio({ onExit, className = "" }: SpatialEnvironmentStudioProps) {
  const [config, setConfig] = useState<EnvironmentConfig>(() => {
    try {
      const saved = localStorage.getItem("sukoon_active_custom_environment");
      return saved ? JSON.parse(saved) : DEFAULT_CONFIG;
    } catch {
      return DEFAULT_CONFIG;
    }
  });

  const [activeCategory, setActiveCategory] = useState<"celestial" | "atmosphere" | "particles" | "audio">("celestial");
  const [isZenFullscreen, setIsZenFullscreen] = useState(false);
  const [isPlayingSolfeggio, setIsPlayingSolfeggio] = useState(false);
  const [appliedToast, setAppliedToast] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const configRef = useRef<EnvironmentConfig>(config);
  configRef.current = config;

  // Real-time WebGL Three.js Scene Setup
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(
      new THREE.Color(configRef.current.bgColor).getHex(),
      configRef.current.fogDensity
    );

    const camera = new THREE.PerspectiveCamera(
      60,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.z = 22;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance"
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // 1. Stars Buffer Geometry
    const maxStars = 3000;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(maxStars * 3);
    const starCol = new Float32Array(maxStars * 3);
    const starSize = new Float32Array(maxStars);

    for (let i = 0; i < maxStars; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 120;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 80;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 60 - 5;

      const c = new THREE.Color().setHSL(0.55 + Math.random() * 0.15, 0.7, 0.7 + Math.random() * 0.3);
      starCol[i * 3] = c.r;
      starCol[i * 3 + 1] = c.g;
      starCol[i * 3 + 2] = c.b;

      starSize[i] = Math.random() * 2.2 + 0.8;
    }

    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(starCol, 3));
    starGeo.setAttribute("size", new THREE.BufferAttribute(starSize, 1));

    const starMat = new THREE.PointsMaterial({
      size: 1.8,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // 2. Celestial Body (Moon / Orb)
    const moonGroup = new THREE.Group();
    moonGroup.position.set(10, 8, -5);

    const moonGeo = new THREE.SphereGeometry(3.5, 32, 32);
    const moonMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(configRef.current.moonGlowColor),
      wireframe: false
    });
    const moonMesh = new THREE.Mesh(moonGeo, moonMat);
    moonGroup.add(moonMesh);

    // Volumetric Glow Halo
    const haloGeo = new THREE.RingGeometry(3.6, 5.8, 48);
    const haloMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(configRef.current.moonGlowColor),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    moonGroup.add(haloMesh);

    scene.add(moonGroup);

    // 3. Floating Particles (Stardust, Fireflies, Snow)
    const maxParticles = 600;
    const particleGeo = new THREE.BufferGeometry();
    const particlePos = new Float32Array(maxParticles * 3);
    const particleVels: { x: number; y: number; z: number }[] = [];

    for (let i = 0; i < maxParticles; i++) {
      particlePos[i * 3] = (Math.random() - 0.5) * 50;
      particlePos[i * 3 + 1] = (Math.random() - 0.5) * 40;
      particlePos[i * 3 + 2] = (Math.random() - 0.5) * 30 + 5;

      particleVels.push({
        x: (Math.random() - 0.5) * 0.04,
        y: (Math.random() - 0.5) * 0.04,
        z: (Math.random() - 0.5) * 0.02
      });
    }

    particleGeo.setAttribute("position", new THREE.BufferAttribute(particlePos, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 2.2,
      color: new THREE.Color(configRef.current.auroraColor),
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    // Resize handler
    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2));
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener("resize", handleResize);

    let animationId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      const current = configRef.current;

      // Update fog & colors
      const targetBg = new THREE.Color(current.bgColor);
      if (scene.fog) {
        scene.fog.color.lerp(targetBg, 0.05);
        (scene.fog as THREE.FogExp2).density = current.fogDensity;
      }

      // Rotate starfield slowly
      starField.rotation.y = elapsed * 0.015 * current.starTwinkleSpeed;
      starField.rotation.x = Math.sin(elapsed * 0.01) * 0.05;

      // Celestial Moon Visibility & Breathing Pulse
      if (current.celestialBody === "none") {
        moonGroup.visible = false;
      } else {
        moonGroup.visible = true;
        const moonColor = new THREE.Color(current.moonGlowColor);
        moonMat.color.lerp(moonColor, 0.05);
        haloMat.color.lerp(moonColor, 0.05);

        // Breathing Pulse Scale
        if (current.breathingPulseEnabled) {
          const breathCycle = (Math.sin(elapsed * 0.4) + 1) * 0.5; // 0 to 1
          const scale = 1 + breathCycle * 0.12;
          moonGroup.scale.set(scale, scale, scale);
          haloMat.opacity = 0.2 + breathCycle * 0.35 * current.auroraIntensity;
        } else {
          moonGroup.scale.set(1, 1, 1);
          haloMat.opacity = 0.3 * current.auroraIntensity;
        }
      }

      // Particles Physics
      const pPositions = particleGeo.attributes.position.array as Float32Array;
      const count = Math.min(current.particleCount, maxParticles);
      particleMat.color.lerp(new THREE.Color(current.auroraColor), 0.05);

      for (let i = 0; i < count; i++) {
        const vel = particleVels[i];
        if (current.particleType === "snow") {
          pPositions[i * 3 + 1] -= (0.06 + Math.abs(vel.y)) * current.particleSpeed;
          pPositions[i * 3] += Math.sin(elapsed + i) * 0.01;
          if (pPositions[i * 3 + 1] < -20) pPositions[i * 3 + 1] = 20;
        } else if (current.particleType === "fireflies") {
          pPositions[i * 3] += Math.sin(elapsed * 0.5 + i) * 0.02 * current.particleSpeed;
          pPositions[i * 3 + 1] += Math.cos(elapsed * 0.4 + i) * 0.02 * current.particleSpeed;
          pPositions[i * 3 + 2] += Math.sin(elapsed * 0.3 + i) * 0.01;
        } else {
          // Stardust gentle cosmic drift
          pPositions[i * 3] += vel.x * current.particleSpeed;
          pPositions[i * 3 + 1] += vel.y * current.particleSpeed;
          if (pPositions[i * 3] > 25) pPositions[i * 3] = -25;
          if (pPositions[i * 3] < -25) pPositions[i * 3] = 25;
          if (pPositions[i * 3 + 1] > 20) pPositions[i * 3 + 1] = -20;
          if (pPositions[i * 3 + 1] < -20) pPositions[i * 3 + 1] = 20;
        }
      }
      particleGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
      starGeo.dispose();
      starMat.dispose();
      moonGeo.dispose();
      moonMat.dispose();
      haloGeo.dispose();
      haloMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Solfeggio sound toggle
  const toggleSolfeggio = () => {
    soundEngine.playMechanicalClick("crisp");
    if (isPlayingSolfeggio) {
      soundEngine.suspend();
      setIsPlayingSolfeggio(false);
    } else {
      soundEngine.resume();
      if (config.solfeggioHz === 432) soundEngine.playAuraHarmonic("agitated", 0.7);
      else if (config.solfeggioHz === 528) soundEngine.playAuraHarmonic("neutral", 0.7);
      else soundEngine.playHaloChime();
      setIsPlayingSolfeggio(true);
    }
  };

  const handleApplyPreset = (preset: EnvironmentConfig) => {
    soundEngine.playMechanicalClick("crisp");
    setConfig(preset);
  };

  const handleApplyAsGlobalSanctuary = () => {
    soundEngine.playHaloChime();
    try {
      localStorage.setItem("sukoon_active_custom_environment", JSON.stringify(config));
      window.dispatchEvent(new CustomEvent("sukoon_environment_updated", { detail: config }));
      setAppliedToast(true);
      setTimeout(() => setAppliedToast(false), 3500);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className={`relative w-full h-[84dvh] min-h-[460px] md:min-h-[600px] rounded-3xl overflow-hidden border border-white/10 shadow-[0_25px_80px_rgba(0,0,0,0.9)] bg-black flex flex-col ${className}`}>
      {/* 3D WebGL Canvas Layer */}
      <div ref={containerRef} className="absolute inset-0 z-0 cursor-grab active:cursor-grabbing touch-none" />

      {/* Subtle vignette & ambient glass gradient */}
      <div className="absolute inset-0 z-[1] pointer-events-none bg-gradient-to-t from-black/80 via-transparent to-black/60" />

      {/* Top Glass Header */}
      <header className="relative z-10 px-6 py-4 flex items-center justify-between backdrop-blur-xl bg-black/40 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-300">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white tracking-wide">
                Spatial Environment Creator
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300">
                Live Three.js Sandbox
              </span>
            </div>
            <p className="text-xs text-stone-400 font-mono">
              Customizing: <span className="text-amber-300 font-semibold">{config.name}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Solfeggio sound button */}
          <button
            onClick={toggleSolfeggio}
            className={`p-2.5 rounded-xl border text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 ${
              isPlayingSolfeggio
                ? "bg-amber-500/20 border-amber-400/50 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.3)] animate-pulse"
                : "bg-white/5 hover:bg-white/10 border-white/10 text-stone-300 hover:text-white"
            }`}
            title="Toggle Solfeggio acoustic drone"
          >
            {isPlayingSolfeggio ? <Volume2 className="w-4 h-4 text-amber-300" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden sm:inline">{config.solfeggioHz} Hz Drone</span>
          </button>

          {/* Fullscreen Zen View Toggle */}
          <button
            onClick={() => {
              soundEngine.playMechanicalClick("crisp");
              setIsZenFullscreen((prev) => !prev);
            }}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-stone-300 hover:text-white cursor-pointer transition-all"
            title={isZenFullscreen ? "Show controls" : "Collapse into Zen Fullscreen"}
          >
            {isZenFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Apply As Sanctuary Button */}
          <button
            onClick={handleApplyAsGlobalSanctuary}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-black font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer shadow-lg active:scale-95"
            title="Apply this custom atmosphere to your entire app background"
          >
            <Check className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Apply Sanctuary</span>
          </button>

          {onExit && (
            <button
              onClick={() => {
                soundEngine.playMechanicalClick("soft");
                onExit();
              }}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-stone-400 hover:text-white cursor-pointer transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Applied Sanctuary Toast */}
      <AnimatePresence>
        {appliedToast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-20 left-1/2 -translate-x-1/2 z-30 px-5 py-2.5 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 backdrop-blur-2xl text-emerald-200 text-xs font-mono shadow-[0_10px_30px_rgba(16,185,129,0.3)] flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-emerald-300" />
            <span>✨ Sanctuary Applied! Your global 3D background is now active.</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Controls Container (Collapsible in Zen mode) */}
      {!isZenFullscreen && (
        <div className="relative z-10 p-4 sm:p-6 mt-auto flex flex-col gap-4">
          {/* Preset Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-[10px] font-mono uppercase tracking-widest text-stone-400 shrink-0">
              Presets:
            </span>
            {PRESET_ENVIRONMENTS.map((preset) => (
              <button
                key={preset.id}
                onClick={() => handleApplyPreset(preset)}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono shrink-0 border transition-all cursor-pointer ${
                  config.id === preset.id
                    ? "bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow-sm"
                    : "bg-black/50 hover:bg-black/80 border-white/10 text-stone-400 hover:text-white"
                }`}
              >
                {preset.name}
              </button>
            ))}
          </div>

          {/* Floating Control Card */}
          <div className="p-4 sm:p-5 rounded-2xl backdrop-blur-2xl bg-black/75 border border-white/10 shadow-2xl space-y-4">
            {/* Category Navigation Tabs */}
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              {[
                { id: "celestial" as const, label: "Celestial Vault", icon: Moon },
                { id: "atmosphere" as const, label: "Atmosphere & Fog", icon: CloudFog },
                { id: "particles" as const, label: "Particles & Weather", icon: Sparkle },
                { id: "audio" as const, label: "Somatic Breath Pulse", icon: Wind },
              ].map((tab) => {
                const Icon = tab.icon;
                const isSelected = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      soundEngine.playMechanicalClick("crisp");
                      setActiveCategory(tab.id);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                      isSelected
                        ? "bg-white/15 text-white border border-white/20 shadow-md"
                        : "text-stone-400 hover:text-stone-200 hover:bg-white/5 border border-transparent"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Category Specific Controls */}
            {activeCategory === "celestial" && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Celestial Body */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase text-stone-400">
                    Celestial Body
                  </label>
                  <select
                    value={config.celestialBody}
                    onChange={(e) => setConfig({ ...config, celestialBody: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs outline-none"
                  >
                    <option value="crescent-moon" className="bg-stone-900">Crescent Moon</option>
                    <option value="full-moon" className="bg-stone-900">Full Golden Moon</option>
                    <option value="eclipse" className="bg-stone-900">Solar Eclipse</option>
                    <option value="none" className="bg-stone-900">None (Pure Starlight)</option>
                  </select>
                </div>

                {/* Star Count */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[10px] font-mono text-stone-400">
                    <span>Star Density</span>
                    <span className="text-cyan-300">{config.starCount} stars</span>
                  </div>
                  <input
                    type="range"
                    min="400"
                    max="2500"
                    step="100"
                    value={config.starCount}
                    onChange={(e) => setConfig({ ...config, starCount: Number(e.target.value) })}
                    className="w-full accent-cyan-400"
                  />
                </div>

                {/* Twinkle Speed */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[10px] font-mono text-stone-400">
                    <span>Twinkle & Drift Speed</span>
                    <span className="text-cyan-300">{config.starTwinkleSpeed.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="3.0"
                    step="0.1"
                    value={config.starTwinkleSpeed}
                    onChange={(e) => setConfig({ ...config, starTwinkleSpeed: Number(e.target.value) })}
                    className="w-full accent-cyan-400"
                  />
                </div>
              </div>
            )}

            {activeCategory === "atmosphere" && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Theme Palette */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase text-stone-400">
                    Ambience Hue Theme
                  </label>
                  <select
                    value={config.theme}
                    onChange={(e) => {
                      const theme = e.target.value as any;
                      const presetMatch = PRESET_ENVIRONMENTS.find(p => p.theme === theme) || DEFAULT_CONFIG;
                      setConfig({ ...config, theme, bgColor: presetMatch.bgColor, auroraColor: presetMatch.auroraColor });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs outline-none"
                  >
                    <option value="midnight" className="bg-stone-900">Midnight Obsidian (Deep Blue)</option>
                    <option value="solar" className="bg-stone-900">Solar Amber Horizon (Warm Dusk)</option>
                    <option value="forest" className="bg-stone-900">Kyoto Bamboo Mist (Emerald)</option>
                    <option value="amethyst" className="bg-stone-900">Astral Amethyst (Cosmic Violet)</option>
                  </select>
                </div>

                {/* Volumetric Fog Density */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[10px] font-mono text-stone-400">
                    <span>Volumetric Fog Density</span>
                    <span className="text-cyan-300">{Math.round(config.fogDensity * 1000)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.005"
                    max="0.04"
                    step="0.002"
                    value={config.fogDensity}
                    onChange={(e) => setConfig({ ...config, fogDensity: Number(e.target.value) })}
                    className="w-full accent-cyan-400"
                  />
                </div>

                {/* Aurora Glow Intensity */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[10px] font-mono text-stone-400">
                    <span>Halo & Aurora Shimmer</span>
                    <span className="text-cyan-300">{Math.round(config.auroraIntensity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="1.0"
                    step="0.05"
                    value={config.auroraIntensity}
                    onChange={(e) => setConfig({ ...config, auroraIntensity: Number(e.target.value) })}
                    className="w-full accent-cyan-400"
                  />
                </div>
              </div>
            )}

            {activeCategory === "particles" && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Particle Type */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase text-stone-400">
                    Particle Phenomenon
                  </label>
                  <select
                    value={config.particleType}
                    onChange={(e) => setConfig({ ...config, particleType: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs outline-none"
                  >
                    <option value="stardust" className="bg-stone-900">Cosmic Stardust</option>
                    <option value="fireflies" className="bg-stone-900">Bio-luminescent Fireflies</option>
                    <option value="snow" className="bg-stone-900">Alpine Snowfall</option>
                  </select>
                </div>

                {/* Particle Count */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[10px] font-mono text-stone-400">
                    <span>Particle Density</span>
                    <span className="text-cyan-300">{config.particleCount}</span>
                  </div>
                  <input
                    type="range"
                    min="60"
                    max="450"
                    step="20"
                    value={config.particleCount}
                    onChange={(e) => setConfig({ ...config, particleCount: Number(e.target.value) })}
                    className="w-full accent-cyan-400"
                  />
                </div>

                {/* Drift Speed */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[10px] font-mono text-stone-400">
                    <span>Kinetic Velocity</span>
                    <span className="text-cyan-300">{config.particleSpeed.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.3"
                    max="2.5"
                    step="0.1"
                    value={config.particleSpeed}
                    onChange={(e) => setConfig({ ...config, particleSpeed: Number(e.target.value) })}
                    className="w-full accent-cyan-400"
                  />
                </div>
              </div>
            )}

            {activeCategory === "audio" && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                {/* Breathing Sync Toggle */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
                  <div>
                    <div className="text-xs font-bold text-white">Rhythmic Breath Sync</div>
                    <div className="text-[10px] font-mono text-stone-400">Pulses lighting to breath</div>
                  </div>
                  <button
                    onClick={() => setConfig({ ...config, breathingPulseEnabled: !config.breathingPulseEnabled })}
                    className={`w-10 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                      config.breathingPulseEnabled ? "bg-cyan-500" : "bg-stone-700"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white transition-transform ${
                        config.breathingPulseEnabled ? "translate-x-4" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                {/* Breathing Rhythm */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase text-stone-400">
                    Somatic Rhythm
                  </label>
                  <select
                    value={config.breathingPattern}
                    onChange={(e) => setConfig({ ...config, breathingPattern: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs outline-none"
                  >
                    <option value="4-4-4" className="bg-stone-900">4-4-4 Box Breathing</option>
                    <option value="4-7-8" className="bg-stone-900">4-7-8 Relaxing Breath</option>
                    <option value="5-5" className="bg-stone-900">5-5 Heart Coherence</option>
                  </select>
                </div>

                {/* Solfeggio Pitch Selection */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase text-stone-400">
                    Harmonic Frequency
                  </label>
                  <select
                    value={config.solfeggioHz}
                    onChange={(e) => setConfig({ ...config, solfeggioHz: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs outline-none"
                  >
                    <option value={432} className="bg-stone-900">432 Hz Grounding Peace</option>
                    <option value={528} className="bg-stone-900">528 Hz Transformation</option>
                    <option value={417} className="bg-stone-900">417 Hz Stress Transmutation</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
