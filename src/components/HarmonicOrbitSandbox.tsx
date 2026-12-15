import React, { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Volume2,
  VolumeX,
  Sparkles,
  Trash2,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { soundEngine } from "../lib/soundEngine";

export interface HarmonicOrbitSandboxProps {
  onExitSubspace: () => void;
}

type OrbitPresetId = "2am-drift" | "binary-dance" | "lotus-triad";
type TuningHz = 432 | 528;

interface TwinkleStar {
  x: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
  hue: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  life: number;
  maxLife: number;
  isWish: boolean;
}

interface OrbPalette {
  core: string;
  mid: string;
  rim: string;
  ring: string;
  glow: string;
}

interface PlanetaryOrb {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  palette: OrbPalette;
  ringTilt: number;
  ringAngle: number;
  trail: { x: number; y: number }[];
  lastRingIdx: number;
  lastChimeTime: number;
}

interface RingPulse {
  ringIdx: number;
  alpha: number;
  color: string;
}

interface GravityWellState {
  active: boolean;
  x: number;
  y: number;
  startTime: number;
}

interface SlingshotState {
  active: boolean;
  startX: number;
  startY: number;
  currX: number;
  currY: number;
  pointerId: number;
  downTime: number;
  hasDragged: boolean;
}

const ORB_PALETTES: OrbPalette[] = [
  {
    core: "#E0F7FA",
    mid: "#22D3EE",
    rim: "#0E7490",
    ring: "rgba(103, 232, 249, 0.55)",
    glow: "rgba(34, 211, 238, 0.22)",
  },
  {
    core: "#FDF2F8",
    mid: "#E879F9",
    rim: "#86198F",
    ring: "rgba(240, 171, 252, 0.52)",
    glow: "rgba(232, 121, 249, 0.22)",
  },
  {
    core: "#FEF3C7",
    mid: "#FBBF24",
    rim: "#B45309",
    ring: "rgba(253, 224, 71, 0.52)",
    glow: "rgba(251, 191, 36, 0.22)",
  },
  {
    core: "#ECFDF5",
    mid: "#34D399",
    rim: "#065F46",
    ring: "rgba(110, 231, 183, 0.5)",
    glow: "rgba(52, 211, 153, 0.2)",
  },
  {
    core: "#EEF2FF",
    mid: "#818CF8",
    rim: "#3730A3",
    ring: "rgba(165, 180, 252, 0.54)",
    glow: "rgba(129, 140, 248, 0.22)",
  },
];

const RING_RATIOS = [0.16, 0.26, 0.36, 0.46];
const BREATH_CYCLE_MS = 8000; // 4s Inhale, 4s Exhale
const MAX_ORBS = 18;
const MAX_TRAIL_POINTS = 26;

export default function HarmonicOrbitSandbox({
  onExitSubspace,
}: HarmonicOrbitSandboxProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgCacheRef = useRef<HTMLCanvasElement | null>(null);

  const [activePreset, setActivePreset] = useState<OrbitPresetId>("2am-drift");
  const [gravityPull, setGravityPull] = useState<number>(0.75);
  const [tuningHz, setTuningHz] = useState<TuningHz>(432);
  const [chimesEnabled, setChimesEnabled] = useState<boolean>(true);
  const [breathPhase, setBreathPhase] = useState<"Inhale" | "Exhale">("Inhale");
  const [orbCount, setOrbCount] = useState<number>(0);
  const [showHint, setShowHint] = useState<boolean>(true);
  const [mobilePanelOpen, setMobilePanelOpen] = useState<boolean>(false);

  // Refs synced for 60fps RAF loop (zero React re-render overhead)
  const gravityPullRef = useRef<number>(gravityPull);
  gravityPullRef.current = gravityPull;

  const tuningHzRef = useRef<TuningHz>(tuningHz);
  tuningHzRef.current = tuningHz;

  const chimesEnabledRef = useRef<boolean>(chimesEnabled);
  chimesEnabledRef.current = chimesEnabled;

  const sizeRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 900,
    height: 600,
    dpr: 1,
  });

  const orbsRef = useRef<PlanetaryOrb[]>([]);
  const nextOrbIdRef = useRef<number>(1);
  const twinkleStarsRef = useRef<TwinkleStar[]>([]);
  const shootingStarsRef = useRef<ShootingStar[]>([]);
  const ringPulsesRef = useRef<RingPulse[]>([]);
  const gravityWellRef = useRef<GravityWellState>({
    active: false,
    x: 0,
    y: 0,
    startTime: 0,
  });
  const slingshotRef = useRef<SlingshotState>({
    active: false,
    startX: 0,
    startY: 0,
    currX: 0,
    currY: 0,
    pointerId: -1,
    downTime: 0,
    hasDragged: false,
  });

  const lastTapTimeRef = useRef<number>(0);
  const lastTapPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const nextAutoMeteorRef = useRef<number>(0);
  const rafIdRef = useRef<number | null>(null);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Local subtle ambient cosmic drone refs for guaranteed clean unmount disposal
  const droneOscRef = useRef<OscillatorNode | null>(null);
  const droneHarmonicRef = useRef<OscillatorNode | null>(null);
  const droneGainRef = useRef<GainNode | null>(null);

  // Auto-fade arrival whisper hint after 5 seconds
  useEffect(() => {
    const timer = setTimeout(() => setShowHint(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  // Gentle breath phase label sync (every 250ms, minimal React updates)
  useEffect(() => {
    const interval = setInterval(() => {
      const cyclePos = (performance.now() % BREATH_CYCLE_MS) / BREATH_CYCLE_MS;
      const nextPhase = cyclePos < 0.5 ? "Inhale" : "Exhale";
      setBreathPhase((prev) => (prev === nextPhase ? prev : nextPhase));
    }, 250);
    return () => clearInterval(interval);
  }, []);

  // Clean unmount disposal of any local Web Audio nodes
  const stopLocalDrone = useCallback(() => {
    try {
      droneOscRef.current?.stop();
      droneOscRef.current?.disconnect();
    } catch (e) {}
    try {
      droneHarmonicRef.current?.stop();
      droneHarmonicRef.current?.disconnect();
    } catch (e) {}
    try {
      droneGainRef.current?.disconnect();
    } catch (e) {}
    droneOscRef.current = null;
    droneHarmonicRef.current = null;
    droneGainRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      stopLocalDrone();
    };
  }, [stopLocalDrone]);

  const getRingRadii = useCallback((width: number, height: number) => {
    const minDim = Math.min(width, height);
    return RING_RATIOS.map((r) => minDim * r);
  }, []);

  const getOrbitSpeedForRadius = useCallback(
    (dist: number, width: number, height: number, pull: number) => {
      const minDim = Math.min(width, height);
      const gm = minDim * 48 * Math.max(0.2, pull);
      // Circular orbital speed v = sqrt(GM / r) scaled for ultra-calm drift
      return Math.sqrt(gm / Math.max(40, dist));
    },
    []
  );

  // Build preset orbital formations
  const applyPresetOrbs = useCallback(
    (preset: OrbitPresetId, width: number, height: number) => {
      const cx = width * 0.5;
      const cy = height * 0.5;
      const minDim = Math.min(width, height);
      const pull = gravityPullRef.current;

      const createOrbOnRing = (
        ringRatio: number,
        angleRad: number,
        radius: number,
        paletteIdx: number,
        eccentricity = 1.0,
        clockwise = true
      ): PlanetaryOrb => {
        const dist = minDim * ringRatio;
        const x = cx + Math.cos(angleRad) * dist;
        const y = cy + Math.sin(angleRad) * dist;
        const speed = getOrbitSpeedForRadius(dist, width, height, pull) * eccentricity;
        const dir = clockwise ? 1 : -1;
        const vx = -Math.sin(angleRad) * speed * dir;
        const vy = Math.cos(angleRad) * speed * dir;

        return {
          id: nextOrbIdRef.current++,
          x,
          y,
          vx,
          vy,
          radius,
          palette: ORB_PALETTES[paletteIdx % ORB_PALETTES.length],
          ringTilt: -0.35 + (paletteIdx % 3) * 0.25,
          ringAngle: 0.35 + paletteIdx * 0.4,
          trail: [],
          lastRingIdx: RING_RATIOS.findIndex((r) => Math.abs(r - ringRatio) < 0.04),
          lastChimeTime: 0,
        };
      };

      let created: PlanetaryOrb[] = [];
      if (preset === "2am-drift") {
        created = [
          createOrbOnRing(0.18, 0.4, 11, 0, 1.02, true),
          createOrbOnRing(0.28, 2.5, 14, 2, 0.96, true),
          createOrbOnRing(0.38, 4.3, 12.5, 4, 1.04, true),
          createOrbOnRing(0.45, 5.4, 9.5, 1, 0.92, false),
        ];
      } else if (preset === "binary-dance") {
        created = [
          createOrbOnRing(0.24, 0, 14, 0, 1.0, true),
          createOrbOnRing(0.24, Math.PI, 14, 1, 1.0, true),
          createOrbOnRing(0.39, Math.PI * 0.5, 11, 2, 0.98, false),
          createOrbOnRing(0.39, Math.PI * 1.5, 11, 3, 0.98, false),
        ];
      } else {
        // lotus-triad
        created = [
          createOrbOnRing(0.21, -Math.PI / 2, 12, 2, 1.0, true),
          createOrbOnRing(0.21, -Math.PI / 2 + (Math.PI * 2) / 3, 12, 0, 1.0, true),
          createOrbOnRing(0.21, -Math.PI / 2 + (Math.PI * 4) / 3, 12, 3, 1.0, true),
          createOrbOnRing(0.36, 0.5, 10, 4, 0.97, false),
          createOrbOnRing(0.36, 0.5 + (Math.PI * 2) / 3, 10, 1, 0.97, false),
          createOrbOnRing(0.36, 0.5 + (Math.PI * 4) / 3, 10, 2, 0.97, false),
        ];
      }

      orbsRef.current = created;
      setOrbCount(created.length);
    },
    [getOrbitSpeedForRadius]
  );

  // Build cached offscreen obsidian starfield canvas (deep #04060A + faint nebula + four-point cross-stars)
  const buildCachedStarfield = useCallback((width: number, height: number, dpr: number) => {
    const offscreen = document.createElement("canvas");
    offscreen.width = Math.max(1, Math.floor(width * dpr));
    offscreen.height = Math.max(1, Math.floor(height * dpr));
    const octx = offscreen.getContext("2d");
    if (!octx) return;

    octx.save();
    octx.scale(dpr, dpr);

    // Deep obsidian-black cosmic backdrop (#04060A)
    octx.fillStyle = "#04060A";
    octx.fillRect(0, 0, width, height);

    // Subtle deep-space ambient radial gradients (pre-baked once, zero per-frame filter cost)
    const centerGlow = octx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      0,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.65
    );
    centerGlow.addColorStop(0, "rgba(14, 24, 48, 0.34)");
    centerGlow.addColorStop(0.45, "rgba(8, 13, 28, 0.18)");
    centerGlow.addColorStop(1, "rgba(4, 6, 10, 0)");
    octx.fillStyle = centerGlow;
    octx.fillRect(0, 0, width, height);

    const nebulaCyan = octx.createRadialGradient(
      width * 0.24,
      height * 0.28,
      0,
      width * 0.24,
      height * 0.28,
      Math.max(width, height) * 0.38
    );
    nebulaCyan.addColorStop(0, "rgba(34, 211, 238, 0.05)");
    nebulaCyan.addColorStop(1, "rgba(4, 6, 10, 0)");
    octx.fillStyle = nebulaCyan;
    octx.fillRect(0, 0, width, height);

    const nebulaViolet = octx.createRadialGradient(
      width * 0.78,
      height * 0.72,
      0,
      width * 0.78,
      height * 0.72,
      Math.max(width, height) * 0.36
    );
    nebulaViolet.addColorStop(0, "rgba(168, 85, 247, 0.045)");
    nebulaViolet.addColorStop(1, "rgba(4, 6, 10, 0)");
    octx.fillStyle = nebulaViolet;
    octx.fillRect(0, 0, width, height);

    // Deterministic-feeling faint background dust stars on offscreen cache
    const starDensity = width < 768 ? 110 : 190;
    for (let i = 0; i < starDensity; i++) {
      const sx = Math.random() * width;
      const sy = Math.random() * height;
      const r = 0.4 + Math.random() * 1.05;
      const alpha = 0.18 + Math.random() * 0.45;
      octx.fillStyle =
        i % 9 === 0
          ? `rgba(165, 243, 252, ${alpha})`
          : i % 11 === 0
          ? `rgba(253, 230, 138, ${alpha})`
          : `rgba(226, 232, 240, ${alpha})`;
      octx.beginPath();
      octx.arc(sx, sy, r, 0, Math.PI * 2);
      octx.fill();
    }

    // Crisp four-point static anchor cross-stars baked onto offscreen starfield
    const crossCount = width < 768 ? 18 : 30;
    for (let i = 0; i < crossCount; i++) {
      const sx = Math.random() * width;
      const sy = Math.random() * height;
      const arm = 2.6 + Math.random() * 3.4;
      const alpha = 0.25 + Math.random() * 0.38;
      octx.strokeStyle =
        i % 3 === 0
          ? `rgba(186, 230, 253, ${alpha})`
          : i % 5 === 0
          ? `rgba(254, 240, 138, ${alpha})`
          : `rgba(255, 255, 255, ${alpha})`;
      octx.lineWidth = 0.9;
      octx.beginPath();
      octx.moveTo(sx - arm, sy);
      octx.lineTo(sx + arm, sy);
      octx.moveTo(sx, sy - arm);
      octx.lineTo(sx, sy + arm);
      octx.stroke();

      octx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.85, alpha + 0.25)})`;
      octx.beginPath();
      octx.arc(sx, sy, 0.95, 0, Math.PI * 2);
      octx.fill();
    }

    octx.restore();
    bgCacheRef.current = offscreen;

    // Populate lightweight twinkling cross-stars overlay
    const twinkleCount = width < 768 ? 16 : 26;
    const twinkles: TwinkleStar[] = [];
    for (let i = 0; i < twinkleCount; i++) {
      twinkles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 3 + Math.random() * 4.5,
        phase: Math.random() * Math.PI * 2,
        speed: 0.7 + Math.random() * 1.4,
        hue: i % 3 === 0 ? "165, 243, 252" : i % 4 === 0 ? "253, 224, 71" : "241, 245, 249",
      });
    }
    twinkleStarsRef.current = twinkles;
  }, []);

  // Spawn a shooting star (periodic or double-tap wish)
  const spawnShootingStar = useCallback(
    (isWish: boolean, originX?: number, originY?: number) => {
      const { width, height } = sizeRef.current;
      const startX =
        originX !== undefined ? originX : Math.random() * width * 0.75 + width * 0.1;
      const startY =
        originY !== undefined ? originY : Math.random() * height * 0.45 + height * 0.06;
      const angle = (Math.PI / 6) + (Math.random() - 0.5) * 0.35;
      const speed = isWish ? 460 : 360;

      shootingStarsRef.current.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        len: isWish ? 130 : 95,
        life: 0,
        maxLife: isWish ? 1.15 : 0.9,
        isWish,
      });

      if (isWish && chimesEnabledRef.current) {
        soundEngine.playHarmonicOrbitChime(tuningHzRef.current, 7, 0.55);
      }
    },
    []
  );

  // Setup container ResizeObserver & initialize preset orbs
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let initialized = false;
    let resizeTimeout: ReturnType<typeof setTimeout> | null = null;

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

      buildCachedStarfield(rect.width, rect.height, dpr);

      if (!initialized) {
        initialized = true;
        applyPresetOrbs("2am-drift", rect.width, rect.height);
        nextAutoMeteorRef.current = performance.now() + 5500;
      }
    };

    applySize();

    const observer = new ResizeObserver(() => {
      if (resizeTimeout) clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(applySize, 80);
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      if (resizeTimeout) clearTimeout(resizeTimeout);
    };
  }, [applyPresetOrbs, buildCachedStarfield]);

  // Helper: Draw a 3D-shaded ringed planetary glass orb (zero ctx.filter / shadowBlur)
  const drawPlanetaryOrb = (
    ctx: CanvasRenderingContext2D,
    orb: PlanetaryOrb,
    timeSec: number
  ) => {
    const { x, y, radius, palette, ringTilt, ringAngle } = orb;

    // 1. Soft atmospheric outer aura (fast radial gradient)
    const aura = ctx.createRadialGradient(x, y, radius * 0.4, x, y, radius * 2.5);
    aura.addColorStop(0, palette.glow);
    aura.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(x, y, radius * 2.5, 0, Math.PI * 2);
    ctx.fill();

    // 2. Back half of tilted planetary glass ring
    const rx = radius * 2.1;
    const ry = radius * 0.58;
    const tilt = ringTilt + Math.sin(timeSec * 0.4 + orb.id) * 0.04;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ringAngle);
    ctx.scale(1, Math.max(0.28, Math.abs(Math.cos(tilt))));
    ctx.strokeStyle = palette.ring;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 3. 3D-shaded glass sphere body
    const sphereGrad = ctx.createRadialGradient(
      x - radius * 0.34,
      y - radius * 0.36,
      radius * 0.12,
      x,
      y,
      radius
    );
    sphereGrad.addColorStop(0, palette.core);
    sphereGrad.addColorStop(0.5, palette.mid);
    sphereGrad.addColorStop(1, palette.rim);

    ctx.fillStyle = sphereGrad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

    // Glass rim highlight
    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.lineWidth = 0.85;
    ctx.stroke();

    // Specular highlight crescent top-left
    ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
    ctx.beginPath();
    ctx.arc(x - radius * 0.32, y - radius * 0.34, radius * 0.22, 0, Math.PI * 2);
    ctx.fill();

    // 4. Front half of tilted planetary glass ring
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ringAngle);
    ctx.scale(1, Math.max(0.28, Math.abs(Math.cos(tilt))));
    ctx.strokeStyle = palette.ring;
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI);
    ctx.stroke();
    ctx.restore();
  };

  // Main 60fps requestAnimationFrame loop with document.hidden pause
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
      const cx = width * 0.5;
      const cy = height * 0.5;
      const minDim = Math.min(width, height);
      const pull = gravityPullRef.current;
      const gm = minDim * 48 * Math.max(0.2, pull);
      const rings = getRingRadii(width, height);

      // 1. Stamp cached obsidian starfield offscreen canvas in a single fast drawImage
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (bgCacheRef.current) {
        ctx.drawImage(bgCacheRef.current, 0, 0, canvas.width, canvas.height);
      } else {
        ctx.fillStyle = "#04060A";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.scale(dpr, dpr);

      // 2. Twinkling four-point cross-stars
      const twinkles = twinkleStarsRef.current;
      for (let i = 0; i < twinkles.length; i++) {
        const s = twinkles[i];
        const pulse = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(timeSec * s.speed + s.phase));
        const arm = s.size * (0.65 + 0.35 * pulse);
        ctx.strokeStyle = `rgba(${s.hue}, ${pulse * 0.7})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(s.x - arm, s.y);
        ctx.lineTo(s.x + arm, s.y);
        ctx.moveTo(s.x, s.y - arm);
        ctx.lineTo(s.x, s.y + arm);
        ctx.stroke();

        ctx.fillStyle = `rgba(255, 255, 255, ${pulse * 0.9})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Periodic & wish shooting stars
      if (now >= nextAutoMeteorRef.current) {
        spawnShootingStar(false);
        nextAutoMeteorRef.current = now + 7500 + Math.random() * 5500;
      }

      const meteors = shootingStarsRef.current;
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.life += dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        const t = m.life / m.maxLife;
        if (t >= 1) {
          meteors.splice(i, 1);
          continue;
        }
        const alpha = Math.sin(t * Math.PI) * (m.isWish ? 0.95 : 0.7);
        const speedMag = Math.hypot(m.vx, m.vy) || 1;
        const tailX = m.x - (m.vx / speedMag) * m.len;
        const tailY = m.y - (m.vy / speedMag) * m.len;

        const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
        grad.addColorStop(0, m.isWish ? `rgba(253, 224, 71, ${alpha})` : `rgba(186, 230, 253, ${alpha})`);
        grad.addColorStop(0.35, `rgba(103, 232, 249, ${alpha * 0.55})`);
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");

        ctx.strokeStyle = grad;
        ctx.lineWidth = m.isWish ? 2.2 : 1.5;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.isWish ? 2.4 : 1.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Dotted Harmonic Rings + Ring Crossing Pulses
      const pulses = ringPulsesRef.current;
      for (let i = pulses.length - 1; i >= 0; i--) {
        pulses[i].alpha -= dt * 0.9;
        if (pulses[i].alpha <= 0) pulses.splice(i, 1);
      }

      ctx.save();
      ctx.setLineDash([3, 8]);
      for (let rIdx = 0; rIdx < rings.length; rIdx++) {
        const ringR = rings[rIdx];
        let boostAlpha = 0;
        let boostColor = "rgba(103, 232, 249, 0.45)";
        for (let p = 0; p < pulses.length; p++) {
          if (pulses[p].ringIdx === rIdx && pulses[p].alpha > boostAlpha) {
            boostAlpha = pulses[p].alpha;
            boostColor = pulses[p].color;
          }
        }

        ctx.strokeStyle =
          boostAlpha > 0.02
            ? boostColor
            : `rgba(148, 163, 184, ${0.14 + (rIdx % 2) * 0.04})`;
        ctx.lineWidth = boostAlpha > 0.02 ? 1.5 : 1.0;
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // 5. Breath-Synced Glowing Central Star (smooth 8s cycle)
      const cyclePos = (now % BREATH_CYCLE_MS) / BREATH_CYCLE_MS;
      const breathWave = 0.5 - 0.5 * Math.cos(cyclePos * Math.PI * 2); // 0 -> 1 -> 0
      const starCoreR = 12 + breathWave * 7;
      const starHaloR = 46 + breathWave * 28;

      const starHalo = ctx.createRadialGradient(cx, cy, starCoreR * 0.3, cx, cy, starHaloR);
      starHalo.addColorStop(0, "rgba(254, 249, 195, 0.92)");
      starHalo.addColorStop(0.28, "rgba(251, 191, 36, 0.42)");
      starHalo.addColorStop(0.6, "rgba(56, 189, 248, 0.14)");
      starHalo.addColorStop(1, "rgba(4, 6, 10, 0)");
      ctx.fillStyle = starHalo;
      ctx.beginPath();
      ctx.arc(cx, cy, starHaloR, 0, Math.PI * 2);
      ctx.fill();

      // Breath ring around star
      ctx.strokeStyle = `rgba(253, 224, 71, ${0.18 + breathWave * 0.25})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(cx, cy, starCoreR + 10 + breathWave * 10, 0, Math.PI * 2);
      ctx.stroke();

      // Central star four-point glint
      ctx.strokeStyle = "rgba(255, 251, 235, 0.75)";
      ctx.lineWidth = 1.2;
      const glintLen = starCoreR * 1.9;
      ctx.beginPath();
      ctx.moveTo(cx - glintLen, cy);
      ctx.lineTo(cx + glintLen, cy);
      ctx.moveTo(cx, cy - glintLen);
      ctx.lineTo(cx, cy + glintLen);
      ctx.stroke();

      ctx.fillStyle = "#FFFBEB";
      ctx.beginPath();
      ctx.arc(cx, cy, starCoreR * 0.65, 0, Math.PI * 2);
      ctx.fill();

      // 6. Star-Touch Golden Gravity Well visual & physics preparation
      const well = gravityWellRef.current;
      if (well.active) {
        const wellElapsed = (now - well.startTime) / 1000;
        for (let ring = 0; ring < 3; ring++) {
          const wave = ((wellElapsed * 0.65 + ring * 0.33) % 1);
          const rippleR = 14 + wave * 64;
          const alpha = (1 - wave) * 0.48;
          ctx.strokeStyle = `rgba(251, 191, 36, ${alpha})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(well.x, well.y, rippleR, 0, Math.PI * 2);
          ctx.stroke();
        }
        const wellGlow = ctx.createRadialGradient(well.x, well.y, 2, well.x, well.y, 44);
        wellGlow.addColorStop(0, "rgba(253, 224, 71, 0.5)");
        wellGlow.addColorStop(1, "rgba(251, 191, 36, 0)");
        ctx.fillStyle = wellGlow;
        ctx.beginPath();
        ctx.arc(well.x, well.y, 44, 0, Math.PI * 2);
        ctx.fill();
      }

      // 7. Update Orbital Physics (slow meditative velocity integration)
      const orbs = orbsRef.current;
      const maxOrbitRadius = Math.max(width, height) * 0.62;
      const minCoreRadius = 30;

      for (let i = 0; i < orbs.length; i++) {
        const orb = orbs[i];
        const dx = cx - orb.x;
        const dy = cy - orb.y;
        const distSq = dx * dx + dy * dy;
        const dist = Math.sqrt(distSq) || 1;

        // Softened central gravity
        const accel = gm / (distSq + 1600);
        orb.vx += (dx / dist) * accel * dt;
        orb.vy += (dy / dist) * accel * dt;

        // Optional Star-Touch golden gravity well bending nearby paths
        if (well.active) {
          const wx = well.x - orb.x;
          const wy = well.y - orb.y;
          const wDistSq = wx * wx + wy * wy;
          const wDist = Math.sqrt(wDistSq) || 1;
          const wellStrength = minDim * 56;
          const wAccel = wellStrength / (wDistSq + 1800);
          orb.vx += (wx / wDist) * wAccel * dt;
          orb.vy += (wy / wDist) * wAccel * dt;
        }

        // Gentle cosmic boundary return if an orb drifts very far
        if (dist > maxOrbitRadius) {
          const pullBack = (dist - maxOrbitRadius) * 0.25;
          orb.vx += (dx / dist) * pullBack * dt;
          orb.vy += (dy / dist) * pullBack * dt;
        }

        // Soft speed clamp so orbits remain dreamy & slow
        const speed = Math.hypot(orb.vx, orb.vy);
        const maxSpeed = 165;
        if (speed > maxSpeed) {
          orb.vx = (orb.vx / speed) * maxSpeed;
          orb.vy = (orb.vy / speed) * maxSpeed;
        }

        orb.x += orb.vx * dt;
        orb.y += orb.vy * dt;

        // Gentle core bounce protection so orbs never collapse inside the star
        const newDx = orb.x - cx;
        const newDy = orb.y - cy;
        const newDist = Math.hypot(newDx, newDy) || 1;
        if (newDist < minCoreRadius) {
          const nx = newDx / newDist;
          const ny = newDy / newDist;
          orb.x = cx + nx * minCoreRadius;
          orb.y = cy + ny * minCoreRadius;
          const dot = orb.vx * nx + orb.vy * ny;
          if (dot < 0) {
            orb.vx -= 1.8 * dot * nx;
            orb.vy -= 1.8 * dot * ny;
          }
        }

        // Update orb motion trail
        orb.trail.push({ x: orb.x, y: orb.y });
        if (orb.trail.length > MAX_TRAIL_POINTS) {
          orb.trail.shift();
        }

        // Detect crossing of harmonic rings to trigger soft chimes
        let nearestRing = -1;
        let minRingDiff = 14;
        for (let rIdx = 0; rIdx < rings.length; rIdx++) {
          const diff = Math.abs(newDist - rings[rIdx]);
          if (diff < minRingDiff) {
            minRingDiff = diff;
            nearestRing = rIdx;
          }
        }
        if (
          nearestRing !== -1 &&
          nearestRing !== orb.lastRingIdx &&
          now - orb.lastChimeTime > 650
        ) {
          orb.lastRingIdx = nearestRing;
          orb.lastChimeTime = now;
          ringPulsesRef.current.push({
            ringIdx: nearestRing,
            alpha: 0.72,
            color: orb.palette.ring,
          });
          if (chimesEnabledRef.current) {
            soundEngine.playHarmonicOrbitChime(
              tuningHzRef.current,
              nearestRing + (orb.id % 4),
              0.42
            );
          }
        } else if (nearestRing === -1 && minRingDiff >= 14) {
          // Reset ring lock once away from any ring band
          let outsideAll = true;
          for (let rIdx = 0; rIdx < rings.length; rIdx++) {
            if (Math.abs(newDist - rings[rIdx]) < 16) {
              outsideAll = false;
              break;
            }
          }
          if (outsideAll) {
            orb.lastRingIdx = -1;
          }
        }
      }

      // 8. Ephemeral Constellation Threads between nearby orbs
      const constellationThreshold = Math.max(115, minDim * 0.25);
      for (let i = 0; i < orbs.length; i++) {
        for (let j = i + 1; j < orbs.length; j++) {
          const a = orbs[i];
          const b = orbs[j];
          const d = Math.hypot(b.x - a.x, b.y - a.y);
          if (d < constellationThreshold) {
            const strength = 1 - d / constellationThreshold;
            const threadGrad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
            threadGrad.addColorStop(0, `rgba(103, 232, 249, ${strength * 0.42})`);
            threadGrad.addColorStop(0.5, `rgba(253, 224, 71, ${strength * 0.36})`);
            threadGrad.addColorStop(1, `rgba(232, 121, 249, ${strength * 0.42})`);
            ctx.strokeStyle = threadGrad;
            ctx.lineWidth = 0.8 + strength * 0.8;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // 9. Draw Orbital Trails & 3D-Shaded Planetary Glass Orbs
      for (let i = 0; i < orbs.length; i++) {
        const orb = orbs[i];
        if (orb.trail.length > 1) {
          for (let t = 1; t < orb.trail.length; t++) {
            const p0 = orb.trail[t - 1];
            const p1 = orb.trail[t];
            const ratio = t / orb.trail.length;
            ctx.strokeStyle = orb.palette.ring.replace(
              /[\d.]+\)$/,
              `${(ratio * 0.36).toFixed(3)})`
            );
            ctx.lineWidth = 1.2 + ratio * 1.4;
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
        }
        drawPlanetaryOrb(ctx, orb, timeSec);
      }

      // 10. Slingshot Dotted Orbital Arc Preview
      const sling = slingshotRef.current;
      if (sling.active && sling.hasDragged) {
        const pullVecX = sling.startX - sling.currX;
        const pullVecY = sling.startY - sling.currY;
        const launchVx = Math.max(-165, Math.min(165, pullVecX * 1.25));
        const launchVy = Math.max(-165, Math.min(165, pullVecY * 1.25));

        // Slingshot tether line
        ctx.save();
        ctx.setLineDash([4, 5]);
        ctx.strokeStyle = "rgba(253, 224, 71, 0.55)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(sling.startX, sling.startY);
        ctx.lineTo(sling.currX, sling.currY);
        ctx.stroke();

        // Future trajectory dots under central star gravity
        let px = sling.startX;
        let py = sling.startY;
        let pvx = launchVx;
        let pvy = launchVy;
        const simDt = 0.085;
        for (let step = 0; step < 24; step++) {
          const sdx = cx - px;
          const sdy = cy - py;
          const sDistSq = sdx * sdx + sdy * sdy;
          const sDist = Math.sqrt(sDistSq) || 1;
          const sAccel = gm / (sDistSq + 1600);
          pvx += (sdx / sDist) * sAccel * simDt;
          pvy += (sdy / sDist) * sAccel * simDt;
          px += pvx * simDt;
          py += pvy * simDt;

          const dotAlpha = (1 - step / 24) * 0.78;
          ctx.fillStyle = `rgba(103, 232, 249, ${dotAlpha})`;
          ctx.beginPath();
          ctx.arc(px, py, 2.2 - step * 0.05, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Ghost orb preview at launch anchor
        ctx.strokeStyle = "rgba(103, 232, 249, 0.75)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(sling.startX, sling.startY, 11, 0, Math.PI * 2);
        ctx.stroke();
      }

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
  }, [getRingRadii, spawnShootingStar]);

  // Pointer handlers for Slingshot Launch, Star-Touch Gravity Well, and Double-Tap Wish Star
  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    setShowHint(false);
    soundEngine.init();
    const pt = getCanvasPoint(e);
    e.currentTarget.setPointerCapture(e.pointerId);

    const now = performance.now();
    const dtTap = now - lastTapTimeRef.current;
    const distTap = Math.hypot(pt.x - lastTapPosRef.current.x, pt.y - lastTapPosRef.current.y);

    // Double-tap triggers a wish shooting star
    if (dtTap < 320 && distTap < 34) {
      lastTapTimeRef.current = 0;
      spawnShootingStar(true, pt.x, pt.y);
      return;
    }

    lastTapTimeRef.current = now;
    lastTapPosRef.current = pt;

    slingshotRef.current = {
      active: true,
      startX: pt.x,
      startY: pt.y,
      currX: pt.x,
      currY: pt.y,
      pointerId: e.pointerId,
      downTime: now,
      hasDragged: false,
    };

    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    holdTimerRef.current = setTimeout(() => {
      if (slingshotRef.current.active && !slingshotRef.current.hasDragged) {
        gravityWellRef.current = {
          active: true,
          x: slingshotRef.current.currX,
          y: slingshotRef.current.currY,
          startTime: performance.now(),
        };
      }
    }, 150);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const sling = slingshotRef.current;
    if (!sling.active || sling.pointerId !== e.pointerId) return;

    const pt = getCanvasPoint(e);
    sling.currX = pt.x;
    sling.currY = pt.y;

    const dragDist = Math.hypot(pt.x - sling.startX, pt.y - sling.startY);
    if (!gravityWellRef.current.active && dragDist > 12) {
      sling.hasDragged = true;
      setShowHint(false);
      if (holdTimerRef.current) {
        clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
    } else if (gravityWellRef.current.active) {
      gravityWellRef.current.x = pt.x;
      gravityWellRef.current.y = pt.y;
    }
  };

  const finishPointerInteraction = (e: React.PointerEvent<HTMLCanvasElement>, cancelled = false) => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }

    const sling = slingshotRef.current;
    if (!sling.active || sling.pointerId !== e.pointerId) {
      gravityWellRef.current.active = false;
      return;
    }

    if (gravityWellRef.current.active) {
      gravityWellRef.current.active = false;
      sling.active = false;
      return;
    }

    if (!cancelled && sling.hasDragged) {
      const pullVecX = sling.startX - sling.currX;
      const pullVecY = sling.startY - sling.currY;
      const vx = Math.max(-165, Math.min(165, pullVecX * 1.25));
      const vy = Math.max(-165, Math.min(165, pullVecY * 1.25));

      const id = nextOrbIdRef.current++;
      const newOrb: PlanetaryOrb = {
        id,
        x: sling.startX,
        y: sling.startY,
        vx,
        vy,
        radius: 9.5 + (id % 4) * 1.5,
        palette: ORB_PALETTES[id % ORB_PALETTES.length],
        ringTilt: -0.35 + (id % 3) * 0.25,
        ringAngle: 0.3 + (id % 5) * 0.35,
        trail: [{ x: sling.startX, y: sling.startY }],
        lastRingIdx: -1,
        lastChimeTime: performance.now(),
      };

      const nextList = [...orbsRef.current, newOrb];
      if (nextList.length > MAX_ORBS) {
        nextList.shift();
      }
      orbsRef.current = nextList;
      setOrbCount(nextList.length);

      if (chimesEnabledRef.current) {
        soundEngine.playHarmonicOrbitChime(tuningHzRef.current, id % 6, 0.55);
      }
    }

    sling.active = false;
    sling.hasDragged = false;
  };

  const handleSelectPreset = (preset: OrbitPresetId) => {
    soundEngine.playMechanicalClick("soft");
    setActivePreset(preset);
    const { width, height } = sizeRef.current;
    applyPresetOrbs(preset, width, height);
    if (chimesEnabled) {
      soundEngine.playHarmonicOrbitChime(tuningHz, 2, 0.45);
    }
  };

  const handleClearOrbs = () => {
    soundEngine.playMechanicalClick("drawer");
    orbsRef.current = [];
    setOrbCount(0);
  };

  const handleToggleTuning = () => {
    soundEngine.playMechanicalClick("crisp");
    const next: TuningHz = tuningHz === 432 ? 528 : 432;
    setTuningHz(next);
    if (chimesEnabled) {
      soundEngine.playHarmonicOrbitChime(next, 2, 0.5);
    }
  };

  const handleToggleChimes = () => {
    soundEngine.playMechanicalClick("soft");
    setChimesEnabled((prev) => !prev);
  };

  return (
    <div
      ref={containerRef}
      className="fixed top-16 md:top-[116px] left-0 right-0 bottom-[calc(64px+env(safe-area-inset-bottom))] md:bottom-0 z-20 w-screen h-[calc(100dvh-128px-env(safe-area-inset-bottom))] md:h-[calc(100dvh-116px)] overflow-hidden rounded-none border-none m-0 p-0 bg-[#04060A] select-none"
    >
      {/* Full-Bleed 60fps Canvas (touch-action: none strictly scoped to canvas) */}
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishPointerInteraction(e, false)}
        onPointerCancel={(e) => finishPointerInteraction(e, true)}
        style={{ touchAction: "none" }}
        className="absolute inset-0 w-full h-full block cursor-crosshair"
      />

      {/* Center Breath-Synced Indicator Pill */}
      <div className="hidden md:flex absolute top-4 left-1/2 -translate-x-1/2 z-20 items-center gap-2 min-h-[44px] px-4 py-2 rounded-full backdrop-blur-3xl bg-black/60 border border-white/10 shadow-lg pointer-events-none">
        <span
          className={`w-2 h-2 rounded-full transition-colors duration-700 ${
            breathPhase === "Inhale"
              ? "bg-amber-300 shadow-[0_0_10px_rgba(253,224,71,0.8)]"
              : "bg-cyan-300 shadow-[0_0_10px_rgba(103,232,249,0.8)]"
          }`}
        />
        <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-stone-200">
          {breathPhase}
        </span>
      </div>

      {/* Top-Right Chimes & Orb Counter */}
      <div className="absolute top-12 md:top-4 right-3 sm:right-4 z-20 flex items-center gap-2 pointer-events-auto">
        <div className="hidden sm:flex min-h-[44px] px-3.5 py-2 rounded-full backdrop-blur-3xl bg-black/55 border border-white/10 items-center text-[10px] font-mono tabular-nums text-stone-300 shadow-lg">
          {orbCount} {orbCount === 1 ? "orb" : "orbs"} • {tuningHz}Hz
        </div>

        <button
          type="button"
          onClick={handleToggleChimes}
          aria-label={chimesEnabled ? "Mute chimes" : "Enable chimes"}
          className={`min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-full backdrop-blur-3xl bg-black/60 border transition-all flex items-center justify-center gap-1.5 text-xs font-mono uppercase tracking-wider cursor-pointer shadow-lg ${
            chimesEnabled
              ? "border-cyan-400/35 text-cyan-200 hover:border-cyan-300/60"
              : "border-white/10 text-stone-400 hover:text-stone-200"
          }`}
        >
          {chimesEnabled ? (
            <Volume2 className="w-4 h-4 text-cyan-300" />
          ) : (
            <VolumeX className="w-4 h-4" />
          )}
          <span className="hidden sm:inline">{chimesEnabled ? "Chimes" : "Muted"}</span>
        </button>
      </div>

      {/* Mobile Breath Phase Pill (compact top-center inside container) */}
      <div className="md:hidden absolute top-12 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
        <div className="px-3 py-1 rounded-full backdrop-blur-2xl bg-black/50 border border-white/10 flex items-center gap-1.5">
          <span
            className={`w-1.5 h-1.5 rounded-full transition-colors duration-700 ${
              breathPhase === "Inhale" ? "bg-amber-300" : "bg-cyan-300"
            }`}
          />
          <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-stone-300">
            {breathPhase}
          </span>
        </div>
      </div>

      {/* Subtle First-Arrival Whisper Hint (Auto-fades after 5s or on first drag) */}
      <AnimatePresence>
        {showHint && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.45 }}
            className="absolute bottom-20 md:bottom-24 left-1/2 -translate-x-1/2 z-10 pointer-events-none w-[90%] max-w-md text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-2xl bg-black/55 border border-white/10 text-[11px] text-stone-200/90 shadow-lg">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>Drag to slingshot orb • Hold space for gravity • Double-tap for wish star</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Bottom Frosted Glass HUD Dock */}
      <div className="hidden md:flex absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-2rem)] max-w-4xl items-center justify-between gap-3 px-4 py-2.5 rounded-2xl backdrop-blur-3xl bg-black/60 border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.75)]">
        {/* Orbital Harmonies Presets */}
        <div className="flex items-center gap-1.5">
          {(
            [
              { id: "2am-drift", label: "2 AM Drift" },
              { id: "binary-dance", label: "Binary Dance" },
              { id: "lotus-triad", label: "Lotus Triad" },
            ] as const
          ).map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectPreset(preset.id)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-[11px] font-medium tracking-wide transition-all cursor-pointer whitespace-nowrap ${
                activePreset === preset.id
                  ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/40 shadow-sm"
                  : "text-stone-300 hover:text-white bg-white/[0.03] hover:bg-white/[0.08] border border-transparent"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Gravitational Pull Slider */}
        <div className="flex items-center gap-3 flex-1 max-w-[230px] px-2">
          <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400 whitespace-nowrap">
            Gravity
          </span>
          <input
            type="range"
            min={0.2}
            max={1.5}
            step={0.05}
            value={gravityPull}
            onChange={(e) => setGravityPull(parseFloat(e.target.value))}
            aria-label="Gravitational Pull"
            className="w-full accent-cyan-400 cursor-pointer h-2"
          />
          <span className="text-[11px] font-mono tabular-nums text-cyan-300 w-10 text-right">
            {gravityPull.toFixed(2)}x
          </span>
        </div>

        {/* 432Hz / 528Hz Tuning & Clear */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleTuning}
            className="min-h-[44px] px-3.5 py-2 rounded-xl backdrop-blur-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-amber-200 text-xs font-mono tabular-nums font-semibold transition-all cursor-pointer whitespace-nowrap"
          >
            {tuningHz}Hz
          </button>

          <button
            type="button"
            onClick={handleClearOrbs}
            className="min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-rose-500/20 border border-white/10 hover:border-rose-400/40 text-stone-300 hover:text-rose-200 text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Mobile Compact Bottom Controls at bottom-4 (Zero Horizontal Overflow, 44x44 Touch Targets) */}
      <div className="md:hidden absolute bottom-4 left-3 right-3 z-20">
        <AnimatePresence>
          {mobilePanelOpen && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.2 }}
              className="mb-2 p-3 rounded-2xl backdrop-blur-3xl bg-black/82 border border-white/15 space-y-3 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400">
                  Gravitational Pull
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono tabular-nums text-cyan-300">
                    {gravityPull.toFixed(2)}x
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobilePanelOpen(false)}
                    aria-label="Close orbit controls"
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full text-stone-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <input
                type="range"
                min={0.2}
                max={1.5}
                step={0.05}
                value={gravityPull}
                onChange={(e) => setGravityPull(parseFloat(e.target.value))}
                aria-label="Gravitational Pull"
                className="w-full accent-cyan-400 h-3"
              />

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleToggleTuning}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-amber-500/15 border border-amber-400/35 text-amber-200 text-xs font-mono font-semibold cursor-pointer"
                >
                  Tuning: {tuningHz}Hz
                </button>
                <button
                  type="button"
                  onClick={handleClearOrbs}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-white/[0.05] border border-white/10 text-stone-200 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear Orbs</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Single compact preset + Controls bar on mobile */}
        <div className="flex items-center justify-between gap-1.5 p-1.5 rounded-2xl backdrop-blur-3xl bg-black/65 border border-white/10 shadow-xl">
          {(
            [
              { id: "2am-drift", label: "2 AM" },
              { id: "binary-dance", label: "Binary" },
              { id: "lotus-triad", label: "Lotus" },
            ] as const
          ).map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectPreset(preset.id)}
              className={`flex-1 min-h-[44px] px-2 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                activePreset === preset.id
                  ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/40"
                  : "text-stone-300 bg-white/[0.03] border border-transparent"
              }`}
            >
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("soft");
              setMobilePanelOpen((v) => !v);
            }}
            aria-label="Toggle orbit controls"
            aria-expanded={mobilePanelOpen}
            className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 shrink-0 transition-all cursor-pointer ${
              mobilePanelOpen
                ? "bg-amber-500/25 border-amber-400/50 text-amber-100"
                : "bg-white/[0.06] border-white/12 text-stone-200"
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>Controls</span>
          </button>
        </div>
      </div>
    </div>
  );
}
