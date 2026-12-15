import React, { useRef, useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, RotateCcw, Volume2, VolumeX, Eye, BookOpen, Compass, Palette } from "lucide-react";
import { soundEngine } from "../lib/soundEngine";

interface ZenSandartLibraryProps {
  onExitSubspace: () => void;
}

interface ZenStone {
  x: number;
  y: number;
  radius: number;
  color: string;
}

const SAND_PALETTES = [
  { id: "kyoto", name: "Kyoto White Garden", base: "#e6e2da", groove: "#bfb8ab", highlight: "#f7f5f0" },
  { id: "dune", name: "Sahara Golden Dune", base: "#dfc19c", groove: "#ba9569", highlight: "#f0dcbe" },
  { id: "obsidian", name: "Smoked Obsidian", base: "#24252a", groove: "#131417", highlight: "#393b44" },
];

const CONTEMPLATIVE_PASSAGES = [
  {
    quote: "Silence is not the absence of sound, but the stillness where your mind begins to listen.",
    author: "Reflective Archive",
    tone: "Stillness",
  },
  {
    quote: "Like sand rearranged by the rake, our scattered thoughts settle when given gentle space.",
    author: "Sanctuary Notes",
    tone: "Centering",
  },
  {
    quote: "Do not hurry, do not spark anxiety; even the deep ocean took millions of tides to soften the rocks into sand.",
    author: "Library Collection",
    tone: "Patience",
  },
];

