import React, { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Volume2,
  VolumeX,
  Sliders,
  Sparkles,
  Utensils,
  X,
} from "lucide-react";
import { soundEngine } from "../lib/soundEngine";

export interface GrandAquariumSanctuaryProps {
  onExitSubspace: () => void;
}

type LightingPreset = "abyssal-blue" | "warm-sanctuary" | "emerald-lagoon";

interface LightingPalette {
  id: LightingPreset;
  label: string;
  shortLabel: string;
  topBg: string;
  midBg: string;
  bottomBg: string;
  rayColor: string;
  waterlineHighlight: string;
  mossTint: string;
  rippleColor: string;
  pillAccent: string;
}

const LIGHTING_PRESETS: Record<LightingPreset, LightingPalette> = {
  "abyssal-blue": {
    id: "abyssal-blue",
    label: "Abyssal Blue",
    shortLabel: "Abyssal",
    topBg: "#0B1F26",
    midBg: "#112E3A",
    bottomBg: "#06131A",
    rayColor: "rgba(56, 189, 248, 0.14)",
    waterlineHighlight: "rgba(186, 230, 253, 0.42)",
    mossTint: "#16A34A",
    rippleColor: "125, 211, 252",
    pillAccent: "bg-sky-500/20 border-sky-400/50 text-sky-200",
  },
  "warm-sanctuary": {
    id: "warm-sanctuary",
    label: "Warm Sanctuary",
    shortLabel: "Warm",
    topBg: "#152B29",
    midBg: "#1A3834",
    bottomBg: "#091816",
    rayColor: "rgba(253, 224, 138, 0.15)",
    waterlineHighlight: "rgba(254, 240, 199, 0.44)",
    mossTint: "#22C55E",
    rippleColor: "253, 224, 138",
    pillAccent: "bg-amber-500/20 border-amber-400/50 text-amber-200",
  },
  "emerald-lagoon": {
    id: "emerald-lagoon",
    label: "Emerald Lagoon",
    shortLabel: "Emerald",
    topBg: "#0B1F26",
    midBg: "#13333A",
    bottomBg: "#07181D",
    rayColor: "rgba(45, 212, 191, 0.16)",
    waterlineHighlight: "rgba(167, 243, 208, 0.45)",
    mossTint: "#22C55E",
    rippleColor: "110, 231, 183",
    pillAccent: "bg-emerald-500/20 border-emerald-400/50 text-emerald-200",
  },
};

interface KoiFish {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  baseSpeed: number;
  scale: number;
  swimPhase: number;
  wanderTimer: number;
  wanderTargetAngle: number;
  breathTimer: number;
  variant: 0 | 1 | 2; // 0: Kohaku coral-on-pearl, 1: Pearl-tancho, 2: Coral-amber
  spotSeed: number;
}

interface BubbleSlot {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  radius: number;
  wobblePhase: number;
  wobbleAmp: number;
  alpha: number;
}

interface RippleSlot {
  active: boolean;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  attractTimer: number;
}

interface PelletSlot {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  vx: number;
  radius: number;
  alpha: number;
  settled: boolean;
  life: number;
}

interface FloraStem {
  x: number;
  baseY: number;
  height: number;
  width: number;
  phase: number;
  speed: number;
  kind: "sword" | "stem";
  color: string;
  highlight: string;
}

const MAX_FISH = 18;
const MAX_BUBBLES = 120;
const MAX_RIPPLES = 16;
const MAX_PELLETS = 32;

function getMossContourY(t: number, bedTopY: number): number {
  return (
    bedTopY -
    6 +
    Math.sin(t * Math.PI * 3.4) * 10 +
    Math.cos(t * Math.PI * 7.2) * 5
  );
}

