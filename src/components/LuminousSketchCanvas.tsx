import React, { useRef, useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  Wind,
  Aperture,
  Volume2,
  VolumeX,
  Download,
  RotateCcw,
  Clock,
  Infinity as InfinityIcon,
  Check,
} from "lucide-react";
import { soundEngine } from "../lib/soundEngine";

export interface LuminousSketchCanvasProps {
  onExitSubspace: () => void;
}

type BrushMode = "silk" | "stardust" | "mandala";
type FadeMode = "zen-fade" | "keep";

interface QuadraticSegment {
  x0: number;
  y0: number;
  cx: number;
  cy: number;
  x1: number;
  y1: number;
  width: number;
  hue: number;
  mode: "silk" | "mandala";
  createdAt: number;
}

interface StardustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hue: number;
  phase: number;
  createdAt: number;
  lifeMs: number;
}

const ZEN_FADE_DURATION_MS = 15_000;
const FIVE_MINUTES_MS = 5 * 60 * 1000;
const OBSIDIAN_BG = "#07090E";

export default function LuminousSketchCanvas({ onExitSubspace }: LuminousSketchCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [brushMode, setBrushMode] = useState<BrushMode>("silk");
  const [fadeMode, setFadeMode] = useState<FadeMode>("zen-fade");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);
  const [activeDrawMs, setActiveDrawMs] = useState<number>(0);
  const [haloCompletedNotice, setHaloCompletedNotice] = useState<boolean>(false);
  const [savedFeedback, setSavedFeedback] = useState<boolean>(false);

  // Refs synced for 60fps animation loop without causing React re-renders
  const brushModeRef = useRef<BrushMode>(brushMode);
  const fadeModeRef = useRef<FadeMode>(fadeMode);
  const soundEnabledRef = useRef<boolean>(soundEnabled);
  const canvasSizeRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 800,
    height: 520,
    dpr: 1,
  });

  const segmentsRef = useRef<QuadraticSegment[]>([]);
  const particlesRef = useRef<StardustParticle[]>([]);

  // Pointer & quadratic curve smoothing refs
  const isDrawingRef = useRef<boolean>(false);
  const lastRawPointRef = useRef<{ x: number; y: number } | null>(null);
  const lastMidPointRef = useRef<{ x: number; y: number } | null>(null);
  const lastMoveTimeRef = useRef<number>(0);
  const lastAudioTimeRef = useRef<number>(0);
  const hueCursorRef = useRef<number>(188);

  // Silent 5-minute active-drawing halo tracking
  const activeMsRef = useRef<number>(0);
  const haloChimePlayedRef = useRef<boolean>(false);
  const lastStrokeTickRef = useRef<number>(0);

  useEffect(() => {
    brushModeRef.current = brushMode;
  }, [brushMode]);

  useEffect(() => {
    const prev = fadeModeRef.current;
    fadeModeRef.current = fadeMode;
    // When returning to Zen Fade from Keep Canvas, reset creation timestamps to now
    // so kept strokes dissolve smoothly over the next 15s instead of vanishing instantly.
    if (prev === "keep" && fadeMode === "zen-fade") {
      const now = performance.now();
      segmentsRef.current.forEach((seg) => {
        seg.createdAt = now;
      });
      particlesRef.current.forEach((p) => {
        p.createdAt = now;
      });
    }
  }, [fadeMode]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  // Auto-fade arrival whisper after 5s if user has not drawn yet
  useEffect(() => {
    if (hasInteracted) return;
    const timer = setTimeout(() => {
      setHasInteracted(true);
    }, 5000);
    return () => clearTimeout(timer);
  }, [hasInteracted]);

  // Periodically sync activeDrawMs into React state only while drawing changes occur
  useEffect(() => {
    const syncInterval = setInterval(() => {
      setActiveDrawMs((prev) => (Math.abs(prev - activeMsRef.current) > 400 ? activeMsRef.current : prev));
    }, 500);
    return () => clearInterval(syncInterval);
  }, []);

  // Setup DPR scaling with ResizeObserver
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let initialized = false;
    const updateCanvasSize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const prev = canvasSizeRef.current;
      if (
        initialized &&
        Math.abs(rect.width - prev.width) <= 2 &&
        Math.abs(rect.height - prev.height) <= 2
      ) {
        return;
      }
      initialized = true;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      canvasSizeRef.current = { width: rect.width, height: rect.height, dpr };
    };

    updateCanvasSize();
    const observer = new ResizeObserver(updateCanvasSize);
    observer.observe(container);
    window.addEventListener("resize", updateCanvasSize);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateCanvasSize);
    };
  }, []);

  // Draw helper for one quadratic ribbon stroke
  const paintRibbonSegment = (
    ctx: CanvasRenderingContext2D,
    x0: number,
    y0: number,
    cx: number,
    cy: number,
    x1: number,
    y1: number,
    lineWidth: number,
    hue: number,
    alpha: number
  ) => {
    if (alpha <= 0.005) return;

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Layer 1: Wide outer pastel-neon halo
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.strokeStyle = `hsla(${hue}, 92%, 66%, ${(alpha * 0.14).toFixed(3)})`;
    ctx.lineWidth = lineWidth * 3.2;
    ctx.stroke();

    // Layer 2: Mid luminous bloom
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.strokeStyle = `hsla(${hue}, 96%, 72%, ${(alpha * 0.36).toFixed(3)})`;
    ctx.lineWidth = lineWidth * 1.55;
    ctx.stroke();

    // Layer 3: Crisp luminous silk filament core
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.strokeStyle = `hsla(${(hue + 14) % 360}, 100%, 92%, ${(alpha * 0.9).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.2, lineWidth * 0.52);
    ctx.stroke();
  };

  // Main 60fps animation & rendering loop
  const renderScene = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number, dpr: number, now: number, includeGuides: boolean) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Obsidian base
      ctx.fillStyle = OBSIDIAN_BG;
      ctx.fillRect(0, 0, width, height);

      // Subtle atmospheric cyan/amber radial ambient sheen
      const centerGlow = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        0,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.65
      );
      centerGlow.addColorStop(0, "rgba(34, 211, 238, 0.035)");
      centerGlow.addColorStop(0.55, "rgba(245, 158, 11, 0.015)");
      centerGlow.addColorStop(1, "rgba(7, 9, 14, 0)");
      ctx.fillStyle = centerGlow;
      ctx.fillRect(0, 0, width, height);

      // Faint 6-axis symmetry hairline guides when Mandala brush is selected
      if (includeGuides && brushModeRef.current === "mandala") {
        const cx = width / 2;
        const cy = height / 2;
        const maxR = Math.min(width, height) * 0.44;
        ctx.save();
        ctx.strokeStyle = "rgba(34, 211, 238, 0.08)";
        ctx.lineWidth = 1;
        for (let k = 0; k < 6; k++) {
          const angle = (k * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(angle) * maxR, cy + Math.sin(angle) * maxR);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(cx, cy, maxR * 0.45, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(245, 158, 11, 0.06)";
        ctx.stroke();
        ctx.restore();
      }

      const isZenFade = fadeModeRef.current === "zen-fade";

      // Prune expired segments in Zen Fade mode
      if (isZenFade && segmentsRef.current.length > 0) {
        segmentsRef.current = segmentsRef.current.filter(
          (seg) => now - seg.createdAt < ZEN_FADE_DURATION_MS
        );
      } else if (!isZenFade && segmentsRef.current.length > 6500) {
        segmentsRef.current = segmentsRef.current.slice(-6500);
      }

      // Render Silk & 6-Axis Mandala segments with additive luminosity
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      const centerX = width / 2;
      const centerY = height / 2;

      for (let i = 0; i < segmentsRef.current.length; i++) {
        const seg = segmentsRef.current[i];
        let alpha = 1;
        if (isZenFade) {
          const age = now - seg.createdAt;
          if (age > 8500) {
            const t = Math.min(1, (age - 8500) / (ZEN_FADE_DURATION_MS - 8500));
            alpha = Math.pow(1 - t, 1.4);
          }
        }

        if (seg.mode === "mandala") {
          for (let axis = 0; axis < 6; axis++) {
            const angle = (axis * Math.PI) / 3;
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);

            const rotX0 = centerX + (seg.x0 - centerX) * cos - (seg.y0 - centerY) * sin;
            const rotY0 = centerY + (seg.x0 - centerX) * sin + (seg.y0 - centerY) * cos;
            const rotCx = centerX + (seg.cx - centerX) * cos - (seg.cy - centerY) * sin;
            const rotCy = centerY + (seg.cx - centerX) * sin + (seg.cy - centerY) * cos;
            const rotX1 = centerX + (seg.x1 - centerX) * cos - (seg.y1 - centerY) * sin;
            const rotY1 = centerY + (seg.x1 - centerX) * sin + (seg.y1 - centerY) * cos;

            paintRibbonSegment(
              ctx,
              rotX0,
              rotY0,
              rotCx,
              rotCy,
              rotX1,
              rotY1,
              seg.width,
              (seg.hue + axis * 12) % 360,
              alpha * 0.85
            );
          }
        } else {
          paintRibbonSegment(
            ctx,
            seg.x0,
            seg.y0,
            seg.cx,
            seg.cy,
            seg.x1,
            seg.y1,
            seg.width,
            seg.hue,
            alpha
          );
        }
      }

      // Prune & update Stardust Drift bokeh particles
      if (isZenFade && particlesRef.current.length > 0) {
        particlesRef.current = particlesRef.current.filter((p) => now - p.createdAt < p.lifeMs);
      } else if (!isZenFade && particlesRef.current.length > 2600) {
        particlesRef.current = particlesRef.current.slice(-2600);
      }

      for (let i = 0; i < particlesRef.current.length; i++) {
        const p = particlesRef.current[i];
        const age = now - p.createdAt;
        // Drift gently in first 4 seconds, then float softly
        const driftDamping = isZenFade ? 0.992 : Math.max(0, 1 - age / 4500) * 0.96;
        if (driftDamping > 0.01) {
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= driftDamping;
          p.vy *= driftDamping;
        }

        let fadeAlpha = 1;
        if (isZenFade) {
          const fadeStart = p.lifeMs * 0.45;
          if (age > fadeStart) {
            fadeAlpha = Math.max(0, 1 - (age - fadeStart) / (p.lifeMs - fadeStart));
          }
        }

        const twinkle = 0.62 + 0.38 * Math.sin(now * 0.004 + p.phase);
        const finalAlpha = fadeAlpha * twinkle;
        if (finalAlpha <= 0.01) continue;

        const glowRadius = p.radius * 3.1;
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowRadius);
        grad.addColorStop(0, `hsla(${p.hue}, 100%, 94%, ${(finalAlpha * 0.9).toFixed(3)})`);
        grad.addColorStop(0.35, `hsla(${p.hue}, 95%, 70%, ${(finalAlpha * 0.48).toFixed(3)})`);
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    },
    []
  );

  useEffect(() => {
    let rafId: number | null = null;

    const tick = (now: number) => {
      const canvas = canvasRef.current;
      if (canvas && !document.hidden) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const { width, height, dpr } = canvasSizeRef.current;
          renderScene(ctx, width, height, dpr, now, true);
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [renderScene]);

  const spawnStardust = (x: number, y: number, velocityNorm: number, now: number) => {
    const count = 2 + Math.floor(velocityNorm * 2.5);
    const stardustHues = [188, 200, 42, 275, 322];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (0.12 + Math.random() * 0.45) * (0.7 + velocityNorm * 0.7);
      particlesRef.current.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 14,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.08,
        radius: 1.8 + Math.random() * 4.2,
        hue: stardustHues[Math.floor(Math.random() * stardustHues.length)],
        phase: Math.random() * Math.PI * 2,
        createdAt: now,
        lifeMs: 8500 + Math.random() * 6500,
      });
    }
  };

  const advanceFiveMinuteHalo = (now: number) => {
    if (lastStrokeTickRef.current > 0) {
      const dt = Math.min(450, Math.max(0, now - lastStrokeTickRef.current));
      activeMsRef.current = Math.min(FIVE_MINUTES_MS, activeMsRef.current + dt);
      if (activeMsRef.current >= FIVE_MINUTES_MS && !haloChimePlayedRef.current) {
        haloChimePlayedRef.current = true;
        setActiveDrawMs(FIVE_MINUTES_MS);
        setHaloCompletedNotice(true);
        if (soundEnabledRef.current) {
          soundEngine.playHaloChime();
        }
        setTimeout(() => setHaloCompletedNotice(false), 4500);
      }
    }
    lastStrokeTickRef.current = now;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const now = performance.now();

    if (!hasInteracted) setHasInteracted(true);
    isDrawingRef.current = true;
    lastRawPointRef.current = { x, y };
    lastMidPointRef.current = { x, y };
    lastMoveTimeRef.current = now;
    lastStrokeTickRef.current = now;
    canvas.setPointerCapture(e.pointerId);

    const mode = brushModeRef.current;
    if (mode === "stardust") {
      spawnStardust(x, y, 0.35, now);
    } else {
      segmentsRef.current.push({
        x0: x - 0.5,
        y0: y - 0.5,
        cx: x,
        cy: y,
        x1: x + 0.5,
        y1: y + 0.5,
        width: mode === "mandala" ? 3.2 : 4.2,
        hue: hueCursorRef.current,
        mode,
        createdAt: now,
      });
    }

    if (soundEnabledRef.current && now - lastAudioTimeRef.current > 95) {
      soundEngine.playSketchStrokeHarmonic(0.25, mode);
      lastAudioTimeRef.current = now;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastRawPointRef.current || !lastMidPointRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const now = performance.now();

    const prevRaw = lastRawPointRef.current;
    const prevMid = lastMidPointRef.current;
    const dist = Math.hypot(x - prevRaw.x, y - prevRaw.y);
    if (dist < 1.5) return;

    const dt = Math.max(4, now - lastMoveTimeRef.current);
    const velocity = dist / dt; // px/ms
    const velocityNorm = Math.min(1, velocity / 2.2);

    advanceFiveMinuteHalo(now);

    // Cycle hue smoothly along stroke length
    hueCursorRef.current = (hueCursorRef.current + dist * 0.24) % 360;

    const mode = brushModeRef.current;
    if (mode === "stardust") {
      spawnStardust(x, y, velocityNorm, now);
    } else {
      const midX = (prevRaw.x + x) / 2;
      const midY = (prevRaw.y + y) / 2;
      const baseWidth = mode === "mandala" ? 3.6 : 5.2;
      const dynamicWidth = Math.max(1.8, baseWidth - velocityNorm * 1.9);

      segmentsRef.current.push({
        x0: prevMid.x,
        y0: prevMid.y,
        cx: prevRaw.x,
        cy: prevRaw.y,
        x1: midX,
        y1: midY,
        width: dynamicWidth,
        hue: hueCursorRef.current,
        mode,
        createdAt: now,
      });
      lastMidPointRef.current = { x: midX, y: midY };
    }

    lastRawPointRef.current = { x, y };
    lastMoveTimeRef.current = now;

    if (soundEnabledRef.current && now - lastAudioTimeRef.current > 105) {
      soundEngine.playSketchStrokeHarmonic(velocityNorm, mode);
      lastAudioTimeRef.current = now;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDrawingRef.current = false;
    lastRawPointRef.current = null;
    lastMidPointRef.current = null;
    lastStrokeTickRef.current = 0;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch (_) {}
  };

  const handleClearCanvas = () => {
    soundEngine.playMechanicalClick("drawer");
    segmentsRef.current = [];
    particlesRef.current = [];
    setHasInteracted(false);
  };

  const handleSaveSnapshot = () => {
    soundEngine.playHaloChime();
    const { width, height, dpr } = canvasSizeRef.current;
    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = Math.floor(width * dpr);
    exportCanvas.height = Math.floor(height * dpr);
    const ctx = exportCanvas.getContext("2d");
    if (!ctx) return;

    renderScene(ctx, width, height, dpr, performance.now(), false);

    const link = document.createElement("a");
    link.download = `sukoon-luminous-sketch-${Date.now()}.png`;
    link.href = exportCanvas.toDataURL("image/png");
    link.click();

    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 1800);
  };

  // Silent 5-Minute SVG Progress Halo math (matches FocusTimer aesthetics)
  const haloProgress = Math.min(1, activeDrawMs / FIVE_MINUTES_MS);
  const haloRadius = 18;
  const haloCircumference = 2 * Math.PI * haloRadius;
  const haloDashoffset = haloCircumference * (1 - haloProgress);
  const isHaloComplete = activeDrawMs >= FIVE_MINUTES_MS;

  return (
    <div
      ref={containerRef}
      className="fixed top-16 md:top-[116px] left-0 right-0 bottom-[calc(64px+env(safe-area-inset-bottom))] md:bottom-0 z-20 w-screen h-[calc(100dvh-128px-env(safe-area-inset-bottom))] md:h-[calc(100dvh-116px)] overflow-hidden rounded-none border-none m-0 p-0 bg-[#07090E] select-none"
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ touchAction: "none" }}
        className="absolute inset-0 w-full h-full block cursor-crosshair touch-none"
      />

      {/* Top-Left Quiet Arrival Whisper */}
      <div className="absolute top-12 md:top-4 left-3 sm:left-4 right-44 pointer-events-none flex z-20">
        <AnimatePresence>
          {!hasInteracted && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35 }}
              className="w-fit max-w-full px-3.5 py-2 rounded-2xl bg-black/55 border border-white/10 backdrop-blur-xl text-xs text-stone-300 flex items-center gap-2"
            >
              <Sparkles className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
              <span className="leading-snug">
                Draw anywhere —{" "}
                {fadeMode === "zen-fade"
                  ? "strokes dissolve gently in 15s"
                  : "strokes remain on canvas"}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Top-Right Utility Controls & Silent 5-Minute Ambient Progress Halo */}
      <div
        title="Silent 5-minute active drawing halo"
        aria-label="Silent 5-minute active drawing halo"
        className="absolute top-12 md:top-4 right-3 sm:right-4 z-20 flex items-center gap-2"
      >
        <button
          type="button"
          onClick={() => {
            const next = !soundEnabled;
            setSoundEnabled(next);
            soundEngine.playMechanicalClick("crisp");
          }}
          aria-label={soundEnabled ? "Mute sketch harmonics" : "Enable sketch harmonics"}
          title={soundEnabled ? "Stroke chime & wind harmonics on" : "Stroke harmonics muted"}
          className={`p-2 min-w-[44px] min-h-[44px] rounded-full border backdrop-blur-xl transition-colors flex items-center justify-center cursor-pointer ${
            soundEnabled
              ? "bg-cyan-500/15 border-cyan-400/35 text-cyan-200"
              : "bg-black/55 border-white/10 text-stone-400 hover:text-white"
          }`}
        >
          {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={handleSaveSnapshot}
          aria-label="Save PNG snapshot"
          className="hidden sm:flex items-center gap-1.5 px-3 py-2 min-w-[44px] min-h-[44px] justify-center rounded-full bg-black/55 hover:bg-black/75 border border-white/10 backdrop-blur-xl text-xs text-stone-200 hover:text-cyan-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {savedFeedback ? (
            <Check className="h-3.5 w-3.5 text-emerald-300" />
          ) : (
            <Download className="h-3.5 w-3.5 text-cyan-300" />
          )}
          <span className="hidden md:inline">{savedFeedback ? "Saved PNG" : "Save PNG"}</span>
        </button>

        <button
          type="button"
          onClick={handleClearCanvas}
          aria-label="Clear canvas"
          className="flex items-center gap-1.5 px-3 py-2 min-w-[44px] min-h-[44px] justify-center rounded-full bg-black/55 hover:bg-black/75 border border-white/10 backdrop-blur-xl text-xs text-stone-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Clear</span>
        </button>

        <AnimatePresence>
          {haloCompletedNotice && (
            <motion.div
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/35 text-xs text-amber-200 backdrop-blur-xl whitespace-nowrap"
            >
              5 quiet minutes complete
            </motion.div>
          )}
        </AnimatePresence>

          <button
            type="button"
            onClick={() => {
              if (isHaloComplete) {
                activeMsRef.current = 0;
                haloChimePlayedRef.current = false;
                setActiveDrawMs(0);
                soundEngine.playMechanicalClick("soft");
              }
            }}
            className={`relative w-12 h-12 rounded-full bg-black/60 border backdrop-blur-xl flex items-center justify-center transition-all ${
              isHaloComplete
                ? "border-amber-400/50 shadow-[0_0_24px_rgba(245,158,11,0.35)] cursor-pointer"
                : "border-white/10 shadow-[0_0_20px_rgba(34,211,238,0.16)] cursor-default"
            }`}
          >
            <svg className="w-11 h-11 -rotate-90" viewBox="0 0 44 44" aria-hidden="true">
              <defs>
                <linearGradient id="sketch-halo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#22D3EE" />
                  <stop offset="100%" stopColor="#F59E0B" />
                </linearGradient>
              </defs>
              <circle
                cx="22"
                cy="22"
                r={haloRadius}
                fill="none"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="2.5"
              />
              <circle
                cx="22"
                cy="22"
                r={haloRadius}
                fill="none"
                stroke="url(#sketch-halo-grad)"
                strokeWidth="2.75"
                strokeLinecap="round"
                strokeDasharray={haloCircumference}
                strokeDashoffset={haloDashoffset}
                className="transition-[stroke-dashoffset] duration-500 ease-out"
              />
            </svg>
            <span
              className={`absolute w-2 h-2 rounded-full transition-colors ${
                isHaloComplete
                  ? "bg-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.9)]"
                  : activeDrawMs > 0
                  ? "bg-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.85)]"
                  : "bg-stone-500"
              }`}
            />
          </button>
        </div>

        {/* MOBILE-ONLY (< 768px): Compact Single Horizontal Pill Row */}
        <div className="md:hidden absolute bottom-4 inset-x-2.5 z-20 flex items-center justify-between gap-1 p-1 rounded-2xl bg-[#0b0e16]/88 border border-white/12 backdrop-blur-2xl shadow-[0_16px_45px_rgba(0,0,0,0.78)] overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => {
              setBrushMode("silk");
              soundEngine.playMechanicalClick("crisp");
            }}
            className={`flex items-center gap-1 text-xs px-2 py-2 min-h-[44px] rounded-xl font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              brushMode === "silk"
                ? "bg-cyan-500/20 border border-cyan-400/50 text-cyan-100"
                : "bg-white/[0.04] border border-transparent text-stone-300"
            }`}
          >
            <Wind className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
            <span>Silk</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setBrushMode("stardust");
              soundEngine.playMechanicalClick("crisp");
            }}
            className={`flex items-center gap-1 text-xs px-2 py-2 min-h-[44px] rounded-xl font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              brushMode === "stardust"
                ? "bg-amber-500/20 border border-amber-400/50 text-amber-100"
                : "bg-white/[0.04] border border-transparent text-stone-300"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-300 shrink-0" />
            <span>Stardust</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setBrushMode("mandala");
              soundEngine.playMechanicalClick("crisp");
            }}
            className={`flex items-center gap-1 text-xs px-2 py-2 min-h-[44px] rounded-xl font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              brushMode === "mandala"
                ? "bg-purple-500/20 border border-purple-400/50 text-purple-100"
                : "bg-white/[0.04] border border-transparent text-stone-300"
            }`}
          >
            <Aperture className="h-3.5 w-3.5 text-purple-300 shrink-0" />
            <span>Mandala</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setFadeMode((prev) => (prev === "zen-fade" ? "keep" : "zen-fade"));
              soundEngine.playMechanicalClick("soft");
            }}
            className={`flex items-center gap-1 text-xs px-2 py-2 min-h-[44px] rounded-xl font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
              fadeMode === "zen-fade"
                ? "bg-cyan-400/20 text-cyan-200 border-cyan-400/35"
                : "bg-amber-400/20 text-amber-200 border-amber-400/35"
            }`}
          >
            {fadeMode === "zen-fade" ? (
              <>
                <Clock className="h-3 w-3 shrink-0" />
                <span>15s</span>
              </>
            ) : (
              <>
                <InfinityIcon className="h-3 w-3 shrink-0" />
                <span>Keep</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleSaveSnapshot}
            className="flex items-center gap-1 text-xs px-2 py-2 min-h-[44px] rounded-xl bg-white/[0.06] border border-white/10 text-stone-200 font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {savedFeedback ? (
              <Check className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
            ) : (
              <Download className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
            )}
            <span>{savedFeedback ? "Saved" : "Save"}</span>
          </button>
        </div>

        {/* DESKTOP (md:): Bottom Glass Pill Bar: 3 Brush Modes + Ephemeral Fade Toggle */}
        <div className="hidden md:flex absolute bottom-4 left-1/2 -translate-x-1/2 z-20 items-center justify-center gap-2 p-2 rounded-2xl bg-[#0b0e16]/85 border border-white/12 backdrop-blur-2xl shadow-[0_16px_45px_rgba(0,0,0,0.75)]">
          {/* 3 Luminous Brush Modes */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setBrushMode("silk");
                soundEngine.playMechanicalClick("crisp");
              }}
              className={`flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl text-xs font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                brushMode === "silk"
                  ? "bg-cyan-500/20 border border-cyan-400/50 text-cyan-100 shadow-[0_0_18px_rgba(34,211,238,0.2)]"
                  : "bg-white/[0.04] border border-transparent text-stone-300 hover:text-white hover:bg-white/[0.08]"
              }`}
            >
              <Wind className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
              <span>Luminous Silk</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setBrushMode("stardust");
                soundEngine.playMechanicalClick("crisp");
              }}
              className={`flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl text-xs font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                brushMode === "stardust"
                  ? "bg-amber-500/20 border border-amber-400/50 text-amber-100 shadow-[0_0_18px_rgba(245,158,11,0.2)]"
                  : "bg-white/[0.04] border border-transparent text-stone-300 hover:text-white hover:bg-white/[0.08]"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-300 shrink-0" />
              <span>Stardust Drift</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setBrushMode("mandala");
                soundEngine.playMechanicalClick("crisp");
              }}
              className={`flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl text-xs font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                brushMode === "mandala"
                  ? "bg-purple-500/20 border border-purple-400/50 text-purple-100 shadow-[0_0_18px_rgba(168,85,247,0.22)]"
                  : "bg-white/[0.04] border border-transparent text-stone-300 hover:text-white hover:bg-white/[0.08]"
              }`}
            >
              <Aperture className="h-3.5 w-3.5 text-purple-300 shrink-0" />
              <span>6-Axis Mandala</span>
            </button>
          </div>

          <div className="h-6 w-px bg-white/10 mx-0.5" aria-hidden="true" />

          {/* Ephemeral Zero-Pressure Fade Toggle */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-black/45 border border-white/10">
            <button
              type="button"
              onClick={() => {
                setFadeMode("zen-fade");
                soundEngine.playMechanicalClick("soft");
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                fadeMode === "zen-fade"
                  ? "bg-cyan-400/20 text-cyan-200 border border-cyan-400/35"
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              <Clock className="h-3 w-3 shrink-0" />
              <span>Zen Fade (15s)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFadeMode("keep");
                soundEngine.playMechanicalClick("soft");
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                fadeMode === "keep"
                  ? "bg-amber-400/20 text-amber-200 border border-amber-400/35"
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              <InfinityIcon className="h-3 w-3 shrink-0" />
              <span>Keep Canvas</span>
            </button>
          </div>
        </div>
    </div>
  );
}
