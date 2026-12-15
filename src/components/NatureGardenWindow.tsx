import React, { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sun,
  Sunset,
  Moon,
  Bell,
  Sprout,
  Volume2,
  VolumeX,
  Sliders,
  Sparkles,
  X,
} from "lucide-react";
import { soundEngine } from "../lib/soundEngine";

export interface NatureGardenWindowProps {
  onExitSubspace: () => void;
  visitorName?: string;
  windowModeToggle?: React.ReactNode;
  mobileModeToggle?: React.ReactNode;
}

type TimePreset = "morning" | "sunset" | "night";

interface TimeTheme {
  id: TimePreset;
  label: string;
  shortLabel: string;
  wallTop: string;
  wallBottom: string;
  woodBase: string;
  woodHighlight: string;
  woodShadow: string;
  sillTop: string;
  sillFront: string;
  curtainBase: string;
  curtainPleat: string;
  curtainGlow: string;
}

const TIME_THEMES: Record<TimePreset, TimeTheme> = {
  morning: {
    id: "morning",
    label: "Morning",
    shortLabel: "Morning",
    wallTop: "#EFE7DB",
    wallBottom: "#D7C9B6",
    woodBase: "#6E4629",
    woodHighlight: "#8E5C38",
    woodShadow: "#3B2212",
    sillTop: "#855432",
    sillFront: "#54321B",
    curtainBase: "rgba(244, 236, 224, 0.92)",
    curtainPleat: "rgba(205, 190, 170, 0.68)",
    curtainGlow: "rgba(255, 249, 228, 0.30)",
  },
  sunset: {
    id: "sunset",
    label: "Golden Sunset",
    shortLabel: "Sunset",
    wallTop: "#EACAB6",
    wallBottom: "#BA8E7A",
    woodBase: "#5A3623",
    woodHighlight: "#7D4C32",
    woodShadow: "#2E1910",
    sillTop: "#70422A",
    sillFront: "#432516",
    curtainBase: "rgba(241, 212, 196, 0.92)",
    curtainPleat: "rgba(189, 146, 128, 0.70)",
    curtainGlow: "rgba(253, 186, 116, 0.26)",
  },
  night: {
    id: "night",
    label: "Warm Night",
    shortLabel: "Night",
    wallTop: "#1C1717",
    wallBottom: "#0F0C0C",
    woodBase: "#2C1D17",
    woodHighlight: "#432C22",
    woodShadow: "#140D0B",
    sillTop: "#36231B",
    sillFront: "#1B110D",
    curtainBase: "rgba(56, 48, 46, 0.92)",
    curtainPleat: "rgba(31, 26, 25, 0.78)",
    curtainGlow: "rgba(245, 158, 11, 0.14)",
  },
};

type BirdState = "gliding" | "perching" | "pecking" | "sleeping" | "hand";

interface BirdSlot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  facing: 1 | -1;
  state: BirdState;
  perchType: "bamboo" | "hedge" | "tree" | "seed" | "hand";
  perchIndex: number;
  stateTimer: number;
  wingPhase: number;
  hopOffset: number;
  hopTimer: number;
  headTilt: number;
  breathPhase: number;
  bodyColor: string;
  bellyColor: string;
  wingColor: string;
  scale: number;
}

interface ParticleSlot {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  speed: number;
  rot: number;
  rotSpeed: number;
  alpha: number;
  tint: string;
}

interface SeedSlot {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  settled: boolean;
  alpha: number;
  size: number;
}

interface SteamSlot {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
  isSmoke: boolean;
}

interface BellWaveSlot {
  active: boolean;
  radius: number;
  alpha: number;
}

interface CloudSlot {
  xRatio: number;
  yRatio: number;
  rRatio: number;
  driftSpeed: number;
  splitProgress: number;
  targetSplit: number;
  splitTimer: number;
  sunbeamAlpha: number;
}

interface ShootingStarSlot {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  alpha: number;
}

interface IvyTendril {
  xRatio: number;
  lengthRatio: number;
  leafPairs: number;
  hasFlower: boolean;
  phase: number;
  swayOffset: number;
}

interface GardenLayout {
  width: number;
  height: number;
  frameThick: number;
  winLeft: number;
  winRight: number;
  winTop: number;
  winBottom: number;
  winW: number;
  winH: number;
  sillTopY: number;
  sillDepth: number;
  skyBottomY: number;
  bambooX1: number;
  bambooX2: number;
  bambooY: number;
  bellX: number;
  bellY: number;
  bellRadius: number;
  mugX: number;
  mugY: number;
  notebookX: number;
  notebookY: number;
  candleX: number;
  candleY: number;
  bambooSlots: { x: number; y: number }[];
  hedgeSlots: { x: number; y: number }[];
  sleepSlots: { x: number; y: number }[];
  lawnBandTop: number;
  lawnBandBottom: number;
}

const MAX_BIRDS = 5;
const MAX_PARTICLES = 44;
const MAX_SEEDS = 36;
const MAX_STEAM = 20;
const MAX_BELL_WAVES = 5;
const MAX_SHOOTING_STARS = 3;

const BIRD_PALETTES = [
  { body: "#C97A57", belly: "#F8E9DB", wing: "#8F4F35" },
  { body: "#73A9C9", belly: "#F1F5F9", wing: "#467594" },
  { body: "#D9A86C", belly: "#FFF8EB", wing: "#A67540" },
  { body: "#7D9B76", belly: "#EEF4EB", wing: "#4D6948" },
  { body: "#C98598", belly: "#FDF0F4", wing: "#8E4E62" },
];