function normalizeAngle(a: number): number {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function lerpAngle(current: number, target: number, t: number): number {
  const diff = normalizeAngle(target - current);
  return current + diff * t;
}

export default function GrandAquariumSanctuary({
  onExitSubspace,
}: GrandAquariumSanctuaryProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgCacheRef = useRef<HTMLCanvasElement | null>(null);

  const [lighting, setLighting] = useState<LightingPreset>("emerald-lagoon");
  const [fishCount, setFishCount] = useState<number>(6);
  const [soundMuted, setSoundMuted] = useState<boolean>(false);
  const [mobileControlsOpen, setMobileControlsOpen] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(true);

  // Refs synced to RAF loop without restarting it
  const lightingRef = useRef<LightingPreset>(lighting);
  lightingRef.current = lighting;

  const fishCountRef = useRef<number>(fishCount);
  fishCountRef.current = fishCount;

  const soundMutedRef = useRef<boolean>(soundMuted);
  soundMutedRef.current = soundMuted;

  const lastChimeTimeRef = useRef<number>(0);
  const sizeRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 960,
    height: 600,
    dpr: 1,
  });

  // Pre-allocated fixed-size object pools (Zero GC allocations in RAF)
  const fishPoolRef = useRef<KoiFish[]>(
    Array.from({ length: MAX_FISH }, (_, idx) => {
      const goingRight = idx % 2 === 0;
      const startAngle = goingRight ? (Math.random() - 0.5) * 0.45 : Math.PI + (Math.random() - 0.5) * 0.45;
      return {
        x: 100 + (idx % 6) * 120,
        y: 120 + (idx % 3) * 110,
        vx: Math.cos(startAngle) * 32,
        vy: Math.sin(startAngle) * 32,
        angle: startAngle,
        baseSpeed: 26 + (idx % 5) * 4.2,
        scale: 0.78 + (idx % 4) * 0.14,
        swimPhase: idx * 1.15,
        wanderTimer: 2 + (idx % 4) * 1.1,
        wanderTargetAngle: startAngle,
        breathTimer: 1.5 + (idx % 6) * 0.9,
        variant: (idx % 3) as 0 | 1 | 2,
        spotSeed: (idx * 37) % 100,
      };
    })
  );

  const bubblePoolRef = useRef<BubbleSlot[]>(
    Array.from({ length: MAX_BUBBLES }, () => ({
      active: false,
      x: 0,
      y: 0,
      vy: 0,
      radius: 2,
      wobblePhase: 0,
      wobbleAmp: 0.5,
      alpha: 0.5,
    }))
  );

  const ripplePoolRef = useRef<RippleSlot[]>(
    Array.from({ length: MAX_RIPPLES }, () => ({
      active: false,
      x: 0,
      y: 0,
      radius: 4,
      maxRadius: 110,
      alpha: 0,
      attractTimer: 0,
    }))
  );

  const pelletPoolRef = useRef<PelletSlot[]>(
    Array.from({ length: MAX_PELLETS }, () => ({
      active: false,
      x: 0,
      y: 0,
      vy: 0,
      vx: 0,
      radius: 3,
      alpha: 1,
      settled: false,
      life: 0,
    }))
  );

  const floraPoolRef = useRef<FloraStem[]>([]);
  const aeratorSpawnTimerRef = useRef<number>(0);
  const rafIdRef = useRef<number | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setShowHint(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  // Safe, throttled water-droplet chime (never suspends/recreates/re-routes audio decks)
  const playDropletSafe = useCallback((pitchScale = 1.0) => {
    if (soundMutedRef.current) return;
    const now = performance.now();
    if (now - lastChimeTimeRef.current < 350) return;
    lastChimeTimeRef.current = now;
    soundEngine.playAquariumDroplet(pitchScale);
  }, []);

  // Spawn helpers writing into pre-allocated pools
  const spawnBubble = (
    x: number,
    y: number,
    radius: number,
    vy: number,
    alpha: number,
    wobbleAmp: number
  ) => {
    const pool = bubblePoolRef.current;
    for (let i = 0; i < MAX_BUBBLES; i++) {
      if (!pool[i].active) {
        const b = pool[i];
        b.active = true;
        b.x = x;
        b.y = y;
        b.vy = vy;
        b.radius = radius;
        b.wobblePhase = Math.random() * Math.PI * 2;
        b.wobbleAmp = wobbleAmp;
        b.alpha = alpha;
        return;
      }
    }
  };

  const spawnRipple = useCallback((x: number, y: number, maxRadius = 125) => {
    const pool = ripplePoolRef.current;
    for (let i = 0; i < MAX_RIPPLES; i++) {
      if (!pool[i].active) {
        const r = pool[i];
        r.active = true;
        r.x = x;
        r.y = y;
        r.radius = 6;
        r.maxRadius = maxRadius;
        r.alpha = 0.85;
        r.attractTimer = 4.2;
        return;
      }
    }
    // Overwrite oldest slot if full
    pool[0].active = true;
    pool[0].x = x;
    pool[0].y = y;
    pool[0].radius = 6;
    pool[0].maxRadius = maxRadius;
    pool[0].alpha = 0.85;
    pool[0].attractTimer = 4.2;
  }, []);

  const spawnFoodCluster = useCallback((originX?: number, originY?: number) => {
    const { width, height } = sizeRef.current;
    const tankLeft = Math.max(12, width * 0.025);
    const tankRight = width - tankLeft;
    const waterlineY = Math.max(44, height * 0.085);

    const centerX =
      originX !== undefined
        ? Math.max(tankLeft + 24, Math.min(tankRight - 24, originX))
        : width * (0.28 + Math.random() * 0.44);
    const startY = originY !== undefined ? Math.max(waterlineY + 6, originY) : waterlineY + 8;

    const count = originX !== undefined ? 3 : 5;
    const pool = pelletPoolRef.current;
    let spawned = 0;

    for (let i = 0; i < MAX_PELLETS && spawned < count; i++) {
      if (!pool[i].active) {
        const p = pool[i];
        p.active = true;
        p.x = centerX + (Math.random() - 0.5) * 44;
        p.y = startY + Math.random() * 8;
        p.vx = (Math.random() - 0.5) * 9;
        p.vy = 22 + Math.random() * 14;
        p.radius = 2.6 + Math.random() * 1.3;
        p.alpha = 1;
        p.settled = false;
        p.life = 0;
        spawned++;
      }
    }
    spawnRipple(centerX, startY + 6, 85);
    playDropletSafe(1.12);
  }, [playDropletSafe, spawnRipple]);

  // Build static cached aquascape background offscreen canvas
  const buildCachedBackdrop = useCallback(
    (width: number, height: number, dpr: number, presetId: LightingPreset) => {
      const palette = LIGHTING_PRESETS[presetId];
      const offscreen = document.createElement("canvas");
      offscreen.width = Math.max(1, Math.floor(width * dpr));
      offscreen.height = Math.max(1, Math.floor(height * dpr));
      const octx = offscreen.getContext("2d");
      if (!octx) return;

      octx.save();
      octx.scale(dpr, dpr);

      const framePadX = Math.max(8, Math.min(22, width * 0.022));
      const framePadTop = Math.max(8, Math.min(20, height * 0.024));
      const framePadBot = Math.max(10, Math.min(24, height * 0.03));
      const tankW = width - framePadX * 2;
      const tankH = height - framePadTop - framePadBot;
      const waterlineY = framePadTop + Math.max(28, height * 0.065);
      const bedTopY = height - framePadBot - Math.max(48, height * 0.13);

      // 1. Monumental Public-Aquarium Observation Hall Outer Frame
      octx.fillStyle = "#040609";
      octx.fillRect(0, 0, width, height);

      // Recessed gallery wall frame bevel
      const hallGrad = octx.createLinearGradient(0, 0, 0, height);
      hallGrad.addColorStop(0, "#0A0E15");
      hallGrad.addColorStop(0.5, "#05070B");
      hallGrad.addColorStop(1, "#020305");
      octx.fillStyle = hallGrad;
      octx.fillRect(0, 0, width, height);

      // Tank interior clip
      octx.save();
      octx.beginPath();
      octx.roundRect(framePadX, framePadTop, tankW, tankH, 18);
      octx.clip();

      // 2. Cozy Emerald-Teal Atmospheric Water Depth Gradient (#0B1F26 -> #13333A)
      const waterGrad = octx.createLinearGradient(0, framePadTop, 0, height - framePadBot);
      waterGrad.addColorStop(0, "#08171D");
      waterGrad.addColorStop(0.12, palette.topBg);
      waterGrad.addColorStop(0.56, palette.midBg);
      waterGrad.addColorStop(1, palette.bottomBg);
      octx.fillStyle = waterGrad;
      octx.fillRect(framePadX, framePadTop, tankW, tankH);

      // Soft warm-teal midwater ambient bloom
      const ambientBloom = octx.createRadialGradient(
        framePadX + tankW * 0.5,
        waterlineY + tankH * 0.25,
        10,
        framePadX + tankW * 0.5,
        waterlineY + tankH * 0.32,
        tankW * 0.58
      );
      ambientBloom.addColorStop(0, "rgba(45, 212, 191, 0.12)");
      ambientBloom.addColorStop(0.55, "rgba(22, 163, 74, 0.05)");
      ambientBloom.addColorStop(1, "rgba(0, 0, 0, 0)");
      octx.fillStyle = ambientBloom;
      octx.fillRect(framePadX, framePadTop, tankW, tankH);

      // Overhead dark canopy shadow above waterline
      const canopyGrad = octx.createLinearGradient(0, framePadTop, 0, waterlineY + 14);
      canopyGrad.addColorStop(0, "rgba(3, 8, 12, 0.88)");
      canopyGrad.addColorStop(0.75, "rgba(8, 22, 27, 0.45)");
      canopyGrad.addColorStop(1, "rgba(8, 22, 27, 0)");
      octx.fillStyle = canopyGrad;
      octx.fillRect(framePadX, framePadTop, tankW, waterlineY - framePadTop + 16);

      // 3. Soft Overlapping Teal-Emerald Volumetric Light Shafts
      const beamSpecs = [
        { xRatio: 0.15, topW: 0.08, botW: 0.22, skew: 0.03, alpha: 0.9 },
        { xRatio: 0.31, topW: 0.1, botW: 0.27, skew: 0.02, alpha: 1.0 },
        { xRatio: 0.5, topW: 0.15, botW: 0.38, skew: 0.0, alpha: 1.15 },
        { xRatio: 0.68, topW: 0.1, botW: 0.26, skew: -0.02, alpha: 0.95 },
        { xRatio: 0.85, topW: 0.08, botW: 0.21, skew: -0.03, alpha: 0.85 },
      ];
      beamSpecs.forEach((b) => {
        const topCx = framePadX + tankW * b.xRatio;
        const botCx = framePadX + tankW * (b.xRatio + b.skew);
        const halfTop = (tankW * b.topW) / 2;
        const halfBot = (tankW * b.botW) / 2;

        const rayGrad = octx.createLinearGradient(0, waterlineY - 4, 0, bedTopY + 14);
        rayGrad.addColorStop(0, palette.rayColor);
        rayGrad.addColorStop(0.45, "rgba(74, 222, 128, 0.06)");
        rayGrad.addColorStop(0.85, "rgba(45, 212, 191, 0.02)");
        rayGrad.addColorStop(1, "rgba(0, 0, 0, 0)");

        octx.save();
        octx.globalAlpha = b.alpha;
        octx.fillStyle = rayGrad;
        octx.beginPath();
        octx.moveTo(topCx - halfTop, waterlineY - 4);
        octx.lineTo(topCx + halfTop, waterlineY - 4);
        octx.lineTo(botCx + halfBot, bedTopY + 14);
        octx.lineTo(botCx - halfBot, bedTopY + 14);
        octx.closePath();
        octx.fill();
        octx.restore();
      });

      // 4. 6 Full-Height Clean Textured Bark Pillars (#291D18 -> #3E2C23) with Soft Ambient Water Shading
      const tankBottomY = framePadTop + tankH + 4;
      const drawFullHeightBarkPillar = (
        xRatio: number,
        widthScale: number,
        swayOffset: number,
        isBackground: boolean,
        seed: number
      ) => {
        const baseX = framePadX + tankW * xRatio;
        const topX = baseX + swayOffset;
        const baseW = Math.max(26, Math.min(72, tankW * widthScale));
        const topW = baseW * 0.78;
        const topY = framePadTop - 2;
        const botY = tankBottomY;

        // Cylindrical 3D bark shading (#291D18 -> #3E2C23)
        const barkGrad = octx.createLinearGradient(baseX - baseW * 0.6, 0, baseX + baseW * 0.6, 0);
        if (isBackground) {
          barkGrad.addColorStop(0, "#17110E");
          barkGrad.addColorStop(0.45, "#261B16");
          barkGrad.addColorStop(0.8, "#1F1612");
          barkGrad.addColorStop(1, "#110C09");
        } else {
          barkGrad.addColorStop(0, "#1E1511");
          barkGrad.addColorStop(0.35, "#3E2C23");
          barkGrad.addColorStop(0.68, "#291D18");
          barkGrad.addColorStop(1, "#150E0B");
        }

        octx.fillStyle = barkGrad;
        octx.beginPath();
        octx.moveTo(baseX - baseW * 0.66, botY);
        octx.bezierCurveTo(
          baseX - baseW * 0.5,
          botY - tankH * 0.34,
          topX - topW * 0.56,
          topY + tankH * 0.35,
          topX - topW * 0.5,
          topY
        );
        octx.lineTo(topX + topW * 0.5, topY);
        octx.bezierCurveTo(
          topX + topW * 0.54,
          topY + tankH * 0.34,
          baseX + baseW * 0.48,
          botY - tankH * 0.35,
          baseX + baseW * 0.64,
          botY
        );
        octx.closePath();
        octx.fill();

        // Rich vertical bark grain fissure lines & subtle warm ridges
        const grainCount = isBackground ? 5 : 7;
        for (let g = 0; g < grainCount; g++) {
          const gFrac = (g / (grainCount - 1)) * 2 - 1;
          const bx = baseX + gFrac * baseW * 0.4;
          const tx = topX + gFrac * topW * 0.38;
          octx.strokeStyle =
            g % 2 === 0 ? "rgba(10, 7, 5, 0.66)" : "rgba(148, 110, 84, 0.2)";
          octx.lineWidth = g % 2 === 0 ? 1.65 : 0.95;
          octx.beginPath();
          octx.moveTo(bx, botY - 12);
          octx.bezierCurveTo(
            bx + Math.sin(seed + g) * 6,
            botY - tankH * 0.36,
            tx - Math.cos(seed + g) * 5,
            topY + tankH * 0.35,
            tx,
            topY + 4
          );
          octx.stroke();
        }

        // Soft ambient underwater depth shading over trunk (subtle teal-canopy tint near top & moss shadow at base)
        const trunkWash = octx.createLinearGradient(0, topY, 0, botY);
        trunkWash.addColorStop(0, "rgba(11, 31, 38, 0.36)");
        trunkWash.addColorStop(0.28, "rgba(19, 51, 58, 0.06)");
        trunkWash.addColorStop(0.75, "rgba(15, 81, 50, 0.14)");
        trunkWash.addColorStop(1, "rgba(9, 44, 28, 0.55)");
        octx.fillStyle = trunkWash;
        octx.beginPath();
        octx.moveTo(baseX - baseW * 0.66, botY);
        octx.bezierCurveTo(
          baseX - baseW * 0.5,
          botY - tankH * 0.34,
          topX - topW * 0.56,
          topY + tankH * 0.35,
          topX - topW * 0.5,
          topY
        );
        octx.lineTo(topX + topW * 0.5, topY);
        octx.bezierCurveTo(
          topX + topW * 0.54,
          topY + tankH * 0.34,
          baseX + baseW * 0.48,
          botY - tankH * 0.35,
          baseX + baseW * 0.64,
          botY
        );
        octx.closePath();
        octx.fill();
      };

      // Back-layer atmospheric trunks
      drawFullHeightBarkPillar(0.24, 0.042, -8, true, 2);
      drawFullHeightBarkPillar(0.75, 0.044, 9, true, 5);
      // Foreground monumental trunks
      drawFullHeightBarkPillar(0.07, 0.068, 6, false, 1);
      drawFullHeightBarkPillar(0.36, 0.056, -6, false, 3);
      drawFullHeightBarkPillar(0.64, 0.058, 7, false, 4);
      drawFullHeightBarkPillar(0.92, 0.068, -7, false, 6);

      // 5. Seamless Full-Floor Plush Emerald Moss Carpet (#0F5132 -> #15803D -> #22C55E -> #4ADE80)
      const carpetSteps = 44;

      // Back secondary undulating moss ridge for meadow depth
      octx.beginPath();
      octx.moveTo(framePadX, tankBottomY);
      for (let i = 0; i <= carpetSteps; i++) {
        const t = i / carpetSteps;
        const backY =
          getMossContourY(t, bedTopY) - 9 + Math.cos(t * Math.PI * 5.1) * 5;
        octx.lineTo(framePadX + tankW * t, backY);
      }
      octx.lineTo(framePadX + tankW, tankBottomY);
      octx.closePath();

      const backMeadowGrad = octx.createLinearGradient(0, bedTopY - 26, 0, tankBottomY);
      backMeadowGrad.addColorStop(0, "#15803D");
      backMeadowGrad.addColorStop(0.55, "#0F5132");
      backMeadowGrad.addColorStop(1, "#082D1C");
      octx.fillStyle = backMeadowGrad;
      octx.fill();

      // Main continuous plush emerald meadow extending seamlessly to the very bottom border
      octx.beginPath();
      octx.moveTo(framePadX, tankBottomY);
      for (let i = 0; i <= carpetSteps; i++) {
        const t = i / carpetSteps;
        octx.lineTo(framePadX + tankW * t, getMossContourY(t, bedTopY));
      }
      octx.lineTo(framePadX + tankW, tankBottomY);
      octx.closePath();

      const mossMeadowGrad = octx.createLinearGradient(0, bedTopY - 22, 0, tankBottomY);
      mossMeadowGrad.addColorStop(0, "#22C55E");
      mossMeadowGrad.addColorStop(0.24, "#16A34A");
      mossMeadowGrad.addColorStop(0.58, "#15803D");
      mossMeadowGrad.addColorStop(0.86, "#0F5132");
      mossMeadowGrad.addColorStop(1, "#0A3823");
      octx.fillStyle = mossMeadowGrad;
      octx.fill();

      // Multi-tiered overlapping velvety moss mounds spanning from the top ridge down to the bottom border
      const floorDepth = Math.max(48, tankBottomY - bedTopY);
      const tierCount = 4;
      for (let tier = 0; tier < tierCount; tier++) {
        const tierFrac = tier / (tierCount - 1);
        const moundCount = Math.ceil(tankW / (26 - tier * 2)) + 3;
        for (let i = 0; i < moundCount; i++) {
          const t = (i + (tier % 2) * 0.5) / Math.max(1, moundCount - 1);
          const clampedT = Math.max(0, Math.min(1, t));
          const mx = framePadX + clampedT * tankW;
          const ridgeY = getMossContourY(clampedT, bedTopY);
          const my = ridgeY + 5 + tierFrac * (floorDepth * 0.78) + ((i + tier) % 3) * 3;
          const mrx = 22 + ((i + tier) % 4) * 7 + tier * 3;
          const mry = 13 + ((i + tier) % 3) * 4 + tier * 2;

          const moundGrad = octx.createRadialGradient(mx, my - mry * 0.42, 2, mx, my, mrx);
          if (tier === 0) {
            moundGrad.addColorStop(0, "#4ADE80");
            moundGrad.addColorStop(0.42, "#22C55E");
            moundGrad.addColorStop(0.82, "#15803D");
            moundGrad.addColorStop(1, "rgba(15, 81, 50, 0)");
          } else if (tier === 1) {
            moundGrad.addColorStop(0, "#22C55E");
            moundGrad.addColorStop(0.5, "#15803D");
            moundGrad.addColorStop(0.88, "#0F5132");
            moundGrad.addColorStop(1, "rgba(10, 56, 35, 0)");
          } else {
            moundGrad.addColorStop(0, "#16A34A");
            moundGrad.addColorStop(0.52, "#0F5132");
            moundGrad.addColorStop(1, "rgba(8, 45, 28, 0)");
          }

          octx.fillStyle = moundGrad;
          octx.beginPath();
          octx.ellipse(mx, my, mrx, mry, 0, 0, Math.PI * 2);
          octx.fill();
        }
      }

      // Soft bright-moss rim sheen tracing the top meadow contour
      octx.strokeStyle = "rgba(74, 222, 128, 0.34)";
      octx.lineWidth = 2.0;
      octx.beginPath();
      for (let i = 0; i <= carpetSteps; i++) {
        const t = i / carpetSteps;
        const cx = framePadX + tankW * t;
        const cy = getMossContourY(t, bedTopY) + 1;
        if (i === 0) octx.moveTo(cx, cy);
        else octx.lineTo(cx, cy);
      }
      octx.stroke();

      octx.restore(); // end tank clip

      // 7. Crisp Glass Tank Border & Subtle Architectural Edge Highlight
      octx.strokeStyle = "rgba(255, 255, 255, 0.16)";
      octx.lineWidth = 1.5;
      octx.beginPath();
      octx.roundRect(framePadX, framePadTop, tankW, tankH, 18);
      octx.stroke();

      octx.restore();
      bgCacheRef.current = offscreen;

      // Seed 5 wide lush Amazon sword rosettes + tall swaying green Rotala/Bacopa paired-leaf stems
      const stems: FloraStem[] = [];

      // 5 Wide Fan-Shaped Amazon Sword Rosettes anchored across the moss carpet
      const swordRatios = [0.13, 0.30, 0.50, 0.70, 0.86];
      swordRatios.forEach((ratio, idx) => {
        const fx = framePadX + tankW * ratio;
        const fy = getMossContourY(ratio, bedTopY) + 10;
        stems.push({
          x: fx,
          baseY: fy,
          height: tankH * (0.24 + (idx % 2) * 0.055),
          width: Math.max(12, Math.min(18, tankW * 0.017)),
          phase: idx * 1.1,
          speed: 0.65 + (idx % 3) * 0.12,
          kind: "sword",
          color: "#15803D",
          highlight: "#22C55E",
        });
      });

      // Tall & mid-height swaying green Rotala/Bacopa paired-leaf stems (no stray red sticks)
      const stemRatios = [
        0.04, 0.09, 0.18, 0.22, 0.27, 0.33, 0.40, 0.44, 0.56, 0.61, 0.67, 0.74, 0.79, 0.83, 0.90, 0.95,
      ];
      const stemCount = width < 768 ? 12 : stemRatios.length;
      for (let i = 0; i < stemCount; i++) {
        const ratio = stemRatios[Math.floor((i / stemCount) * stemRatios.length)];
        const fx = framePadX + tankW * ratio;
        const fy = getMossContourY(ratio, bedTopY) + 9;
        const isTallStem = i % 3 !== 0;

        stems.push({
          x: fx,
          baseY: fy,
          height: isTallStem
            ? tankH * (0.34 + (i % 4) * 0.068)
            : tankH * (0.22 + (i % 3) * 0.045),
          width: isTallStem ? 6.5 : 5.2,
          phase: i * 0.68,
          speed: 0.75 + (i % 4) * 0.14,
          kind: "stem",
          color: i % 2 === 0 ? "#16A34A" : "#15803D",
          highlight: i % 2 === 0 ? "#4ADE80" : "#22C55E",
        });
      }

      floraPoolRef.current = stems;
    },
    []
  );

  // Rebuild cached backdrop when lighting changes (smooth swap, zero black frame)
  useEffect(() => {
    const { width, height, dpr } = sizeRef.current;
    if (width > 0 && height > 0) {
      buildCachedBackdrop(width, height, dpr, lighting);
    }
  }, [lighting, buildCachedBackdrop]);

  // Setup ResizeObserver & initial fish placement
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let initialized = false;
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;

    const applySize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const prev = sizeRef.current;
      const widthChanged = Math.abs(rect.width - prev.width) > 2;
      const heightChanged = Math.abs(rect.height - prev.height) > 2;
      if (initialized && !widthChanged && !heightChanged) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      sizeRef.current = { width: rect.width, height: rect.height, dpr };

      buildCachedBackdrop(rect.width, rect.height, dpr, lightingRef.current);

      if (!initialized) {
        initialized = true;
        // Evenly distribute pre-allocated fish inside tank bounds
        const pool = fishPoolRef.current;
        for (let i = 0; i < MAX_FISH; i++) {
          const col = (i % 6) / 5;
          const row = Math.floor(i / 6) / 3;
          pool[i].x = rect.width * (0.14 + col * 0.72);
          pool[i].y = rect.height * (0.24 + row * 0.44);
        }
      }
    };

    applySize();

    const observer = new ResizeObserver(() => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(applySize, 90);
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      if (resizeTimer) clearTimeout(resizeTimer);
    };
  }, [buildCachedBackdrop]);

  // Draw graceful side-profile pearl-and-coral Koi
  const drawKoi = (ctx: CanvasRenderingContext2D, fish: KoiFish) => {
    const { x, y, angle, scale, swimPhase, variant } = fish;
    const tailSwing = Math.sin(swimPhase) * 6.5;
    const finSwing = Math.cos(swimPhase * 0.9) * 0.28;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    // Keep dorsal side upright even when swimming left
    const flipped = Math.cos(angle) < 0;
    if (flipped) {
      ctx.scale(1, -1);
    }
    ctx.scale(scale, scale);

    // 1. Pectoral fins (soft translucent pearl)
    ctx.fillStyle = "rgba(255, 250, 245, 0.55)";
    ctx.save();
    ctx.translate(4, 5);
    ctx.rotate(0.45 + finSwing);
    ctx.beginPath();
    ctx.ellipse(0, 6, 4.5, 9, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(4, -5);
    ctx.rotate(-0.45 - finSwing);
    ctx.beginPath();
    ctx.ellipse(0, -6, 4.5, 9, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2. Flowing undulating crescent caudal (tail) fin
    ctx.fillStyle = variant === 2 ? "rgba(251, 146, 60, 0.72)" : "rgba(255, 247, 242, 0.78)";
    ctx.beginPath();
    ctx.moveTo(-22, tailSwing * 0.45);
    ctx.quadraticCurveTo(-31, tailSwing - 11, -37, tailSwing - 8);
    ctx.quadraticCurveTo(-30, tailSwing, -37, tailSwing + 8);
    ctx.quadraticCurveTo(-31, tailSwing + 11, -22, tailSwing * 0.45);
    ctx.closePath();
    ctx.fill();

    // 3. Organic streamlined Koi body
    const bodyGrad = ctx.createLinearGradient(-22, -9, 20, 9);
    if (variant === 2) {
      bodyGrad.addColorStop(0, "#FFF7ED");
      bodyGrad.addColorStop(0.45, "#FDBA74");
      bodyGrad.addColorStop(1, "#FB923C");
    } else {
      bodyGrad.addColorStop(0, "#F1F5F9");
      bodyGrad.addColorStop(0.5, "#FFFDFB");
      bodyGrad.addColorStop(1, "#FFE4E6");
    }

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(21, 0); // nose
    ctx.bezierCurveTo(17, -9, 3, -10.5, -10, -5.5 + tailSwing * 0.15);
    ctx.quadraticCurveTo(-18, -2.5 + tailSwing * 0.35, -23, tailSwing * 0.45);
    ctx.quadraticCurveTo(-18, 2.5 + tailSwing * 0.35, -10, 5.5 + tailSwing * 0.15);
    ctx.bezierCurveTo(3, 10.5, 17, 9, 21, 0);
    ctx.closePath();
    ctx.fill();

    // 4. Coral-Red Kohaku / Tancho markings
    ctx.fillStyle = variant === 2 ? "#EA580C" : "#F43F5E";
    if (variant === 0) {
      // Classic Kohaku dual coral patches
      ctx.beginPath();
      ctx.ellipse(5, -2.5, 7.5, 4.5, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-9, -1 + tailSwing * 0.12, 5.2, 3.2, 0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (variant === 1) {
      // Tancho crown spot + subtle shoulder flare
      ctx.beginPath();
      ctx.arc(12.5, -1.5, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(251, 113, 133, 0.72)";
      ctx.beginPath();
      ctx.ellipse(-4, -2.5, 5.5, 3, 0.1, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Pearl-gold dorsal saddle
      ctx.beginPath();
      ctx.ellipse(3, -2, 8.5, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Dorsal fin ridge shimmer
    ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(6, -1.5);
    ctx.quadraticCurveTo(-4, -3.5 + tailSwing * 0.08, -14, -1 + tailSwing * 0.15);
    ctx.stroke();

    // 6. Crisp dark eye
    ctx.fillStyle = "#0F172A";
    ctx.beginPath();
    ctx.arc(14.5, -2.8, 1.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.beginPath();
    ctx.arc(15.0, -3.2, 0.55, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  // Main 60fps Zero-Allocation Animation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let lastTime = performance.now();
    let isPaused = document.hidden;

    const renderFrame = (now: number) => {
      if (isPaused) {
        rafIdRef.current = null;
        return;
      }

      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));
      const timeSec = now / 1000;

      const { width, height, dpr } = sizeRef.current;
      const palette = LIGHTING_PRESETS[lightingRef.current];
      const framePadX = Math.max(8, Math.min(22, width * 0.022));
      const framePadTop = Math.max(8, Math.min(20, height * 0.024));
      const framePadBot = Math.max(10, Math.min(24, height * 0.03));
      const tankW = width - framePadX * 2;
      const tankH = height - framePadTop - framePadBot;
      const waterlineY = framePadTop + Math.max(28, height * 0.065);
      const bedTopY = height - framePadBot - Math.max(48, height * 0.13);

      // 1. Stamp Cached Static Aquascape Backdrop in 1 fast call
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (bgCacheRef.current) {
        ctx.drawImage(bgCacheRef.current, 0, 0, canvas.width, canvas.height);
      } else {
        ctx.fillStyle = "#040810";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.scale(dpr, dpr);

      // Clip dynamic water contents cleanly inside tank glass frame
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(framePadX, framePadTop, tankW, tankH, 18);
      ctx.clip();

      // 2. Shimmering Top Waterline Surface Wave
      ctx.strokeStyle = palette.waterlineHighlight;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      const wavePts = 24;
      for (let i = 0; i <= wavePts; i++) {
        const wx = framePadX + (i / wavePts) * tankW;
        const wy =
          waterlineY +
          Math.sin(timeSec * 1.4 + i * 0.55) * 2.2 +
          Math.cos(timeSec * 0.9 - i * 0.35) * 1.2;
        if (i === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();

      // 3. Wide Multi-Bladed Amazon Sword Rosettes & Tall Rotala/Bacopa Stems
      const flora = floraPoolRef.current;
      for (let i = 0; i < flora.length; i++) {
        const f = flora[i];
        const sway = Math.sin(timeSec * f.speed + f.phase) * (f.kind === "stem" ? 12 : 7);
        const topX = f.x + sway;
        const topY = f.baseY - f.height;
        const ctrlX = f.x + sway * 0.38;
        const ctrlY = f.baseY - f.height * 0.52;

        if (f.kind === "sword") {
          // Fan-shaped 7-blade Amazon sword rosette with broad pointed emerald leaves
          for (let blade = -3; blade <= 3; blade++) {
            const spreadRatio = blade / 3; // -1 .. 1
            const fanAngle = spreadRatio * 0.68 + sway * 0.0045;
            const bladeLen = f.height * (1 - Math.abs(spreadRatio) * 0.28);
            const tipX = f.x + Math.sin(fanAngle) * bladeLen + sway * (0.35 + Math.abs(spreadRatio) * 0.15);
            const tipY = f.baseY - Math.cos(fanAngle) * bladeLen;
            const midX = (f.x + tipX) * 0.5;
            const midY = (f.baseY + tipY) * 0.5;
            const perpX = -(tipY - f.baseY) / Math.max(1, bladeLen);
            const perpY = (tipX - f.x) / Math.max(1, bladeLen);
            const bladeHalfW = f.width * (0.95 - Math.abs(spreadRatio) * 0.22);

            ctx.fillStyle = Math.abs(blade) <= 1 ? f.highlight : f.color;
            ctx.beginPath();
            ctx.moveTo(f.x, f.baseY + 2);
            ctx.quadraticCurveTo(
              midX + perpX * bladeHalfW,
              midY + perpY * bladeHalfW,
              tipX,
              tipY
            );
            ctx.quadraticCurveTo(
              midX - perpX * bladeHalfW,
              midY - perpY * bladeHalfW,
              f.x,
              f.baseY + 2
            );
            ctx.closePath();
            ctx.fill();

            // Subtle central leaf rib highlight
            ctx.strokeStyle = "rgba(134, 239, 172, 0.35)";
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(f.x, f.baseY);
            ctx.quadraticCurveTo(midX, midY, tipX, tipY);
            ctx.stroke();
          }
        } else {
          // Tall Rotala/Bacopa stem with paired opposite oval leaves reaching toward the light
          ctx.strokeStyle = f.color;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(f.x, f.baseY);
          ctx.quadraticCurveTo(ctrlX, ctrlY, topX, topY);
          ctx.stroke();

          ctx.fillStyle = f.highlight;
          const nodeCount = 6;
          for (let n = 1; n <= nodeCount; n++) {
            const u = n / (nodeCount + 0.6);
            const inv = 1 - u;
            const nx = inv * inv * f.x + 2 * inv * u * ctrlX + u * u * topX;
            const ny = inv * inv * f.baseY + 2 * inv * u * ctrlY + u * u * topY;
            const leafScale = 1 - u * 0.25;
            // Left & right paired oval leaves
            ctx.beginPath();
            ctx.ellipse(nx - 5.5 * leafScale, ny, 6.0 * leafScale, 2.7 * leafScale, -0.45, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(nx + 5.5 * leafScale, ny, 6.0 * leafScale, 2.7 * leafScale, 0.45, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 4. Aerator Bubble Streams (tucked near left & right bark pillars)
      aeratorSpawnTimerRef.current += dt;
      if (aeratorSpawnTimerRef.current >= 0.11) {
        aeratorSpawnTimerRef.current = 0;
        const leftStoneX = framePadX + tankW * 0.22 + (Math.random() - 0.5) * 10;
        const rightStoneX = framePadX + tankW * 0.78 + (Math.random() - 0.5) * 10;
        spawnBubble(leftStoneX, bedTopY + 6, 1.5 + Math.random() * 2.1, -(36 + Math.random() * 24), 0.58, 0.7);
        if (Math.random() > 0.35) {
          spawnBubble(rightStoneX, bedTopY + 8, 1.4 + Math.random() * 1.9, -(34 + Math.random() * 22), 0.52, 0.65);
        }
      }

      // 5. Update & Draw Active Tap Ripples
      const ripples = ripplePoolRef.current;
      for (let i = 0; i < MAX_RIPPLES; i++) {
        const r = ripples[i];
        if (!r.active) continue;
        r.radius += dt * 62;
        r.attractTimer = Math.max(0, r.attractTimer - dt);
        r.alpha = Math.max(0, (1 - r.radius / r.maxRadius) * 0.85);

        if (r.radius >= r.maxRadius && r.attractTimer <= 0) {
          r.active = false;
          continue;
        }

        if (r.alpha > 0.02) {
          ctx.strokeStyle = `rgba(${palette.rippleColor}, ${r.alpha.toFixed(3)})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
          ctx.stroke();

          if (r.radius > 16) {
            ctx.strokeStyle = `rgba(255, 255, 255, ${(r.alpha * 0.5).toFixed(3)})`;
            ctx.lineWidth = 1.0;
            ctx.beginPath();
            ctx.arc(r.x, r.y, r.radius * 0.62, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }

      // 6. Update & Draw Sinking Food Pellets
      const pellets = pelletPoolRef.current;
      for (let i = 0; i < MAX_PELLETS; i++) {
        const p = pellets[i];
        if (!p.active) continue;
        p.life += dt;

        if (!p.settled) {
          p.x += p.vx * dt + Math.sin(timeSec * 2 + i) * 4 * dt;
          p.y += p.vy * dt;
          const pelletT = Math.max(0, Math.min(1, (p.x - framePadX) / Math.max(1, tankW)));
          const mossFloorY = getMossContourY(pelletT, bedTopY) + 3;
          if (p.y >= mossFloorY) {
            p.y = mossFloorY;
            p.settled = true;
          }
        } else {
          p.alpha -= dt * 0.14;
          if (p.alpha <= 0.02 || p.life > 16) {
            p.active = false;
            continue;
          }
        }

        ctx.fillStyle = `rgba(251, 191, 36, ${p.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(254, 243, 199, ${(p.alpha * 0.7).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x - 0.7, p.y - 0.7, p.radius * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // 7. Update & Draw Graceful Pearl-and-Coral Koi (3-18 active via fishCountRef)
      const activeFishCount = Math.max(3, Math.min(MAX_FISH, fishCountRef.current));
      const fishes = fishPoolRef.current;
      const minSwimX = framePadX + 36;
      const maxSwimX = framePadX + tankW - 36;
      const minSwimY = waterlineY + 26;
      const maxSwimY = bedTopY - 24;

      for (let i = 0; i < activeFishCount; i++) {
        const f = fishes[i];
        f.swimPhase += dt * (4.2 + f.baseSpeed * 0.08);

        // Gentle mouth breathing bubbles rising straight upward
        f.breathTimer -= dt;
        if (f.breathTimer <= 0) {
          f.breathTimer = 2.6 + Math.random() * 3.4;
          const mouthX = f.x + Math.cos(f.angle) * (20 * f.scale);
          const mouthY = f.y + Math.sin(f.angle) * (20 * f.scale);
          spawnBubble(mouthX, mouthY - 2, 1.8 + Math.random() * 1.4, -(32 + Math.random() * 14), 0.72, 0.35);
        }

        // Find nearest food pellet first, else nearest active ripple
        let targetX = 0;
        let targetY = 0;
        let hasTarget = false;
        let bestDistSq = 280 * 280;
        let targetPelletIdx = -1;

        for (let pIdx = 0; pIdx < MAX_PELLETS; pIdx++) {
          const p = pellets[pIdx];
          if (!p.active || p.settled) continue;
          const dSq = (p.x - f.x) * (p.x - f.x) + (p.y - f.y) * (p.y - f.y);
          if (dSq < bestDistSq) {
            bestDistSq = dSq;
            targetX = p.x;
            targetY = p.y;
            hasTarget = true;
            targetPelletIdx = pIdx;
          }
        }

        if (!hasTarget) {
          for (let rIdx = 0; rIdx < MAX_RIPPLES; rIdx++) {
            const r = ripples[rIdx];
            if (!r.active || r.attractTimer <= 0) continue;
            const dSq = (r.x - f.x) * (r.x - f.x) + (r.y - f.y) * (r.y - f.y);
            if (dSq < bestDistSq) {
              bestDistSq = dSq;
              targetX = r.x;
              targetY = r.y;
              hasTarget = true;
            }
          }
        }

        // Smooth, unhurried angular steering using gentle lerp (never snapping)
        if (hasTarget) {
          const desiredAngle = Math.atan2(targetY - f.y, targetX - f.x);
          f.angle = lerpAngle(f.angle, desiredAngle, dt * 1.35);

          // Nibble sinking food pellet on gentle arrival
          if (targetPelletIdx !== -1 && bestDistSq < 22 * 22) {
            const eaten = pellets[targetPelletIdx];
            eaten.active = false;
            spawnRipple(eaten.x, eaten.y, 44);
          }
        } else {
          f.wanderTimer -= dt;
          if (f.wanderTimer <= 0) {
            f.wanderTimer = 2.5 + Math.random() * 3.5;
            f.wanderTargetAngle = f.angle + (Math.random() - 0.5) * 0.95;
          }
          f.angle = lerpAngle(f.angle, f.wanderTargetAngle, dt * 0.85);
        }

        // Soft tank glass & waterline avoidance steering
        if (f.x < minSwimX) {
          f.angle = lerpAngle(f.angle, 0, dt * 2.2);
          f.wanderTargetAngle = 0;
        } else if (f.x > maxSwimX) {
          f.angle = lerpAngle(f.angle, Math.PI, dt * 2.2);
          f.wanderTargetAngle = Math.PI;
        }
        if (f.y < minSwimY) {
          const downAngle = Math.cos(f.angle) >= 0 ? 0.45 : Math.PI - 0.45;
          f.angle = lerpAngle(f.angle, downAngle, dt * 2.4);
          f.wanderTargetAngle = downAngle;
        } else if (f.y > maxSwimY) {
          const upAngle = Math.cos(f.angle) >= 0 ? -0.45 : -Math.PI + 0.45;
          f.angle = lerpAngle(f.angle, upAngle, dt * 2.4);
          f.wanderTargetAngle = upAngle;
        }

        const speed = hasTarget ? f.baseSpeed * 1.15 : f.baseSpeed;
        f.vx = Math.cos(f.angle) * speed;
        f.vy = Math.sin(f.angle) * speed;
        f.x = Math.max(framePadX + 18, Math.min(framePadX + tankW - 18, f.x + f.vx * dt));
        f.y = Math.max(waterlineY + 14, Math.min(bedTopY - 12, f.y + f.vy * dt));

        drawKoi(ctx, f);
      }

      // 8. Update & Draw Rising Silvery Air Bubbles
      const bubbles = bubblePoolRef.current;
      for (let i = 0; i < MAX_BUBBLES; i++) {
        const b = bubbles[i];
        if (!b.active) continue;
        b.y += b.vy * dt;
        b.wobblePhase += dt * 3.2;
        const drawX = b.x + Math.sin(b.wobblePhase) * b.wobbleAmp;

        if (b.y <= waterlineY + 2) {
          b.active = false;
          continue;
        }

        ctx.strokeStyle = `rgba(224, 242, 254, ${b.alpha.toFixed(3)})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(drawX, b.y, b.radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = `rgba(255, 255, 255, ${(b.alpha * 0.75).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(drawX - b.radius * 0.32, b.y - b.radius * 0.32, Math.max(0.5, b.radius * 0.28), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore(); // end tank clip
      ctx.restore();

      rafIdRef.current = requestAnimationFrame(renderFrame);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        isPaused = true;
        if (rafIdRef.current !== null) {
          cancelAnimationFrame(rafIdRef.current);
          rafIdRef.current = null;
        }
      } else {
        isPaused = false;
        lastTime = performance.now();
        if (rafIdRef.current === null) {
          rafIdRef.current = requestAnimationFrame(renderFrame);
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    rafIdRef.current = requestAnimationFrame(renderFrame);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, []);

  // Glass pointer interaction: ripples on tap, food on double-tap or shift-click
  const lastTapRef = useRef<{ time: number; x: number; y: number }>({ time: 0, x: 0, y: 0 });

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    setShowHint(false);
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const now = performance.now();
    const isDoubleTap =
      now - lastTapRef.current.time < 320 &&
      Math.hypot(x - lastTapRef.current.x, y - lastTapRef.current.y) < 34;

    if (e.shiftKey || isDoubleTap) {
      lastTapRef.current.time = 0;
      spawnFoodCluster(x, y);
      return;
    }

    lastTapRef.current = { time: now, x, y };
    spawnRipple(x, y, 130);
    playDropletSafe(0.95 + Math.random() * 0.22);
  };

  return (
    <div
      ref={containerRef}
      className="fixed top-16 md:top-[116px] left-0 right-0 bottom-[calc(64px+env(safe-area-inset-bottom))] md:bottom-0 z-20 w-screen h-[calc(100dvh-128px-env(safe-area-inset-bottom))] md:h-[calc(100dvh-116px)] overflow-hidden rounded-none border-none m-0 p-0 bg-[#040609] select-none"
    >
      {/* Full-Bleed 60fps Canvas (touch-action: none strictly scoped to canvas) */}
      <canvas
        ref={canvasRef}
        onPointerDown={handleCanvasPointerDown}
        style={{ touchAction: "none" }}
        className="absolute inset-0 w-full h-full block cursor-pointer z-10"
      />

      {/* Subtle First-Arrival Whisper Hint */}
      <AnimatePresence>
        {showHint && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.45 }}
            className="absolute top-12 md:top-5 left-1/2 -translate-x-1/2 z-20 pointer-events-none w-[90%] max-w-md text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black/45 backdrop-blur-md border border-white/10 text-[11px] text-stone-200 shadow-lg">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span>Tap glass to ripple water • Double-tap or Drop Food to feed koi</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DESKTOP (md:): Single-Row Frosted Glass Pill Dock */}
      <div className="hidden md:flex absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-2rem)] max-w-4xl items-center justify-between gap-3 px-4 py-2 rounded-full bg-black/45 backdrop-blur-md border border-white/10 shadow-[0_14px_40px_rgba(0,0,0,0.75)]">
        {/* Tank Lighting Presets */}
        <div className="flex items-center gap-1.5">
          {(Object.values(LIGHTING_PRESETS) as LightingPalette[]).map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                soundEngine.playMechanicalClick("soft");
                setLighting(preset.id);
              }}
              className={`min-h-[44px] px-3.5 py-2 rounded-full border text-[11px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                lighting === preset.id
                  ? preset.pillAccent
                  : "bg-white/[0.04] hover:bg-white/[0.08] border-transparent text-stone-300 hover:text-white"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Fish Count Slider (3-18) */}
        <div className="flex items-center gap-2.5 flex-1 max-w-[200px] px-2">
          <span className="text-[10px] font-mono uppercase tracking-wider text-stone-300 whitespace-nowrap">
            Koi
          </span>
          <input
            type="range"
            min={3}
            max={18}
            step={1}
            value={fishCount}
            onChange={(e) => setFishCount(parseInt(e.target.value, 10))}
            aria-label="Fish Count"
            className="w-full accent-emerald-400 cursor-pointer h-2"
          />
          <span className="text-[11px] font-mono tabular-nums text-emerald-300 w-5 text-right">
            {fishCount}
          </span>
        </div>

        {/* Drop Food & Sound Toggle */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => spawnFoodCluster()}
            className="min-h-[44px] px-4 py-2 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-95"
          >
            <Utensils className="w-3.5 h-3.5" />
            <span>Drop Food</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("soft");
              setSoundMuted((prev) => !prev);
            }}
            aria-label={soundMuted ? "Unmute droplet chimes" : "Mute droplet chimes"}
            className={`min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-full border transition-all flex items-center justify-center gap-1.5 text-xs font-mono cursor-pointer ${
              soundMuted
                ? "bg-white/[0.04] border-white/10 text-stone-400"
                : "bg-emerald-500/15 border-emerald-400/35 text-emerald-200"
            }`}
          >
            {soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* MOBILE (< 768px): Compact Single-Line Floating Bar at bottom-4 + Dismissible Popover */}
      <div className="md:hidden absolute inset-x-3 bottom-4 z-30 flex flex-col items-center gap-2">
        <AnimatePresence>
          {mobileControlsOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className="w-full max-w-sm p-3 rounded-2xl bg-[#070a10]/90 backdrop-blur-xl border border-white/15 shadow-2xl space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400">
                  Tank Lighting
                </span>
                <button
                  type="button"
                  onClick={() => setMobileControlsOpen(false)}
                  aria-label="Close tank controls"
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full text-stone-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {(Object.values(LIGHTING_PRESETS) as LightingPalette[]).map((preset) => (
                  <button
                    key={`m-${preset.id}`}
                    type="button"
                    onClick={() => {
                      soundEngine.playMechanicalClick("soft");
                      setLighting(preset.id);
                    }}
                    className={`min-h-[44px] px-2 py-1.5 rounded-xl border text-[11px] font-medium transition-all cursor-pointer ${
                      lighting === preset.id
                        ? preset.pillAccent
                        : "bg-white/[0.04] border-white/10 text-stone-300"
                    }`}
                  >
                    {preset.shortLabel}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-[10px] font-mono text-stone-400">
                  <span className="uppercase tracking-wider">Fish Count</span>
                  <span className="text-xs font-bold tabular-nums text-emerald-300">
                    {fishCount} Koi
                  </span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={18}
                  step={1}
                  value={fishCount}
                  onChange={(e) => setFishCount(parseInt(e.target.value, 10))}
                  aria-label="Fish Count"
                  className="w-full accent-emerald-400 cursor-pointer h-3"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Compact Single-Line Floating Bar (Drop Food, Mute, Tank Controls) */}
        <div className="flex items-center justify-center gap-2 px-2.5 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/12 shadow-[0_12px_36px_rgba(0,0,0,0.8)]">
          <button
            type="button"
            onClick={() => spawnFoodCluster()}
            className="min-h-[44px] px-4 py-2 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer active:scale-95 whitespace-nowrap"
          >
            <Utensils className="w-3.5 h-3.5" />
            <span>Drop Food</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("soft");
              setSoundMuted((prev) => !prev);
            }}
            aria-label={soundMuted ? "Unmute droplet chimes" : "Mute droplet chimes"}
            className={`min-h-[44px] min-w-[44px] px-3 py-2 rounded-full border flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
              soundMuted
                ? "bg-white/[0.04] border-white/10 text-stone-400"
                : "bg-emerald-500/15 border-emerald-400/35 text-emerald-200"
            }`}
          >
            {soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("soft");
              setMobileControlsOpen((prev) => !prev);
            }}
            aria-label="Tank Controls"
            aria-expanded={mobileControlsOpen}
            className={`min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-full border text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
              mobileControlsOpen
                ? "bg-emerald-500/25 border-emerald-400/50 text-emerald-100"
                : "bg-white/[0.06] border-white/12 text-stone-200"
            }`}
          >
            <Sliders className="w-3.5 h-3.5 text-emerald-300" />
            <span>Controls</span>
          </button>
        </div>
      </div>
    </div>
  );
}
