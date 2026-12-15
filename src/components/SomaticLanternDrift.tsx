import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Flame,
  Sparkles,
  Volume2,
  VolumeX,
  Wind,
  Send,
  Sliders,
  X,
} from "lucide-react";
import { soundEngine } from "../lib/soundEngine";
import { logActivity } from "../lib/activityTracker";

export type LanternVoicePersona = "deep" | "sweet" | "cute" | "silent";

export interface SomaticLanternDriftProps {
  onExitSubspace: () => void;
  breathingPattern?: string;
  visitorName?: string;
}

interface StarParticle {
  xNorm: number;
  yNorm: number;
  radius: number;
  phase: number;
  speed: number;
  baseAlpha: number;
}

interface FireflyParticle {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  phase: number;
  speed: number;
  radius: number;
  alpha: number;
}

interface EmberParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

interface WaterRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

interface FloatingLantern {
  id: number;
  x: number;
  startX: number;
  y: number;
  startY: number;
  vy: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  age: number;
  lifespan: number;
  scale: number;
  alpha: number;
  hueWarmth: number;
  label?: string;
  embers: EmberParticle[];
}

interface BreathPhaseMeta {
  label: "Inhale" | "Hold" | "Exhale" | "Rest";
  secondsLeft: number;
  progress: number;
  scale: number;
}

const PERSONA_OPTIONS: {
  id: LanternVoicePersona;
  label: string;
  sublabel: string;
}[] = [
  { id: "deep", label: "Deep & Grounding", sublabel: "Warm low tone" },
  { id: "sweet", label: "Soft & Sweet", sublabel: "Gentle whisper" },
  { id: "cute", label: "Cute & Cozy", sublabel: "Tender comfort" },
  { id: "silent", label: "Silent Chime", sublabel: "Pure reflection" },
];

function computeBreathPhase(pattern: string, elapsedSec: number): BreathPhaseMeta {
  const normalized =
    pattern === "4-7-8"
      ? [
          { label: "Inhale" as const, duration: 4, from: 0.78, to: 1.18 },
          { label: "Hold" as const, duration: 7, from: 1.18, to: 1.18 },
          { label: "Exhale" as const, duration: 8, from: 1.18, to: 0.78 },
        ]
      : pattern === "5-5"
      ? [
          { label: "Inhale" as const, duration: 5, from: 0.78, to: 1.18 },
          { label: "Exhale" as const, duration: 5, from: 1.18, to: 0.78 },
        ]
      : [
          { label: "Inhale" as const, duration: 4, from: 0.78, to: 1.18 },
          { label: "Hold" as const, duration: 4, from: 1.18, to: 1.18 },
          { label: "Exhale" as const, duration: 4, from: 1.18, to: 0.78 },
          { label: "Rest" as const, duration: 4, from: 0.78, to: 0.78 },
        ];

  const totalCycle = normalized.reduce((acc, p) => acc + p.duration, 0);
  let t = elapsedSec % totalCycle;

  for (const seg of normalized) {
    if (t < seg.duration) {
      const p = t / seg.duration;
      const eased = 0.5 - Math.cos(p * Math.PI) * 0.5;
      return {
        label: seg.label,
        secondsLeft: Math.max(1, Math.ceil(seg.duration - t)),
        progress: p,
        scale: seg.from + (seg.to - seg.from) * eased,
      };
    }
    t -= seg.duration;
  }

  return { label: "Inhale", secondsLeft: 4, progress: 0, scale: 0.85 };
}

