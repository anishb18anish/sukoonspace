import React, { useEffect, useRef } from "react";

interface ThreeDBackgroundProps {
  mousePos?: { x: number; y: number };
  fluidAnimationEnabled?: boolean;
  moodBokehRgb?: [number, number, number];
  paused?: boolean;
}

export default function ThreeDBackground({
  mousePos = { x: 0, y: 0 },
  fluidAnimationEnabled = true,
  moodBokehRgb = [6, 182, 212],
  paused = false,
}: ThreeDBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetMouseRef = useRef({ x: 0, y: 0 });
  const smoothedMouseRef = useRef({ x: 0, y: 0 });
  const targetRgbRef = useRef<[number, number, number]>(moodBokehRgb);
  const currentRgbRef = useRef<[number, number, number]>([...moodBokehRgb]);
  const redrawStaticRef = useRef<(() => void) | null>(null);
  const redrawFrameRef = useRef<((now?: number) => void) | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);
  const pausedRef = useRef<boolean>(paused);

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused && fluidAnimationEnabled && animationFrameIdRef.current === null && redrawFrameRef.current) {
      animationFrameIdRef.current = requestAnimationFrame(redrawFrameRef.current);
    } else if (paused && animationFrameIdRef.current !== null) {
      cancelAnimationFrame(animationFrameIdRef.current);
      animationFrameIdRef.current = null;
    }
  }, [paused, fluidAnimationEnabled]);

  useEffect(() => {
    targetMouseRef.current = mousePos;
  }, [mousePos]);

  useEffect(() => {
    targetRgbRef.current = moodBokehRgb;
    if (redrawStaticRef.current) {
      currentRgbRef.current = [...moodBokehRgb];
      redrawStaticRef.current();
    }
  }, [moodBokehRgb]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const shouldAnimate = fluidAnimationEnabled && !prefersReducedMotion;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const isMobile = width < 768;
    let dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 2);

    const setupSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const mobileCheck = width < 768;
      dpr = mobileCheck ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    setupSize();
    window.addEventListener("resize", setupSize);

    smoothedMouseRef.current = { x: width / 2, y: height / 2 };

    // Capped particle count on mobile (<768px: 8, desktop: 16)
    const particleCount = isMobile ? 8 : 16;
    const items = Array.from({ length: particleCount }, (_, i) => {
      const type = i % 3; // 0: glass capsule, 1: soft ring, 2: mood-reactive bokeh orb
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        z: Math.random() * 400 + 120,
        vx: (Math.random() - 0.5) * 0.06,
        vy: (Math.random() - 0.5) * 0.06,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.0012,
        size: Math.random() * (isMobile ? 26 : 42) + 20,
        type,
        phase: Math.random() * Math.PI * 2,
      };
    });

    let time = 0;
    let lastRenderTime = 0;

    const drawFrame = (now: number = 0) => {
      if (pausedRef.current) {
        animationFrameIdRef.current = null;
        return;
      }

      if (document.hidden && shouldAnimate) {
        animationFrameIdRef.current = requestAnimationFrame(drawFrame);
        return;
      }

      if (isMobile && shouldAnimate && now - lastRenderTime < 32) {
        animationFrameIdRef.current = requestAnimationFrame(drawFrame);
        return;
      }
      lastRenderTime = now;

      if (shouldAnimate) {
        time += 0.006;
      }

      // Smoothly lerp bokeh RGB toward target mood color
      const [tr, tg, tb] = targetRgbRef.current;
      currentRgbRef.current[0] += (tr - currentRgbRef.current[0]) * 0.035;
      currentRgbRef.current[1] += (tg - currentRgbRef.current[1]) * 0.035;
      currentRgbRef.current[2] += (tb - currentRgbRef.current[2]) * 0.035;
      const r = Math.round(currentRgbRef.current[0]);
      const g = Math.round(currentRgbRef.current[1]);
      const b = Math.round(currentRgbRef.current[2]);

      ctx.clearRect(0, 0, width, height);

      const targetX = targetMouseRef.current.x || width / 2;
      const targetY = targetMouseRef.current.y || height / 2;

      smoothedMouseRef.current.x += (targetX - smoothedMouseRef.current.x) * 0.025;
      smoothedMouseRef.current.y += (targetY - smoothedMouseRef.current.y) * 0.025;

      const mouseXOffset = (smoothedMouseRef.current.x - width / 2) * 0.03;
      const mouseYOffset = (smoothedMouseRef.current.y - height / 2) * 0.03;

      items.forEach((item) => {
        if (shouldAnimate) {
          item.x += item.vx;
          item.y += item.vy;
          item.rot += item.rotSpeed;

          if (item.x < -120) item.x = width + 120;
          if (item.x > width + 120) item.x = -120;
          if (item.y < -120) item.y = height + 120;
          if (item.y > height + 120) item.y = -120;
        }

        const perspective = 500 / (item.z + 200);
        const drawX = item.x + mouseXOffset * (280 / item.z);
        const drawY = item.y + mouseYOffset * (280 / item.z);
        const drawSize = item.size * perspective;

        ctx.save();
        ctx.translate(drawX, drawY);
        ctx.rotate(item.rot);

        if (item.type === 0) {
          // Frosted Glass Capsule
          const capWidth = drawSize * 2.1;
          const capHeight = drawSize * 0.78;
          ctx.beginPath();
          ctx.roundRect(-capWidth / 2, -capHeight / 2, capWidth, capHeight, capHeight / 2);

          const grad = ctx.createLinearGradient(-capWidth / 2, -capHeight / 2, capWidth / 2, capHeight / 2);
          grad.addColorStop(0, "rgba(255, 255, 255, 0.06)");
          grad.addColorStop(0.5, "rgba(255, 255, 255, 0.015)");
          grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0.11)`);
          ctx.fillStyle = grad;
          ctx.fill();

          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.18)`;
          ctx.lineWidth = 1;
          ctx.stroke();
        } else if (item.type === 1) {
          // Soft Luminous Ring (no expensive shadowBlur)
          const radius = drawSize * 0.92;
          const pulseAlpha = 0.2 + 0.12 * Math.sin(time * 1.4 + item.phase);

          ctx.beginPath();
          ctx.arc(0, 0, radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${pulseAlpha.toFixed(2)})`;
          ctx.lineWidth = Math.max(1.2, drawSize * 0.08);
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(0, 0, radius * 0.65, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
          ctx.lineWidth = 0.75;
          ctx.stroke();
        } else {
          // Soft Mood-Reactive Bokeh Orb
          const rad = drawSize * 1.65;
          const bokehAlpha = 0.16 + 0.07 * Math.cos(time * 1.2 + item.phase);
          const auraGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, rad);
          auraGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${bokehAlpha.toFixed(2)})`);
          auraGrad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, ${(bokehAlpha * 0.35).toFixed(2)})`);
          auraGrad.addColorStop(1, "rgba(0, 0, 0, 0)");

          ctx.fillStyle = auraGrad;
          ctx.beginPath();
          ctx.arc(0, 0, rad, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      });

      if (shouldAnimate && !pausedRef.current) {
        animationFrameIdRef.current = requestAnimationFrame(drawFrame);
      }
    };

    redrawFrameRef.current = drawFrame;
    redrawStaticRef.current = shouldAnimate ? null : () => drawFrame(0);
    if (!pausedRef.current) {
      drawFrame();
    }

    const handleVisibility = () => {
      if (!document.hidden && shouldAnimate && !pausedRef.current && animationFrameIdRef.current === null) {
        animationFrameIdRef.current = requestAnimationFrame(drawFrame);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      redrawFrameRef.current = null;
      redrawStaticRef.current = null;
      window.removeEventListener("resize", setupSize);
      document.removeEventListener("visibilitychange", handleVisibility);
      if (animationFrameIdRef.current !== null) {
        cancelAnimationFrame(animationFrameIdRef.current);
        animationFrameIdRef.current = null;
      }
    };
  }, [fluidAnimationEnabled]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden will-change-transform"
    />
  );
}
