import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Volume2,
  VolumeX,
  Radio,
  Zap,
  Droplets,
  RotateCcw,
  Sliders,
  ChevronLeft,
  ChevronRight,
  Sun,
  Sunset,
  Moon,
} from "lucide-react";
import { soundEngine } from "../lib/soundEngine";

export interface MidnightRainWindowProps {
  onExitSubspace: () => void;
  visitorName?: string;
  windowModeToggle?: React.ReactNode;
  mobileModeToggle?: React.ReactNode;
}

interface Drop {
  x: number;
  y: number;
  vy: number;
  len: number;
  size: number;
  opacity: number;
  slant: number;
  isBead?: boolean;
}

interface DewDrop {
  x: number;
  y: number;
  size: number;
  alpha: number;
}

interface Star {
  x: number;
  y: number;
  size: number;
  twinkleSpeed: number;
  baseAlpha: number;
}

interface ShootingStar {
  x: number;
  y: number;
  len: number;
  speed: number;
  active: boolean;
  timer: number;
}

interface Car {
  x: number;
  vx: number;
  targetVx: number;
  isRedTail: boolean;
  lane: number;
}

type BreezeMode = "calm" | "breeze" | "monsoon";
type RainTimeOfDay = "daytime" | "dusk" | "midnight";

const RADIO_FREQS = [
  { freq: 88.5, label: "88.5 FM", category: "rain" as const, title: "Midnight Rain & Cozy Hearth" },
  { freq: 92.3, label: "92.3 FM", category: "night" as const, title: "Late Night Velvet Vibes" },
  { freq: 97.1, label: "97.1 FM", category: "focus" as const, title: "Deep Focus Lo-Fi Flow" },
  { freq: 101.4, label: "101.4 FM", category: "dream" as const, title: "Dreamy Window Daydream" },
  { freq: 104.2, label: "104.2 FM", category: "cafe" as const, title: "Warm Cafe & Rain" },
];