export default function SomaticLanternDrift({
  onExitSubspace,
  breathingPattern,
  visitorName,
}: SomaticLanternDriftProps) {
  const activePattern = useMemo(() => {
    if (breathingPattern) return breathingPattern;
    if (typeof window !== "undefined") {
      return localStorage.getItem("sukoon_breathing_pattern") || "4-7-8";
    }
    return "4-7-8";
  }, [breathingPattern]);

  const resolvedVisitorName = useMemo(() => {
    if (visitorName && visitorName.trim()) return visitorName.trim();
    if (typeof window !== "undefined") {
      return localStorage.getItem("sukoon_visitor_name_v1") || "";
    }
    return "";
  }, [visitorName]);

  const [thoughtText, setThoughtText] = useState("");
  const [voicePersona, setVoicePersona] = useState<LanternVoicePersona>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("sukoon_lantern_persona_v1");
      if (
        saved === "deep" ||
        saved === "sweet" ||
        saved === "cute" ||
        saved === "silent"
      ) {
        return saved;
      }
    }
    return "sweet";
  });

  const [isReleasing, setIsReleasing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [whisperMuted, setWhisperMuted] = useState(false);
  const [releasedCount, setReleasedCount] = useState(0);
  const [mobilePersonaOpen, setMobilePersonaOpen] = useState(false);
  const [currentWhisper, setCurrentWhisper] = useState<string | null>(
    "Set down whatever feels heavy tonight. Let the calm water hold it."
  );
  const [breathState, setBreathState] = useState<BreathPhaseMeta>(() =>
    computeBreathPhase(activePattern, 0)
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const lanternsRef = useRef<FloatingLantern[]>([]);
  const ripplesRef = useRef<WaterRipple[]>([]);
  const starsRef = useRef<StarParticle[]>([]);
  const firefliesRef = useRef<FireflyParticle[]>([]);
  const nextIdRef = useRef(1);
  const whisperTimerRef = useRef<any>(null);
  const breathStartRef = useRef<number>(Date.now());

  useEffect(() => {
    try {
      localStorage.setItem("sukoon_lantern_persona_v1", voicePersona);
    } catch (e) {}
  }, [voicePersona]);

  // Auto-fade initial arrival whisper & cleanup active whisper/audio ducking on unmount
  useEffect(() => {
    whisperTimerRef.current = setTimeout(() => {
      setCurrentWhisper(null);
    }, 6000);
    return () => {
      if (whisperTimerRef.current) clearTimeout(whisperTimerRef.current);
      soundEngine.stopLanternWhisper();
    };
  }, []);

  // Somatic breathing halo clock (10fps UI update)
  useEffect(() => {
    breathStartRef.current = Date.now();
    const timer = setInterval(() => {
      const elapsedSec = (Date.now() - breathStartRef.current) / 1000;
      setBreathState(computeBreathPhase(activePattern, elapsedSec));
    }, 80);
    return () => clearInterval(timer);
  }, [activePattern]);

  // Spawn a visual glowing paper lantern on the moonlit lake canvas
  const spawnLanternOnCanvas = (thoughtLabel?: string, xRatio?: number) => {
    const canvas = canvasRef.current;
    const width = canvas ? canvas.clientWidth : window.innerWidth;
    const height = canvas ? canvas.clientHeight : 540;
    const horizonY = height * 0.62;

    const clampedRatio =
      typeof xRatio === "number"
        ? Math.max(0.22, Math.min(0.78, xRatio))
        : 0.32 + Math.random() * 0.36;
    const startX = width * clampedRatio;
    const startY = horizonY + 28 + Math.random() * 22;

    const cleanSnippet = thoughtLabel?.trim()
      ? thoughtLabel.trim().slice(0, 34) + (thoughtLabel.trim().length > 34 ? "..." : "")
      : undefined;

    lanternsRef.current.push({
      id: nextIdRef.current++,
      x: startX,
      startX,
      y: startY,
      startY,
      vy: 18 + Math.random() * 10,
      swayAmp: 14 + Math.random() * 14,
      swayFreq: 0.55 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
      age: 0,
      lifespan: 22 + Math.random() * 5,
      scale: 1,
      alpha: 0,
      hueWarmth: Math.random(),
      label: cleanSnippet,
      embers: [],
    });

    ripplesRef.current.push({
      x: startX,
      y: startY + 8,
      radius: 4,
      maxRadius: 72,
      alpha: 0.65,
    });
  };

  // Seed starfield, fireflies & ambient lanterns on mount + 60fps canvas animation
  useEffect(() => {
    starsRef.current = Array.from({ length: 95 }, () => ({
      xNorm: Math.random(),
      yNorm: Math.random() * 0.58,
      radius: 0.5 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 1.4,
      baseAlpha: 0.25 + Math.random() * 0.65,
    }));

    firefliesRef.current = Array.from({ length: 28 }, () => ({
      x: 0,
      y: 0,
      baseX: 0.05 + Math.random() * 0.65,
      baseY: 0.58 + Math.random() * 0.28,
      phase: Math.random() * Math.PI * 2,
      speed: 0.8 + Math.random() * 1.6,
      radius: 1 + Math.random() * 1.8,
      alpha: 0.3 + Math.random() * 0.6,
    }));

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = container.clientWidth;
    let height = container.clientHeight;
    let initialized = false;

    const resizeCanvas = () => {
      if (!canvas || !container) return;
      const nextW = container.clientWidth;
      const nextH = container.clientHeight;
      if (nextW <= 0 || nextH <= 0) return;
      if (initialized && Math.abs(nextW - width) <= 2 && Math.abs(nextH - height) <= 2) return;
      initialized = true;
      width = nextW;
      height = nextH;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    const resizeObserver = new ResizeObserver(() => resizeCanvas());
    resizeObserver.observe(container);

    // Seed two tranquil distant ambient lanterns
    setTimeout(() => {
      if (lanternsRef.current.length === 0) {
        spawnLanternOnCanvas(undefined, 0.36);
        spawnLanternOnCanvas(undefined, 0.64);
      }
    }, 120);

    let rafId = 0;
    let lastTime = performance.now();

    const renderFrame = (nowMs: number) => {
      const dt = Math.min(0.05, (nowMs - lastTime) / 1000);
      lastTime = nowMs;
      const t = nowMs / 1000;

      const horizonY = height * 0.62;
      const moonX = width * 0.78;
      const moonY = height * 0.2;

      // 1. Deep Obsidian-Indigo Sky Gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
      skyGrad.addColorStop(0, "#04060b");
      skyGrad.addColorStop(0.55, "#07090E");
      skyGrad.addColorStop(1, "#0d132b");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, horizonY);

      // 2. Moon Halo & Crescent-Full Luminance
      const moonGlow = ctx.createRadialGradient(
        moonX,
        moonY,
        8,
        moonX,
        moonY,
        Math.min(width, height) * 0.28
      );
      moonGlow.addColorStop(0, "rgba(226, 232, 240, 0.24)");
      moonGlow.addColorStop(0.35, "rgba(129, 140, 248, 0.1)");
      moonGlow.addColorStop(1, "rgba(7, 9, 14, 0)");
      ctx.fillStyle = moonGlow;
      ctx.fillRect(0, 0, width, horizonY);

      ctx.save();
      ctx.beginPath();
      ctx.arc(moonX, moonY, width < 640 ? 20 : 28, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(241, 245, 249, 0.92)";
      ctx.shadowColor = "rgba(186, 230, 253, 0.65)";
      ctx.shadowBlur = 24;
      ctx.fill();
      ctx.restore();

      // 3. Twinkling Starfield
      for (const s of starsRef.current) {
        const sx = s.xNorm * width;
        const sy = s.yNorm * height;
        const twinkle =
          s.baseAlpha * (0.55 + 0.45 * Math.sin(t * s.speed + s.phase));
        ctx.fillStyle = `rgba(226, 232, 240, ${twinkle.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Moonlit Lake Water Gradient
      const waterGrad = ctx.createLinearGradient(0, horizonY, 0, height);
      waterGrad.addColorStop(0, "#0c1328");
      waterGrad.addColorStop(0.35, "#080c19");
      waterGrad.addColorStop(1, "#04060a");
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, horizonY, width, height - horizonY);

      // Soft horizon mist glow
      const horizonGlow = ctx.createLinearGradient(0, horizonY - 16, 0, horizonY + 24);
      horizonGlow.addColorStop(0, "rgba(56, 189, 248, 0)");
      horizonGlow.addColorStop(0.5, "rgba(129, 140, 248, 0.14)");
      horizonGlow.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = horizonGlow;
      ctx.fillRect(0, horizonY - 16, width, 40);

      // Animated Moonlight Shimmer Column on Water
      const shimmerBands = 24;
      for (let i = 0; i < shimmerBands; i++) {
        const norm = i / shimmerBands;
        const ry = horizonY + 8 + norm * (height - horizonY - 14);
        const wave = Math.sin(t * 1.4 + i * 0.9) * (10 + norm * 16);
        const bandWidth = (18 + norm * 42) * (0.75 + 0.25 * Math.sin(t * 2 + i));
        const alpha = (0.14 - norm * 0.09) * (0.7 + 0.3 * Math.cos(t * 1.1 + i));
        if (alpha > 0.01) {
          ctx.fillStyle = `rgba(186, 230, 253, ${alpha.toFixed(3)})`;
          ctx.fillRect(moonX - bandWidth / 2 + wave * 0.45, ry, bandWidth, 1.5);
        }
      }

      // =========================================================================
      // 5. LUSH TERRACED SHORELINE & NIGHT TREES (LEFT BANK & RIGHT GAZEBO)
      // =========================================================================
      const leftBankWidth = width * 0.34;
      const rightBankWidth = width * 0.26;

      // Left Bank Terraced Grassy Hills (#061A18 & #091322)
      ctx.save();
      const leftHillGrad = ctx.createLinearGradient(0, horizonY - 40, 0, height);
      leftHillGrad.addColorStop(0, "#061A18");
      leftHillGrad.addColorStop(0.45, "#081F1D");
      leftHillGrad.addColorStop(1, "#030A09");
      ctx.fillStyle = leftHillGrad;
      ctx.beginPath();
      ctx.moveTo(0, horizonY + 10);
      ctx.bezierCurveTo(
        leftBankWidth * 0.4,
        horizonY - 18,
        leftBankWidth * 0.75,
        horizonY + 35,
        leftBankWidth,
        height
      );
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();

      // Second terraced hill layer left
      ctx.fillStyle = "#091322";
      ctx.beginPath();
      ctx.moveTo(0, horizonY + 35);
      ctx.bezierCurveTo(
        leftBankWidth * 0.5,
        horizonY + 10,
        leftBankWidth * 0.8,
        horizonY + 65,
        leftBankWidth * 0.85,
        height
      );
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Right Bank Grassy Hill & Cozy Wooden Lakeside Pavilion (Gazebo)
      ctx.save();
      const rightHillGrad = ctx.createLinearGradient(
        width - rightBankWidth,
        horizonY,
        width,
        height
      );
      rightHillGrad.addColorStop(0, "#071B19");
      rightHillGrad.addColorStop(1, "#030908");
      ctx.fillStyle = rightHillGrad;
      ctx.beginPath();
      ctx.moveTo(width, horizonY + 15);
      ctx.bezierCurveTo(
        width - rightBankWidth * 0.7,
        horizonY - 12,
        width - rightBankWidth * 0.3,
        horizonY + 45,
        width - rightBankWidth,
        height
      );
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      // Warmly Lit Wooden Lakeside Pavilion / Gazebo on Right Bank
      const pavX = width - rightBankWidth * 0.52;
      const pavY = horizonY - 24;
      const pavW = 46;
      const pavH = 55;

      // Pavilion warm amber glow reflection onto water
      const pavGlow = ctx.createRadialGradient(
        pavX + pavW / 2,
        horizonY + 18,
        4,
        pavX + pavW / 2,
        horizonY + 18,
        65
      );
      pavGlow.addColorStop(0, "rgba(245, 158, 11, 0.45)");
      pavGlow.addColorStop(0.5, "rgba(251, 191, 36, 0.12)");
      pavGlow.addColorStop(1, "rgba(245, 158, 11, 0)");
      ctx.fillStyle = pavGlow;
      ctx.fillRect(pavX - 20, horizonY, pavW + 40, 32);

      // Pavilion structure silhouette
      ctx.fillStyle = "#0c1716";
      ctx.strokeStyle = "#1b3835";
      ctx.lineWidth = 1.5;
      // Roof
      ctx.beginPath();
      ctx.moveTo(pavX - 8, pavY);
      ctx.lineTo(pavX + pavW / 2, pavY - 22);
      ctx.lineTo(pavX + pavW + 8, pavY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Pillars & Warm Amber Lantern inside Pavilion
      ctx.fillRect(pavX + 4, pavY, 4, pavH);
      ctx.fillRect(pavX + pavW - 8, pavY, 4, pavH);
      // Warm glowing lantern inside pavilion
      ctx.fillStyle = "#FBBF24";
      ctx.beginPath();
      ctx.arc(pavX + pavW / 2, pavY + 22, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowColor = "rgba(251, 191, 36, 0.85)";
      ctx.shadowBlur = 16;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.restore();

      // =========================================================================
      // 6. LARGE SPREADING CANOPY TREE & TROPICAL PALM TREES ON LEFT SHORELINE
      // =========================================================================
      ctx.save();
      const trunkX = leftBankWidth * 0.45;
      const trunkY = horizonY - 10;

      // Massive Spreading Canopy Tree Trunk & Branches
      ctx.fillStyle = "#050e0d";
      ctx.beginPath();
      ctx.moveTo(trunkX - 12, horizonY + 50);
      ctx.quadraticCurveTo(trunkX - 4, trunkY, trunkX + 8, trunkY - 35);
      ctx.lineTo(trunkX + 18, trunkY - 35);
      ctx.quadraticCurveTo(trunkX + 10, trunkY, trunkX + 14, horizonY + 50);
      ctx.closePath();
      ctx.fill();

      // Dense Foliage Clusters with Silver Moonlight Backlighting & Golden Fairy Lights
      const foliageBlobs = [
        { dx: -35, dy: -55, r: 52 },
        { dx: 15, dy: -68, r: 64 },
        { dx: 55, dy: -48, r: 48 },
        { dx: -10, dy: -85, r: 55 },
        { dx: 35, dy: -78, r: 45 },
      ];

      for (const blob of foliageBlobs) {
        const fx = trunkX + blob.dx;
        const fy = trunkY + blob.dy;
        const leafGrad = ctx.createRadialGradient(
          fx - 8,
          fy - 8,
          4,
          fx,
          fy,
          blob.r
        );
        leafGrad.addColorStop(0, "#0e2d29");
        leafGrad.addColorStop(0.7, "#081c19");
        leafGrad.addColorStop(1, "#040d0c");
        ctx.fillStyle = leafGrad;
        ctx.beginPath();
        ctx.arc(fx, fy, blob.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Warm Golden-Amber Fairy Lights hung in tree canopy
      const fairyLights = [
        { x: trunkX - 25, y: trunkY - 50 },
        { x: trunkX + 10, y: trunkY - 62 },
        { x: trunkX + 35, y: trunkY - 45 },
        { x: trunkX - 5, y: trunkY - 72 },
        { x: trunkX + 22, y: trunkY - 78 },
      ];

      for (const fl of fairyLights) {
        ctx.fillStyle = "#FCD34D";
        ctx.shadowColor = "rgba(252, 211, 77, 0.9)";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(fl.x + Math.sin(t * 3 + fl.x) * 1.5, fl.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Swaying Tropical Palm Tree on far left
      const palmX = leftBankWidth * 0.18;
      const palmY = horizonY + 20;
      ctx.strokeStyle = "#061211";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(palmX, palmY + 40);
      ctx.quadraticCurveTo(palmX - 12, palmY - 20, palmX - 28, palmY - 65);
      ctx.stroke();

      // Palm Fronds
      ctx.fillStyle = "#091f1c";
      for (let p = 0; p < 6; p++) {
        ctx.save();
        ctx.translate(palmX - 28, palmY - 65);
        ctx.rotate((p - 2.5) * 0.38 + Math.sin(t * 1.2 + p) * 0.04);
        ctx.beginPath();
        ctx.ellipse(22, 0, 28, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // =========================================================================
      // 7. PEACEFUL SILHOUETTED MEADOW FIGURES (TWO GAZING, TWO TOSSING SPARKLERS)
      // =========================================================================
      ctx.save();
      ctx.fillStyle = "#030c0b";

      // Figure 1 & 2: Lying back on the grassy bank gazing up at rising lanterns
      const fig1X = leftBankWidth * 0.52;
      const fig1Y = horizonY + 12;
      // Body reclining
      ctx.beginPath();
      ctx.ellipse(fig1X, fig1Y + 4, 16, 5, -0.25, 0, Math.PI * 2);
      ctx.fill();
      // Head
      ctx.beginPath();
      ctx.arc(fig1X - 12, fig1Y - 2, 4.5, 0, Math.PI * 2);
      ctx.fill();

      const fig2X = fig1X + 22;
      const fig2Y = fig1Y + 7;
      ctx.beginPath();
      ctx.ellipse(fig2X, fig2Y + 4, 15, 5, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(fig2X - 11, fig2Y - 2, 4.2, 0, Math.PI * 2);
      ctx.fill();

      // Figure 3 & 4: Near water's edge tossing sparklers / fireflies
      const fig3X = leftBankWidth * 0.82;
      const fig3Y = horizonY + 32;
      // Head
      ctx.beginPath();
      ctx.arc(fig3X, fig3Y - 14, 4, 0, Math.PI * 2);
      ctx.fill();
      // Torso sitting
      ctx.fillRect(fig3X - 3, fig3Y - 10, 7, 14);
      // Arm raised holding sparkler
      ctx.strokeStyle = "#030c0b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fig3X + 3, fig3Y - 8);
      ctx.lineTo(fig3X + 14, fig3Y - 22);
      ctx.stroke();

      // Glowing sparkler star tip
      ctx.fillStyle = "#FDE047";
      ctx.shadowColor = "rgba(253, 224, 71, 0.95)";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(
        fig3X + 14 + Math.sin(t * 8) * 1.5,
        fig3Y - 22 + Math.cos(t * 7) * 1.5,
        3,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.restore();

      // =========================================================================
      // 8. DRIFTING GOLDEN-GREEN FIREFLIES & SWAYING TALL GRASS BLADES
      // =========================================================================
      for (const ff of firefliesRef.current) {
        ff.phase += dt * ff.speed;
        ff.x = ff.baseX * width + Math.sin(ff.phase * 0.9) * 28;
        ff.y = ff.baseY * height + Math.cos(ff.phase * 1.2) * 18 - (t * 6) % 40;
        if (ff.y < horizonY) ff.y = height - 20;

        const fAlpha = ff.alpha * (0.5 + 0.5 * Math.sin(t * 3 + ff.phase));
        ctx.fillStyle = `rgba(190, 242, 100, ${fAlpha.toFixed(3)})`;
        ctx.shadowColor = "rgba(163, 230, 53, 0.85)";
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(ff.x, ff.y, ff.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Swaying Tall Grass Blades along left foreground edge
      ctx.save();
      ctx.strokeStyle = "#082421";
      ctx.lineWidth = 2;
      const grassCount = 18;
      for (let g = 0; g < grassCount; g++) {
        const gx = (g / grassCount) * (leftBankWidth * 0.9);
        const gy = horizonY + 38 + (g % 3) * 12;
        const gLen = 22 + (g % 4) * 8;
        const sway = Math.sin(t * 2.2 + g * 0.6) * (6 + (g % 3) * 3);

        ctx.beginPath();
        ctx.moveTo(gx, gy + gLen);
        ctx.quadraticCurveTo(gx + sway * 0.5, gy + gLen * 0.4, gx + sway, gy);
        ctx.stroke();
      }
      ctx.restore();

      // 9. Water Ripples
      for (let i = ripplesRef.current.length - 1; i >= 0; i--) {
        const rip = ripplesRef.current[i];
        rip.radius += dt * 36;
        rip.alpha *= 1 - dt * 1.15;
        if (rip.radius >= rip.maxRadius || rip.alpha < 0.02) {
          ripplesRef.current.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.strokeStyle = `rgba(251, 191, 36, ${rip.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(rip.x, rip.y, rip.radius, rip.radius * 0.32, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 10. Update & Draw Rising Paper Lanterns + Water Reflections + Embers
      for (let i = lanternsRef.current.length - 1; i >= 0; i--) {
        const lan = lanternsRef.current[i];
        lan.age += dt;
        const progress = lan.age / lan.lifespan;

        if (progress >= 1) {
          lanternsRef.current.splice(i, 1);
          continue;
        }

        // Smooth fade-in then starry dissolve near top of sky
        if (progress < 0.08) {
          lan.alpha = progress / 0.08;
        } else if (progress > 0.78) {
          lan.alpha = Math.max(0, 1 - (progress - 0.78) / 0.22);
        } else {
          lan.alpha = 1;
        }

        lan.y = lan.startY - lan.vy * lan.age * (1 - progress * 0.22);
        lan.x =
          lan.startX +
          Math.sin(lan.age * lan.swayFreq + lan.phase) * lan.swayAmp * (0.4 + progress);
        lan.scale = Math.max(0.14, 1 - progress * 0.82);

        // Emit soft ember particles occasionally
        if (Math.random() < 0.24 && progress < 0.8) {
          lan.embers.push({
            x: lan.x + (Math.random() - 0.5) * 8 * lan.scale,
            y: lan.y + 10 * lan.scale,
            vx: (Math.random() - 0.5) * 14,
            vy: 8 + Math.random() * 14,
            life: 0,
            maxLife: 1.1 + Math.random() * 1.1,
            size: (0.8 + Math.random() * 1.3) * Math.max(0.4, lan.scale),
          });
        }

        // Water reflection shimmer underneath the rising lantern
        const distAboveHorizon = Math.max(0, horizonY - lan.y);
        const reflAlpha = lan.alpha * Math.max(0, 0.34 - distAboveHorizon / (height * 0.7));
        if (reflAlpha > 0.01) {
          const reflY = horizonY + 10 + Math.min(height - horizonY - 20, distAboveHorizon * 0.45 + 14);
          const reflW = 14 * lan.scale + Math.sin(t * 2.5 + lan.id) * 4;
          const reflGrad = ctx.createRadialGradient(lan.x, reflY, 1, lan.x, reflY, 34 * lan.scale);
          reflGrad.addColorStop(0, `rgba(251, 191, 36, ${reflAlpha.toFixed(3)})`);
          reflGrad.addColorStop(1, "rgba(251, 191, 36, 0)");
          ctx.fillStyle = reflGrad;
          ctx.fillRect(lan.x - reflW * 2, reflY - 12, reflW * 4, 24);
        }

        // Draw rising embers
        for (let eIdx = lan.embers.length - 1; eIdx >= 0; eIdx--) {
          const em = lan.embers[eIdx];
          em.life += dt;
          if (em.life >= em.maxLife) {
            lan.embers.splice(eIdx, 1);
            continue;
          }
          em.x += em.vx * dt;
          em.y += em.vy * dt;
          const emAlpha = lan.alpha * (1 - em.life / em.maxLife) * 0.75;
          ctx.fillStyle = `rgba(253, 224, 71, ${emAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(em.x, em.y, em.size, 0, Math.PI * 2);
          ctx.fill();
        }

        // Draw Paper Lantern Glow Aura
        const auraR = 46 * lan.scale;
        const auraGrad = ctx.createRadialGradient(lan.x, lan.y, 2, lan.x, lan.y, auraR);
        auraGrad.addColorStop(0, `rgba(254, 240, 138, ${(0.55 * lan.alpha).toFixed(3)})`);
        auraGrad.addColorStop(0.4, `rgba(245, 158, 11, ${(0.25 * lan.alpha).toFixed(3)})`);
        auraGrad.addColorStop(1, "rgba(245, 158, 11, 0)");
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(lan.x, lan.y, auraR, 0, Math.PI * 2);
        ctx.fill();

        // Draw Paper Lantern Silhouette
        const w = 22 * lan.scale;
        const h = 28 * lan.scale;
        ctx.save();
        ctx.translate(lan.x, lan.y);
        ctx.rotate(Math.sin(lan.age * 1.4 + lan.phase) * 0.05);

        const bodyGrad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
        bodyGrad.addColorStop(0, `rgba(249, 115, 22, ${(0.88 * lan.alpha).toFixed(3)})`);
        bodyGrad.addColorStop(0.6, `rgba(251, 191, 36, ${(0.95 * lan.alpha).toFixed(3)})`);
        bodyGrad.addColorStop(1, `rgba(254, 249, 195, ${(0.98 * lan.alpha).toFixed(3)})`);

        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.moveTo(-w * 0.36, -h * 0.48);
        ctx.quadraticCurveTo(0, -h * 0.56, w * 0.36, -h * 0.48);
        ctx.quadraticCurveTo(w * 0.58, 0, w * 0.32, h * 0.48);
        ctx.lineTo(-w * 0.32, h * 0.48);
        ctx.quadraticCurveTo(-w * 0.58, 0, -w * 0.36, -h * 0.48);
        ctx.closePath();
        ctx.fill();

        // Inner candle flame core
        ctx.fillStyle = `rgba(255, 255, 255, ${(0.9 * lan.alpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(0, h * 0.22, w * 0.14, h * 0.16, 0, 0, Math.PI * 2);
        ctx.fill();

        // Optional fading thought snippet gently rising beside the lantern early in flight
        if (lan.label && progress < 0.36) {
          const textAlpha = lan.alpha * (1 - progress / 0.36) * 0.78;
          ctx.font = "500 11px 'Plus Jakarta Sans', system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillStyle = `rgba(254, 243, 199, ${textAlpha.toFixed(3)})`;
          ctx.fillText(lan.label, 0, h * 0.95 + 10);
        }

        ctx.restore();
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, []);

  const handleCanvasTap = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    const horizonY = rect.height * 0.62;
    if (clickY >= horizonY - 12) {
      ripplesRef.current.push({
        x: clickX,
        y: Math.max(horizonY + 10, clickY),
        radius: 5,
        maxRadius: 56,
        alpha: 0.5,
      });
    }
  };

  const handleReleaseLantern = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReleasing) return;

    const submittedThought = thoughtText.trim();
    setThoughtText("");
    setIsReleasing(true);

    // Immediate visual release & soothing chime for zero perceived latency
    soundEngine.init();
    soundEngine.resume();
    soundEngine.playMechanicalClick("soft");
    spawnLanternOnCanvas(submittedThought || undefined);
    setReleasedCount((c) => c + 1);
    logActivity("library", "Lantern Drift", "Released a Somatic Lantern", {
      spaceName: "Reflecting",
      subspaceId: "lantern",
    });

    if (voicePersona === "silent" || whisperMuted) {
      soundEngine.playLanternReleaseChime();
    }

    if (whisperTimerRef.current) {
      clearTimeout(whisperTimerRef.current);
      whisperTimerRef.current = null;
    }

    try {
      const response = await fetch("/api/lantern-whisper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          thoughtText: submittedThought || undefined,
          visitorName: resolvedVisitorName || undefined,
          voicePersona: whisperMuted ? "silent" : voicePersona,
        }),
      });

      const data = await response.json();
      const whisperText: string =
        data?.affirmationText ||
        "You don't have to carry that tonight—let the calm water hold it.";

      setCurrentWhisper(whisperText);

      const scheduleWhisperFade = () => {
        if (whisperTimerRef.current) clearTimeout(whisperTimerRef.current);
        whisperTimerRef.current = setTimeout(() => {
          setCurrentWhisper(null);
        }, 6000);
      };

      if (!whisperMuted && voicePersona !== "silent") {
        setIsSpeaking(true);
        if (data?.audioBase64) {
          await soundEngine.playLanternWhisperAudio(data.audioBase64, () => {
            setIsSpeaking(false);
            scheduleWhisperFade();
          });
        } else {
          soundEngine.playBrowserWhisperFallback(whisperText, voicePersona, () => {
            setIsSpeaking(false);
            scheduleWhisperFade();
          });
        }
      } else {
        setIsSpeaking(false);
        scheduleWhisperFade();
      }
    } catch (err) {
      const offlineText = submittedThought
        ? "Let that thought drift gently out into the quiet stars."
        : "In here, just stay and breathe softly.";
      setCurrentWhisper(offlineText);

      const scheduleOfflineFade = () => {
        if (whisperTimerRef.current) clearTimeout(whisperTimerRef.current);
        whisperTimerRef.current = setTimeout(() => {
          setCurrentWhisper(null);
        }, 6000);
      };

      if (!whisperMuted && voicePersona !== "silent") {
        setIsSpeaking(true);
        soundEngine.playBrowserWhisperFallback(offlineText, voicePersona, () => {
          setIsSpeaking(false);
          scheduleOfflineFade();
        });
      } else {
        scheduleOfflineFade();
      }
    } finally {
      setIsReleasing(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className="fixed top-16 md:top-[116px] left-0 right-0 bottom-[calc(64px+env(safe-area-inset-bottom))] md:bottom-0 z-20 w-screen h-[calc(100dvh-128px-env(safe-area-inset-bottom))] md:h-[calc(100dvh-116px)] overflow-hidden rounded-none border-none m-0 p-0 bg-[#07090E] select-none"
    >
      {/* Interactive Moonlit Lake HTML5 Canvas */}
      <canvas
        ref={canvasRef}
        onClick={handleCanvasTap}
        style={{ touchAction: "none" }}
        className="absolute inset-0 w-full h-full block cursor-crosshair"
      />

      {/* Top-Right Floating Utility Pills: Released Lantern Count & Audio Mute Toggle */}
      <div className="absolute top-12 md:top-4 right-3 sm:right-5 z-20 flex items-center gap-2 pointer-events-auto">
        <div className="px-3 py-2 min-h-[44px] rounded-full bg-black/55 border border-white/10 backdrop-blur-2xl flex items-center gap-1.5 text-[11px] font-mono tabular-nums text-amber-200/90">
          <Flame className="w-3.5 h-3.5 text-amber-400" />
          <span>{releasedCount}</span>
          <span className="hidden md:inline text-stone-400">Released</span>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playMechanicalClick("soft");
            if (!whisperMuted) {
              soundEngine.stopLanternWhisper();
              setIsSpeaking(false);
            }
            setWhisperMuted((prev) => !prev);
          }}
          aria-label={whisperMuted ? "Unmute voice whispers" : "Mute voice whispers"}
          className="min-w-[44px] min-h-[44px] px-3 rounded-full bg-black/55 hover:bg-black/75 border border-white/12 text-stone-200 hover:text-amber-200 backdrop-blur-2xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
        >
          {whisperMuted ? (
            <VolumeX className="w-4 h-4 text-stone-400" />
          ) : (
            <Volume2 className="w-4 h-4 text-sky-300" />
          )}
        </button>
      </div>

      {/* Somatic Breath Halo + Borderless Soft-Glowing Sky Affirmation Below It */}
      <div className="relative z-10 flex flex-col items-start sm:items-center justify-start pt-12 md:pt-4 pointer-events-none px-3 sm:px-4">
        <div className="flex items-center gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full bg-[#090d1a]/65 border border-sky-400/20 backdrop-blur-2xl shadow-[0_8px_32px_rgba(0,0,0,0.45)]">
          <div className="relative w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center shrink-0">
            <div
              className="absolute inset-0 rounded-full border border-sky-300/45 bg-sky-400/15 transition-transform duration-300 ease-out"
              style={{ transform: `scale(${breathState.scale.toFixed(3)})` }}
            />
            <div className="w-2.5 h-2.5 rounded-full bg-sky-200 shadow-[0_0_12px_rgba(56,189,248,0.85)]" />
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold tracking-wide text-sky-100 min-w-[44px]">
              {breathState.label}
            </span>
            <span className="font-mono tabular-nums text-[11px] text-sky-300/90 px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/25">
              {breathState.secondsLeft}s · {activePattern}
            </span>
          </div>
        </div>

        {/* Borderless Soft-Glowing Italic Sky Affirmation Text (Auto-Fades 6s After Speaking) */}
        <AnimatePresence mode="wait">
          {currentWhisper && (
            <motion.p
              key={currentWhisper}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="mt-3 sm:mt-3.5 max-w-xl px-2 text-left sm:text-center text-sm sm:text-base italic font-medium text-amber-100/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] leading-relaxed tracking-wide pointer-events-none"
            >
              “{currentWhisper}”
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* MOBILE (< 768px): Single Compact Bottom Control Row at bottom-4 + Persona Popover */}
      <div className="md:hidden absolute inset-x-3 bottom-4 z-30 flex flex-col gap-2">
        <AnimatePresence>
          {mobilePersonaOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className="w-full p-2.5 rounded-2xl bg-[#090c17]/92 backdrop-blur-2xl border border-white/15 shadow-2xl space-y-2"
            >
              <div className="flex items-center justify-between px-1">
                <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400">
                  Whisper Voice
                </span>
                <button
                  type="button"
                  onClick={() => setMobilePersonaOpen(false)}
                  aria-label="Close voice controls"
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full text-stone-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {PERSONA_OPTIONS.map((opt) => {
                  const active = voicePersona === opt.id;
                  return (
                    <button
                      key={`m-${opt.id}`}
                      type="button"
                      onClick={() => {
                        soundEngine.playMechanicalClick("soft");
                        setVoicePersona(opt.id);
                        setMobilePersonaOpen(false);
                      }}
                      className={`min-h-[44px] px-3 py-1.5 rounded-xl border text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                        active
                          ? "bg-amber-400/20 border-amber-300/60 text-amber-100"
                          : "bg-white/[0.04] border-white/10 text-stone-300"
                      }`}
                    >
                      {opt.id === "silent" ? (
                        <Wind className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                      ) : (
                        <Sparkles
                          className={`w-3 h-3 shrink-0 ${
                            active ? "text-amber-300" : "text-stone-400"
                          }`}
                        />
                      )}
                      <span className="truncate">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <form
          onSubmit={handleReleaseLantern}
          className="w-full flex items-center gap-1.5 p-1.5 rounded-full bg-[#090c17]/84 backdrop-blur-2xl border border-white/15 focus-within:border-amber-400/55 shadow-[0_14px_38px_rgba(0,0,0,0.85)] transition-colors"
        >
          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("soft");
              setMobilePersonaOpen((prev) => !prev);
            }}
            aria-label="Voice controls"
            aria-expanded={mobilePersonaOpen}
            className={`min-h-[44px] min-w-[44px] px-3 rounded-full border text-xs font-medium flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
              mobilePersonaOpen
                ? "bg-amber-400/20 border-amber-300/60 text-amber-100"
                : "bg-white/[0.06] border-white/10 text-stone-200"
            }`}
          >
            <Sliders className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="hidden xs:inline">Voice</span>
          </button>

          <input
            type="text"
            value={thoughtText}
            onChange={(e) => setThoughtText(e.target.value)}
            maxLength={220}
            placeholder="Let go of a heavy thought..."
            className="flex-1 min-w-0 bg-transparent text-xs text-white placeholder:text-stone-400/80 focus:outline-none py-2 px-1"
          />

          <button
            type="submit"
            disabled={isReleasing}
            className="min-h-[44px] px-3.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 disabled:opacity-70 text-stone-950 font-bold text-xs tracking-wide uppercase flex items-center gap-1.5 shadow-[0_0_20px_rgba(245,158,11,0.4)] transition-all active:scale-95 cursor-pointer shrink-0"
          >
            <Flame className={`w-3.5 h-3.5 ${isReleasing ? "animate-pulse" : ""}`} />
            <span>Release</span>
          </button>
        </form>
      </div>

      {/* DESKTOP (md:): Voice Persona Bar + Frosted Pill Thought Input at bottom-4 */}
      <div className="hidden md:flex absolute inset-x-6 bottom-4 z-30 flex-col items-center gap-2">
        {/* Voice Persona Selector */}
        <div className="w-full max-w-2xl flex items-center gap-1.5 justify-center">
          {PERSONA_OPTIONS.map((opt) => {
            const active = voicePersona === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  soundEngine.playMechanicalClick("soft");
                  setVoicePersona(opt.id);
                }}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-full border text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 backdrop-blur-2xl ${
                  active
                    ? "bg-amber-400/20 border-amber-300/60 text-amber-100 shadow-[0_0_20px_rgba(245,158,11,0.22)]"
                    : "bg-black/55 hover:bg-black/75 border-white/10 text-stone-300 hover:text-white"
                }`}
              >
                {opt.id === "silent" ? (
                  <Wind className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                ) : (
                  <Sparkles
                    className={`w-3 h-3 shrink-0 ${
                      active ? "text-amber-300" : "text-stone-400"
                    }`}
                  />
                )}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* Frosted Glass Bottom Pill Thought Input & Release CTA */}
        <form
          onSubmit={handleReleaseLantern}
          className="w-full max-w-2xl flex items-center gap-2 p-1.5 pl-4 rounded-full bg-[#090c17]/82 backdrop-blur-3xl border border-white/15 focus-within:border-amber-400/55 shadow-[0_18px_50px_rgba(0,0,0,0.85)] transition-colors"
        >
          <input
            type="text"
            value={thoughtText}
            onChange={(e) => setThoughtText(e.target.value)}
            maxLength={220}
            placeholder="Write a heavy thought to let go, or leave blank..."
            className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-white placeholder:text-stone-400/80 focus:outline-none py-2"
          />

          <button
            type="submit"
            disabled={isReleasing}
            className="min-h-[44px] px-5 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 disabled:opacity-70 text-stone-950 font-bold text-xs tracking-wider uppercase flex items-center gap-2 shadow-[0_0_26px_rgba(245,158,11,0.45)] transition-all active:scale-95 cursor-pointer shrink-0"
          >
            <Flame className={`w-4 h-4 ${isReleasing ? "animate-pulse" : ""}`} />
            <span>Release Lantern</span>
            <Send className="w-3 h-3" />
          </button>
        </form>
      </div>
    </div>
  );
}