export default function ZenSandartLibrary({ onExitSubspace }: ZenSandartLibraryProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedPalette, setSelectedPalette] = useState(SAND_PALETTES[0]);
  const [brushMode, setBrushMode] = useState<"rake" | "fine" | "stone">("rake");
  const [rakeWidth, setRakeWidth] = useState(36);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [stones, setStones] = useState<ZenStone[]>([]);
  const [quoteIndex, setQuoteIndex] = useState(0);

  const isDrawing = useRef(false);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);
  const lastAudioTime = useRef(0);

  // Initialize or re-render background sand texture
  const drawBaseSand = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number, palette: typeof SAND_PALETTES[0]) => {
    ctx.fillStyle = palette.base;
    ctx.fillRect(0, 0, width, height);

    // Subtle grain noise speckles
    const grainCount = Math.floor((width * height) / 120);
    ctx.fillStyle = palette.groove;
    for (let i = 0; i < grainCount; i++) {
      const gx = Math.random() * width;
      const gy = Math.random() * height;
      const size = Math.random() * 1.5 + 0.5;
      ctx.globalAlpha = Math.random() * 0.15 + 0.05;
      ctx.fillRect(gx, gy, size, size);
    }
    ctx.globalAlpha = 1.0;
  }, []);

  const drawStones = useCallback((ctx: CanvasRenderingContext2D) => {
    stones.forEach((stone) => {
      // Soft shadow
      ctx.beginPath();
      ctx.ellipse(stone.x + 4, stone.y + 6, stone.radius * 1.05, stone.radius * 0.7, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
      ctx.fill();

      // Stone body gradient
      const grad = ctx.createRadialGradient(
        stone.x - stone.radius * 0.3,
        stone.y - stone.radius * 0.3,
        stone.radius * 0.1,
        stone.x,
        stone.y,
        stone.radius
      );
      grad.addColorStop(0, "#4a4c52");
      grad.addColorStop(0.7, stone.color);
      grad.addColorStop(1, "#18191c");

      ctx.beginPath();
      ctx.arc(stone.x, stone.y, stone.radius, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // Subtle specular rim
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
      ctx.stroke();
    });
  }, [stones]);

  const resetCanvas = useCallback(() => {
    soundEngine.playMechanicalClick("drawer");
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawBaseSand(ctx, canvas.width, canvas.height, selectedPalette);
    drawStones(ctx);
  }, [drawBaseSand, drawStones, selectedPalette]);

  // Initial canvas resize and draw
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);
    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    drawBaseSand(ctx, rect.width, rect.height, selectedPalette);
    drawStones(ctx);
  }, [selectedPalette, drawBaseSand, drawStones]);

  // Draw sand rake grooves
  const drawRakeLine = useCallback((from: { x: number; y: number }, to: { x: number; y: number }) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.hypot(dx, dy);
    if (dist === 0) return;

    // Normal vector perpendicular to movement
    const nx = -dy / dist;
    const ny = dx / dist;

    // Trigger ASMR rake audio with throttle
    const now = performance.now();
    if (soundEnabled && now - lastAudioTime.current > 65) {
      soundEngine.playSandRakeFriction(Math.min(dist / 20, 1.0));
      lastAudioTime.current = now;
    }

    if (brushMode === "fine") {
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.lineWidth = 4;
      ctx.strokeStyle = selectedPalette.groove;
      ctx.lineCap = "round";
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(from.x + nx * 2, from.y + ny * 2);
      ctx.lineTo(to.x + nx * 2, to.y + ny * 2);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = selectedPalette.highlight;
      ctx.stroke();
    } else {
      // 5-prong traditional zen garden rake
      const tines = 5;
      const spacing = rakeWidth / (tines - 1);
      const halfWidth = rakeWidth / 2;

      for (let i = 0; i < tines; i++) {
        const offset = -halfWidth + i * spacing;
        const x1 = from.x + nx * offset;
        const y1 = from.y + ny * offset;
        const x2 = to.x + nx * offset;
        const y2 = to.y + ny * offset;

        // Shadow furrow
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineWidth = 5;
        ctx.strokeStyle = selectedPalette.groove;
        ctx.lineCap = "round";
        ctx.stroke();

        // Highlight ridge
        ctx.beginPath();
        ctx.moveTo(x1 + nx * 2.5, y1 + ny * 2.5);
        ctx.lineTo(x2 + nx * 2.5, y2 + ny * 2.5);
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = selectedPalette.highlight;
        ctx.stroke();
      }
    }
  }, [brushMode, rakeWidth, selectedPalette, soundEnabled]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (brushMode === "stone") {
      soundEngine.playMechanicalClick("crisp");
      const newStone: ZenStone = {
        x,
        y,
        radius: Math.floor(Math.random() * 12 + 16),
        color: ["#2c2f35", "#383c44", "#1f2126"][Math.floor(Math.random() * 3)],
      };
      setStones((prev) => [...prev, newStone]);
      return;
    }

    isDrawing.current = true;
    lastPoint.current = { x, y };
    canvas.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing.current || !lastPoint.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const currentPoint = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };

    drawRakeLine(lastPoint.current, currentPoint);
    lastPoint.current = currentPoint;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDrawing.current = false;
    lastPoint.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch (_) {}
  };

  // Preset wave pattern generator
  const drawZenWaves = () => {
    soundEngine.playMechanicalClick("soft");
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    resetCanvas();

    const rect = canvas.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;

    const lines = 12;
    for (let i = 0; i < lines; i++) {
      const y = (height / (lines + 1)) * (i + 1);
      ctx.beginPath();
      ctx.moveTo(30, y);
      for (let x = 30; x <= width - 30; x += 10) {
        const waveY = y + Math.sin(x * 0.02 + i * 0.4) * 16;
        ctx.lineTo(x, waveY);
      }
      ctx.lineWidth = 4;
      ctx.strokeStyle = selectedPalette.groove;
      ctx.lineCap = "round";
      ctx.stroke();

      // Ridge highlight
      ctx.beginPath();
      ctx.moveTo(30, y - 2);
      for (let x = 30; x <= width - 30; x += 10) {
        const waveY = y - 2 + Math.sin(x * 0.02 + i * 0.4) * 16;
        ctx.lineTo(x, waveY);
      }
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = selectedPalette.highlight;
      ctx.stroke();
    }
    drawStones(ctx);
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-2 sm:px-4 py-2 space-y-4">
      {/* Top Header Bar */}
      <div className="flex items-center justify-between gap-2 sm:gap-4 p-3.5 bg-black/60 border border-white/10 rounded-2xl backdrop-blur-xl">
        <div className="flex items-center gap-3 text-xs min-w-0">
          <span className="text-emerald-400 font-mono tracking-wider uppercase text-[10px]">
            Tactile Zen Sandbox
          </span>
          <span className="text-white font-medium truncate">Library &amp; Sandart Nook</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              setSoundEnabled(!soundEnabled);
              soundEngine.playMechanicalClick("crisp");
            }}
            className={`p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
              soundEnabled
                ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
                : "bg-white/5 border-white/10 text-stone-500"
            }`}
            title={soundEnabled ? "Rake ASMR sound on" : "Rake ASMR sound muted"}
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>
          <button
            onClick={resetCanvas}
            className="flex items-center gap-1.5 px-3 py-2 min-w-[44px] min-h-[44px] justify-center rounded-xl bg-white/5 border border-white/10 text-xs text-stone-300 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Smooth Sand</span>
          </button>
        </div>
      </div>

      {/* Main Responsive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Interactive Sand Canvas */}
        <div className="lg:col-span-8 flex flex-col space-y-3">
          <div className="relative w-full h-[52dvh] min-h-[320px] sm:h-[460px] rounded-3xl overflow-hidden border border-white/10 shadow-2xl bg-black/40 touch-none">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="w-full h-full cursor-crosshair select-none block touch-none"
            />

            {/* In-Canvas Helper Badge */}
            <div className="absolute top-3 left-3 pointer-events-none px-3 py-1 rounded-full bg-black/50 border border-white/10 backdrop-blur-md text-[10px] text-stone-300 flex items-center gap-1.5 font-mono">
              <Sparkles className="h-3 w-3 text-emerald-400" />
              <span>Drag to rake · Tap stone to place</span>
            </div>

            {/* Sand Color Switcher Overlay */}
            <div className="absolute bottom-3 right-3 flex items-center gap-1.5 p-1 rounded-xl bg-black/60 border border-white/10 backdrop-blur-md">
              {SAND_PALETTES.map((pal) => (
                <button
                  key={pal.id}
                  onClick={() => {
                    setSelectedPalette(pal);
                    soundEngine.playMechanicalClick("soft");
                  }}
                  className={`px-2.5 py-1.5 min-h-[36px] rounded-lg text-[10px] font-mono transition-colors cursor-pointer ${
                    selectedPalette.id === pal.id
                      ? "bg-white/20 text-white font-semibold"
                      : "text-stone-400 hover:text-stone-200"
                  }`}
                >
                  {pal.name.split(" ")[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Rake Tools & Modes Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-black/40 border border-white/10 rounded-2xl backdrop-blur-md">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  setBrushMode("rake");
                  soundEngine.playMechanicalClick("crisp");
                }}
                className={`px-3 py-2 min-h-[44px] rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  brushMode === "rake"
                    ? "bg-emerald-500/20 border border-emerald-500/40 text-emerald-300"
                    : "bg-white/5 border border-white/10 text-stone-400 hover:text-white"
                }`}
              >
                5-Prong Rake
              </button>
              <button
                onClick={() => {
                  setBrushMode("fine");
                  soundEngine.playMechanicalClick("crisp");
                }}
                className={`px-3 py-2 min-h-[44px] rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  brushMode === "fine"
                    ? "bg-emerald-500/20 border border-emerald-500/40 text-emerald-300"
                    : "bg-white/5 border border-white/10 text-stone-400 hover:text-white"
                }`}
              >
                Fine Stylus
              </button>
              <button
                onClick={() => {
                  setBrushMode("stone");
                  soundEngine.playMechanicalClick("crisp");
                }}
                className={`px-3 py-2 min-h-[44px] rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  brushMode === "stone"
                    ? "bg-emerald-500/20 border border-emerald-500/40 text-emerald-300"
                    : "bg-white/5 border border-white/10 text-stone-400 hover:text-white"
                }`}
              >
                Add River Stones
              </button>
            </div>

            <button
              onClick={drawZenWaves}
              className="px-3 py-2 min-h-[44px] rounded-xl bg-white/5 border border-white/10 text-xs text-stone-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              Wave Harmonics
            </button>
          </div>
        </div>

        {/* Right Column: Library Reading & Contemplative Passages */}
        <div className="lg:col-span-4 flex flex-col space-y-4">
          {/* Contemplative Reading Card */}
          <div className="p-5 bg-black/50 border border-white/10 rounded-3xl backdrop-blur-xl space-y-4 flex-1 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-stone-300 text-xs font-medium">
                  <BookOpen className="h-4 w-4 text-emerald-400" />
                  <span>Library Archive</span>
                </div>
                <span className="text-[10px] font-mono text-emerald-400/80 uppercase">
                  {CONTEMPLATIVE_PASSAGES[quoteIndex].tone}
                </span>
              </div>

              <div className="py-3 border-y border-white/5 min-h-[140px] flex items-center justify-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={quoteIndex}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-3 text-center"
                  >
                    <p className="text-sm text-stone-200 font-serif italic leading-relaxed px-2">
                      "{CONTEMPLATIVE_PASSAGES[quoteIndex].quote}"
                    </p>
                    <p className="text-[11px] text-stone-400 font-mono">
                      — {CONTEMPLATIVE_PASSAGES[quoteIndex].author}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => {
                  soundEngine.playMechanicalClick("soft");
                  setQuoteIndex((prev) => (prev + 1) % CONTEMPLATIVE_PASSAGES.length);
                }}
                className="w-full py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-stone-300 hover:text-white hover:bg-white/10 transition-colors text-center"
              >
                Next Thought
              </button>
            </div>
          </div>

          {/* Calming Tip Card */}
          <div className="p-4 bg-emerald-950/20 border border-emerald-500/20 rounded-2xl text-xs space-y-2">
            <div className="flex items-center gap-2 text-emerald-300 font-medium">
              <Compass className="h-3.5 w-3.5" />
              <span>Somatic Focus Routine</span>
            </div>
            <p className="text-[11px] text-stone-300 leading-relaxed">
              Match the pace of your rake stroke to your exhale. Slow dragging naturally reduces heart-rate spikes and eases cognitive fatigue.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