export default function MidnightRainWindow({
  onExitSubspace: _onExitSubspace,
  windowModeToggle,
  mobileModeToggle,
}: MidnightRainWindowProps) {
  const [timeOfDay, setTimeOfDay] = useState<RainTimeOfDay>("midnight");
  const [breezeMode, setBreezeMode] = useState<BreezeMode>("breeze");
  const [selectedFreqIdx, setSelectedFreqIdx] = useState(0);
  const [isDialDragging, setIsDialDragging] = useState(false);
  const [dialValue, setDialValue] = useState(92.3);
  const [audioMuted, setAudioMuted] = useState(false);
  const [mistDensity, setMistDensity] = useState(0.75);
  const [showHint, setShowHint] = useState(true);
  const [mobileControlsOpen, setMobileControlsOpen] = useState(false);

  // Synchronized state refs for 60fps render loop
  const timeOfDayRef = useRef<RainTimeOfDay>(timeOfDay);
  timeOfDayRef.current = timeOfDay;

  const mistDensityRef = useRef(mistDensity);
  mistDensityRef.current = mistDensity;

  const breezeModeRef = useRef(breezeMode);
  breezeModeRef.current = breezeMode;

  const lightningActiveRef = useRef(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mistCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgCacheCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rebuildCityCacheRef = useRef<((mode: RainTimeOfDay) => void) | null>(null);

  const dropsRef = useRef<Drop[]>([]);
  const dewDropsRef = useRef<DewDrop[]>([]);
  const starsRef = useRef<Star[]>([]);
  const shootingStarRef = useRef<ShootingStar>({ x: 0, y: 0, len: 120, speed: 600, active: false, timer: 5 });
  const carsRef = useRef<Car[]>([]);
  const clearQueueStateRef = useRef<{ x: number; y: number; r: number; age: number }[]>([]);
  const isDrawingRef = useRef(false);

  const dialTrackRef = useRef<HTMLDivElement | null>(null);
  const currentRadioStation = RADIO_FREQS[selectedFreqIdx];

  // Auto fade-out first-arrival hint after 4 seconds
  useEffect(() => {
    const hintTimer = setTimeout(() => {
      setShowHint(false);
    }, 4000);
    return () => clearTimeout(hintTimer);
  }, []);

  // Rebuild city skyline backdrop cache smoothly when time-of-day switches (preserving mist wipe state)
  useEffect(() => {
    rebuildCityCacheRef.current?.(timeOfDay);
  }, [timeOfDay]);

  const triggerLightningFlash = () => {
    soundEngine.init();
    soundEngine.triggerRollingThunder(0.85);
    lightningActiveRef.current = true;
    setTimeout(() => {
      lightningActiveRef.current = false;
    }, 180);
    setTimeout(() => {
      lightningActiveRef.current = true;
    }, 280);
    setTimeout(() => {
      lightningActiveRef.current = false;
    }, 600);
  };

  useEffect(() => {
    const lightningTimer = setInterval(() => {
      if (Math.random() < 0.35) {
        triggerLightningFlash();
      }
    }, 22000);
    return () => clearInterval(lightningTimer);
  }, []);

  // Stable 60fps Animation Loop & Cached Background Mount Effect
  useEffect(() => {
    dropsRef.current = Array.from({ length: 120 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vy: 160 + Math.random() * 220,
      len: 16 + Math.random() * 28,
      size: 2 + Math.random() * 2.2,
      opacity: 0.35 + Math.random() * 0.35,
      slant: -0.2 - Math.random() * 0.3,
      isBead: Math.random() < 0.35,
    }));

    dewDropsRef.current = Array.from({ length: 280 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: 1 + Math.random() * 1.8,
      alpha: 0.25 + Math.random() * 0.45,
    }));

    starsRef.current = Array.from({ length: 85 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * (window.innerHeight * 0.42),
      size: 0.8 + Math.random() * 1.8,
      twinkleSpeed: 1 + Math.random() * 3,
      baseAlpha: 0.3 + Math.random() * 0.7,
    }));

    carsRef.current = [
      { x: 100, vx: 22, targetVx: 22, isRedTail: false, lane: 0 },
      { x: 350, vx: 22, targetVx: 22, isRedTail: false, lane: 0 },
      { x: 600, vx: 22, targetVx: 22, isRedTail: false, lane: 0 },
      { x: 200, vx: -22, targetVx: -22, isRedTail: true, lane: 1 },
      { x: 480, vx: -22, targetVx: -22, isRedTail: true, lane: 1 },
      { x: 750, vx: -22, targetVx: -22, isRedTail: true, lane: 1 },
    ];

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const mistCanvas = document.createElement("canvas");
    mistCanvasRef.current = mistCanvas;

    const bgCache = document.createElement("canvas");
    bgCacheCanvasRef.current = bgCache;

    let width = container.clientWidth;
    let height = container.clientHeight;

    const initMistAndSizing = () => {
      width = container.clientWidth;
      height = container.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const mCanvas = mistCanvasRef.current;
      if (mCanvas) {
        mCanvas.width = Math.max(1, Math.floor(width * dpr));
        mCanvas.height = Math.max(1, Math.floor(height * dpr));
        const mCtx = mCanvas.getContext("2d");
        if (mCtx) {
          mCtx.clearRect(0, 0, mCanvas.width, mCanvas.height);
          // Neutral frosted glass color (pure cool frost #CBD5E1)
          mCtx.fillStyle = "rgba(200, 212, 228, 0.94)";
          mCtx.fillRect(0, 0, mCanvas.width, mCanvas.height);
          for (let i = 0; i < 400; i++) {
            mCtx.fillStyle = `rgba(255, 255, 255, ${0.25 + Math.random() * 0.4})`;
            mCtx.fillRect(Math.random() * mCanvas.width, Math.random() * mCanvas.height, 1.5, 1.5);
          }
        }
      }
    };

    const renderCityBackdrop = (mode: RainTimeOfDay) => {
      width = container.clientWidth;
      height = container.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      bgCache.width = Math.max(1, Math.floor(width * dpr));
      bgCache.height = Math.max(1, Math.floor(height * dpr));
      const bgCtx = bgCache.getContext("2d");
      if (!bgCtx) return;
      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const streetY = Math.max(height * 0.45, height - 195);

      // 1. Sky Gradient per Time-of-Day
      const skyGrad = bgCtx.createLinearGradient(0, 0, 0, streetY);
      if (mode === "daytime") {
        skyGrad.addColorStop(0, "#64748B");
        skyGrad.addColorStop(0.55, "#94A3B8");
        skyGrad.addColorStop(1, "#CBD5E1");
      } else if (mode === "dusk") {
        skyGrad.addColorStop(0, "#2B1E3D");
        skyGrad.addColorStop(0.45, "#6D3B5E");
        skyGrad.addColorStop(0.78, "#9A4E3A");
        skyGrad.addColorStop(1, "#D97757");
      } else {
        skyGrad.addColorStop(0, "#0A0F24");
        skyGrad.addColorStop(1, "#1E2649");
      }
      bgCtx.fillStyle = skyGrad;
      bgCtx.fillRect(0, 0, width, height);

      // Soft atmospheric overcast cloud wash in Daytime mode
      if (mode === "daytime") {
        const mistVeil = bgCtx.createRadialGradient(
          width * 0.48,
          height * 0.22,
          width * 0.05,
          width * 0.48,
          height * 0.22,
          width * 0.65
        );
        mistVeil.addColorStop(0, "rgba(241, 245, 249, 0.45)");
        mistVeil.addColorStop(0.6, "rgba(203, 213, 225, 0.2)");
        mistVeil.addColorStop(1, "rgba(148, 163, 184, 0)");
        bgCtx.fillStyle = mistVeil;
        bgCtx.fillRect(0, 0, width, streetY);
      }

      // 2. Vertical High-Rise Skyscrapers
      const buildings =
        mode === "daytime"
          ? [
              { x: width * 0.02, w: width * 0.11, h: streetY - height * 0.2, shade: "#334155" },
              { x: width * 0.12, w: width * 0.08, h: streetY - height * 0.15, shade: "#475569" },
              { x: width * 0.2, w: width * 0.13, h: streetY - height * 0.28, shade: "#2B384B" },
              { x: width * 0.32, w: width * 0.1, h: streetY - height * 0.12, shade: "#3E4C63" },
              { x: width * 0.41, w: width * 0.14, h: streetY - height * 0.22, shade: "#253143" },
              { x: width * 0.54, w: width * 0.12, h: streetY - height * 0.16, shade: "#3B495E" },
              { x: width * 0.65, w: width * 0.11, h: streetY - height * 0.2, shade: "#314054" },
              { x: width * 0.75, w: width * 0.15, h: streetY - height * 0.18, shade: "#435268" },
              { x: width * 0.89, w: width * 0.1, h: streetY - height * 0.25, shade: "#2C394C" },
            ]
          : mode === "dusk"
          ? [
              { x: width * 0.02, w: width * 0.11, h: streetY - height * 0.2, shade: "#1D192B" },
              { x: width * 0.12, w: width * 0.08, h: streetY - height * 0.15, shade: "#272038" },
              { x: width * 0.2, w: width * 0.13, h: streetY - height * 0.28, shade: "#181524" },
              { x: width * 0.32, w: width * 0.1, h: streetY - height * 0.12, shade: "#221D33" },
              { x: width * 0.41, w: width * 0.14, h: streetY - height * 0.22, shade: "#14111F" },
              { x: width * 0.54, w: width * 0.12, h: streetY - height * 0.16, shade: "#261F36" },
              { x: width * 0.65, w: width * 0.11, h: streetY - height * 0.2, shade: "#1C1829" },
              { x: width * 0.75, w: width * 0.15, h: streetY - height * 0.18, shade: "#28213A" },
              { x: width * 0.89, w: width * 0.1, h: streetY - height * 0.25, shade: "#171422" },
            ]
          : [
              { x: width * 0.02, w: width * 0.11, h: streetY - height * 0.2, shade: "#070A14" },
              { x: width * 0.12, w: width * 0.08, h: streetY - height * 0.15, shade: "#0B0E1A" },
              { x: width * 0.2, w: width * 0.13, h: streetY - height * 0.28, shade: "#060912" },
              { x: width * 0.32, w: width * 0.1, h: streetY - height * 0.12, shade: "#080C17" },
              { x: width * 0.41, w: width * 0.14, h: streetY - height * 0.22, shade: "#050810" },
              { x: width * 0.54, w: width * 0.12, h: streetY - height * 0.16, shade: "#090D18" },
              { x: width * 0.65, w: width * 0.11, h: streetY - height * 0.2, shade: "#070A15" },
              { x: width * 0.75, w: width * 0.15, h: streetY - height * 0.18, shade: "#0A0D19" },
              { x: width * 0.89, w: width * 0.1, h: streetY - height * 0.25, shade: "#060811" },
            ];

      for (const b of buildings) {
        const topY = streetY - b.h;
        bgCtx.fillStyle = b.shade;
        bgCtx.fillRect(b.x, topY, b.w, b.h + 120);

        const cols = Math.floor(b.w / 14);
        const rows = Math.floor(b.h / 18);
        for (let r = 1; r < rows - 1; r++) {
          for (let c = 1; c < cols - 1; c++) {
            const wx = b.x + c * 14 + 3;
            const wy = topY + r * 18 + 4;
            const isLit = Math.sin(wx * 8.5 + wy * 27.1) + 1 > (mode === "daytime" ? 0.72 : 0.45);
            if (isLit) {
              if (mode === "daytime") {
                bgCtx.fillStyle =
                  (wx + wy) % 3 === 0
                    ? "rgba(226, 232, 240, 0.55)"
                    : "rgba(186, 230, 253, 0.42)";
                bgCtx.fillRect(wx, wy, 6, 8);
              } else {
                const isAmber = (wx + wy) % 2 === 0;
                const glowHex =
                  mode === "dusk"
                    ? isAmber
                      ? "rgba(253, 186, 116, 0.85)"
                      : "rgba(251, 146, 60, 0.78)"
                    : isAmber
                    ? "rgba(251, 191, 36, 0.85)"
                    : "rgba(251, 146, 60, 0.8)";
                const wGrad = bgCtx.createRadialGradient(wx + 3, wy + 4, 1, wx + 3, wy + 4, 8);
                wGrad.addColorStop(0, glowHex);
                wGrad.addColorStop(1, "rgba(0,0,0,0)");
                bgCtx.fillStyle = wGrad;
                bgCtx.fillRect(wx - 3, wy - 3, 12, 14);
              }
            }
          }
        }
      }

      // Misty atmospheric haze over lower skyscrapers in Daytime & Dusk
      if (mode === "daytime") {
        const hazeTop = Math.min(streetY, height * 0.35);
        const cityHaze = bgCtx.createLinearGradient(0, hazeTop, 0, streetY);
        cityHaze.addColorStop(0, "rgba(203, 213, 225, 0)");
        cityHaze.addColorStop(1, "rgba(203, 213, 225, 0.38)");
        bgCtx.fillStyle = cityHaze;
        bgCtx.fillRect(0, hazeTop, width, Math.max(0, streetY - hazeTop));
      } else if (mode === "dusk") {
        const hazeTop = Math.min(streetY, height * 0.45);
        const duskHaze = bgCtx.createLinearGradient(0, hazeTop, 0, streetY);
        duskHaze.addColorStop(0, "rgba(217, 119, 87, 0)");
        duskHaze.addColorStop(1, "rgba(217, 119, 87, 0.22)");
        bgCtx.fillStyle = duskHaze;
        bgCtx.fillRect(0, hazeTop, width, Math.max(0, streetY - hazeTop));
      }

      // 3. Horizontal Bottom Avenue & Zebra Crosswalk
      const streetGrad = bgCtx.createLinearGradient(0, streetY, 0, height);
      if (mode === "daytime") {
        streetGrad.addColorStop(0, "#475569");
        streetGrad.addColorStop(0.35, "#334155");
        streetGrad.addColorStop(1, "#1E293B");
      } else if (mode === "dusk") {
        streetGrad.addColorStop(0, "#2C2238");
        streetGrad.addColorStop(0.35, "#1E192B");
        streetGrad.addColorStop(1, "#0B0D18");
      } else {
        streetGrad.addColorStop(0, "#111827");
        streetGrad.addColorStop(0.3, "#0F172A");
        streetGrad.addColorStop(1, "#030712");
      }
      bgCtx.fillStyle = streetGrad;
      bgCtx.fillRect(0, streetY, width, height - streetY);

      const centerX = width * 0.5;
      const alleyTop = Math.min(streetY, height * 0.36);
      bgCtx.fillStyle =
        mode === "daytime" ? "#3B4A60" : mode === "dusk" ? "#261E33" : "#0D1322";
      bgCtx.fillRect(centerX - 45, alleyTop, 90, Math.max(0, streetY - alleyTop));

      // Wet-asphalt reflection sheen in Dusk & Daytime
      if (mode === "dusk") {
        const wetSheen = bgCtx.createLinearGradient(0, streetY, 0, streetY + 42);
        wetSheen.addColorStop(0, "rgba(251, 146, 60, 0.22)");
        wetSheen.addColorStop(1, "rgba(251, 146, 60, 0)");
        bgCtx.fillStyle = wetSheen;
        bgCtx.fillRect(0, streetY, width, 42);
      } else if (mode === "daytime") {
        const wetSheen = bgCtx.createLinearGradient(0, streetY, 0, streetY + 38);
        wetSheen.addColorStop(0, "rgba(226, 232, 240, 0.24)");
        wetSheen.addColorStop(1, "rgba(226, 232, 240, 0)");
        bgCtx.fillStyle = wetSheen;
        bgCtx.fillRect(0, streetY, width, 38);
      }

      bgCtx.fillStyle = mode === "daytime" ? "rgba(248, 250, 252, 0.9)" : "rgba(255, 255, 255, 0.85)";
      for (let zx = centerX - 38; zx <= centerX + 28; zx += 10) {
        bgCtx.fillRect(zx, streetY + 4, 6, 22);
      }
    };

    rebuildCityCacheRef.current = renderCityBackdrop;

    initMistAndSizing();
    renderCityBackdrop(timeOfDayRef.current);

    let lastW = width;
    let lastH = height;
    const resizeObserver = new ResizeObserver(() => {
      const curW = container.clientWidth;
      const curH = container.clientHeight;
      if (Math.abs(curW - lastW) > 2 || Math.abs(curH - lastH) > 2) {
        lastW = curW;
        lastH = curH;
        initMistAndSizing();
        renderCityBackdrop(timeOfDayRef.current);
      }
    });
    resizeObserver.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    let frameCount = 0;

    const render = (nowMs: number) => {
      const dt = Math.min(0.05, (nowMs - lastTime) / 1000);
      lastTime = nowMs;
      const t = nowMs / 1000;
      frameCount++;

      const timeMode = timeOfDayRef.current;
      const breeze = breezeModeRef.current;
      const windSlant = breeze === "calm" ? -0.1 : breeze === "breeze" ? -0.35 : -0.7;
      const speedMult = breeze === "calm" ? 0.6 : breeze === "breeze" ? 1.0 : 1.6;

      // 1. Stamp Cached Background in 1 Fast Draw Call
      if (bgCacheCanvasRef.current) {
        ctx.drawImage(bgCacheCanvasRef.current, 0, 0, width, height);
      } else {
        ctx.fillStyle = timeMode === "daytime" ? "#64748B" : "#0A0F24";
        ctx.fillRect(0, 0, width, height);
      }

      if (lightningActiveRef.current) {
        ctx.fillStyle =
          timeMode === "daytime" ? "rgba(255, 255, 255, 0.35)" : "rgba(241, 245, 249, 0.25)";
        ctx.fillRect(0, 0, width, height);
      }

      // 2. Twinkling Stars & Shooting Star (Midnight full, Dusk subtle upper twilight, Daytime omitted)
      if (timeMode !== "daytime") {
        const starAlphaScale = timeMode === "dusk" ? 0.32 : 1.0;
        for (const star of starsRef.current) {
          if (timeMode === "dusk" && star.y > height * 0.22) continue;
          const twinkle = Math.sin(t * star.twinkleSpeed + star.x) * 0.5 + 0.5;
          ctx.fillStyle = `rgba(255, 255, 255, ${star.baseAlpha * (0.4 + twinkle * 0.6) * starAlphaScale})`;
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
          ctx.fill();
        }

        if (timeMode === "midnight") {
          const ss = shootingStarRef.current;
          ss.timer -= dt;
          if (ss.timer <= 0) {
            ss.active = true;
            ss.x = Math.random() * (width * 0.7);
            ss.y = Math.random() * (height * 0.15);
            ss.timer = 14 + Math.random() * 16;
          }
          if (ss.active) {
            ss.x += ss.speed * dt;
            ss.y += ss.speed * 0.4 * dt;
            ctx.save();
            const ssGrad = ctx.createLinearGradient(ss.x, ss.y, ss.x - ss.len, ss.y - ss.len * 0.4);
            ssGrad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
            ssGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
            ctx.strokeStyle = ssGrad;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(ss.x, ss.y);
            ctx.lineTo(ss.x - ss.len, ss.y - ss.len * 0.4);
            ctx.stroke();
            ctx.restore();

            if (ss.x > width || ss.y > height * 0.42) {
              ss.active = false;
            }
          }
        }
      }

      // 3. Traffic Signal Cycle & Lightweight Zero-Lag Car Drawing
      const cycleTime = t % 16;
      let mainLight: "green" | "amber" | "red" = "green";
      if (cycleTime >= 8 && cycleTime < 10) mainLight = "amber";
      else if (cycleTime >= 10) mainLight = "red";

      const streetY = Math.max(height * 0.45, height - 195);
      const centerX = width * 0.5;
      const stopLineX = centerX - 45;

      // Lightweight traffic signal poles
      ctx.save();
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(centerX - 52, streetY - 25, 4, 30);
      ctx.fillStyle = mainLight === "green" ? "#10B981" : mainLight === "amber" ? "#F59E0B" : "#EF4444";
      ctx.beginPath();
      ctx.arc(centerX - 50, streetY - 15, 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#1e293b";
      ctx.fillRect(centerX + 48, streetY - 25, 4, 30);
      ctx.fillStyle = mainLight === "green" ? "#10B981" : mainLight === "amber" ? "#F59E0B" : "#EF4444";
      ctx.beginPath();
      ctx.arc(centerX + 50, streetY - 15, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Lightweight cars (Daytime silver-white headlights vs Dusk/Midnight amber headlights)
      ctx.save();
      for (const car of carsRef.current) {
        if (mainLight === "red" || mainLight === "amber") {
          if (car.lane === 0 && car.x < stopLineX && car.x > stopLineX - 90) {
            car.targetVx = 0;
          } else {
            car.targetVx = 22;
          }
        } else {
          car.targetVx = 22;
        }

        car.vx += (car.targetVx - car.vx) * dt * 3.5;
        car.x += (car.lane === 0 ? car.vx : -car.vx) * dt;

        if (car.x > width + 40) car.x = -40;
        if (car.x < -40) car.x = width + 40;

        if (timeMode === "daytime") {
          ctx.fillStyle = car.isRedTail ? "#475569" : "#334155";
          ctx.fillRect(car.x, streetY + (car.lane === 0 ? 2 : 9), 18, 6);
          ctx.fillStyle = car.isRedTail ? "#EF4444" : "#FEF9C3";
          ctx.fillRect(car.isRedTail ? car.x : car.x + 14, streetY + (car.lane === 0 ? 3 : 10), 4, 4);
        } else {
          const carColor = car.isRedTail ? "#EF4444" : "#FBBF24";
          ctx.fillStyle = carColor;
          ctx.fillRect(car.x, streetY + (car.lane === 0 ? 3 : 10), 16, 4);

          ctx.fillStyle = car.isRedTail ? "rgba(239, 68, 68, 0.4)" : "rgba(251, 191, 36, 0.4)";
          ctx.beginPath();
          ctx.arc(car.x + 8, streetY + (car.lane === 0 ? 5 : 12), 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // 4. Realistic Glass Water Drops & Dew
      for (const dew of dewDropsRef.current) {
        ctx.fillStyle = `rgba(255, 255, 255, ${dew.alpha * (timeMode === "daytime" ? 0.85 : 0.7)})`;
        ctx.beginPath();
        ctx.arc(dew.x, dew.y, dew.size, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const d of dropsRef.current) {
        d.y += d.vy * speedMult * dt;
        d.x += windSlant * 80 * dt;

        if (d.y > height + 30) {
          d.y = -30;
          d.x = Math.random() * width;
        }

        if (d.isBead) {
          ctx.fillStyle = timeMode === "daytime" ? "rgba(51, 65, 85, 0.35)" : "rgba(15, 23, 42, 0.4)";
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.size * 1.3, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
          ctx.beginPath();
          ctx.arc(d.x - d.size * 0.3, d.y - d.size * 0.3, d.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle =
            timeMode === "daytime"
              ? `rgba(241, 245, 249, ${Math.min(0.85, d.opacity + 0.2)})`
              : `rgba(226, 232, 240, ${d.opacity})`;
          ctx.lineWidth = d.size;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x + windSlant * d.len, d.y + d.len);
          ctx.stroke();
        }
      }

      // 5. Throttled Neutral Mist Re-Condensation
      const mCanvas = mistCanvasRef.current;
      if (mCanvas && mCanvas.width > 0 && mCanvas.height > 0) {
        const mCtx = mCanvas.getContext("2d");
        if (mCtx) {
          if (frameCount % 45 === 0) {
            mCtx.save();
            mCtx.fillStyle = "rgba(200, 212, 228, 0.015)";
            mCtx.fillRect(0, 0, mCanvas.width, mCanvas.height);
            mCtx.restore();
          }

          while (clearQueueStateRef.current.length > 0) {
            const spot = clearQueueStateRef.current.shift()!;
            mCtx.save();
            mCtx.globalCompositeOperation = "destination-out";
            const grad = mCtx.createRadialGradient(spot.x, spot.y, 0, spot.x, spot.y, spot.r);
            grad.addColorStop(0, "rgba(0,0,0,1)");
            grad.addColorStop(1, "rgba(0,0,0,0)");
            mCtx.fillStyle = grad;
            mCtx.beginPath();
            mCtx.arc(spot.x, spot.y, spot.r, 0, Math.PI * 2);
            mCtx.fill();
            mCtx.restore();
          }

          ctx.save();
          ctx.globalAlpha = mistDensityRef.current;
          ctx.drawImage(mCanvas, 0, 0, width, height);
          ctx.restore();
        }
      }

      // 6. Architectural Window Frame & Cross-Mullions
      ctx.save();
      ctx.strokeStyle = timeMode === "daytime" ? "#1E293B" : timeMode === "dusk" ? "#14101C" : "#07090f";
      ctx.lineWidth = 14;
      ctx.strokeRect(0, 0, width, height);
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(width * 0.5, 0);
      ctx.lineTo(width * 0.5, height);
      ctx.moveTo(0, height * 0.5);
      ctx.lineTo(width, height * 0.5);
      ctx.stroke();
      ctx.restore();

      // 7. Realistic Pleated Translucent Curtains (Adapting cleanly to Daytime / Dusk / Midnight)
      const curtainSway =
        Math.sin(t * (breeze === "calm" ? 1.0 : breeze === "breeze" ? 2.2 : 4.2)) *
        (breeze === "calm" ? 18 : breeze === "breeze" ? 40 : 75);

      ctx.save();
      const leftGrad = ctx.createLinearGradient(0, 0, width * 0.32, 0);
      const rightGrad = ctx.createLinearGradient(width, 0, width * 0.68, 0);
      if (timeMode === "daytime") {
        leftGrad.addColorStop(0, "rgba(226, 232, 240, 0.92)");
        leftGrad.addColorStop(0.5, "rgba(203, 213, 225, 0.82)");
        leftGrad.addColorStop(0.85, "rgba(148, 163, 184, 0.55)");
        leftGrad.addColorStop(1, "rgba(226, 232, 240, 0.14)");

        rightGrad.addColorStop(0, "rgba(226, 232, 240, 0.92)");
        rightGrad.addColorStop(0.5, "rgba(203, 213, 225, 0.82)");
        rightGrad.addColorStop(0.85, "rgba(148, 163, 184, 0.55)");
        rightGrad.addColorStop(1, "rgba(226, 232, 240, 0.14)");
      } else if (timeMode === "dusk") {
        leftGrad.addColorStop(0, "rgba(28, 22, 38, 0.94)");
        leftGrad.addColorStop(0.5, "rgba(48, 35, 58, 0.86)");
        leftGrad.addColorStop(0.85, "rgba(74, 52, 74, 0.68)");
        leftGrad.addColorStop(1, "rgba(148, 102, 108, 0.18)");

        rightGrad.addColorStop(0, "rgba(28, 22, 38, 0.94)");
        rightGrad.addColorStop(0.5, "rgba(48, 35, 58, 0.86)");
        rightGrad.addColorStop(0.85, "rgba(74, 52, 74, 0.68)");
        rightGrad.addColorStop(1, "rgba(148, 102, 108, 0.18)");
      } else {
        leftGrad.addColorStop(0, "rgba(12, 16, 26, 0.96)");
        leftGrad.addColorStop(0.5, "rgba(22, 30, 48, 0.9)");
        leftGrad.addColorStop(0.85, "rgba(30, 41, 59, 0.75)");
        leftGrad.addColorStop(1, "rgba(51, 65, 85, 0.2)");

        rightGrad.addColorStop(0, "rgba(12, 16, 26, 0.96)");
        rightGrad.addColorStop(0.5, "rgba(22, 30, 48, 0.9)");
        rightGrad.addColorStop(0.85, "rgba(30, 41, 59, 0.75)");
        rightGrad.addColorStop(1, "rgba(51, 65, 85, 0.2)");
      }

      ctx.fillStyle = leftGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(width * 0.22 + curtainSway, 0);
      ctx.bezierCurveTo(
        width * 0.35 + curtainSway * 1.3,
        height * 0.35,
        width * 0.15 + curtainSway * 0.7,
        height * 0.68,
        width * 0.28 + curtainSway,
        height
      );
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle =
        timeMode === "daytime" ? "rgba(100, 116, 139, 0.35)" : "rgba(4, 6, 10, 0.5)";
      ctx.lineWidth = 3;
      for (let p = 1; p <= 5; p++) {
        const pxFraction = p / 6;
        ctx.beginPath();
        ctx.moveTo(width * 0.25 * pxFraction + curtainSway * pxFraction, 0);
        ctx.bezierCurveTo(
          width * 0.3 * pxFraction + curtainSway * pxFraction * 1.2,
          height * 0.4,
          width * 0.18 * pxFraction + curtainSway * pxFraction * 0.8,
          height * 0.7,
          width * 0.22 * pxFraction + curtainSway * pxFraction,
          height
        );
        ctx.stroke();
      }

      ctx.fillStyle = rightGrad;
      ctx.beginPath();
      ctx.moveTo(width, 0);
      ctx.lineTo(width * 0.78 - curtainSway, 0);
      ctx.bezierCurveTo(
        width * 0.65 - curtainSway * 1.3,
        height * 0.35,
        width * 0.85 - curtainSway * 0.7,
        height * 0.68,
        width * 0.72 - curtainSway,
        height
      );
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      for (let p = 1; p <= 5; p++) {
        const pxFraction = p / 6;
        const targetX = width - (width * 0.25 * pxFraction + curtainSway * pxFraction);
        ctx.beginPath();
        ctx.moveTo(width - (width * 0.25 * pxFraction + curtainSway * pxFraction), 0);
        ctx.bezierCurveTo(
          width - (width * 0.3 * pxFraction + curtainSway * pxFraction * 1.2),
          height * 0.4,
          width - (width * 0.18 * pxFraction + curtainSway * pxFraction * 0.8),
          height * 0.7,
          targetX,
          height
        );
        ctx.stroke();
      }

      // 8. Sill Lighting Glow
      const lampGlow = ctx.createLinearGradient(0, height, 0, height - 70);
      if (lightningActiveRef.current) {
        lampGlow.addColorStop(0, "rgba(226, 232, 240, 0.24)");
        lampGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      } else if (timeMode === "daytime") {
        lampGlow.addColorStop(0, "rgba(226, 232, 240, 0.16)");
        lampGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      } else if (timeMode === "dusk") {
        lampGlow.addColorStop(0, "rgba(251, 146, 60, 0.14)");
        lampGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      } else {
        lampGlow.addColorStop(0, "rgba(251, 191, 36, 0.10)");
        lampGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      }
      ctx.fillStyle = lampGlow;
      ctx.fillRect(0, height - 70, width, 70);

      ctx.restore();

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, []); // Stable mount effect - zero leak, single RAF loop

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (showHint) setShowHint(false);
    isDrawingRef.current = true;
    const rect = e.currentTarget.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const x = (e.clientX - rect.left) * dpr;
    const y = (e.clientY - rect.top) * dpr;
    const spot = { x, y, r: 75 * dpr, age: 0 };
    clearQueueStateRef.current.push(spot);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    if (showHint) setShowHint(false);
    const rect = e.currentTarget.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const x = (e.clientX - rect.left) * dpr;
    const y = (e.clientY - rect.top) * dpr;
    const spot = { x, y, r: 75 * dpr, age: 0 };
    clearQueueStateRef.current.push(spot);
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
  };

  const handleSelectStation = (idx: number) => {
    if (showHint) setShowHint(false);
    soundEngine.playMechanicalClick("crisp");
    setSelectedFreqIdx(idx);
    const station = RADIO_FREQS[idx];
    setDialValue(station.freq);
    soundEngine.playLofiForCategory(station.category, { crossfadeSec: 2.0, forceNew: true });
  };

  const handleDialDrag = (e: React.MouseEvent | React.TouchEvent) => {
    if (showHint) setShowHint(false);
    const track = dialTrackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const calculatedFreq = Number((88.5 + ratio * (104.2 - 88.5)).toFixed(1));
    setDialValue(calculatedFreq);

    let nearestIdx = 0;
    let minDiff = 999;
    RADIO_FREQS.forEach((st, sIdx) => {
      const diff = Math.abs(st.freq - calculatedFreq);
      if (diff < minDiff) {
        minDiff = diff;
        nearestIdx = sIdx;
      }
    });

    if (nearestIdx !== selectedFreqIdx && minDiff < 1.2) {
      soundEngine.playMechanicalClick("soft");
      setSelectedFreqIdx(nearestIdx);
      soundEngine.playLofiForCategory(RADIO_FREQS[nearestIdx].category, { crossfadeSec: 2.0 });
    }
  };

  return (
    <div
      ref={containerRef}
      className="fixed top-16 md:top-[116px] left-0 right-0 bottom-[calc(64px+env(safe-area-inset-bottom))] md:bottom-0 z-20 w-screen h-[calc(100dvh-128px-env(safe-area-inset-bottom))] md:h-[calc(100dvh-116px)] overflow-hidden rounded-none border-none m-0 p-0 bg-[#05070F] select-none"
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        style={{ touchAction: "none" }}
        className="absolute inset-0 w-full h-full block cursor-crosshair z-10"
      />

      {/* Subtle First-Arrival Whisper Hint (Fades on interaction or after 5s) */}
      <AnimatePresence>
        {showHint && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none px-4 py-2 rounded-full bg-black/40 backdrop-blur-md border border-white/10 shadow-lg text-center"
          >
            <p className="text-[11px] sm:text-xs font-mono tracking-wider text-stone-200">
              Drag across the glass to wipe the mist • Tune the dial below
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top-Right Floating Utility Controls (Lightning & Audio Mute) */}
      <div className="absolute top-12 md:top-4 right-3 sm:right-4 z-30 flex items-center gap-1.5 sm:gap-2 pointer-events-auto">
        <button
          type="button"
          onClick={() => {
            soundEngine.playMechanicalClick("crisp");
            triggerLightningFlash();
          }}
          className="min-w-[44px] px-3 sm:px-3.5 py-2 min-h-[44px] rounded-full bg-black/55 hover:bg-black/75 border border-amber-400/30 text-amber-200 backdrop-blur-2xl flex items-center justify-center gap-1.5 text-xs font-medium transition-all cursor-pointer shadow-md active:scale-95"
          title="Trigger Thunder & Lightning Flash"
        >
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden sm:inline">Lightning</span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playMechanicalClick("soft");
            if (audioMuted) {
              soundEngine.setMasterVolume(75);
              setAudioMuted(false);
            } else {
              soundEngine.setMasterVolume(0);
              setAudioMuted(true);
            }
          }}
          aria-label={audioMuted ? "Unmute audio" : "Mute audio"}
          className="min-w-[44px] min-h-[44px] px-3 rounded-full bg-black/55 hover:bg-black/75 border border-white/12 text-stone-200 hover:text-sky-200 backdrop-blur-2xl flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95"
        >
          {audioMuted ? (
            <VolumeX className="w-4 h-4 text-stone-400" />
          ) : (
            <Volume2 className="w-4 h-4 text-sky-300" />
          )}
        </button>
      </div>

      {/* UNIFIED SINGLE-ROW COMPACT BOTTOM DOCK (h-12, bottom-3) + FLOATING POPOVER */}
      <div className="absolute inset-x-2 md:inset-x-auto md:left-1/2 md:-translate-x-1/2 bottom-3 z-30 flex flex-col items-center md:w-auto">
        <AnimatePresence>
          {mobileControlsOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="w-full max-w-sm md:w-80 mb-2 md:self-end p-3.5 rounded-2xl bg-[#070a12]/92 backdrop-blur-2xl border border-white/15 shadow-[0_20px_55px_rgba(0,0,0,0.9)] space-y-3"
            >
              {/* Mobile-only Mist Slider + Refog (shown inline on md+) */}
              <div className="flex md:hidden items-center gap-2 bg-black/40 border border-white/10 px-3 py-1.5 rounded-xl min-h-[44px]">
                <Droplets className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                <span className="text-[10px] font-mono text-stone-300 uppercase">Mist</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={mistDensity}
                  onChange={(e) => setMistDensity(parseFloat(e.target.value))}
                  aria-label="Glass Mist Density"
                  className="flex-1 accent-sky-400 cursor-pointer h-1.5 bg-stone-700 rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playMechanicalClick("crisp");
                    const mCanvas = mistCanvasRef.current;
                    if (mCanvas) {
                      const mCtx = mCanvas.getContext("2d");
                      if (mCtx) {
                        mCtx.clearRect(0, 0, mCanvas.width, mCanvas.height);
                        mCtx.fillStyle = "rgba(200, 212, 228, 0.94)";
                        mCtx.fillRect(0, 0, mCanvas.width, mCanvas.height);
                      }
                    }
                  }}
                  className="px-2.5 min-h-[36px] rounded-lg bg-sky-500/20 border border-sky-400/40 text-[10px] font-mono text-sky-200 flex items-center gap-1 cursor-pointer active:scale-95"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Refog</span>
                </button>
              </div>

              {/* Rain & Wind Intensity */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400 block">
                  Rain &amp; Wind Intensity
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["calm", "breeze", "monsoon"] as BreezeMode[]).map((mode) => (
                    <button
                      key={`pop-${mode}`}
                      type="button"
                      onClick={() => {
                        soundEngine.playMechanicalClick("soft");
                        setShowHint(false);
                        setBreezeMode(mode);
                      }}
                      className={`min-h-[44px] md:min-h-[36px] px-2.5 py-1.5 rounded-xl border text-xs font-medium transition-all cursor-pointer capitalize active:scale-95 ${
                        breezeMode === mode
                          ? "bg-sky-500/20 border-sky-400/50 text-sky-200 font-semibold"
                          : "bg-black/40 hover:bg-black/60 border-white/10 text-stone-300"
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {/* Analog Radio Frequency Dial */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-mono text-stone-400">
                  <span className="uppercase tracking-wider">FM Lo-Fi Tuner</span>
                  <span className="text-cyan-300 truncate max-w-[175px]">{currentRadioStation.title}</span>
                </div>

                <div
                  ref={dialTrackRef}
                  onMouseDown={(e) => {
                    setIsDialDragging(true);
                    handleDialDrag(e);
                  }}
                  onMouseMove={(e) => {
                    if (isDialDragging) handleDialDrag(e);
                  }}
                  onMouseUp={() => setIsDialDragging(false)}
                  onMouseLeave={() => setIsDialDragging(false)}
                  onTouchStart={(e) => {
                    setIsDialDragging(true);
                    handleDialDrag(e);
                  }}
                  onTouchMove={(e) => {
                    if (isDialDragging) handleDialDrag(e);
                  }}
                  onTouchEnd={() => setIsDialDragging(false)}
                  className="relative w-full min-h-[44px] md:min-h-[38px] rounded-xl bg-black/50 border border-white/10 px-3 flex items-center justify-between cursor-ew-resize select-none shadow-inner"
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectStation((selectedFreqIdx - 1 + RADIO_FREQS.length) % RADIO_FREQS.length);
                    }}
                    aria-label="Previous FM station"
                    className="p-1.5 text-stone-300 hover:text-white cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <div className="flex items-center gap-2">
                    <Radio className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="text-xs font-mono font-bold text-amber-300 tracking-wider">
                      {dialValue.toFixed(1)} FM
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectStation((selectedFreqIdx + 1) % RADIO_FREQS.length);
                    }}
                    aria-label="Next FM station"
                    className="p-1.5 text-stone-300 hover:text-white cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
                  {RADIO_FREQS.map((st, idx) => {
                    const active = selectedFreqIdx === idx;
                    return (
                      <button
                        key={`pop-${st.freq}`}
                        type="button"
                        onClick={() => handleSelectStation(idx)}
                        className={`min-h-[44px] md:min-h-[34px] px-2.5 py-1 rounded-xl border text-[11px] font-mono transition-all cursor-pointer whitespace-nowrap shrink-0 active:scale-95 ${
                          active
                            ? "bg-amber-500/20 border-amber-400/50 text-amber-200 font-bold"
                            : "bg-black/40 hover:bg-black/60 border-white/10 text-stone-300"
                        }`}
                      >
                        {st.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Single Sleek Horizontal Control Row (h-12, flex-nowrap) */}
        <div className="h-12 max-w-full flex flex-nowrap items-center justify-between md:justify-center gap-1.5 md:gap-2 px-2 md:px-3 py-1.5 bg-black/50 backdrop-blur-md rounded-full border border-white/10 shadow-[0_14px_38px_rgba(0,0,0,0.82)] overflow-x-auto no-scrollbar">
          {/* Far-Left: Garden | Rainy City Mode Switcher */}
          <div className="md:hidden shrink-0">{mobileModeToggle}</div>
          <div className="hidden md:block shrink-0">{windowModeToggle}</div>

          {/* Time-of-Day Pills: Day | Dusk | Night */}
          <div className="flex flex-nowrap items-center gap-0.5 p-0.5 rounded-full bg-white/[0.04] border border-white/10 shrink-0">
            {(
              [
                { id: "daytime", label: "Day", Icon: Sun, activeCls: "bg-slate-200/20 border-slate-300/45 text-slate-100" },
                { id: "dusk", label: "Dusk", Icon: Sunset, activeCls: "bg-amber-500/25 border-amber-300/45 text-amber-100" },
                { id: "midnight", label: "Night", Icon: Moon, activeCls: "bg-indigo-500/25 border-indigo-300/45 text-indigo-100" },
              ] as const
            ).map(({ id, label, Icon, activeCls }) => (
              <button
                key={`time-${id}`}
                type="button"
                onClick={() => {
                  soundEngine.playMechanicalClick("soft");
                  setShowHint(false);
                  setTimeOfDay(id);
                }}
                aria-label={label}
                className={`min-h-[38px] md:min-h-0 md:h-8 px-2 md:px-2.5 py-1 rounded-full border text-[11px] font-medium transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap active:scale-95 ${
                  timeOfDay === id
                    ? `${activeCls} font-semibold shadow-sm`
                    : "bg-transparent hover:bg-white/[0.06] border-transparent text-stone-300 hover:text-white"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>

          {/* Compact Mist Slider + Refog (inline on md+, also accessible in mobile popover) */}
          <div className="hidden md:flex flex-nowrap items-center gap-1.5 bg-white/[0.04] border border-white/10 px-2.5 h-9 rounded-full shrink-0">
            <Droplets className="w-3.5 h-3.5 text-sky-300 shrink-0" />
            <span className="text-[10px] font-mono text-stone-300 uppercase">Mist</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={mistDensity}
              onChange={(e) => {
                setShowHint(false);
                setMistDensity(parseFloat(e.target.value));
              }}
              aria-label="Glass Mist Density"
              className="w-16 accent-sky-400 cursor-pointer h-1.5 bg-stone-700 rounded-lg"
            />
            <button
              type="button"
              onClick={() => {
                soundEngine.playMechanicalClick("crisp");
                const mCanvas = mistCanvasRef.current;
                if (mCanvas) {
                  const mCtx = mCanvas.getContext("2d");
                  if (mCtx) {
                    mCtx.clearRect(0, 0, mCanvas.width, mCanvas.height);
                    mCtx.fillStyle = "rgba(200, 212, 228, 0.94)";
                    mCtx.fillRect(0, 0, mCanvas.width, mCanvas.height);
                  }
                }
              }}
              className="px-2 h-6 rounded-full bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-[10px] font-mono text-sky-200 transition-all cursor-pointer flex items-center gap-1 whitespace-nowrap active:scale-95"
              title="Restore Glass Condensation"
            >
              <RotateCcw className="w-2.5 h-2.5" />
              <span>Refog</span>
            </button>
          </div>

          {/* Single Tuner & Wind Popover Button */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("soft");
              setShowHint(false);
              setMobileControlsOpen((prev) => !prev);
            }}
            aria-expanded={mobileControlsOpen}
            className={`min-h-[44px] md:min-h-0 md:h-9 px-2.5 md:px-3 rounded-full border text-[11px] font-medium flex items-center gap-1.5 shrink-0 transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
              mobileControlsOpen
                ? "bg-sky-500/25 border-sky-400/50 text-sky-100"
                : "bg-white/[0.06] hover:bg-white/[0.12] border-white/12 text-stone-200"
            }`}
          >
            <Sliders className="w-3.5 h-3.5 text-sky-300 shrink-0" />
            <span>Tuner &amp; Wind</span>
          </button>
        </div>
      </div>
    </div>
  );
}