export default function NatureGardenWindow({
  onExitSubspace: _onExitSubspace,
  windowModeToggle,
  mobileModeToggle,
}: NatureGardenWindowProps) {
  const [timePreset, setTimePreset] = useState<TimePreset>("morning");
  const [curtainShade, setCurtainShade] = useState<number>(8);
  const [birdsongAudio, setBirdsongAudio] = useState<boolean>(true);
  const [showHint, setShowHint] = useState<boolean>(true);
  const [mobileControlsOpen, setMobileControlsOpen] = useState<boolean>(false);

  const timePresetRef = useRef<TimePreset>(timePreset);
  timePresetRef.current = timePreset;

  const curtainShadeRef = useRef<number>(curtainShade);
  curtainShadeRef.current = curtainShade;

  const birdsongAudioRef = useRef<boolean>(birdsongAudio);
  birdsongAudioRef.current = birdsongAudio;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const bgCacheRef = useRef<HTMLCanvasElement | null>(null);

  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });
  const layoutRef = useRef<GardenLayout | null>(null);
  const lastAudioAtRef = useRef<number>(0);
  const nextAmbientChirpAtRef = useRef<number>(Date.now() + 2600);
  const isHiddenRef = useRef<boolean>(false);

  // Interactive micro-physics refs (no GC allocations inside RAF)
  const bellSwingRef = useRef({ angle: 0.04, angVel: 0 });
  const bambooSwingRef = useRef({ offsetX: 0, velX: 0, tilt: 0 });
  const breezeGustRef = useRef({ vx: 0, strength: 0, x: 0, y: 0, lastGustSoundAt: 0 });
  const curtainRippleRef = useRef({ phase: 0, amp: 0 });

  const candleLitRef = useRef<boolean>(true);
  const pageFlipRef = useRef({ active: false, progress: 0 });
  const iceBobRef = useRef<number>(0);
  const fireflyPulseRef = useRef<number>(0);

  // Hold-to-call bird state
  const pointerHoldRef = useRef({
    down: false,
    isHolding: false,
    downAt: 0,
    x: 0,
    y: 0,
    lastX: 0,
    lastY: 0,
    lastMoveAt: 0,
    movedDist: 0,
    birdIdx: 0,
    hasChirpedOnHand: false,
  });

  // Pre-allocated ivy tendrils (every tendril has a luminous rose-pink bud at its tip)
  const ivyTendrilsRef = useRef<IvyTendril[]>([
    { xRatio: 0.08, lengthRatio: 0.14, leafPairs: 4, hasFlower: true, phase: 0.2, swayOffset: 0 },
    { xRatio: 0.17, lengthRatio: 0.21, leafPairs: 6, hasFlower: true, phase: 0.9, swayOffset: 0 },
    { xRatio: 0.28, lengthRatio: 0.15, leafPairs: 4, hasFlower: true, phase: 1.5, swayOffset: 0 },
    { xRatio: 0.37, lengthRatio: 0.23, leafPairs: 6, hasFlower: true, phase: 2.1, swayOffset: 0 },
    { xRatio: 0.49, lengthRatio: 0.16, leafPairs: 5, hasFlower: true, phase: 2.8, swayOffset: 0 },
    { xRatio: 0.61, lengthRatio: 0.19, leafPairs: 5, hasFlower: true, phase: 3.4, swayOffset: 0 },
    { xRatio: 0.72, lengthRatio: 0.15, leafPairs: 4, hasFlower: true, phase: 4.0, swayOffset: 0 },
    { xRatio: 0.83, lengthRatio: 0.22, leafPairs: 6, hasFlower: true, phase: 4.7, swayOffset: 0 },
    { xRatio: 0.92, lengthRatio: 0.14, leafPairs: 4, hasFlower: true, phase: 5.3, swayOffset: 0 },
  ]);

  // Pre-allocated animated clouds for Morning & Sunset sky
  const cloudPoolRef = useRef<CloudSlot[]>([
    { xRatio: 0.24, yRatio: 0.21, rRatio: 0.085, driftSpeed: 0.0022, splitProgress: 0, targetSplit: 0, splitTimer: 0, sunbeamAlpha: 0 },
    { xRatio: 0.56, yRatio: 0.17, rRatio: 0.098, driftSpeed: 0.0018, splitProgress: 0, targetSplit: 0, splitTimer: 0, sunbeamAlpha: 0 },
    { xRatio: 0.82, yRatio: 0.25, rRatio: 0.072, driftSpeed: 0.0025, splitProgress: 0, targetSplit: 0, splitTimer: 0, sunbeamAlpha: 0 },
  ]);

  // Pre-allocated shooting stars for Warm Night sky
  const shootingStarPoolRef = useRef<ShootingStarSlot[]>(
    Array.from({ length: MAX_SHOOTING_STARS }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      len: 75,
      alpha: 0,
    }))
  );

  // Pre-allocated bird pool
  const birdPoolRef = useRef<BirdSlot[]>(
    Array.from({ length: MAX_BIRDS }, (_, i) => {
      const palette = BIRD_PALETTES[i % BIRD_PALETTES.length];
      return {
        x: 240 + i * 90,
        y: 180 + (i % 2) * 40,
        vx: (i % 2 === 0 ? 1 : -1) * 34,
        vy: 0,
        targetX: 300 + i * 70,
        targetY: 200,
        facing: i % 2 === 0 ? 1 : -1,
        state: i < 2 ? "perching" : "gliding",
        perchType: i % 2 === 0 ? "bamboo" : "hedge",
        perchIndex: i,
        stateTimer: 2.2 + i * 1.1,
        wingPhase: i * 1.3,
        hopOffset: 0,
        hopTimer: 1.5 + i * 0.7,
        headTilt: 0,
        breathPhase: i * 0.9,
        bodyColor: palette.body,
        bellyColor: palette.belly,
        wingColor: palette.wing,
        scale: 0.88 + (i % 3) * 0.08,
      };
    })
  );

  const particlePoolRef = useRef<ParticleSlot[]>(
    Array.from({ length: MAX_PARTICLES }, (_, i) => ({
      active: true,
      x: (i / MAX_PARTICLES) * 800,
      y: 120 + (i % 7) * 45,
      vx: 6 + (i % 4) * 3,
      vy: 10 + (i % 5) * 4,
      size: 2.2 + (i % 4) * 0.9,
      phase: i * 0.85,
      speed: 0.7 + (i % 5) * 0.25,
      rot: i * 0.6,
      rotSpeed: (i % 2 === 0 ? 1 : -1) * 0.9,
      alpha: 0.45 + (i % 4) * 0.14,
      tint: i % 2 === 0 ? "#F9A8D4" : "#FBCFE8",
    }))
  );

  const seedPoolRef = useRef<SeedSlot[]>(
    Array.from({ length: MAX_SEEDS }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      targetY: 0,
      settled: false,
      alpha: 1,
      size: 2.6,
    }))
  );

  const steamPoolRef = useRef<SteamSlot[]>(
    Array.from({ length: MAX_STEAM }, (_, i) => ({
      active: i < 10,
      x: 0,
      y: 0,
      vx: 0,
      vy: -14 - (i % 3) * 4,
      radius: 4 + (i % 3) * 2.2,
      alpha: 0.22,
      phase: i * 0.75,
      isSmoke: false,
    }))
  );

  const bellWavePoolRef = useRef<BellWaveSlot[]>(
    Array.from({ length: MAX_BELL_WAVES }, () => ({
      active: false,
      radius: 8,
      alpha: 0,
    }))
  );

  // Auto fade hint after 4 seconds
  useEffect(() => {
    const timer = setTimeout(() => setShowHint(false), 4000);
    return () => clearTimeout(timer);
  }, []);

  // Pause RAF cleanly when browser tab is hidden
  useEffect(() => {
    const onVisibility = () => {
      isHiddenRef.current = document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Audio-safe throttled Web Audio foley helpers (never interrupt Lo-Fi decks)
  const playChirpSafe = useCallback((variant: number = 0) => {
    if (!birdsongAudioRef.current) return;
    const now = performance.now();
    if (now - lastAudioAtRef.current < 400) return;
    lastAudioAtRef.current = now;
    soundEngine.playGardenBirdChirp(variant);
  }, []);

  const playBellSafe = useCallback(() => {
    if (!birdsongAudioRef.current) return;
    const now = performance.now();
    if (now - lastAudioAtRef.current < 400) return;
    lastAudioAtRef.current = now;
    soundEngine.playBrassWindBell();
  }, []);

  const playPageFlipSafe = useCallback(() => {
    if (!birdsongAudioRef.current) return;
    const now = performance.now();
    if (now - lastAudioAtRef.current < 320) return;
    lastAudioAtRef.current = now;
    soundEngine.playPaperPageFlip();
  }, []);

  const playIceClinkSafe = useCallback(() => {
    if (!birdsongAudioRef.current) return;
    const now = performance.now();
    if (now - lastAudioAtRef.current < 320) return;
    lastAudioAtRef.current = now;
    soundEngine.playIceCubeClink();
  }, []);

  const triggerRingWindBell = useCallback(
    (impulse: number = 0.65) => {
      setShowHint(false);
      bellSwingRef.current.angVel += (bellSwingRef.current.angle >= 0 ? -1 : 1) * impulse;
      const waves = bellWavePoolRef.current;
      for (let i = 0; i < MAX_BELL_WAVES; i++) {
        if (!waves[i].active) {
          waves[i].active = true;
          waves[i].radius = 10;
          waves[i].alpha = 0.65;
          break;
        }
      }
      playBellSafe();
    },
    [playBellSafe]
  );

  const triggerScatterBirdseed = useCallback(
    (targetX?: number, targetY?: number) => {
      setShowHint(false);
      const layout = layoutRef.current;
      if (!layout) return;

      const baseX =
        targetX ?? layout.winLeft + layout.winW * (0.36 + Math.random() * 0.28);
      const landY =
        targetY !== undefined
          ? Math.max(layout.lawnBandTop, Math.min(layout.sillTopY + 5, targetY))
          : layout.sillTopY + 4;

      const seeds = seedPoolRef.current;
      let spawned = 0;
      for (let i = 0; i < MAX_SEEDS && spawned < 11; i++) {
        if (!seeds[i].active) {
          const offsetX = (Math.random() - 0.5) * 64;
          seeds[i].active = true;
          seeds[i].x = Math.max(
            layout.winLeft + 26,
            Math.min(layout.winRight - 26, baseX + offsetX)
          );
          seeds[i].y = landY - 38 - Math.random() * 26;
          seeds[i].vx = (Math.random() - 0.5) * 28;
          seeds[i].vy = 35 + Math.random() * 35;
          seeds[i].targetY = landY + (Math.random() - 0.5) * 6;
          seeds[i].settled = false;
          seeds[i].alpha = 0.95;
          seeds[i].size = 2.2 + Math.random() * 1.4;
          spawned++;
        }
      }

      if (timePresetRef.current !== "night") {
        const birds = birdPoolRef.current;
        let invited = 0;
        for (let i = 0; i < MAX_BIRDS && invited < 2; i++) {
          const b = birds[i];
          if (b.state !== "pecking" && b.state !== "hand") {
            b.state = "gliding";
            b.perchType = "seed";
            b.targetX = Math.max(
              layout.winLeft + 44,
              Math.min(layout.winRight - 44, baseX + (invited === 0 ? -16 : 20))
            );
            b.targetY = landY - 12;
            b.facing = b.targetX >= b.x ? 1 : -1;
            b.stateTimer = 4.2 + invited * 0.8;
            invited++;
          }
        }
        playChirpSafe(Math.floor(Math.random() * 5));
      }
    },
    [playChirpSafe]
  );

  // Spawn extra steam/smoke burst from mug or extinguished night candle
  const spawnSteamBurst = useCallback((x: number, y: number, isSmoke: boolean, count: number = 6) => {
    const steams = steamPoolRef.current;
    const startIdx = isSmoke ? 10 : 0;
    const endIdx = isSmoke ? MAX_STEAM : 10;
    let spawned = 0;
    for (let i = startIdx; i < endIdx && spawned < count; i++) {
      const s = steams[i];
      s.active = true;
      s.isSmoke = isSmoke;
      s.x = x + (Math.random() - 0.5) * (isSmoke ? 4 : 14);
      s.y = y - Math.random() * 6;
      s.vx = (Math.random() - 0.5) * 14;
      s.vy = isSmoke ? -18 - Math.random() * 10 : -22 - Math.random() * 14;
      s.radius = isSmoke ? 3 + Math.random() * 2.5 : 4.5 + Math.random() * 3.5;
      s.alpha = isSmoke ? 0.42 : 0.34;
      s.phase = Math.random() * Math.PI * 2;
      spawned++;
    }
  }, []);

  // Build TRUE FULL-BLEED static casement window + outdoor garden + sill props offscreen cache
  const buildCachedBackdrop = useCallback(
    (width: number, height: number, dpr: number, preset: TimePreset) => {
      const theme = TIME_THEMES[preset];
      const isCompact = width < 768;

      // Edge-to-edge full-bleed window proportions (zero empty side wall gaps)
      const frameThick = isCompact ? 10 : 16;
      const winLeft = frameThick;
      const winRight = width - frameThick;
      const winW = Math.max(120, winRight - winLeft);
      const winTop = frameThick + 6;
      const sillTopY = height * (isCompact ? 0.815 : 0.835);
      const sillDepth = Math.max(18, Math.min(28, height * 0.036));
      const winBottom = sillTopY;
      const winH = Math.max(120, winBottom - winTop);
      const skyBottomY = winTop + winH * 0.56;

      // Rustic hanging bamboo perch & brass wind-bell coordinates
      const bambooX1 = winLeft + winW * (isCompact ? 0.24 : 0.28);
      const bambooX2 = winLeft + winW * (isCompact ? 0.72 : 0.58);
      const bambooY = winTop + winH * 0.27;
      const bellX = bambooX1 + (bambooX2 - bambooX1) * 0.66;
      const bellY = bambooY + Math.max(30, Math.min(44, winH * 0.085));
      const bellRadius = isCompact ? 11 : 13;

      // Sill item positions
      const mugX = winLeft + winW * (isCompact ? 0.28 : 0.30);
      const mugY = sillTopY + 3;
      const notebookX = winLeft + winW * (isCompact ? 0.52 : 0.50);
      const notebookY = sillTopY + 6;
      const candleX = winLeft + winW * 0.50;
      const candleY = sillTopY + 3;

      const hedgeTopLeftY = winTop + winH * 0.71;
      const hedgeTopRightY = winTop + winH * 0.72;
      const hedgeCenterY = winTop + winH * 0.77;

      const layout: GardenLayout = {
        width,
        height,
        frameThick,
        winLeft,
        winRight,
        winTop,
        winBottom,
        winW,
        winH,
        sillTopY,
        sillDepth,
        skyBottomY,
        bambooX1,
        bambooX2,
        bambooY,
        bellX,
        bellY,
        bellRadius,
        mugX,
        mugY,
        notebookX,
        notebookY,
        candleX,
        candleY,
        bambooSlots: [
          { x: bambooX1 + (bambooX2 - bambooX1) * 0.22, y: bambooY - 11 },
          { x: bambooX1 + (bambooX2 - bambooX1) * 0.50, y: bambooY - 11 },
          { x: bambooX1 + (bambooX2 - bambooX1) * 0.80, y: bambooY - 11 },
        ],
        hedgeSlots: [
          { x: winLeft + winW * 0.14, y: hedgeTopLeftY - 11 },
          { x: winLeft + winW * 0.27, y: hedgeCenterY - 11 },
          { x: winLeft + winW * 0.73, y: hedgeCenterY - 11 },
          { x: winLeft + winW * 0.86, y: hedgeTopRightY - 11 },
        ],
        sleepSlots: [
          { x: winLeft + winW * 0.12, y: winTop + winH * 0.18 },
          { x: winLeft + winW * 0.19, y: winTop + winH * 0.22 },
          { x: winLeft + winW * 0.83, y: winTop + winH * 0.19 },
          { x: winLeft + winW * 0.89, y: winTop + winH * 0.24 },
          { x: winLeft + winW * 0.24, y: winTop + winH * 0.15 },
        ],
        lawnBandTop: winTop + winH * 0.68,
        lawnBandBottom: sillTopY - 8,
      };
      layoutRef.current = layout;

      const offscreen = document.createElement("canvas");
      offscreen.width = Math.floor(width * dpr);
      offscreen.height = Math.floor(height * dpr);
      const octx = offscreen.getContext("2d");
      if (!octx) return;

      octx.save();
      octx.scale(dpr, dpr);

      // 1. OUTDOOR GARDEN SCENE (clipped strictly inside edge-to-edge window bounds)
      octx.save();
      octx.beginPath();
      octx.rect(winLeft, winTop, winW, winH);
      octx.clip();

      // 1A. Sky Backdrop
      const skyGrad = octx.createLinearGradient(0, winTop, 0, skyBottomY + winH * 0.12);
      if (preset === "morning") {
        skyGrad.addColorStop(0, "#38BDF8");
        skyGrad.addColorStop(0.5, "#7DD3FC");
        skyGrad.addColorStop(0.84, "#E0F2FE");
        skyGrad.addColorStop(1, "#FEF3C7");
      } else if (preset === "sunset") {
        skyGrad.addColorStop(0, "#341F56");
        skyGrad.addColorStop(0.38, "#7D3769");
        skyGrad.addColorStop(0.72, "#EA6D5C");
        skyGrad.addColorStop(0.92, "#FDBA74");
        skyGrad.addColorStop(1, "#FDE68A");
      } else {
        skyGrad.addColorStop(0, "#050919");
        skyGrad.addColorStop(0.45, "#0E1638");
        skyGrad.addColorStop(0.85, "#1A2452");
        skyGrad.addColorStop(1, "#252B5C");
      }
      octx.fillStyle = skyGrad;
      octx.fillRect(winLeft, winTop, winW, winH);

      // Celestial disc / stars
      if (preset === "morning") {
        const sunX = winLeft + winW * 0.72;
        const sunY = winTop + winH * 0.24;
        const sunR = Math.min(34, winW * 0.042);
        const sunGlow = octx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 3.8);
        sunGlow.addColorStop(0, "rgba(255, 253, 230, 0.95)");
        sunGlow.addColorStop(0.35, "rgba(254, 240, 138, 0.45)");
        sunGlow.addColorStop(1, "rgba(254, 249, 195, 0)");
        octx.fillStyle = sunGlow;
        octx.beginPath();
        octx.arc(sunX, sunY, sunR * 3.8, 0, Math.PI * 2);
        octx.fill();

        octx.fillStyle = "#FFFBEB";
        octx.beginPath();
        octx.arc(sunX, sunY, sunR * 0.85, 0, Math.PI * 2);
        octx.fill();
      } else if (preset === "sunset") {
        const sunX = winLeft + winW * 0.60;
        const sunY = skyBottomY - winH * 0.05;
        const sunR = Math.min(48, winW * 0.055);
        const sunHalo = octx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 4.2);
        sunHalo.addColorStop(0, "rgba(254, 240, 138, 0.92)");
        sunHalo.addColorStop(0.28, "rgba(251, 191, 36, 0.42)");
        sunHalo.addColorStop(0.65, "rgba(251, 146, 60, 0.14)");
        sunHalo.addColorStop(1, "rgba(251, 146, 60, 0)");
        octx.fillStyle = sunHalo;
        octx.beginPath();
        octx.arc(sunX, sunY, sunR * 4.2, 0, Math.PI * 2);
        octx.fill();

        octx.fillStyle = "#FEF3C7";
        octx.beginPath();
        octx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
        octx.fill();
      } else {
        for (let s = 0; s < 58; s++) {
          const sx = winLeft + (Math.sin(s * 91.7) * 0.5 + 0.5) * winW;
          const sy = winTop + (Math.cos(s * 53.3) * 0.5 + 0.5) * (skyBottomY - winTop);
          const sr = s % 5 === 0 ? 1.5 : 0.9;
          octx.fillStyle = `rgba(241, 245, 249, ${0.42 + (s % 4) * 0.15})`;
          octx.beginPath();
          octx.arc(sx, sy, sr, 0, Math.PI * 2);
          octx.fill();
        }

        const moonX = winLeft + winW * 0.72;
        const moonY = winTop + winH * 0.22;
        const moonR = Math.min(26, winW * 0.032);
        const moonGlow = octx.createRadialGradient(moonX, moonY, moonR * 0.4, moonX, moonY, moonR * 3.8);
        moonGlow.addColorStop(0, "rgba(226, 232, 240, 0.35)");
        moonGlow.addColorStop(1, "rgba(148, 163, 184, 0)");
        octx.fillStyle = moonGlow;
        octx.beginPath();
        octx.arc(moonX, moonY, moonR * 3.8, 0, Math.PI * 2);
        octx.fill();

        octx.fillStyle = "#F8FAFC";
        octx.beginPath();
        octx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
        octx.fill();
        octx.fillStyle = "#0F1738";
        octx.beginPath();
        octx.arc(moonX + moonR * 0.42, moonY - moonR * 0.16, moonR * 0.88, 0, Math.PI * 2);
        octx.fill();
      }

      // 1B. Distant Rolling Hills
      const hillBackColor =
        preset === "morning" ? "#86B6A6" : preset === "sunset" ? "#6D4463" : "#151F3E";
      const hillMidColor =
        preset === "morning" ? "#5A9778" : preset === "sunset" ? "#533A4E" : "#122136";

      octx.fillStyle = hillBackColor;
      octx.beginPath();
      octx.moveTo(winLeft, winBottom);
      octx.lineTo(winLeft, skyBottomY + 6);
      octx.bezierCurveTo(
        winLeft + winW * 0.28,
        skyBottomY - 26,
        winLeft + winW * 0.52,
        skyBottomY + 18,
        winRight,
        skyBottomY - 14
      );
      octx.lineTo(winRight, winBottom);
      octx.closePath();
      octx.fill();

      octx.fillStyle = hillMidColor;
      octx.beginPath();
      octx.moveTo(winLeft, winBottom);
      octx.lineTo(winLeft, skyBottomY + 26);
      octx.bezierCurveTo(
        winLeft + winW * 0.32,
        skyBottomY + 38,
        winLeft + winW * 0.64,
        skyBottomY - 8,
        winRight,
        skyBottomY + 28
      );
      octx.lineTo(winRight, winBottom);
      octx.closePath();
      octx.fill();

      // 1C. Garden Lawn Terrace
      const lawnGrad = octx.createLinearGradient(0, skyBottomY + 20, 0, winBottom);
      if (preset === "morning") {
        lawnGrad.addColorStop(0, "#4D9B56");
        lawnGrad.addColorStop(1, "#2A6B39");
      } else if (preset === "sunset") {
        lawnGrad.addColorStop(0, "#756F3C");
        lawnGrad.addColorStop(1, "#3A4224");
      } else {
        lawnGrad.addColorStop(0, "#102821");
        lawnGrad.addColorStop(1, "#071513");
      }
      octx.fillStyle = lawnGrad;
      octx.fillRect(winLeft, skyBottomY + 18, winW, winBottom - (skyBottomY + 18));

      // 1D. Lush Tall Boxwood Hedges
      const drawHedgeCluster = (
        cx: number,
        topY: number,
        clusterW: number,
        darkHex: string,
        midHex: string,
        litHex: string
      ) => {
        octx.fillStyle = darkHex;
        octx.beginPath();
        octx.roundRect(cx - clusterW * 0.5, topY + 12, clusterW, winBottom - topY, 22);
        octx.fill();

        const puffs = 6;
        for (let p = 0; p < puffs; p++) {
          const px = cx - clusterW * 0.42 + (p / (puffs - 1)) * (clusterW * 0.84);
          const py = topY + 14 + (p % 2 === 0 ? -4 : 6);
          const pr = clusterW * 0.16;

          octx.fillStyle = midHex;
          octx.beginPath();
          octx.arc(px, py, pr, 0, Math.PI * 2);
          octx.fill();

          octx.fillStyle = litHex;
          octx.beginPath();
          octx.arc(px - pr * 0.22, py - pr * 0.25, pr * 0.62, 0, Math.PI * 2);
          octx.fill();
        }
      };

      const hedgeColors =
        preset === "morning"
          ? { dark: "#16502E", mid: "#207241", lit: "#45A362" }
          : preset === "sunset"
          ? { dark: "#233C29", mid: "#395D3A", lit: "#6F8B49" }
          : { dark: "#091E19", mid: "#103028", lit: "#1B463B" };

      drawHedgeCluster(
        winLeft + winW * 0.15,
        hedgeTopLeftY,
        winW * 0.34,
        hedgeColors.dark,
        hedgeColors.mid,
        hedgeColors.lit
      );
      drawHedgeCluster(
        winLeft + winW * 0.85,
        hedgeTopRightY,
        winW * 0.34,
        hedgeColors.dark,
        hedgeColors.mid,
        hedgeColors.lit
      );
      drawHedgeCluster(
        winLeft + winW * 0.5,
        hedgeCenterY + 18,
        winW * 0.54,
        hedgeColors.dark,
        hedgeColors.mid,
        hedgeColors.lit
      );

      if (preset !== "night") {
        const dotColor = preset === "morning" ? "#FBCFE8" : "#FDE68A";
        octx.fillStyle = dotColor;
        for (let f = 0; f < 14; f++) {
          const fx = winLeft + winW * (0.06 + (f / 13) * 0.88);
          const fy = hedgeCenterY + 10 + (f % 3) * 14;
          octx.beginPath();
          octx.arc(fx, fy, 2.2, 0, Math.PI * 2);
          octx.fill();
        }
      }

      // 1E. Overhanging Garden Tree Canopy (upper-left & upper-right)
      const branchColor =
        preset === "morning" ? "#473123" : preset === "sunset" ? "#3B241E" : "#191211";
      const leafShadeDark =
        preset === "morning" ? "#14532D" : preset === "sunset" ? "#263B27" : "#081C17";
      const leafShadeMid =
        preset === "morning" ? "#15803D" : preset === "sunset" ? "#345234" : "#0F2B23";
      const leafShadeBright =
        preset === "morning" ? "#22C55E" : preset === "sunset" ? "#5A7943" : "#184236";

      octx.strokeStyle = branchColor;
      octx.lineWidth = 7;
      octx.lineCap = "round";
      octx.beginPath();
      octx.moveTo(winLeft - 10, winTop + winH * 0.08);
      octx.quadraticCurveTo(
        winLeft + winW * 0.12,
        winTop + winH * 0.16,
        winLeft + winW * 0.25,
        winTop + winH * 0.17
      );
      octx.stroke();

      octx.lineWidth = 4.5;
      octx.beginPath();
      octx.moveTo(winLeft + winW * 0.08, winTop + winH * 0.13);
      octx.quadraticCurveTo(
        winLeft + winW * 0.15,
        winTop + winH * 0.22,
        winLeft + winW * 0.22,
        winTop + winH * 0.23
      );
      octx.stroke();

      octx.lineWidth = 7;
      octx.beginPath();
      octx.moveTo(winRight + 10, winTop + winH * 0.10);
      octx.quadraticCurveTo(
        winRight - winW * 0.12,
        winTop + winH * 0.18,
        winRight - winW * 0.23,
        winTop + winH * 0.19
      );
      octx.stroke();

      octx.lineWidth = 4.5;
      octx.beginPath();
      octx.moveTo(winRight - winW * 0.06, winTop + winH * 0.15);
      octx.quadraticCurveTo(
        winRight - winW * 0.12,
        winTop + winH * 0.24,
        winRight - winW * 0.17,
        winTop + winH * 0.25
      );
      octx.stroke();

      // Organic, feathery multi-leaf foliage clusters along the dark branches (zero flat circle blobs)
      const drawFeatheryLeafCluster = (
        cx: number,
        cy: number,
        leafCount: number,
        spreadR: number,
        seedOffset: number
      ) => {
        for (let lf = 0; lf < leafCount; lf++) {
          const frac = lf / leafCount;
          const angle = frac * Math.PI * 2 + Math.sin(lf * 3.1 + seedOffset) * 0.45;
          const dist = spreadR * (0.28 + ((lf * 7) % 10) / 14);
          const lx = cx + Math.cos(angle) * dist;
          const ly = cy + Math.sin(angle) * dist * 0.72;
          const lw = 7 + (lf % 3) * 2.5;
          const lh = 13 + (lf % 4) * 3.2;

          octx.save();
          octx.translate(lx, ly);
          octx.rotate(angle + Math.PI * 0.5 + Math.sin(lf + seedOffset) * 0.25);

          octx.fillStyle =
            lf % 4 === 0
              ? leafShadeBright
              : lf % 3 === 0
              ? leafShadeDark
              : leafShadeMid;
          octx.beginPath();
          octx.moveTo(0, -lh * 0.55);
          octx.quadraticCurveTo(lw * 0.65, -lh * 0.1, 0, lh * 0.55);
          octx.quadraticCurveTo(-lw * 0.65, -lh * 0.1, 0, -lh * 0.55);
          octx.fill();

          octx.strokeStyle = "rgba(10, 40, 22, 0.28)";
          octx.lineWidth = 0.75;
          octx.beginPath();
          octx.moveTo(0, -lh * 0.42);
          octx.lineTo(0, lh * 0.42);
          octx.stroke();
          octx.restore();
        }
      };

      const canopyClusters = [
        { x: winLeft + winW * 0.04, y: winTop + winH * 0.06, count: 22, r: 42 },
        { x: winLeft + winW * 0.12, y: winTop + winH * 0.10, count: 20, r: 36 },
        { x: winLeft + winW * 0.21, y: winTop + winH * 0.12, count: 16, r: 28 },
        { x: winLeft + winW * 0.09, y: winTop + winH * 0.18, count: 16, r: 30 },
        { x: winLeft + winW * 0.18, y: winTop + winH * 0.20, count: 14, r: 24 },
        { x: winRight - winW * 0.04, y: winTop + winH * 0.07, count: 22, r: 42 },
        { x: winRight - winW * 0.13, y: winTop + winH * 0.11, count: 20, r: 35 },
        { x: winRight - winW * 0.21, y: winTop + winH * 0.15, count: 15, r: 26 },
        { x: winRight - winW * 0.10, y: winTop + winH * 0.19, count: 16, r: 28 },
      ];
      canopyClusters.forEach((cl, idx) => {
        drawFeatheryLeafCluster(cl.x, cl.y, cl.count, cl.r, idx * 1.7);
      });

      octx.restore(); // end outdoor clip

      // 2. EDGE-TO-EDGE WOODEN CASEMENT FRAME & LOWER WALL APRON
      const wallGrad = octx.createLinearGradient(0, 0, 0, height);
      wallGrad.addColorStop(0, theme.wallTop);
      wallGrad.addColorStop(1, theme.wallBottom);
      octx.fillStyle = wallGrad;

      // Thin top reveal + bottom wall apron below sill
      octx.fillRect(0, 0, width, winTop);
      octx.fillRect(0, sillTopY + sillDepth, width, height - (sillTopY + sillDepth));

      // Top header wooden beam (full-bleed)
      octx.fillStyle = theme.woodBase;
      octx.fillRect(0, winTop - frameThick, width, frameThick);
      octx.fillStyle = theme.woodHighlight;
      octx.fillRect(0, winTop - frameThick, width, 3);

      // Left & Right wooden outer jambs hugging the viewport edges
      octx.fillStyle = theme.woodBase;
      octx.fillRect(0, winTop, frameThick, winH);
      octx.fillRect(winRight, winTop, frameThick, winH);

      // Angled open casement window sash wings along the left & right trim
      const wingW = isCompact ? 14 : 22;
      octx.fillStyle = theme.woodShadow;
      octx.beginPath();
      octx.moveTo(winLeft, winTop);
      octx.lineTo(winLeft + wingW, winTop + 14);
      octx.lineTo(winLeft + wingW, winBottom - 10);
      octx.lineTo(winLeft, winBottom);
      octx.closePath();
      octx.fill();

      octx.fillStyle = theme.woodHighlight;
      octx.fillRect(winLeft + wingW - 4, winTop + 14, 4, winH - 24);
      // Subtle horizontal mullion bar on angled sash
      octx.fillRect(winLeft, winTop + winH * 0.42, wingW, 3);

      octx.fillStyle = theme.woodShadow;
      octx.beginPath();
      octx.moveTo(winRight, winTop);
      octx.lineTo(winRight - wingW, winTop + 14);
      octx.lineTo(winRight - wingW, winBottom - 10);
      octx.lineTo(winRight, winBottom);
      octx.closePath();
      octx.fill();

      octx.fillStyle = theme.woodHighlight;
      octx.fillRect(winRight - wingW, winTop + 14, 4, winH - 24);
      octx.fillRect(winRight - wingW, winTop + winH * 0.42, wingW, 3);

      // 3. DEEP FULL-BLEED WOODEN WINDOWSILL
      const sillGrad = octx.createLinearGradient(0, sillTopY - 4, 0, sillTopY + sillDepth);
      sillGrad.addColorStop(0, theme.sillTop);
      sillGrad.addColorStop(0.55, theme.woodBase);
      sillGrad.addColorStop(1, theme.sillFront);

      octx.fillStyle = "rgba(0,0,0,0.34)";
      octx.fillRect(0, sillTopY + sillDepth, width, 10);

      octx.fillStyle = sillGrad;
      octx.fillRect(0, sillTopY, width, sillDepth);

      octx.fillStyle = theme.woodHighlight;
      octx.fillRect(0, sillTopY, width, 3);

      // 4. TIME-ADAPTIVE WINDOWSILL PROPS
      const drawFlowerPot = (
        px: number,
        py: number,
        potColor: string,
        rimColor: string,
        flowerType: "pink" | "daisy"
      ) => {
        const pw = isCompact ? 34 : 44;
        const ph = isCompact ? 30 : 38;
        octx.fillStyle = "rgba(0,0,0,0.28)";
        octx.beginPath();
        octx.ellipse(px, py + 2, pw * 0.52, 4, 0, 0, Math.PI * 2);
        octx.fill();

        octx.fillStyle = potColor;
        octx.beginPath();
        octx.moveTo(px - pw * 0.44, py - ph);
        octx.lineTo(px + pw * 0.44, py - ph);
        octx.lineTo(px + pw * 0.32, py);
        octx.lineTo(px - pw * 0.32, py);
        octx.closePath();
        octx.fill();

        octx.fillStyle = rimColor;
        octx.beginPath();
        octx.roundRect(px - pw * 0.5, py - ph - 6, pw, 8, 3);
        octx.fill();

        const leafHex = preset === "night" ? "#123426" : "#15803D";
        const leafLit = preset === "night" ? "#1E4B38" : "#22C55E";
        for (let l = -2; l <= 2; l++) {
          octx.save();
          octx.translate(px + l * 6, py - ph - 6);
          octx.rotate(l * 0.28);
          octx.fillStyle = l % 2 === 0 ? leafHex : leafLit;
          octx.beginPath();
          octx.ellipse(0, -14, 5.5, 14, 0, 0, Math.PI * 2);
          octx.fill();
          octx.restore();
        }

        const bloomOffsets = [
          { dx: -11, dy: -ph - 24 },
          { dx: 0, dy: -ph - 31 },
          { dx: 12, dy: -ph - 22 },
        ];
        bloomOffsets.forEach((b) => {
          const bx = px + b.dx;
          const by = py + b.dy;
          const petalHex =
            flowerType === "pink"
              ? preset === "night"
                ? "#7D3C5A"
                : "#F472B6"
              : preset === "night"
              ? "#94A3B8"
              : "#FFFFFF";
          octx.fillStyle = petalHex;
          for (let pt = 0; pt < 5; pt++) {
            const ang = (pt / 5) * Math.PI * 2;
            octx.beginPath();
            octx.arc(bx + Math.cos(ang) * 4.2, by + Math.sin(ang) * 4.2, 3.2, 0, Math.PI * 2);
            octx.fill();
          }
          octx.fillStyle = preset === "night" ? "#B45309" : "#FACC15";
          octx.beginPath();
          octx.arc(bx, by, 2.6, 0, Math.PI * 2);
          octx.fill();
        });
      };

      drawFlowerPot(
        winLeft + winW * 0.11,
        sillTopY + 5,
        preset === "night" ? "#5A3022" : "#B45339",
        preset === "night" ? "#724030" : "#C96A4B",
        "pink"
      );
      drawFlowerPot(
        winRight - winW * 0.11,
        sillTopY + 5,
        preset === "night" ? "#4B4845" : "#E7E2D8",
        preset === "night" ? "#635E5A" : "#F5F2EB",
        "daisy"
      );

      if (preset === "morning") {
        // Steaming Ceramic Coffee Mug
        octx.fillStyle = "rgba(0,0,0,0.28)";
        octx.beginPath();
        octx.ellipse(mugX, mugY + 2, 19, 4.5, 0, 0, Math.PI * 2);
        octx.fill();

        octx.strokeStyle = "#F5F0E6";
        octx.lineWidth = 4;
        octx.beginPath();
        octx.arc(mugX + 15, mugY - 14, 7.5, -Math.PI * 0.5, Math.PI * 0.5);
        octx.stroke();

        octx.fillStyle = "#F8F4EC";
        octx.beginPath();
        octx.roundRect(mugX - 15, mugY - 29, 30, 30, [4, 4, 9, 9]);
        octx.fill();
        octx.fillStyle = "#E6DDD0";
        octx.fillRect(mugX + 4, mugY - 28, 9, 27);
        octx.fillStyle = "#4A2C1D";
        octx.beginPath();
        octx.ellipse(mugX, mugY - 28, 13, 3.2, 0, 0, Math.PI * 2);
        octx.fill();

        // Open Notebook on Sill
        const nbW = isCompact ? 54 : 68;
        const nbH = isCompact ? 18 : 22;
        octx.fillStyle = "rgba(0,0,0,0.24)";
        octx.beginPath();
        octx.ellipse(notebookX, notebookY + 2, nbW * 0.65, 5, 0, 0, Math.PI * 2);
        octx.fill();

        octx.fillStyle = "#475569";
        octx.beginPath();
        octx.roundRect(notebookX - nbW * 0.54, notebookY - nbH * 0.55, nbW * 1.08, nbH * 0.72, 3);
        octx.fill();

        octx.fillStyle = "#FFFBEB";
        octx.beginPath();
        octx.moveTo(notebookX - nbW * 0.5, notebookY - nbH * 0.5);
        octx.quadraticCurveTo(notebookX - nbW * 0.25, notebookY - nbH * 0.85, notebookX, notebookY - nbH * 0.45);
        octx.quadraticCurveTo(notebookX + nbW * 0.25, notebookY - nbH * 0.85, notebookX + nbW * 0.5, notebookY - nbH * 0.5);
        octx.lineTo(notebookX + nbW * 0.5, notebookY - 2);
        octx.lineTo(notebookX - nbW * 0.5, notebookY - 2);
        octx.closePath();
        octx.fill();

        // Reading Glasses resting beside notebook
        const gx = notebookX + nbW * 0.82;
        const gy = notebookY - 2;
        octx.strokeStyle = "#5C3A21";
        octx.lineWidth = 2;
        octx.beginPath();
        octx.arc(gx - 8, gy - 4, 6.2, 0, Math.PI * 2);
        octx.moveTo(gx - 1.8, gy - 4);
        octx.lineTo(gx + 1.8, gy - 4);
        octx.arc(gx + 8, gy - 4, 6.2, 0, Math.PI * 2);
        octx.stroke();
      } else if (preset === "sunset") {
        // Note: Sunset Iced Coffee Cup is drawn in RAF so ice cubes & straw gently bob when tapped!
        // Closed Paperback Book
        const bx = notebookX + 18;
        const by = notebookY - 2;
        octx.fillStyle = "rgba(0,0,0,0.28)";
        octx.fillRect(bx - 32, by - 2, 64, 5);
        octx.fillStyle = "#9F4A54";
        octx.beginPath();
        octx.roundRect(bx - 30, by - 13, 60, 12, 3);
        octx.fill();
        octx.fillStyle = "#FEF3C7";
        octx.fillRect(bx - 26, by - 10, 52, 6);
        octx.fillStyle = "#F59E0B";
        octx.fillRect(bx + 12, by - 5, 4, 11);
      } else {
        // Warm Night: Chilled Glass of Cola w/ Ice Cubes + Centered Glowing Amber Candle base
        const gx = winLeft + winW * 0.34;
        const gy = sillTopY + 3;
        octx.fillStyle = "rgba(0,0,0,0.4)";
        octx.beginPath();
        octx.ellipse(gx, gy + 2, 14, 4, 0, 0, Math.PI * 2);
        octx.fill();

        octx.fillStyle = "rgba(226, 232, 240, 0.16)";
        octx.beginPath();
        octx.moveTo(gx - 12, gy - 36);
        octx.lineTo(gx + 12, gy - 36);
        octx.lineTo(gx + 9.5, gy);
        octx.lineTo(gx - 9.5, gy);
        octx.closePath();
        octx.fill();

        const colaGrad = octx.createLinearGradient(0, gy - 29, 0, gy);
        colaGrad.addColorStop(0, "#7C2D12");
        colaGrad.addColorStop(0.5, "#3B130B");
        colaGrad.addColorStop(1, "#1C0906");
        octx.fillStyle = colaGrad;
        octx.beginPath();
        octx.moveTo(gx - 10.5, gy - 28);
        octx.lineTo(gx + 10.5, gy - 28);
        octx.lineTo(gx + 8.5, gy - 1);
        octx.lineTo(gx - 8.5, gy - 1);
        octx.closePath();
        octx.fill();

        octx.fillStyle = "rgba(255, 237, 213, 0.35)";
        octx.fillRect(gx - 6, gy - 26, 6, 6);
        octx.fillRect(gx + 1, gy - 23, 5, 5);
        octx.strokeStyle = "rgba(255,255,255,0.35)";
        octx.lineWidth = 1.2;
        octx.beginPath();
        octx.moveTo(gx - 9, gy - 34);
        octx.lineTo(gx - 7, gy - 3);
        octx.stroke();

        // Centered Candle Brass Saucer + Pillar Wax
        octx.fillStyle = "#B45309";
        octx.beginPath();
        octx.ellipse(candleX, candleY + 1, 18, 4.5, 0, 0, Math.PI * 2);
        octx.fill();

        const waxGrad = octx.createLinearGradient(candleX - 10, 0, candleX + 10, 0);
        waxGrad.addColorStop(0, "#FDE68A");
        waxGrad.addColorStop(0.5, "#F59E0B");
        waxGrad.addColorStop(1, "#B45309");
        octx.fillStyle = waxGrad;
        octx.beginPath();
        octx.roundRect(candleX - 10, candleY - 28, 20, 28, 3);
        octx.fill();

        octx.strokeStyle = "#1C1917";
        octx.lineWidth = 1.5;
        octx.beginPath();
        octx.moveTo(candleX, candleY - 28);
        octx.lineTo(candleX, candleY - 33);
        octx.stroke();
      }

      octx.restore();
      bgCacheRef.current = offscreen;
    },
    []
  );

  // Rebuild cached backdrop cleanly on preset switch
  useEffect(() => {
    const { width, height, dpr } = sizeRef.current;
    if (width > 0 && height > 0) {
      buildCachedBackdrop(width, height, dpr, timePreset);
    }

    const particles = particlePoolRef.current;
    const layout = layoutRef.current;
    if (layout) {
      for (let i = 0; i < MAX_PARTICLES; i++) {
        const p = particles[i];
        p.active = true;
        if (timePreset === "night") {
          const col = (i % 11) / 10;
          const row = Math.floor(i / 11) / 3;
          p.x = layout.winLeft + layout.winW * (0.08 + col * 0.84) + (Math.random() - 0.5) * 18;
          p.y =
            layout.lawnBandTop +
            row * (layout.lawnBandBottom - layout.lawnBandTop) +
            (Math.random() - 0.5) * 14;
          p.vx = (Math.random() - 0.5) * 12;
          p.vy = (Math.random() - 0.5) * 8;
          p.size = 2.0 + (i % 3) * 0.9;
          p.tint = i % 2 === 0 ? "#D9F99D" : "#FDE047";
        } else {
          p.x = layout.winLeft + Math.random() * layout.winW;
          p.y = layout.winTop + Math.random() * layout.winH * 0.75;
          p.vx = 8 + Math.random() * 14;
          p.vy = 11 + Math.random() * 12;
          p.size = 2.3 + (i % 3) * 0.8;
          p.tint =
            timePreset === "morning"
              ? i % 2 === 0
                ? "#F9A8D4"
                : "#FDE68A"
              : i % 2 === 0
              ? "#FDBA74"
              : "#FBCFE8";
        }
      }

      const birds = birdPoolRef.current;
      for (let i = 0; i < MAX_BIRDS; i++) {
        const b = birds[i];
        if (timePreset === "night") {
          const slot = layout.sleepSlots[i % layout.sleepSlots.length];
          b.perchType = "tree";
          b.perchIndex = i % layout.sleepSlots.length;
          b.targetX = slot.x;
          b.targetY = slot.y;
          b.state = Math.hypot(b.x - slot.x, b.y - slot.y) > 24 ? "gliding" : "sleeping";
        } else if (b.state === "sleeping") {
          b.state = "gliding";
          b.perchType = i % 2 === 0 ? "bamboo" : "hedge";
          const slot =
            b.perchType === "bamboo"
              ? layout.bambooSlots[i % layout.bambooSlots.length]
              : layout.hedgeSlots[i % layout.hedgeSlots.length];
          b.targetX = slot.x;
          b.targetY = slot.y;
          b.stateTimer = 2.5 + i * 0.9;
        }
      }
    }
  }, [timePreset, buildCachedBackdrop]);

  // Setup ResizeObserver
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

      buildCachedBackdrop(rect.width, rect.height, dpr, timePresetRef.current);

      if (!initialized && layoutRef.current) {
        initialized = true;
        const l = layoutRef.current;
        const birds = birdPoolRef.current;
        for (let i = 0; i < MAX_BIRDS; i++) {
          const b = birds[i];
          if (i < 2) {
            const slot = l.bambooSlots[i % l.bambooSlots.length];
            b.x = slot.x;
            b.y = slot.y;
            b.targetX = slot.x;
            b.targetY = slot.y;
            b.state = "perching";
            b.perchType = "bamboo";
          } else {
            const slot = l.hedgeSlots[i % l.hedgeSlots.length];
            b.x = l.winLeft + l.winW * (0.25 + (i - 2) * 0.25);
            b.y = l.winTop + l.winH * (0.28 + (i % 2) * 0.14);
            b.targetX = slot.x;
            b.targetY = slot.y;
            b.state = "gliding";
            b.perchType = "hedge";
          }
        }

        const particles = particlePoolRef.current;
        for (let i = 0; i < MAX_PARTICLES; i++) {
          particles[i].x = l.winLeft + Math.random() * l.winW;
          particles[i].y = l.winTop + Math.random() * l.winH * 0.8;
        }
      }
    };

    applySize();

    const observer = new ResizeObserver(() => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(applySize, 85);
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      if (resizeTimer) clearTimeout(resizeTimer);
    };
  }, [buildCachedBackdrop]);

  // Draw graceful songbird with articulated claws/paws
  const drawBird = (ctx: CanvasRenderingContext2D, b: BirdSlot, timeSec: number) => {
    ctx.save();
    const bob =
      b.state === "sleeping"
        ? Math.sin(timeSec * 1.4 + b.breathPhase) * 0.9
        : b.state === "perching" || b.state === "hand"
        ? Math.sin(timeSec * 2.4 + b.breathPhase) * 0.8 - b.hopOffset
        : 0;
    ctx.translate(b.x, b.y + bob);
    ctx.scale(b.facing * b.scale, b.scale);

    // Articulated tiny bird legs & gripping claws/paws
    if (b.state !== "gliding") {
      ctx.strokeStyle = "#4A3428";
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-3, 4);
      ctx.lineTo(-4, 10);
      ctx.moveTo(-4, 10);
      ctx.lineTo(-7, 11.5);
      ctx.moveTo(-4, 10);
      ctx.lineTo(-1.5, 12);
      ctx.moveTo(3, 4);
      ctx.lineTo(3, 10);
      ctx.moveTo(3, 10);
      ctx.lineTo(0.5, 11.8);
      ctx.moveTo(3, 10);
      ctx.lineTo(6.5, 11.4);
      ctx.stroke();
    }

    // Tail feathers
    ctx.save();
    const tailPitch =
      b.state === "pecking"
        ? -0.35
        : b.state === "perching" || b.state === "hand"
        ? Math.sin(timeSec * 3 + b.breathPhase) * 0.06
        : 0;
    ctx.rotate(tailPitch);
    ctx.fillStyle = b.wingColor;
    ctx.beginPath();
    ctx.moveTo(-8, 1);
    ctx.lineTo(-22, -4);
    ctx.lineTo(-20, 3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Plump body & warm breast
    ctx.save();
    if (b.state === "pecking") {
      ctx.rotate(0.45);
    }

    ctx.fillStyle = b.bodyColor;
    ctx.beginPath();
    ctx.ellipse(0, 0, 11.5, 7.8, -0.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = b.bellyColor;
    ctx.beginPath();
    ctx.ellipse(2.5, 2.2, 8.2, 5.4, -0.1, 0, Math.PI);
    ctx.fill();

    // Wing
    if (b.state === "gliding") {
      const flapY = Math.sin(b.wingPhase) * 14;
      ctx.fillStyle = b.wingColor;
      ctx.beginPath();
      ctx.moveTo(-2, -2);
      ctx.quadraticCurveTo(-8, -6 - flapY, -16, -2 - flapY * 0.85);
      ctx.quadraticCurveTo(-6, 1, 2, 1);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = b.wingColor;
      ctx.beginPath();
      ctx.ellipse(-2.5, -0.4, 8.2, 4.4, -0.12, 0, Math.PI * 2);
      ctx.fill();
    }

    // Head, Beak & Eye
    ctx.save();
    ctx.translate(8.5, -5.2);
    ctx.rotate(b.headTilt);

    ctx.fillStyle = b.bodyColor;
    ctx.beginPath();
    ctx.arc(0, 0, 5.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#F59E0B";
    ctx.beginPath();
    ctx.moveTo(5, -1.2);
    ctx.lineTo(10.5, 0.5);
    ctx.lineTo(5, 2.1);
    ctx.closePath();
    ctx.fill();

    if (b.state === "sleeping") {
      ctx.strokeStyle = "#1E1B18";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(2.0, -0.5, 1.6, 0.15, Math.PI - 0.15);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#18181B";
      ctx.beginPath();
      ctx.arc(2.2, -1.0, 1.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(2.6, -1.4, 0.45, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    ctx.restore();
    ctx.restore();
  };

  // Main 60fps Audio-Safe Animation Loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const renderFrame = (now: number) => {
      rafId = requestAnimationFrame(renderFrame);
      if (isHiddenRef.current) {
        lastTime = now;
        return;
      }

      const canvas = canvasRef.current;
      const layout = layoutRef.current;
      if (!canvas || !layout) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const timeSec = now * 0.001;

      const { width, height, dpr } = sizeRef.current;
      if (width <= 0 || height <= 0) return;

      const preset = timePresetRef.current;
      const theme = TIME_THEMES[preset];

      // Check Hold-to-Call Bird activation threshold (190ms steady hold inside window)
      const hold = pointerHoldRef.current;
      if (hold.down && !hold.isHolding && hold.movedDist < 22 && now - hold.downAt >= 190) {
        hold.isHolding = true;
        hold.hasChirpedOnHand = false;
        setShowHint(false);
        const birds = birdPoolRef.current;
        let bestIdx = 0;
        let bestDist = Infinity;
        for (let i = 0; i < MAX_BIRDS; i++) {
          const d = Math.hypot(birds[i].x - hold.x, birds[i].y - hold.y);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = i;
          }
        }
        hold.birdIdx = bestIdx;
        const b = birds[bestIdx];
        b.state = "gliding";
        b.perchType = "hand";
        b.targetX = hold.x;
        b.targetY = hold.y - 11;
        b.facing = b.targetX >= b.x ? 1 : -1;
      }

      // Decay Swipe-the-Breeze gust & Curtain ripple
      const gust = breezeGustRef.current;
      gust.strength *= Math.pow(0.28, dt);
      gust.vx *= Math.pow(0.35, dt);
      const ripple = curtainRippleRef.current;
      ripple.amp *= Math.pow(0.3, dt);
      ripple.phase += dt * 7.5;

      if (fireflyPulseRef.current > 0) {
        fireflyPulseRef.current = Math.max(0, fireflyPulseRef.current - dt * 0.45);
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Stamp cached full-bleed static frame + outdoor scenery
      if (bgCacheRef.current) {
        ctx.drawImage(bgCacheRef.current, 0, 0, width, height);
      }

      // 2. CLIPPED OUTDOOR SKY, GARDEN & INTERACTIVE ELEMENTS
      ctx.save();
      ctx.beginPath();
      ctx.rect(layout.winLeft, layout.winTop, layout.winW, layout.winH + 14);
      ctx.clip();

      // 2A. Interactive Sky: Drifting & Splittable Clouds + Volumetric Sunbeams (Morning & Sunset)
      if (preset !== "night") {
        const clouds = cloudPoolRef.current;
        for (let c = 0; c < clouds.length; c++) {
          const cl = clouds[c];
          cl.xRatio += cl.driftSpeed * dt;
          if (cl.xRatio > 1.12) cl.xRatio = -0.12;

          if (cl.splitTimer > 0) {
            cl.splitTimer -= dt;
            if (cl.splitTimer <= 0) {
              cl.targetSplit = 0;
            }
          }
          cl.splitProgress += (cl.targetSplit - cl.splitProgress) * Math.min(1, dt * 3.2);
          if (cl.targetSplit > 0.5) {
            cl.sunbeamAlpha = Math.min(1, cl.sunbeamAlpha + dt * 2.2);
          } else {
            cl.sunbeamAlpha = Math.max(0, cl.sunbeamAlpha - dt * 0.8);
          }

          const cx = layout.winLeft + layout.winW * cl.xRatio;
          const cy = layout.winTop + layout.winH * cl.yRatio;
          const cr = layout.winW * cl.rRatio;
          const splitOffset = cl.splitProgress * cr * 0.85;

          // Volumetric sunbeam shining through parted clouds
          if (cl.sunbeamAlpha > 0.01) {
            const beamGrad = ctx.createLinearGradient(cx, cy, cx + 60, layout.winBottom);
            const warmCol = preset === "morning" ? "254, 249, 195" : "253, 186, 116";
            beamGrad.addColorStop(0, `rgba(${warmCol}, ${0.38 * cl.sunbeamAlpha})`);
            beamGrad.addColorStop(0.65, `rgba(${warmCol}, ${0.14 * cl.sunbeamAlpha})`);
            beamGrad.addColorStop(1, `rgba(${warmCol}, 0)`);
            ctx.fillStyle = beamGrad;
            ctx.beginPath();
            ctx.moveTo(cx - cr * 0.35, cy - 10);
            ctx.lineTo(cx + cr * 0.35, cy - 10);
            ctx.lineTo(cx + cr * 1.45, layout.winBottom);
            ctx.lineTo(cx - cr * 0.65, layout.winBottom);
            ctx.closePath();
            ctx.fill();
          }

          // Cloud halves (part seamlessly when clicked)
          const cloudColor =
            preset === "morning" ? "rgba(255, 255, 255, 0.78)" : "rgba(254, 215, 195, 0.65)";
          const cloudShade =
            preset === "morning" ? "rgba(219, 234, 254, 0.55)" : "rgba(251, 146, 120, 0.38)";

          // Left puff
          ctx.fillStyle = cloudShade;
          ctx.beginPath();
          ctx.ellipse(cx - cr * 0.35 - splitOffset, cy + 4, cr * 0.72, cr * 0.28, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = cloudColor;
          ctx.beginPath();
          ctx.ellipse(cx - cr * 0.35 - splitOffset, cy, cr * 0.7, cr * 0.27, 0, 0, Math.PI * 2);
          ctx.fill();

          // Right puff
          ctx.fillStyle = cloudShade;
          ctx.beginPath();
          ctx.ellipse(cx + cr * 0.32 + splitOffset, cy + 5, cr * 0.68, cr * 0.26, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = cloudColor;
          ctx.beginPath();
          ctx.ellipse(cx + cr * 0.32 + splitOffset, cy + 1, cr * 0.66, cr * 0.25, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Warm Night luminous shooting stars
        const stars = shootingStarPoolRef.current;
        for (let s = 0; s < MAX_SHOOTING_STARS; s++) {
          const st = stars[s];
          if (!st.active) continue;
          st.x += st.vx * dt;
          st.y += st.vy * dt;
          st.alpha -= dt * 0.88;
          if (st.alpha <= 0.02) {
            st.active = false;
            continue;
          }
          const mag = Math.hypot(st.vx, st.vy) || 1;
          const tailX = st.x - (st.vx / mag) * st.len;
          const tailY = st.y - (st.vy / mag) * st.len;
          const sGrad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
          sGrad.addColorStop(0, `rgba(255, 255, 255, ${st.alpha})`);
          sGrad.addColorStop(0.35, `rgba(253, 224, 71, ${st.alpha * 0.65})`);
          sGrad.addColorStop(1, "rgba(253, 224, 71, 0)");
          ctx.strokeStyle = sGrad;
          ctx.lineWidth = 2.4;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(st.x, st.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();

          ctx.fillStyle = `rgba(255, 255, 255, ${st.alpha})`;
          ctx.beginPath();
          ctx.arc(st.x, st.y, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2B. Ambient Petals / Night Fireflies Pool (swirled by Swipe-the-Breeze gusts + pulse at night)
      const particles = particlePoolRef.current;
      const fireflyBoost = 1 + fireflyPulseRef.current * 0.85;
      for (let i = 0; i < MAX_PARTICLES; i++) {
        const p = particles[i];
        if (!p.active) continue;

        if (gust.strength > 0.05) {
          const distToSwipe = Math.hypot(p.x - gust.x, p.y - gust.y);
          if (distToSwipe < 180) {
            const influence = (1 - distToSwipe / 180) * gust.strength;
            p.vx += gust.vx * 0.25 * influence * dt * 8;
            p.vy += Math.sin(timeSec * 8 + i) * 60 * influence * dt;
          }
        }

        if (preset === "night") {
          p.vx *= Math.pow(0.7, dt);
          p.vy *= Math.pow(0.7, dt);
          p.x += (p.vx + Math.sin(timeSec * 0.8 + p.phase) * 11) * dt;
          p.y += (p.vy + Math.cos(timeSec * 0.95 + p.phase) * 7) * dt;

          if (p.x < layout.winLeft + 18) p.x = layout.winLeft + 18;
          if (p.x > layout.winRight - 18) p.x = layout.winRight - 18;
          if (p.y < layout.lawnBandTop - 22) p.y = layout.lawnBandTop - 22;
          if (p.y > layout.lawnBandBottom) p.y = layout.lawnBandBottom;

          const pulse = Math.min(
            1,
            (0.28 + 0.72 * (0.5 + 0.5 * Math.sin(timeSec * 2.1 + p.phase))) * fireflyBoost
          );
          const glowR = p.size * (4.5 + fireflyPulseRef.current * 2.8);
          const fGrad = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, glowR);
          fGrad.addColorStop(0, `rgba(254, 240, 138, ${0.9 * pulse})`);
          fGrad.addColorStop(0.45, `rgba(190, 242, 100, ${0.36 * pulse})`);
          fGrad.addColorStop(1, "rgba(190, 242, 100, 0)");
          ctx.fillStyle = fGrad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, glowR, 0, Math.PI * 2);
          ctx.fill();
        } else {
          p.vx += ((8 + (i % 4) * 3) - p.vx) * Math.min(1, dt * 1.4);
          p.vy += ((11 + (i % 5) * 3) - p.vy) * Math.min(1, dt * 1.4);
          p.x += (p.vx + Math.sin(timeSec * p.speed + p.phase) * 14) * dt;
          p.y += p.vy * dt;
          p.rot += p.rotSpeed * dt;
          if (p.y > layout.winBottom + 10 || p.x > layout.winRight + 14) {
            p.x = layout.winLeft + Math.random() * layout.winW * 0.92;
            p.y = layout.winTop - 8;
          }
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.tint;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.78, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // 2C. Hanging Rustic Bamboo Perch & Brass Wind-Bell (swings dynamically with breeze gusts)
      const bSwing = bambooSwingRef.current;
      const targetOffsetX = Math.sin(timeSec * 1.05) * 2.5 + gust.vx * 0.045;
      bSwing.velX += (targetOffsetX - bSwing.offsetX) * 12 * dt - bSwing.velX * 2.2 * dt;
      bSwing.offsetX += bSwing.velX * dt;
      bSwing.tilt = bSwing.offsetX * 0.0025;

      const curBambooX1 = layout.bambooX1 + bSwing.offsetX;
      const curBambooX2 = layout.bambooX2 + bSwing.offsetX;
      const curBellX = layout.bellX + bSwing.offsetX;

      ctx.strokeStyle = preset === "night" ? "#57473B" : "#9A7B5C";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(layout.bambooX1 + 18, layout.winTop - 2);
      ctx.lineTo(curBambooX1 + 18, layout.bambooY);
      ctx.moveTo(layout.bambooX2 - 18, layout.winTop - 2);
      ctx.lineTo(curBambooX2 - 18, layout.bambooY);
      ctx.stroke();

      ctx.save();
      ctx.translate((curBambooX1 + curBambooX2) * 0.5, layout.bambooY);
      ctx.rotate(bSwing.tilt);
      const halfBambooW = (curBambooX2 - curBambooX1) * 0.5;
      const bambooGrad = ctx.createLinearGradient(0, -4, 0, 4);
      if (preset === "night") {
        bambooGrad.addColorStop(0, "#5C4D36");
        bambooGrad.addColorStop(1, "#2D2519");
      } else {
        bambooGrad.addColorStop(0, "#B7A46A");
        bambooGrad.addColorStop(0.5, "#8E7A44");
        bambooGrad.addColorStop(1, "#5E4F28");
      }
      ctx.fillStyle = bambooGrad;
      ctx.beginPath();
      ctx.roundRect(-halfBambooW, -3.5, halfBambooW * 2, 7, 3.5);
      ctx.fill();

      ctx.strokeStyle = "rgba(38, 28, 14, 0.55)";
      ctx.lineWidth = 1.6;
      [-0.52, 0.12, 0.68].forEach((r) => {
        const nx = halfBambooW * r;
        ctx.beginPath();
        ctx.moveTo(nx, -4);
        ctx.lineTo(nx, 4);
        ctx.stroke();
      });
      ctx.restore();

      // Bell pendulum physics
      const swing = bellSwingRef.current;
      const breezeTorque = Math.sin(timeSec * 1.15) * 0.04 + gust.vx * 0.008;
      const springAccel = -14.5 * swing.angle - 1.35 * swing.angVel + breezeTorque;
      swing.angVel += springAccel * dt;
      swing.angle += swing.angVel * dt;

      const waves = bellWavePoolRef.current;
      for (let i = 0; i < MAX_BELL_WAVES; i++) {
        const w = waves[i];
        if (!w.active) continue;
        w.radius += 52 * dt;
        w.alpha -= 0.45 * dt;
        if (w.alpha <= 0.02) {
          w.active = false;
          continue;
        }
        ctx.strokeStyle = `rgba(253, 224, 71, ${w.alpha})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(curBellX, layout.bellY, w.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.save();
      ctx.translate(curBellX, layout.bambooY + 3);
      ctx.rotate(swing.angle);

      const cordLen = layout.bellY - (layout.bambooY + 3);
      ctx.strokeStyle = preset === "night" ? "#78624D" : "#B49772";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, cordLen);
      ctx.stroke();

      const br = layout.bellRadius;
      const brassGrad = ctx.createRadialGradient(-br * 0.3, cordLen - br * 0.2, 1.5, 0, cordLen, br * 1.2);
      brassGrad.addColorStop(0, "#FEF08A");
      brassGrad.addColorStop(0.5, "#D97706");
      brassGrad.addColorStop(1, "#78350F");
      ctx.fillStyle = brassGrad;
      ctx.beginPath();
      ctx.arc(0, cordLen, br, Math.PI, 0);
      ctx.lineTo(br * 1.12, cordLen + br * 0.45);
      ctx.lineTo(-br * 1.12, cordLen + br * 0.45);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#B45309";
      ctx.beginPath();
      ctx.arc(0, cordLen + br * 0.52, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(swing.angle * 0.65);
      ctx.fillStyle = preset === "night" ? "rgba(254, 243, 199, 0.78)" : "rgba(255, 251, 235, 0.92)";
      ctx.fillRect(-3.5, cordLen + br * 0.72, 7, 22);
      ctx.fillStyle = "#EC4899";
      ctx.fillRect(-3.5, cordLen + br * 0.72 + 16, 7, 3);
      ctx.restore();

      // 2D. Scattered Birdseed Pool
      const seeds = seedPoolRef.current;
      for (let i = 0; i < MAX_SEEDS; i++) {
        const s = seeds[i];
        if (!s.active) continue;
        if (!s.settled) {
          s.vy += 180 * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          if (s.y >= s.targetY) {
            s.y = s.targetY;
            s.settled = true;
          }
        } else {
          s.alpha -= dt * 0.045;
          if (s.alpha <= 0.03) {
            s.active = false;
            continue;
          }
        }
        ctx.fillStyle = `rgba(251, 191, 36, ${s.alpha})`;
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, s.size, s.size * 0.68, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2E. Warm Gold Seed-Sparkle Halo while user holds pointer to call bird to fingertip
      if (hold.isHolding) {
        const pulse = 0.7 + 0.3 * Math.sin(timeSec * 5.5);
        const halo = ctx.createRadialGradient(hold.x, hold.y, 1, hold.x, hold.y, 24 * pulse);
        halo.addColorStop(0, "rgba(254, 240, 138, 0.85)");
        halo.addColorStop(0.45, "rgba(251, 191, 36, 0.32)");
        halo.addColorStop(1, "rgba(251, 191, 36, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(hold.x, hold.y, 24 * pulse, 0, Math.PI * 2);
        ctx.fill();

        // Tiny glowing seed grains at cursor tip
        ctx.fillStyle = "#FEF08A";
        for (let g = 0; g < 3; g++) {
          const ang = timeSec * 2.2 + g * 2.1;
          ctx.beginPath();
          ctx.arc(hold.x + Math.cos(ang) * 4.5, hold.y + Math.sin(ang) * 2.5, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2F. Calm Songbirds & Hand-Perching Physics
      const birds = birdPoolRef.current;
      if (
        preset !== "night" &&
        birdsongAudioRef.current &&
        Date.now() > nextAmbientChirpAtRef.current
      ) {
        nextAmbientChirpAtRef.current = Date.now() + 4500 + Math.random() * 4500;
        playChirpSafe(Math.floor(Math.random() * 5));
      }

      for (let i = 0; i < MAX_BIRDS; i++) {
        const b = birds[i];
        b.stateTimer -= dt;

        // Track user's fingertip live while held
        if (hold.isHolding && hold.birdIdx === i) {
          b.targetX = hold.x;
          b.targetY = hold.y - 11;
          if (b.state === "hand") {
            b.x += (b.targetX - b.x) * Math.min(1, dt * 14);
            b.y += (b.targetY - b.y) * Math.min(1, dt * 14);
            b.headTilt = Math.sin(timeSec * 3.8) * 0.22;
            b.hopOffset = Math.max(0, b.hopOffset - dt * 18);
          } else {
            b.state = "gliding";
            b.perchType = "hand";
          }
        } else if (b.state === "hand" || b.perchType === "hand") {
          // Released pointer: smoothly glide back to bamboo or tree perch
          b.state = "gliding";
          if (preset === "night") {
            const slot = layout.sleepSlots[i % layout.sleepSlots.length];
            b.perchType = "tree";
            b.targetX = slot.x;
            b.targetY = slot.y;
          } else {
            const slot = layout.bambooSlots[i % layout.bambooSlots.length];
            b.perchType = "bamboo";
            b.targetX = slot.x;
            b.targetY = slot.y;
          }
        }

        // Sync bamboo-perched birds gently with bamboo sway
        if (b.state === "perching" && b.perchType === "bamboo") {
          b.x = layout.bambooSlots[b.perchIndex % layout.bambooSlots.length].x + bSwing.offsetX;
        }

        if (b.state === "gliding") {
          const dx = b.targetX - b.x;
          const dy = b.targetY - b.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 10) {
            b.x = b.targetX;
            b.y = b.targetY;
            b.vx = 0;
            b.vy = 0;
            if (b.perchType === "hand" && hold.isHolding && hold.birdIdx === i) {
              b.state = "hand";
              b.hopOffset = 4;
              if (!hold.hasChirpedOnHand) {
                hold.hasChirpedOnHand = true;
                playChirpSafe(i);
              }
            } else if (preset === "night" || b.perchType === "tree") {
              b.state = "sleeping";
              b.stateTimer = 8;
            } else if (b.perchType === "seed") {
              b.state = "pecking";
              b.stateTimer = 2.6 + Math.random() * 1.4;
            } else {
              b.state = "perching";
              b.stateTimer = 4.5 + Math.random() * 4.5;
            }
          } else {
            const speed = b.perchType === "hand" ? 135 : preset === "night" ? 68 : 74;
            const desiredVx = (dx / dist) * speed;
            const desiredVy = (dy / dist) * speed + Math.sin(timeSec * 2.2 + i) * 9;
            b.vx += (desiredVx - b.vx) * Math.min(1, dt * 4.2);
            b.vy += (desiredVy - b.vy) * Math.min(1, dt * 4.2);
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            if (Math.abs(b.vx) > 4) {
              b.facing = b.vx >= 0 ? 1 : -1;
            }
            b.wingPhase += dt * 12;
          }
        } else if (b.state === "perching") {
          b.hopTimer -= dt;
          if (b.hopTimer <= 0) {
            b.hopTimer = 1.6 + Math.random() * 2.2;
            b.headTilt = (Math.random() - 0.5) * 0.28;
            b.hopOffset = 4.5;
            if (Math.random() < 0.35) {
              b.facing = b.facing === 1 ? -1 : 1;
            }
          }
          b.hopOffset = Math.max(0, b.hopOffset - dt * 18);

          if (b.stateTimer <= 0 && preset !== "night") {
            b.state = "gliding";
            const useBamboo = Math.random() < 0.45;
            if (useBamboo) {
              b.perchType = "bamboo";
              const idx = (b.perchIndex + 1 + i) % layout.bambooSlots.length;
              b.perchIndex = idx;
              b.targetX = layout.bambooSlots[idx].x + bSwing.offsetX;
              b.targetY = layout.bambooSlots[idx].y;
            } else {
              b.perchType = "hedge";
              const idx = (b.perchIndex + 1 + i) % layout.hedgeSlots.length;
              b.perchIndex = idx;
              b.targetX = layout.hedgeSlots[idx].x;
              b.targetY = layout.hedgeSlots[idx].y;
            }
            b.stateTimer = 5 + Math.random() * 3;
          }
        } else if (b.state === "pecking") {
          b.headTilt = Math.sin(timeSec * 9 + i) * 0.18;
          if (b.stateTimer <= 0) {
            b.headTilt = 0;
            b.state = "gliding";
            if (preset === "night") {
              const slot = layout.sleepSlots[i % layout.sleepSlots.length];
              b.perchType = "tree";
              b.targetX = slot.x;
              b.targetY = slot.y;
            } else {
              const slot = layout.bambooSlots[i % layout.bambooSlots.length];
              b.perchType = "bamboo";
              b.targetX = slot.x + bSwing.offsetX;
              b.targetY = slot.y;
            }
            b.stateTimer = 4.5;
          }
        } else if (b.state === "sleeping") {
          b.headTilt = 0.12;
        }

        drawBird(ctx, b, timeSec);
      }

      // 2G. TWO INTERTWINING DARK-EMERALD VINE STEMS + 9 ORGANIC HANGING IVY TENDRILS & ROSE-PINK BUDS
      const vineStartX = layout.winLeft - 4;
      const vineEndX = layout.winRight + 4;
      const vineSpan = vineEndX - vineStartX;

      // Stem 1 (#166534)
      ctx.strokeStyle = preset === "night" ? "#0D3321" : "#166534";
      ctx.lineWidth = 2.8;
      ctx.lineCap = "round";
      ctx.beginPath();
      for (let step = 0; step <= 24; step++) {
        const t = step / 24;
        const vx = vineStartX + vineSpan * t;
        const vy =
          layout.winTop +
          10 +
          Math.sin(t * Math.PI * 3.5 + 0.4) * 5 +
          Math.sin(timeSec * 0.8 + t * 5) * 1.5;
        if (step === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.stroke();

      // Intertwining Stem 2 (#15803D)
      ctx.strokeStyle = preset === "night" ? "#12422B" : "#15803D";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let step = 0; step <= 24; step++) {
        const t = step / 24;
        const vx = vineStartX + vineSpan * t;
        const vy =
          layout.winTop +
          12 +
          Math.cos(t * Math.PI * 3.5) * 5.5 +
          Math.cos(timeSec * 0.85 + t * 4) * 1.4;
        if (step === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.stroke();

      // Warm fairy-light / dewdrop accents woven along the top vine garland
      const fairyCount = 11;
      for (let f = 0; f < fairyCount; f++) {
        const t = (f + 0.5) / fairyCount;
        const fx = vineStartX + vineSpan * t;
        const fy =
          layout.winTop +
          11 +
          Math.sin(t * Math.PI * 3.5 + 0.4) * 5 +
          Math.sin(timeSec * 0.8 + t * 5) * 1.5;
        const sparkle = 0.55 + 0.45 * Math.sin(timeSec * 2.4 + f * 1.3);
        const haloR = preset === "night" ? 11 : 8;
        const fGlow = ctx.createRadialGradient(fx, fy, 0.5, fx, fy, haloR);
        if (preset === "morning") {
          fGlow.addColorStop(0, `rgba(255, 251, 235, ${0.88 * sparkle})`);
          fGlow.addColorStop(0.5, `rgba(224, 242, 254, ${0.42 * sparkle})`);
          fGlow.addColorStop(1, "rgba(224, 242, 254, 0)");
        } else {
          fGlow.addColorStop(0, `rgba(254, 240, 138, ${0.95 * sparkle})`);
          fGlow.addColorStop(0.45, `rgba(251, 191, 36, ${0.42 * sparkle})`);
          fGlow.addColorStop(1, "rgba(251, 191, 36, 0)");
        }
        ctx.fillStyle = fGlow;
        ctx.beginPath();
        ctx.arc(fx, fy, haloR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = preset === "morning" ? "#FFFFFF" : "#FEF9C3";
        ctx.beginPath();
        ctx.arc(fx, fy, 1.9, 0, Math.PI * 2);
        ctx.fill();
      }

      // Hanging Ivy Tendrils with paired overlapping emerald/lime leaves + glowing rose-pink flower buds
      const tendrils = ivyTendrilsRef.current;
      const tendrilCount = width < 768 ? 7 : tendrils.length;
      const leafColors =
        preset === "night"
          ? ["#133B27", "#194D33", "#1F5D3E"]
          : ["#16A34A", "#22C55E", "#4ADE80"];

      for (let idx = 0; idx < tendrilCount; idx++) {
        const td = tendrils[Math.floor((idx / tendrilCount) * tendrils.length)];
        const rootX = layout.winLeft + layout.winW * td.xRatio;
        const rootY = layout.winTop + 8 + (idx % 2) * 3;
        const tendrilLen = layout.winH * td.lengthRatio;

        // Breeze + gust sway
        const ambientSway = Math.sin(timeSec * 1.2 + td.phase) * 5.5;
        const gustPush = gust.vx * 0.045 * gust.strength;
        td.swayOffset += (ambientSway + gustPush - td.swayOffset) * Math.min(1, dt * 4.5);

        const tipX = rootX + td.swayOffset;
        const tipY = rootY + tendrilLen;
        const ctrlX = rootX + td.swayOffset * 0.45;
        const ctrlY = rootY + tendrilLen * 0.55;

        // Thin vertical tendril stem
        ctx.strokeStyle = preset === "night" ? "#113824" : "#15803D";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(rootX, rootY);
        ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
        ctx.stroke();

        // Paired overlapping rounded-oval emerald & lime leaves down the tendril
        for (let p = 0; p < td.leafPairs; p++) {
          const u = (p + 0.6) / (td.leafPairs + 0.5);
          const inv = 1 - u;
          const sx = inv * inv * rootX + 2 * inv * u * ctrlX + u * u * tipX;
          const sy = inv * inv * rootY + 2 * inv * u * ctrlY + u * u * tipY;
          const leafScale = 1.0 - u * 0.25;

          for (const side of [-1, 1] as const) {
            ctx.save();
            ctx.translate(sx, sy);
            ctx.rotate(
              side * (0.72 + Math.sin(timeSec * 1.4 + p + td.phase) * 0.06) +
                td.swayOffset * 0.012
            );
            ctx.scale(leafScale, leafScale);

            const col = leafColors[(p + (side > 0 ? 1 : 0)) % leafColors.length];
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.ellipse(0, 7.2, 4.4, 7.6, 0, 0, Math.PI * 2);
            ctx.fill();

            // Subtle leaf midrib shading
            ctx.strokeStyle = preset === "night" ? "rgba(5, 25, 14, 0.55)" : "rgba(20, 83, 45, 0.45)";
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(0, 1.5);
            ctx.lineTo(0, 12.8);
            ctx.stroke();

            ctx.restore();
          }
        }

        // Luminous rose-pink flower bud (#F472B6 with soft cream-pink center & gentle glow) at every tendril tip
        if (td.hasFlower) {
          const budPulse = 0.85 + 0.15 * Math.sin(timeSec * 2.1 + td.phase);
          const budGlow = ctx.createRadialGradient(tipX, tipY + 5, 1, tipX, tipY + 5, 14 * budPulse);
          budGlow.addColorStop(
            0,
            preset === "night" ? "rgba(244, 114, 182, 0.48)" : "rgba(244, 114, 182, 0.62)"
          );
          budGlow.addColorStop(1, "rgba(244, 114, 182, 0)");
          ctx.fillStyle = budGlow;
          ctx.beginPath();
          ctx.arc(tipX, tipY + 5, 14 * budPulse, 0, Math.PI * 2);
          ctx.fill();

          // Outer rose-pink petals (#F472B6)
          ctx.fillStyle = preset === "night" ? "#DB5195" : "#F472B6";
          ctx.beginPath();
          ctx.ellipse(tipX - 2.6, tipY + 5, 3.6, 5.2, -0.22, 0, Math.PI * 2);
          ctx.ellipse(tipX + 2.6, tipY + 5, 3.6, 5.2, 0.22, 0, Math.PI * 2);
          ctx.fill();

          // Soft cream-pink center & glossy specular highlight
          ctx.fillStyle = preset === "night" ? "#F9A8D4" : "#FCE7F3";
          ctx.beginPath();
          ctx.ellipse(tipX, tipY + 5.2, 2.8, 4.2, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
          ctx.beginPath();
          ctx.arc(tipX - 1.3, tipY + 3.0, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore(); // end outdoor clip

      // 3. TIME-SPECIFIC INTERACTIVE WINDOWSILL OVERLAYS (Drawn over sill cleanly)
      if (preset === "morning") {
        // Rising steam wisps over Morning coffee mug
        const steams = steamPoolRef.current;
        for (let i = 0; i < MAX_STEAM; i++) {
          const s = steams[i];
          if (!s.active || s.isSmoke) continue;
          s.y += s.vy * dt;
          s.x += (s.vx + Math.sin(timeSec * 1.8 + s.phase) * 7) * dt;
          s.alpha -= dt * 0.095;
          if (s.alpha <= 0.01 || s.y < layout.mugY - 95) {
            if (i < 9) {
              s.x = layout.mugX + (Math.random() - 0.5) * 10;
              s.y = layout.mugY - 30;
              s.vx = 0;
              s.vy = -16 - Math.random() * 10;
              s.alpha = 0.22;
              s.radius = 4 + Math.random() * 3.5;
            } else {
              s.active = false;
            }
          }
          ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
          ctx.fill();
        }

        // Open Notebook fluttering & clickable page-flip animation
        const nbW = width < 768 ? 54 : 68;
        const flip = pageFlipRef.current;
        if (flip.active) {
          flip.progress += dt * 1.85;
          if (flip.progress >= 1) {
            flip.active = false;
            flip.progress = 0;
          }
          const t = flip.progress;
          const arcX = layout.notebookX + (0.42 - t * 0.84) * nbW;
          const arcLift = Math.sin(t * Math.PI) * 24;
          ctx.fillStyle = "rgba(255, 252, 240, 0.96)";
          ctx.strokeStyle = "rgba(214, 198, 172, 0.8)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(layout.notebookX, layout.notebookY - 5);
          ctx.quadraticCurveTo(
            (layout.notebookX + arcX) * 0.5,
            layout.notebookY - 14 - arcLift,
            arcX,
            layout.notebookY - 9 - arcLift * 0.5
          );
          ctx.lineTo(arcX, layout.notebookY - 3);
          ctx.lineTo(layout.notebookX, layout.notebookY - 3);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          const pageLift = Math.abs(Math.sin(timeSec * 1.15)) * 7;
          ctx.fillStyle = "rgba(255, 253, 244, 0.92)";
          ctx.beginPath();
          ctx.moveTo(layout.notebookX, layout.notebookY - 10);
          ctx.quadraticCurveTo(
            layout.notebookX + nbW * 0.2,
            layout.notebookY - 19 - pageLift,
            layout.notebookX + nbW * 0.42,
            layout.notebookY - 11 - pageLift * 0.55
          );
          ctx.lineTo(layout.notebookX + nbW * 0.42, layout.notebookY - 4);
          ctx.lineTo(layout.notebookX, layout.notebookY - 3);
          ctx.closePath();
          ctx.fill();
        }
      } else if (preset === "sunset") {
        // Animated Sunset Iced Coffee Cup (ice cubes & straw gently bob when tapped)
        if (iceBobRef.current > 0) {
          iceBobRef.current = Math.max(0, iceBobRef.current - dt * 1.7);
        }
        const iceTilt = Math.sin(timeSec * 14) * iceBobRef.current * 2.4;
        const cx = layout.mugX;
        const cy = layout.mugY;

        ctx.fillStyle = "rgba(0,0,0,0.28)";
        ctx.beginPath();
        ctx.ellipse(cx, cy + 2, 16, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "rgba(255, 255, 255, 0.36)";
        ctx.beginPath();
        ctx.moveTo(cx - 14, cy - 34);
        ctx.lineTo(cx + 14, cy - 34);
        ctx.lineTo(cx + 10, cy);
        ctx.lineTo(cx - 10, cy);
        ctx.closePath();
        ctx.fill();

        const coffeeGrad = ctx.createLinearGradient(0, cy - 31, 0, cy);
        coffeeGrad.addColorStop(0, "#78350F");
        coffeeGrad.addColorStop(0.55, "#B45309");
        coffeeGrad.addColorStop(1, "#E7C7A5");
        ctx.fillStyle = coffeeGrad;
        ctx.beginPath();
        ctx.moveTo(cx - 12.5, cy - 30);
        ctx.lineTo(cx + 12.5, cy - 30);
        ctx.lineTo(cx + 9, cy - 1);
        ctx.lineTo(cx - 9, cy - 1);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
        ctx.fillRect(cx - 7 + iceTilt * 0.3, cy - 28 + Math.abs(iceTilt) * 0.5, 6, 6);
        ctx.fillRect(cx + 2 - iceTilt * 0.4, cy - 26 - iceTilt * 0.4, 5, 5);

        ctx.fillStyle = "rgba(255, 255, 255, 0.48)";
        ctx.beginPath();
        ctx.arc(cx, cy - 34, 14, Math.PI, 0);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.6)";
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.strokeStyle = "#16A34A";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx + 2, cy - 14);
        ctx.lineTo(cx + 11 + iceTilt * 0.6, cy - 54);
        ctx.stroke();
      } else {
        // Warm Night: Toggleable Candle Flame vs Curling Silver Smoke Wisp
        const cx = layout.candleX;
        const cy = layout.candleY - 34;

        if (candleLitRef.current) {
          const flicker = Math.sin(timeSec * 7.5) * 1.3 + Math.cos(timeSec * 13.1) * 0.7;
          const candleGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 130 + flicker * 4);
          candleGlow.addColorStop(0, "rgba(251, 191, 36, 0.44)");
          candleGlow.addColorStop(0.35, "rgba(245, 158, 11, 0.16)");
          candleGlow.addColorStop(1, "rgba(245, 158, 11, 0)");
          ctx.fillStyle = candleGlow;
          ctx.beginPath();
          ctx.arc(cx, cy, 136, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#F59E0B";
          ctx.beginPath();
          ctx.moveTo(cx, cy - 13 + flicker * 0.4);
          ctx.quadraticCurveTo(cx + 5.5, cy - 3, cx, cy + 3);
          ctx.quadraticCurveTo(cx - 5.5, cy - 3, cx, cy - 13 + flicker * 0.4);
          ctx.fill();

          ctx.fillStyle = "#FEF3C7";
          ctx.beginPath();
          ctx.ellipse(cx + flicker * 0.18, cy - 3, 2.1, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Curling silver smoke wisps when candle is blown out
          const steams = steamPoolRef.current;
          for (let i = 0; i < MAX_STEAM; i++) {
            const s = steams[i];
            if (!s.active || !s.isSmoke) continue;
            s.y += s.vy * dt;
            s.x += (s.vx + Math.sin(timeSec * 2.5 + s.phase) * 9) * dt;
            s.alpha -= dt * 0.16;
            if (s.alpha <= 0.01 || s.y < cy - 95) {
              s.x = cx + (Math.random() - 0.5) * 3;
              s.y = cy;
              s.vx = (Math.random() - 0.5) * 8;
              s.vy = -18 - Math.random() * 10;
              s.alpha = 0.34;
              s.radius = 2.8 + Math.random() * 2.4;
            }
            ctx.fillStyle = `rgba(203, 213, 225, ${s.alpha})`;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 4. SLIDING PLEATED LINEN FOCUS CURTAINS (Edge-to-Edge with dynamic breeze ripple)
      const shadeFrac = Math.max(0, Math.min(1, curtainShadeRef.current / 100));
      const minPanelW = Math.max(18, layout.winW * 0.032);
      const maxPanelW = layout.winW * 0.51;
      const panelW = minPanelW + (maxPanelW - minPanelW) * shadeFrac;
      const curtainTop = layout.winTop - 12;
      const curtainH = layout.winH + 12;

      // Full-bleed curtain rod across the very top
      ctx.fillStyle = theme.woodShadow;
      ctx.fillRect(0, curtainTop - 3, width, 5);

      const drawCurtainPanel = (startX: number, panelWidth: number, isRight: boolean) => {
        const pleatCount = Math.max(3, Math.round(panelWidth / 20));
        const pleatW = panelWidth / pleatCount;
        const edgeRipple = Math.sin(ripple.phase + (isRight ? 1.2 : 0)) * ripple.amp * 8;

        ctx.save();
        ctx.fillStyle = theme.curtainBase;
        ctx.beginPath();
        if (!isRight) {
          ctx.moveTo(startX, curtainTop);
          ctx.lineTo(startX + panelWidth, curtainTop);
          ctx.quadraticCurveTo(
            startX + panelWidth + edgeRipple,
            curtainTop + curtainH * 0.5,
            startX + panelWidth + edgeRipple * 0.5,
            curtainTop + curtainH
          );
          ctx.lineTo(startX, curtainTop + curtainH);
        } else {
          ctx.moveTo(startX, curtainTop);
          ctx.lineTo(startX + panelWidth, curtainTop);
          ctx.lineTo(startX + panelWidth, curtainTop + curtainH);
          ctx.lineTo(startX + edgeRipple * 0.5, curtainTop + curtainH);
          ctx.quadraticCurveTo(
            startX + edgeRipple,
            curtainTop + curtainH * 0.5,
            startX,
            curtainTop
          );
        }
        ctx.closePath();
        ctx.fill();

        const glowGrad = ctx.createLinearGradient(
          isRight ? startX : startX + panelWidth,
          0,
          isRight ? startX + panelWidth : startX,
          0
        );
        glowGrad.addColorStop(0, theme.curtainGlow);
        glowGrad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glowGrad;
        ctx.fillRect(startX, curtainTop, panelWidth, curtainH);

        for (let p = 0; p < pleatCount; p++) {
          const px = startX + p * pleatW;
          const foldGrad = ctx.createLinearGradient(px, 0, px + pleatW, 0);
          foldGrad.addColorStop(0, theme.curtainPleat);
          foldGrad.addColorStop(0.5, "rgba(255,255,255,0.08)");
          foldGrad.addColorStop(1, theme.curtainPleat);
          ctx.fillStyle = foldGrad;
          ctx.fillRect(px, curtainTop, pleatW, curtainH);
        }

        ctx.strokeStyle = theme.woodHighlight;
        ctx.lineWidth = 1.8;
        for (let r = 0; r <= pleatCount; r += 2) {
          const rx = startX + Math.min(panelWidth - 4, r * pleatW + 4);
          ctx.beginPath();
          ctx.arc(rx, curtainTop - 0.5, 3.4, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      };

      drawCurtainPanel(layout.frameThick * 0.2, panelW, false);
      drawCurtainPanel(width - layout.frameThick * 0.2 - panelW, panelW, true);

      ctx.restore();
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [playChirpSafe]);

  // Pointer Down: initialize Hold-to-Call OR Swipe tracking
  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    setShowHint(false);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const now = performance.now();

    pointerHoldRef.current = {
      down: true,
      isHolding: false,
      downAt: now,
      x,
      y,
      lastX: x,
      lastY: y,
      lastMoveAt: now,
      movedDist: 0,
      birdIdx: 0,
      hasChirpedOnHand: false,
    };
  };

  // Pointer Move: detect Swipe-the-Breeze gusts OR update Hold-to-Call bird target
  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const hold = pointerHoldRef.current;
    if (!hold.down) return;
    const canvas = canvasRef.current;
    const layout = layoutRef.current;
    if (!canvas || !layout) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const now = performance.now();

    const stepDx = x - hold.lastX;
    const stepDy = y - hold.lastY;
    const stepDist = Math.hypot(stepDx, stepDy);
    const dtMs = Math.max(8, now - hold.lastMoveAt);

    hold.movedDist += stepDist;
    hold.x = x;
    hold.y = y;
    hold.lastX = x;
    hold.lastY = y;
    hold.lastMoveAt = now;

    // Swipe-the-Breeze Gusts if swiping across the open window quickly (not holding stationary)
    if (!hold.isHolding && stepDist > 6 && y < layout.sillTopY) {
      const speedPxSec = (stepDist / dtMs) * 1000;
      if (speedPxSec > 240) {
        const gust = breezeGustRef.current;
        gust.vx = Math.max(-420, Math.min(420, (stepDx / dtMs) * 1000 * 0.45));
        gust.strength = Math.min(1.5, gust.strength + 0.45);
        gust.x = x;
        gust.y = y;

        curtainRippleRef.current.amp = Math.min(1.2, curtainRippleRef.current.amp + 0.5);
        bellSwingRef.current.angVel += Math.sign(gust.vx || 1) * 0.22;

        if (now - gust.lastGustSoundAt > 700) {
          gust.lastGustSoundAt = now;
          triggerRingWindBell(0.32);
        }
      }
    }
  };

  // Pointer Up / Cancel: Handle quick-tap interactions if not a long-hold or big swipe
  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const hold = pointerHoldRef.current;
    const wasHolding = hold.isHolding;
    const movedDist = hold.movedDist;
    hold.down = false;
    hold.isHolding = false;

    if (wasHolding || movedDist > 26) {
      return;
    }

    const canvas = canvasRef.current;
    const layout = layoutRef.current;
    if (!canvas || !layout) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const preset = timePresetRef.current;

    // 1. Check hit on Hanging Brass Wind-Bell
    const curBellX = layout.bellX + bambooSwingRef.current.offsetX;
    if (Math.hypot(x - curBellX, y - layout.bellY) <= layout.bellRadius * 2.5) {
      triggerRingWindBell(0.75);
      return;
    }

    // 2. Check hit on Clickable Windowsill Items (within sill zone)
    if (y >= layout.sillTopY - 62) {
      if (preset === "morning") {
        // Morning Steaming Mug
        if (Math.hypot(x - layout.mugX, y - (layout.mugY - 14)) <= 32) {
          spawnSteamBurst(layout.mugX, layout.mugY - 28, false, 7);
          return;
        }
        // Morning Open Book
        if (Math.abs(x - layout.notebookX) <= 44 && Math.abs(y - (layout.notebookY - 8)) <= 24) {
          pageFlipRef.current = { active: true, progress: 0 };
          playPageFlipSafe();
          return;
        }
      } else if (preset === "sunset") {
        // Sunset Iced Coffee Cup
        if (Math.hypot(x - layout.mugX, y - (layout.mugY - 24)) <= 34) {
          iceBobRef.current = 1.0;
          playIceClinkSafe();
          return;
        }
      } else if (preset === "night") {
        // Night Centered Candle (toggle flame <-> silver smoke wisp)
        if (Math.hypot(x - layout.candleX, y - (layout.candleY - 20)) <= 34) {
          candleLitRef.current = !candleLitRef.current;
          if (!candleLitRef.current) {
            spawnSteamBurst(layout.candleX, layout.candleY - 34, true, 9);
          }
          return;
        }
      }
    }

    // 3. Check hit on any Active Bird
    const birds = birdPoolRef.current;
    for (let i = 0; i < MAX_BIRDS; i++) {
      const b = birds[i];
      if (Math.hypot(x - b.x, y - b.y) <= 28) {
        b.hopOffset = 6;
        if (preset !== "night") {
          b.state = "gliding";
          const nextSlot =
            b.perchType === "bamboo"
              ? layout.hedgeSlots[i % layout.hedgeSlots.length]
              : layout.bambooSlots[i % layout.bambooSlots.length];
          b.perchType = b.perchType === "bamboo" ? "hedge" : "bamboo";
          b.targetX = nextSlot.x;
          b.targetY = nextSlot.y;
          b.facing = b.targetX >= b.x ? 1 : -1;
        }
        playChirpSafe(i);
        return;
      }
    }

    // 4. Interactive Sky (Clouds in Morning/Sunset, Shooting Star in Warm Night)
    if (y >= layout.winTop && y <= layout.skyBottomY + 20) {
      if (preset !== "night") {
        const clouds = cloudPoolRef.current;
        for (let c = 0; c < clouds.length; c++) {
          const cl = clouds[c];
          const cx = layout.winLeft + layout.winW * cl.xRatio;
          const cy = layout.winTop + layout.winH * cl.yRatio;
          const cr = layout.winW * cl.rRatio;
          if (Math.abs(x - cx) <= cr * 1.15 && Math.abs(y - cy) <= cr * 0.55) {
            cl.targetSplit = 1;
            cl.splitTimer = 4.6;
            return;
          }
        }
      } else {
        // Warm Night: Launch luminous shooting star & gently pulse fireflies
        const stars = shootingStarPoolRef.current;
        for (let s = 0; s < MAX_SHOOTING_STARS; s++) {
          if (!stars[s].active) {
            stars[s].active = true;
            stars[s].x = x;
            stars[s].y = y;
            stars[s].vx = 340 + Math.random() * 140;
            stars[s].vy = 140 + Math.random() * 90;
            stars[s].len = 85;
            stars[s].alpha = 1;
            break;
          }
        }
        fireflyPulseRef.current = 1.0;
        return;
      }
    }

    // 5. Fallback: Scatter birdseed cleanly onto garden/sill
    if (x >= layout.winLeft && x <= layout.winRight && y >= layout.winTop) {
      triggerScatterBirdseed(x, y > layout.lawnBandTop ? y : layout.sillTopY + 4);
    }
  };

  return (
    <div
      ref={containerRef}
      className="fixed top-16 md:top-[116px] left-0 right-0 bottom-[calc(64px+env(safe-area-inset-bottom))] md:bottom-0 z-20 w-screen h-[calc(100dvh-128px-env(safe-area-inset-bottom))] md:h-[calc(100dvh-116px)] overflow-hidden rounded-none border-none m-0 p-0 bg-[#05070B] select-none"
    >
      {/* Full-Bleed 60fps Casement Garden Window Canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        onPointerCancel={() => {
          pointerHoldRef.current.down = false;
          pointerHoldRef.current.isHolding = false;
        }}
        onPointerLeave={() => {
          pointerHoldRef.current.down = false;
          pointerHoldRef.current.isHolding = false;
        }}
        style={{ touchAction: "none" }}
        className="absolute inset-0 w-full h-full block cursor-pointer z-10"
      />

      {/* Auto-Fading Subtle First-Arrival Whisper Hint */}
      <AnimatePresence>
        {showHint && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.45 }}
            className="absolute top-12 md:top-5 left-1/2 -translate-x-1/2 z-20 pointer-events-none w-[92%] max-w-lg text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black/45 backdrop-blur-md border border-white/10 text-[11px] text-stone-200 shadow-lg">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span>Hold sky to call a bird • Swipe for breeze • Tap sill items & clouds</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DESKTOP (md:): Single-Row Frosted Glass Pill Dock at bottom-3 (h-12) */}
      <div className="hidden md:flex flex-nowrap absolute bottom-3 left-1/2 -translate-x-1/2 z-20 h-12 max-w-full items-center justify-between gap-2 px-3 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/10 shadow-[0_14px_40px_rgba(0,0,0,0.75)] overflow-x-auto no-scrollbar">
        {/* Far-Left Unified Window Mode Toggle */}
        {windowModeToggle && <div className="shrink-0">{windowModeToggle}</div>}

        {/* Time-of-Day Pills */}
        <div className="flex flex-nowrap items-center gap-1 shrink-0">
          {(
            [
              { id: "morning", label: "Morning", Icon: Sun, activeCls: "bg-sky-500/25 border-sky-300/50 text-sky-100" },
              { id: "sunset", label: "Sunset", Icon: Sunset, activeCls: "bg-amber-500/25 border-amber-300/50 text-amber-100" },
              { id: "night", label: "Night", Icon: Moon, activeCls: "bg-indigo-500/25 border-indigo-300/50 text-indigo-100" },
            ] as const
          ).map(({ id, label, Icon, activeCls }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                soundEngine.playMechanicalClick("soft");
                setShowHint(false);
                setTimePreset(id);
              }}
              className={`h-8 px-2.5 py-1 rounded-full border text-[11px] font-medium transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-95 ${
                timePreset === id
                  ? `${activeCls} font-semibold shadow-sm`
                  : "bg-white/[0.04] hover:bg-white/[0.09] border-transparent text-stone-300 hover:text-white"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Curtain Shade Slider (0% - 100%) */}
        <div className="flex flex-nowrap items-center gap-1.5 px-2 shrink-0">
          <span className="text-[10px] font-mono uppercase tracking-wider text-stone-300 whitespace-nowrap">
            Curtain
          </span>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={curtainShade}
            onChange={(e) => {
              setShowHint(false);
              setCurtainShade(parseInt(e.target.value, 10));
            }}
            aria-label="Curtain Shade"
            className="w-20 accent-emerald-400 cursor-pointer h-1.5"
          />
          <span className="text-[11px] font-mono tabular-nums text-emerald-300 w-8 text-right">
            {curtainShade}%
          </span>
        </div>

        {/* Wind Bell, Birdseed & Birdsong Audio Toggle */}
        <div className="flex flex-nowrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => triggerRingWindBell(0.75)}
            className="h-8 px-2.5 py-1 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-[11px] font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-95"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Bell</span>
          </button>

          <button
            type="button"
            onClick={() => triggerScatterBirdseed()}
            className="h-8 px-2.5 py-1 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-[11px] font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-95"
          >
            <Sprout className="w-3.5 h-3.5" />
            <span>Seeds</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("soft");
              setShowHint(false);
              setBirdsongAudio((prev) => !prev);
            }}
            aria-label={birdsongAudio ? "Mute Birdsong Audio" : "Enable Birdsong Audio"}
            className={`h-8 w-8 rounded-full border transition-all flex items-center justify-center text-[11px] font-medium cursor-pointer whitespace-nowrap ${
              birdsongAudio
                ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-200"
                : "bg-white/[0.04] border-white/10 text-stone-400"
            }`}
          >
            {birdsongAudio ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* MOBILE (< 768px): Single Compact Row at bottom-3 + Controls Popover */}
      <div className="md:hidden absolute inset-x-2 bottom-3 z-30 flex flex-col items-center gap-2">
        <AnimatePresence>
          {mobileControlsOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className="w-full max-w-sm p-3.5 rounded-2xl bg-[#070a10]/92 backdrop-blur-xl border border-white/15 shadow-2xl space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400">
                  Garden Controls
                </span>
                <button
                  type="button"
                  onClick={() => setMobileControlsOpen(false)}
                  aria-label="Close garden controls"
                  className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-full text-stone-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "morning", label: "Morning", Icon: Sun },
                    { id: "sunset", label: "Sunset", Icon: Sunset },
                    { id: "night", label: "Night", Icon: Moon },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={`m-${id}`}
                    type="button"
                    onClick={() => {
                      soundEngine.playMechanicalClick("soft");
                      setTimePreset(id);
                    }}
                    className={`min-h-[44px] px-2 py-1.5 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 ${
                      timePreset === id
                        ? "bg-emerald-500/25 border-emerald-400/50 text-emerald-100 font-semibold"
                        : "bg-white/[0.04] border-white/10 text-stone-300"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-stone-300">
                  <span>Curtain Shade</span>
                  <span className="font-mono tabular-nums text-emerald-300">
                    {curtainShade}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={curtainShade}
                  onChange={(e) => setCurtainShade(parseInt(e.target.value, 10))}
                  aria-label="Curtain Shade"
                  className="w-full accent-emerald-400 cursor-pointer h-3"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => triggerScatterBirdseed()}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <Sprout className="w-3.5 h-3.5 shrink-0" />
                  <span>Birdseed</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playMechanicalClick("soft");
                    setBirdsongAudio((prev) => !prev);
                  }}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 ${
                    birdsongAudio
                      ? "bg-sky-500/20 border-sky-400/40 text-sky-200"
                      : "bg-white/[0.04] border-white/10 text-stone-400"
                  }`}
                >
                  {birdsongAudio ? (
                    <Volume2 className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{birdsongAudio ? "Birdsong On" : "Muted"}</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Single Compact Bottom Bar */}
        <div className="h-12 flex flex-nowrap items-center justify-between gap-1.5 w-full max-w-md px-2 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/10 shadow-[0_12px_36px_rgba(0,0,0,0.8)]">
          {mobileModeToggle && <div className="shrink-0">{mobileModeToggle}</div>}

          <button
            type="button"
            onClick={() => triggerRingWindBell(0.75)}
            aria-label="Ring Wind Bell"
            className="min-h-[44px] min-w-[44px] px-3 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 whitespace-nowrap"
          >
            <Bell className="w-3.5 h-3.5 shrink-0" />
            <span>Bell</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("soft");
              setMobileControlsOpen((prev) => !prev);
            }}
            aria-label="Open Garden Controls"
            aria-expanded={mobileControlsOpen}
            className={`min-h-[44px] min-w-[44px] px-3 py-1.5 rounded-full border text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
              mobileControlsOpen
                ? "bg-emerald-500/25 border-emerald-400/50 text-emerald-100"
                : "bg-white/[0.06] border-white/12 text-stone-200"
            }`}
          >
            <Sliders className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
            <span>Controls</span>
          </button>
        </div>
      </div>
    </div>
  );
}
