import React, { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { soundEngine } from "../lib/soundEngine";

interface TouchLapDeskSandboxProps {
  onTriggerLofi?: () => void;
  onOpenDrawer?: (tab: "notes" | "stationery") => void;
  onExitSanctuary?: () => void;
  isDrawerOpen?: boolean;
  activeDrawerTab?: "notes" | "stationery";
}

type LaptopMode = "Focus" | "Waves" | "Lo-Fi";

interface MazeLevel {
  level: number;
  name: string;
  grid: number[][];
}

const MAZE_LEVELS: MazeLevel[] = [
  {
    level: 1,
    name: "Amber Courtyard",
    grid: [
      [0, 0, 1, 0, 0],
      [1, 0, 1, 0, 1],
      [0, 0, 0, 0, 0],
      [0, 1, 1, 1, 0],
      [0, 0, 0, 1, 2],
    ],
  },
  {
    level: 2,
    name: "Cedar Corridor",
    grid: [
      [0, 1, 0, 0, 0, 0],
      [0, 1, 0, 1, 1, 0],
      [0, 0, 0, 1, 0, 0],
      [1, 1, 0, 1, 0, 1],
      [0, 0, 0, 0, 0, 1],
      [0, 1, 1, 1, 0, 2],
    ],
  },
  {
    level: 3,
    name: "Lantern Switchback",
    grid: [
      [0, 0, 0, 1, 0, 0],
      [1, 1, 0, 1, 0, 1],
      [0, 0, 0, 0, 0, 1],
      [0, 1, 1, 1, 0, 0],
      [0, 0, 0, 1, 1, 0],
      [1, 1, 0, 0, 0, 2],
    ],
  },
  {
    level: 4,
    name: "Midnight Archive",
    grid: [
      [0, 0, 1, 0, 0, 0, 0],
      [1, 0, 1, 0, 1, 1, 0],
      [0, 0, 0, 0, 1, 0, 0],
      [0, 1, 1, 1, 1, 0, 1],
      [0, 0, 0, 1, 0, 0, 0],
      [1, 1, 0, 1, 0, 1, 0],
      [0, 0, 0, 0, 0, 1, 2],
    ],
  },
];

export const TouchLapDeskSandbox: React.FC<TouchLapDeskSandboxProps> = ({
  onTriggerLofi,
  onOpenDrawer,
  onExitSanctuary,
  isDrawerOpen = false,
  activeDrawerTab = "notes",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Three.js refs
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  const isDrawerOpenRef = useRef<boolean>(isDrawerOpen);
  const activeDrawerTabRef = useRef<"notes" | "stationery">(activeDrawerTab);
  const lampOnRef = useRef<boolean>(true);
  const laptopModeRef = useRef<LaptopMode>("Focus");
  const pulseStates = useRef<{ mug: number; lamp: number; laptop: number; pomodoro: number }>({
    mug: 0,
    lamp: 0,
    laptop: 0,
    pomodoro: 0,
  });

  useEffect(() => {
    isDrawerOpenRef.current = isDrawerOpen;
  }, [isDrawerOpen]);

  useEffect(() => {
    activeDrawerTabRef.current = activeDrawerTab;
  }, [activeDrawerTab]);

  // Game & Desk Overlay State
  const [currentGame, setCurrentGame] = useState<"TTT" | "MAZE" | "FOCUS" | null>(null);
  const [activeGame, setActiveGame] = useState<boolean>(true);
  const [tttBoard, setTttBoard] = useState<string[]>(Array(9).fill(""));
  const [isCpuThinking, setIsCpuThinking] = useState<boolean>(false);
  const [winStatus, setWinStatus] = useState<string | null>(null);
  const [showPlayAgain, setShowPlayAgain] = useState<boolean>(false);
  const [deskToast, setDeskToast] = useState<string | null>(null);
  const [lampOn, setLampOn] = useState<boolean>(true);
  const [laptopMode, setLaptopMode] = useState<LaptopMode>("Focus");

  // Multi-level Maze State
  const [mazeLevelIndex, setMazeLevelIndex] = useState<number>(0);
  const [playerPos, setPlayerPos] = useState<{ r: number; c: number }>({ r: 0, c: 0 });
  const [mazeClearedAll, setMazeClearedAll] = useState<boolean>(false);

  // Mode 3 & Tabletop Pomodoro Clock State (15m / 25m / 45m)
  const [focusPresetMin, setFocusPresetMin] = useState<number>(25);
  const [focusSecondsLeft, setFocusSecondsLeft] = useState<number>(25 * 60);
  const [focusRunning, setFocusRunning] = useState<boolean>(false);
  const focusRunningRef = useRef<boolean>(false);
  const focusSecondsRef = useRef<number>(25 * 60);
  const focusPresetMinRef = useRef<number>(25);
  const redrawPomodoroClockRef = useRef<(() => void) | null>(null);
  const redrawLaptopOnceRef = useRef<(() => void) | null>(null);
  const [breathPattern, setBreathPattern] = useState<"4-4-4" | "4-7-8">("4-4-4");
  const [breathPhase, setBreathPhase] = useState<"Inhale" | "Hold" | "Exhale">("Inhale");
  const [deskScratchpad, setDeskScratchpad] = useState<string>(() => {
    try {
      return (
        localStorage.getItem("sukoon_desk_scratchpad") ||
        "Desk Scratchpad\n- Clear one meaningful priority\n- Slow breath every 30 mins"
      );
    } catch {
      return "";
    }
  });

  // Sync scratchpad to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("sukoon_desk_scratchpad", deskScratchpad);
    } catch {
      // ignore storage errors
    }
  }, [deskScratchpad]);

  // Keep Pomodoro refs & 3D clock canvas synchronized cleanly
  useEffect(() => {
    focusRunningRef.current = focusRunning;
    focusSecondsRef.current = focusSecondsLeft;
    focusPresetMinRef.current = focusPresetMin;
    redrawPomodoroClockRef.current?.();
    redrawLaptopOnceRef.current?.();
  }, [focusRunning, focusSecondsLeft, focusPresetMin]);

  // Mode 3 & Tabletop Pomodoro countdown timer
  useEffect(() => {
    if (!focusRunning) return;
    const id = window.setInterval(() => {
      setFocusSecondsLeft((prev) => {
        if (prev <= 1) {
          setFocusRunning(false);
          soundEngine.playHaloChime();
          setDeskToast("Focus Sprint Complete • Gentle Chime");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [focusRunning]);

  // Mode 3 gentle breathing phase ticker
  useEffect(() => {
    if (currentGame !== "FOCUS") return;
    let cancelled = false;
    const cycle =
      breathPattern === "4-7-8"
        ? [
            { phase: "Inhale" as const, ms: 4000 },
            { phase: "Hold" as const, ms: 7000 },
            { phase: "Exhale" as const, ms: 8000 },
          ]
        : [
            { phase: "Inhale" as const, ms: 4000 },
            { phase: "Hold" as const, ms: 4000 },
            { phase: "Exhale" as const, ms: 4000 },
          ];

    let stepIdx = 0;
    let timerId: number;
    const advance = () => {
      if (cancelled) return;
      const current = cycle[stepIdx % cycle.length];
      setBreathPhase(current.phase);
      stepIdx += 1;
      timerId = window.setTimeout(advance, current.ms);
    };
    advance();
    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [currentGame, breathPattern]);

  // Refs for closure safety
  const currentGameRef = useRef<"TTT" | "MAZE" | "FOCUS" | null>(null);
  const activeGameRef = useRef<boolean>(true);
  const tttBoardRef = useRef<string[]>(Array(9).fill(""));
  const playerPosRef = useRef<{ r: number; c: number }>({ r: 0, c: 0 });
  const mazeLevelIndexRef = useRef<number>(0);
  const cpuTimeoutRef = useRef<number | null>(null);
  const winTimeoutRef = useRef<number | null>(null);
  const toastTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    currentGameRef.current = currentGame;
  }, [currentGame]);

  useEffect(() => {
    activeGameRef.current = activeGame;
  }, [activeGame]);

  useEffect(() => {
    tttBoardRef.current = tttBoard;
  }, [tttBoard]);

  useEffect(() => {
    playerPosRef.current = playerPos;
  }, [playerPos]);

  useEffect(() => {
    mazeLevelIndexRef.current = mazeLevelIndex;
  }, [mazeLevelIndex]);

  const showToast = useCallback((msg: string) => {
    setDeskToast(msg);
    if (toastTimeoutRef.current) window.clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = window.setTimeout(() => setDeskToast(null), 2800);
  }, []);

  // Warm Oak Wood Procedural Texture
  const createOakWoodTexture = () => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext("2d");
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 1024, 512);
      grad.addColorStop(0, "#C79667");
      grad.addColorStop(0.5, "#BC895A");
      grad.addColorStop(1, "#AE7A4C");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1024, 512);

      // Subtle architectural oak grain streaks
      for (let i = 0; i < 180; i++) {
        const y = (i / 180) * 512 + (Math.sin(i * 1.7) * 4);
        ctx.strokeStyle =
          i % 3 === 0 ? "rgba(92, 56, 28, 0.14)" : "rgba(235, 198, 156, 0.08)";
        ctx.lineWidth = 1 + (i % 3) * 0.6;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(320, y + Math.sin(i) * 6, 680, y - Math.cos(i) * 5, 1024, y);
        ctx.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  // Laptop Screen Dynamic Canvas Texture (including continuous amber & teal focus waves)
  const drawLaptopScreenCanvas = (
    ctx: CanvasRenderingContext2D,
    mode: LaptopMode,
    elapsed = 0,
    isTimerRunning = false,
    secondsLeft = 1500,
    presetMinutes = 25
  ) => {
    const w = 512;
    const h = 320;
    ctx.fillStyle = "#0D1119";
    ctx.fillRect(0, 0, w, h);

    // Subtle top bar
    ctx.fillStyle = "#171D2B";
    ctx.fillRect(0, 0, w, 34);
    ["#F87171", "#FBBF24", "#34D399"].forEach((col, idx) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(22 + idx * 18, 17, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Mode tabs on laptop screen
    const modes: LaptopMode[] = ["Focus", "Waves", "Lo-Fi"];
    modes.forEach((m, idx) => {
      const isSelected = m === mode;
      const bx = 250 + idx * 80;
      ctx.fillStyle = isSelected ? "rgba(251, 191, 36, 0.22)" : "rgba(255,255,255,0.05)";
      ctx.fillRect(bx, 6, 72, 22);
      ctx.fillStyle = isSelected ? "#FBBF24" : "#94A3B8";
      ctx.font = "600 13px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(m, bx + 36, 17);
    });

    const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
    const ss = String(secondsLeft % 60).padStart(2, "0");

    // When Pomodoro is running, always animate peaceful glowing amber & teal harmonic focus waves
    if (isTimerRunning) {
      const bgGlow = ctx.createRadialGradient(256, 176, 18, 256, 176, 220);
      bgGlow.addColorStop(0, "rgba(45, 212, 191, 0.14)");
      bgGlow.addColorStop(0.55, "rgba(251, 191, 36, 0.08)");
      bgGlow.addColorStop(1, "rgba(13, 17, 25, 0)");
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 34, w, h - 34);

      const waveSpecs = [
        { color: "rgba(251, 191, 36, 0.85)", amp: 24, freq: 0.022, speed: 1.7, phase: 0, width: 3.2 },
        { color: "rgba(45, 212, 191, 0.85)", amp: 22, freq: 0.019, speed: -1.35, phase: 1.6, width: 3.0 },
        { color: "rgba(56, 189, 248, 0.42)", amp: 15, freq: 0.028, speed: 1.1, phase: 3.1, width: 2.0 },
      ];

      waveSpecs.forEach((spec) => {
        ctx.strokeStyle = spec.color;
        ctx.lineWidth = spec.width;
        ctx.beginPath();
        for (let x = 28; x <= 484; x += 8) {
          const y =
            188 +
            Math.sin(x * spec.freq + elapsed * spec.speed + spec.phase) * spec.amp +
            Math.cos(x * 0.011 - elapsed * 0.8) * 8;
          if (x === 28) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      ctx.fillStyle = "rgba(13, 17, 25, 0.55)";
      ctx.fillRect(148, 72, 216, 86);
      ctx.strokeStyle = "rgba(45, 212, 191, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(148, 72, 216, 86);

      ctx.fillStyle = "#F8FAFC";
      ctx.font = "700 40px monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${mm}:${ss}`, 256, 108);

      ctx.fillStyle = "#5EEAD4";
      ctx.font = "600 12px monospace";
      ctx.fillText(`FOCUSING • ${presetMinutes}M WAVE SYNC`, 256, 138);
      return;
    }

    if (mode === "Focus") {
      const totalSec = Math.max(1, presetMinutes * 60);
      const frac = Math.max(0, Math.min(1, secondsLeft / totalSec));

      ctx.strokeStyle = "rgba(251, 191, 36, 0.22)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(256, 178, 72, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "#FBBF24";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(256, 178, 72, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
      ctx.stroke();

      ctx.fillStyle = "#F8FAFC";
      ctx.font = "700 36px monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${mm}:${ss}`, 256, 174);
      ctx.fillStyle = "#94A3B8";
      ctx.font = "500 13px sans-serif";
      ctx.fillText("DEEP FOCUS • TAP SCREEN", 256, 206);
    } else if (mode === "Waves") {
      for (let wave = 0; wave < 3; wave++) {
        ctx.strokeStyle =
          wave === 0 ? "#2DD4BF" : wave === 1 ? "#FBBF24" : "rgba(56, 189, 248, 0.5)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let x = 40; x <= 472; x += 8) {
          const y =
            175 +
            Math.sin((x - 40) * 0.025 + wave * 1.4) * (32 - wave * 6) +
            Math.cos(x * 0.015) * 10;
          if (x === 40) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.fillStyle = "#CBD5E1";
      ctx.font = "600 14px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("432 Hz ACOUSTIC WAVES • TAP SCREEN", 256, 272);
    } else {
      ctx.fillStyle = "#C084FC";
      ctx.font = "700 22px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("OPEN LO-FI DECK", 256, 118);

      for (let bar = 0; bar < 16; bar++) {
        const bh = 24 + ((bar * 37) % 68);
        ctx.fillStyle = bar % 2 === 0 ? "#C084FC" : "#38BDF8";
        ctx.fillRect(108 + bar * 19, 224 - bh, 11, bh);
      }
      ctx.fillStyle = "#94A3B8";
      ctx.font = "500 13px sans-serif";
      ctx.fillText("WARM TAPE ACTIVE • TAP SCREEN", 256, 266);
    }
  };

  // Tabletop Pomodoro Clock Dynamic Dial Texture
  const drawPomodoroDialCanvas = (
    ctx: CanvasRenderingContext2D,
    secondsLeft: number,
    presetMinutes: number,
    isRunning: boolean
  ) => {
    const size = 384;
    const cx = size / 2;
    const cy = size / 2;
    ctx.clearRect(0, 0, size, size);

    // Matte obsidian dial base
    const grad = ctx.createRadialGradient(cx, cy - 28, 24, cx, cy, 188);
    grad.addColorStop(0, "#1A1F2B");
    grad.addColorStop(1, "#090B10");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 188, 0, Math.PI * 2);
    ctx.fill();

    // 60 dial perimeter ticks
    for (let i = 0; i < 60; i++) {
      const ang = (i / 60) * Math.PI * 2;
      const isMajor = i % 5 === 0;
      const r1 = isMajor ? 156 : 164;
      const r2 = 175;
      ctx.strokeStyle = isMajor ? "rgba(248, 250, 252, 0.72)" : "rgba(148, 163, 184, 0.28)";
      ctx.lineWidth = isMajor ? 3 : 1.5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.sin(ang) * r1, cy - Math.cos(ang) * r1);
      ctx.lineTo(cx + Math.sin(ang) * r2, cy - Math.cos(ang) * r2);
      ctx.stroke();
    }

    // Track ring
    ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, 134, 0, Math.PI * 2);
    ctx.stroke();

    // Active remaining progress arc
    const totalSec = Math.max(1, presetMinutes * 60);
    const frac = Math.max(0, Math.min(1, secondsLeft / totalSec));
    ctx.strokeStyle = isRunning ? "#2DD4BF" : "#FBBF24";
    ctx.lineCap = "round";
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.arc(cx, cy, 134, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
    ctx.stroke();

    // Preset tag above digits
    ctx.fillStyle = "#D4A359";
    ctx.font = "700 18px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`POMODORO • ${presetMinutes}M`, cx, cy - 52);

    // Crisp countdown digits
    const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
    const ss = String(secondsLeft % 60).padStart(2, "0");
    ctx.fillStyle = "#F8FAFC";
    ctx.font = "700 66px monospace";
    ctx.fillText(`${mm}:${ss}`, cx, cy + 4);

    // Status label below digits
    ctx.fillStyle = isRunning ? "#5EEAD4" : "#FBBF24";
    ctx.font = "600 16px monospace";
    ctx.fillText(isRunning ? "FOCUSING • TAP" : secondsLeft === 0 ? "COMPLETE" : "TAP TO START", cx, cy + 58);
  };

  // Analog Wall Clock Texture
  const createClockFaceTexture = () => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#141820";
      ctx.beginPath();
      ctx.arc(128, 128, 124, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2;
        const r1 = i % 3 === 0 ? 96 : 104;
        const r2 = 114;
        ctx.strokeStyle = i % 3 === 0 ? "#E2E8F0" : "#64748B";
        ctx.lineWidth = i % 3 === 0 ? 4 : 2;
        ctx.beginPath();
        ctx.moveTo(128 + Math.sin(angle) * r1, 128 - Math.cos(angle) * r1);
        ctx.lineTo(128 + Math.sin(angle) * r2, 128 - Math.cos(angle) * r2);
        ctx.stroke();
      }

      // Vertical white hour hand
      ctx.strokeStyle = "#F8FAFC";
      ctx.lineCap = "round";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(128, 128);
      ctx.lineTo(128, 66);
      ctx.stroke();

      // Warm amber minute hand
      ctx.strokeStyle = "#FBBF24";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(128, 128);
      ctx.lineTo(186, 98);
      ctx.stroke();

      ctx.fillStyle = "#FBBF24";
      ctx.beginPath();
      ctx.arc(128, 128, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  // Lined Cream Notepad Texture for Right Oak Tray
  const createLinedPadTexture = () => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 360;
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#F5EFE2";
      ctx.fillRect(0, 0, 256, 360);
      ctx.fillStyle = "#E1D7C6";
      ctx.fillRect(0, 0, 256, 26);

      ctx.strokeStyle = "#CBD5E1";
      ctx.lineWidth = 1.5;
      for (let y = 52; y < 340; y += 26) {
        ctx.beginPath();
        ctx.moveTo(18, y);
        ctx.lineTo(238, y);
        ctx.stroke();
      }

      ctx.strokeStyle = "rgba(244, 63, 94, 0.35)";
      ctx.beginPath();
      ctx.moveTo(42, 26);
      ctx.lineTo(42, 360);
      ctx.stroke();

      ctx.fillStyle = "#475569";
      ctx.font = "600 18px sans-serif";
      ctx.fillText("NOTES", 56, 72);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  // Trapezoid Touch Pad Texture
  const createTrapezoidPadTexture = (
    modeTag: string,
    title: string,
    accentHex: string
  ) => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 200;
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#181B23";
      ctx.fillRect(0, 0, 512, 200);

      // Sleek trapezoid outline matching pad tint
      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(32, 14);
      ctx.lineTo(480, 14);
      ctx.lineTo(500, 186);
      ctx.lineTo(12, 186);
      ctx.closePath();
      ctx.stroke();

      ctx.fillStyle = accentHex;
      ctx.font = "700 28px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(modeTag, 256, 62);

      ctx.fillStyle = "#F8FAFC";
      ctx.font = "700 34px sans-serif";
      ctx.fillText(title, 256, 128);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  const resetCameraToDefault = useCallback(() => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(0, 6.8, 3.15);
      cameraRef.current.lookAt(0, 0.1, -0.2);
      controlsRef.current.target.set(0, 0.1, -0.2);
      controlsRef.current.update();
    }
  }, []);

  // Crisp 600ms delay after game completion before revealing PLAY AGAIN modal
  const triggerWinSequence = useCallback((text: string) => {
    setActiveGame(false);
    activeGameRef.current = false;
    setWinStatus(text);
    soundEngine.playHaloChime();

    if (winTimeoutRef.current) window.clearTimeout(winTimeoutRef.current);
    winTimeoutRef.current = window.setTimeout(() => {
      setShowPlayAgain(true);
      soundEngine.playMechanicalClick("soft");
    }, 600);
  }, []);

  const checkWin = (boardState: string[], p: string) => {
    const wins = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];
    return wins.some((w) => w.every((i) => boardState[i] === p));
  };

  // Mode 1: Human-Paced Medium CPU Tic-Tac-Toe (900-1400ms thinking delay, ~65% optimal heuristic)
  const handleCellClick = (index: number) => {
    if (tttBoardRef.current[index] !== "" || !activeGameRef.current || isCpuThinking) return;

    soundEngine.playMechanicalClick("crisp");
    const newBoard = [...tttBoardRef.current];
    newBoard[index] = "X";
    setTttBoard(newBoard);
    tttBoardRef.current = newBoard;

    if (checkWin(newBoard, "X")) {
      triggerWinSequence("YOU WON!");
      return;
    } else if (newBoard.every((c) => c !== "")) {
      triggerWinSequence("DRAW!");
      return;
    }

    setActiveGame(false);
    activeGameRef.current = false;
    setIsCpuThinking(true);

    const thinkDelay = 900 + Math.floor(Math.random() * 500);
    if (cpuTimeoutRef.current) window.clearTimeout(cpuTimeoutRef.current);

    cpuTimeoutRef.current = window.setTimeout(() => {
      const current = tttBoardRef.current;
      const emptyIndices = current
        .map((v, idx) => (v === "" ? idx : null))
        .filter((v): v is number => v !== null);

      if (emptyIndices.length > 0) {
        let cpuMove = -1;
        const playSmart = Math.random() < 0.65;

        if (playSmart) {
          // 1. Take immediate winning line
          for (const idx of emptyIndices) {
            const test = [...current];
            test[idx] = "O";
            if (checkWin(test, "O")) {
              cpuMove = idx;
              break;
            }
          }
          // 2. Block player winning line
          if (cpuMove === -1) {
            for (const idx of emptyIndices) {
              const test = [...current];
              test[idx] = "X";
              if (checkWin(test, "X")) {
                cpuMove = idx;
                break;
              }
            }
          }
        }

        // 3. Natural strategic center/corner or random available move
        if (cpuMove === -1) {
          const preferred = [4, 0, 2, 6, 8].filter((i) => emptyIndices.includes(i));
          if (preferred.length > 0 && Math.random() < 0.6) {
            cpuMove = preferred[Math.floor(Math.random() * preferred.length)];
          } else {
            cpuMove = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
          }
        }

        soundEngine.playMechanicalClick("soft");
        const afterCpuBoard = [...current];
        afterCpuBoard[cpuMove] = "O";
        setTttBoard(afterCpuBoard);
        tttBoardRef.current = afterCpuBoard;
        setIsCpuThinking(false);

        if (checkWin(afterCpuBoard, "O")) {
          triggerWinSequence("CPU WON!");
          return;
        } else if (afterCpuBoard.every((c) => c !== "")) {
          triggerWinSequence("DRAW!");
          return;
        }
      }

      setIsCpuThinking(false);
      setActiveGame(true);
      activeGameRef.current = true;
    }, thinkDelay);
  };

  const openGame = useCallback((gameType: "TTT" | "MAZE" | "FOCUS", levelIdx = 0) => {
    if (cpuTimeoutRef.current) window.clearTimeout(cpuTimeoutRef.current);
    if (winTimeoutRef.current) window.clearTimeout(winTimeoutRef.current);

    setCurrentGame(gameType);
    currentGameRef.current = gameType;
    setActiveGame(true);
    activeGameRef.current = true;
    setIsCpuThinking(false);
    setWinStatus(null);
    setShowPlayAgain(false);
    setMazeClearedAll(false);

    if (gameType === "TTT") {
      setTttBoard(Array(9).fill(""));
      tttBoardRef.current = Array(9).fill("");
    } else if (gameType === "MAZE") {
      setMazeLevelIndex(levelIdx);
      mazeLevelIndexRef.current = levelIdx;
      setPlayerPos({ r: 0, c: 0 });
      playerPosRef.current = { r: 0, c: 0 };
    }
  }, []);

  const restartCurrentGame = () => {
    soundEngine.playMechanicalClick("crisp");
    setShowPlayAgain(false);
    setWinStatus(null);
    if (currentGame === "MAZE") {
      const nextIdx = mazeClearedAll
        ? 0
        : Math.min(MAZE_LEVELS.length - 1, mazeLevelIndex + 1);
      openGame("MAZE", nextIdx);
    } else if (currentGame) {
      openGame(currentGame);
    }
  };

  const closeAllModals = useCallback(() => {
    if (cpuTimeoutRef.current) window.clearTimeout(cpuTimeoutRef.current);
    if (winTimeoutRef.current) window.clearTimeout(winTimeoutRef.current);
    soundEngine.playMechanicalClick("soft");
    setCurrentGame(null);
    currentGameRef.current = null;
    setActiveGame(false);
    activeGameRef.current = false;
    setIsCpuThinking(false);
    setShowPlayAgain(false);
    setWinStatus(null);
    resetCameraToDefault();
  }, [resetCameraToDefault]);

  const toggleFullscreen = () => {
    soundEngine.playMechanicalClick("soft");
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  // Maze Movement (multi-level bounds + calm step glide)
  const moveMaze = useCallback(
    (dir: "up" | "down" | "left" | "right") => {
      if (currentGameRef.current !== "MAZE" || !activeGameRef.current) return;
      const level = MAZE_LEVELS[mazeLevelIndexRef.current] || MAZE_LEVELS[0];
      const maxIdx = level.grid.length - 1;
      let { r, c } = playerPosRef.current;

      if (dir === "up" && r > 0) r--;
      if (dir === "down" && r < maxIdx) r++;
      if (dir === "left" && c > 0) c--;
      if (dir === "right" && c < maxIdx) c++;

      if (level.grid[r][c] !== 1) {
        soundEngine.playMechanicalClick("soft");
        const nextPos = { r, c };
        setPlayerPos(nextPos);
        playerPosRef.current = nextPos;

        if (level.grid[r][c] === 2) {
          const isFinal = mazeLevelIndexRef.current >= MAZE_LEVELS.length - 1;
          setMazeClearedAll(isFinal);
          triggerWinSequence(
            isFinal
              ? "ALL LEVELS CLEARED!"
              : `LEVEL ${level.level} CLEARED!`
          );
        }
      }
    },
    [triggerWinSequence]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (currentGameRef.current !== "MAZE" || !activeGameRef.current) return;
      const keys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
      if (!keys.includes(e.key)) return;
      e.preventDefault();
      if (e.key === "ArrowUp") moveMaze("up");
      else if (e.key === "ArrowDown") moveMaze("down");
      else if (e.key === "ArrowLeft") moveMaze("left");
      else if (e.key === "ArrowRight") moveMaze("right");
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [moveMaze]);

  // Three.js Architectural Oak-and-Charcoal Study Desk Scene
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c0e14);
    sceneRef.current = scene;

    const initialWidth = container.clientWidth || 800;
    const initialHeight = container.clientHeight || 540;

    const camera = new THREE.PerspectiveCamera(36, initialWidth / initialHeight, 0.1, 1000);
    camera.position.set(0, 6.8, 3.15);
    camera.lookAt(0, 0.1, -0.2);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setSize(initialWidth, initialHeight);
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2)
    );
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableRotate = true;
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.target.set(0, 0.1, -0.2);
    controls.minPolarAngle = Math.PI / 6;
    controls.maxPolarAngle = Math.PI / 2.2;
    controls.minAzimuthAngle = -Math.PI / 3;
    controls.maxAzimuthAngle = Math.PI / 3;
    controls.minDistance = 3.2;
    controls.maxDistance = 12.5;
    controlsRef.current = controls;

    // Warm Architectural Lighting
    const hemiLight = new THREE.HemisphereLight(0xfff5e4, 0x1e222a, 0.9);
    scene.add(hemiLight);

    const keyDir = new THREE.DirectionalLight(0xfff0db, 1.35);
    keyDir.position.set(2.5, 6.5, 3.0);
    keyDir.castShadow = true;
    keyDir.shadow.mapSize.set(1024, 1024);
    scene.add(keyDir);

    // Continuous Amber LED Cove Light under Upper Shelf
    const ledCoveLight = new THREE.PointLight(0xf59e0b, 2.2, 6.5);
    ledCoveLight.position.set(0, 1.02, -1.0);
    scene.add(ledCoveLight);

    // Clickable Matte-Black T-Bar Desk Lamp Spotlight
    const lampWarmSpot = new THREE.SpotLight(0xfbbf24, 2.6, 7.0, Math.PI / 3.2, 0.65);
    lampWarmSpot.position.set(-1.32, 1.05, -0.32);
    lampWarmSpot.target.position.set(-0.6, 0.06, 0.08);
    scene.add(lampWarmSpot);
    scene.add(lampWarmSpot.target);

    const interactiveObjects: THREE.Object3D[] = [];
    const deskGroup = new THREE.Group();
    scene.add(deskGroup);

    // 1. WARM OAK DESKTOP (#C49363 wood grain)
    const oakTexture = createOakWoodTexture();
    const oakMat = new THREE.MeshStandardMaterial({
      map: oakTexture,
      roughness: 0.52,
      metalness: 0.06,
    });
    const oakEdgeMat = new THREE.MeshStandardMaterial({
      color: 0xa47144,
      roughness: 0.58,
      metalness: 0.05,
    });
    const desktopMesh = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.14, 2.6),
      [oakEdgeMat, oakEdgeMat, oakMat, oakEdgeMat, oakEdgeMat, oakEdgeMat]
    );
    desktopMesh.receiveShadow = true;
    desktopMesh.castShadow = true;
    deskGroup.add(desktopMesh);

    // Matte-charcoal legs & underframe
    const charcoalMat = new THREE.MeshStandardMaterial({
      color: 0x1f242d,
      roughness: 0.65,
      metalness: 0.25,
    });
    [
      [-1.95, 1.08],
      [1.95, 1.08],
      [-1.95, -1.08],
      [1.95, -1.08],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.1, 0.09), charcoalMat);
      leg.position.set(lx, -0.6, lz);
      deskGroup.add(leg);
    });

    // 2. UPPER MATTE-CHARCOAL BOOKSHELF HUTCH & LED COVE STRIP
    const hutchGroup = new THREE.Group();
    deskGroup.add(hutchGroup);

    // Hutch backplane + uprights + upper shelf
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.25, 0.07), charcoalMat);
    backWall.position.set(0, 0.68, -1.24);
    backWall.receiveShadow = true;
    hutchGroup.add(backWall);

    [-2.04, 2.04].forEach((sx) => {
      const sidePanel = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.25, 0.42), charcoalMat);
      sidePanel.position.set(sx, 0.68, -1.06);
      hutchGroup.add(sidePanel);
    });

    const upperShelf = new THREE.Mesh(new THREE.BoxGeometry(4.18, 0.07, 0.42), charcoalMat);
    upperShelf.position.set(0, 1.15, -1.06);
    upperShelf.castShadow = true;
    hutchGroup.add(upperShelf);

    // Continuous Warm Amber LED Cove Light Strip under the shelf
    const ledStripMat = new THREE.MeshBasicMaterial({ color: 0xfbb03b });
    const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(3.86, 0.025, 0.045), ledStripMat);
    ledStrip.position.set(0, 1.105, -0.96);
    hutchGroup.add(ledStrip);

    // Left Hutch: Stacked Vertical & Horizontal Books
    const bookColors = [0x6b8e78, 0x4b637e, 0xb56952, 0xd8cbb8, 0x3b4858, 0x9c7c5b];
    bookColors.slice(0, 4).forEach((col, i) => {
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 0.34 + (i % 2) * 0.05, 0.24),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.72 })
      );
      b.position.set(-1.76 + i * 0.105, 1.36, -1.05);
      hutchGroup.add(b);
    });
    // Horizontal book stack next to vertical books
    [0xc5b8a5, 0x5c728a, 0x8b9d83].forEach((col, i) => {
      const hb = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.065, 0.23),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.72 })
      );
      hb.position.set(-1.12, 1.22 + i * 0.068, -1.05);
      hutchGroup.add(hb);
    });

    // Right Hutch: Round Oak-Rimmed Analog Wall Clock + Cream Ceramic Pot with Sage Leaves
    const clockGroup = new THREE.Group();
    clockGroup.position.set(0.86, 0.68, -1.17);
    hutchGroup.add(clockGroup);

    const clockRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.27, 0.27, 0.06, 36),
      oakEdgeMat
    );
    clockRim.rotation.x = Math.PI / 2;
    clockGroup.add(clockRim);

    const clockFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.23, 36),
      new THREE.MeshBasicMaterial({ map: createClockFaceTexture() })
    );
    clockFace.position.z = 0.032;
    clockGroup.add(clockFace);

    // Cream Ceramic Pot & 2 Arching Sage-Green Leaves
    const potGroup = new THREE.Group();
    potGroup.position.set(1.58, 1.2, -1.04);
    hutchGroup.add(potGroup);

    const potMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.11, 0.22, 24),
      new THREE.MeshStandardMaterial({ color: 0xede6da, roughness: 0.4 })
    );
    potMesh.position.y = 0.1;
    potGroup.add(potMesh);

    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x86a789,
      roughness: 0.55,
      side: THREE.DoubleSide,
    });
    const leaf1 = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), leafMat);
    leaf1.scale.set(0.45, 1.3, 0.14);
    leaf1.rotation.z = 0.55;
    leaf1.position.set(-0.08, 0.31, 0);
    potGroup.add(leaf1);

    const leaf2 = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), leafMat);
    leaf2.scale.set(0.42, 1.2, 0.14);
    leaf2.rotation.z = -0.62;
    leaf2.position.set(0.09, 0.29, 0.02);
    potGroup.add(leaf2);

    // 3. MINIMALIST MATTE-BLACK T-BAR DESK LAMP (Clickable)
    const lampGroup = new THREE.Group();
    lampGroup.position.set(-1.42, 0.07, -0.45);
    deskGroup.add(lampGroup);

    const matteBlackMat = new THREE.MeshStandardMaterial({
      color: 0x16181e,
      roughness: 0.42,
      metalness: 0.45,
    });

    const lampBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.22), matteBlackMat);
    lampBase.position.y = 0.02;
    lampBase.userData = { name: "DeskLamp" };
    lampGroup.add(lampBase);
    interactiveObjects.push(lampBase);

    const lampDotMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
    const lampDot = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 12), lampDotMat);
    lampDot.position.set(0, 0.042, 0.07);
    lampDot.userData = { name: "DeskLamp" };
    lampGroup.add(lampDot);
    interactiveObjects.push(lampDot);

    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.72, 14), matteBlackMat);
    lampStem.position.set(0, 0.38, -0.04);
    lampStem.userData = { name: "DeskLamp" };
    lampGroup.add(lampStem);
    interactiveObjects.push(lampStem);

    const lampHead = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.036, 0.09), matteBlackMat);
    lampHead.position.set(0.14, 0.74, 0.02);
    lampHead.rotation.y = -0.25;
    lampHead.userData = { name: "DeskLamp" };
    lampGroup.add(lampHead);
    interactiveObjects.push(lampHead);

    const lampGlowBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.012, 0.05),
      new THREE.MeshBasicMaterial({ color: 0xfde68a })
    );
    lampGlowBar.position.set(0.14, 0.72, 0.02);
    lampGlowBar.rotation.y = -0.25;
    lampGroup.add(lampGlowBar);

    // 4. CENTER CHARCOAL DESK MAT + OPEN DARK LAPTOP + STATIC COFFEE MUG
    const deskMatMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 0.018, 1.24),
      new THREE.MeshStandardMaterial({ color: 0x262932, roughness: 0.85 })
    );
    deskMatMesh.position.set(-0.08, 0.078, 0.06);
    deskMatMesh.receiveShadow = true;
    deskGroup.add(deskMatMesh);

    // Open Dark Aluminum Laptop
    const laptopGroup = new THREE.Group();
    laptopGroup.position.set(-0.1, 0.09, -0.04);
    deskGroup.add(laptopGroup);

    const laptopBodyMat = new THREE.MeshStandardMaterial({
      color: 0x1e222a,
      roughness: 0.35,
      metalness: 0.65,
    });
    const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.028, 0.76), laptopBodyMat);
    laptopBase.position.set(0, 0.014, 0.14);
    laptopBase.castShadow = true;
    laptopBase.userData = { name: "LaptopScreen" };
    laptopGroup.add(laptopBase);
    interactiveObjects.push(laptopBase);

    // Subtle dark keyboard recess & trackpad
    const kbMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.02, 0.008, 0.36),
      new THREE.MeshStandardMaterial({ color: 0x111319, roughness: 0.7 })
    );
    kbMesh.position.set(0, 0.029, 0.04);
    laptopGroup.add(kbMesh);

    const trackpad = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.006, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x2a2f3a, roughness: 0.45 })
    );
    trackpad.position.set(0, 0.029, 0.35);
    laptopGroup.add(trackpad);

    // Hinged Lid + Interactive Screen Canvas
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.026, -0.23);
    lidPivot.rotation.x = -0.32;
    laptopGroup.add(lidPivot);

    const lidBack = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.74, 0.022), laptopBodyMat);
    lidBack.position.set(0, 0.37, 0);
    lidBack.castShadow = true;
    lidBack.userData = { name: "LaptopScreen" };
    lidPivot.add(lidBack);
    interactiveObjects.push(lidBack);

    const screenCanvas = document.createElement("canvas");
    screenCanvas.width = 512;
    screenCanvas.height = 320;
    const screenCtx = screenCanvas.getContext("2d");
    if (screenCtx) {
      drawLaptopScreenCanvas(
        screenCtx,
        laptopModeRef.current,
        0,
        focusRunningRef.current,
        focusSecondsRef.current,
        focusPresetMinRef.current
      );
    }
    const screenTex = new THREE.CanvasTexture(screenCanvas);
    screenTex.colorSpace = THREE.SRGBColorSpace;

    redrawLaptopOnceRef.current = () => {
      if (screenCtx) {
        drawLaptopScreenCanvas(
          screenCtx,
          laptopModeRef.current,
          performance.now() / 1000,
          focusRunningRef.current,
          focusSecondsRef.current,
          focusPresetMinRef.current
        );
        screenTex.needsUpdate = true;
      }
    };

    const screenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.1, 0.66),
      new THREE.MeshBasicMaterial({ map: screenTex })
    );
    screenMesh.position.set(0, 0.37, 0.013);
    screenMesh.userData = { name: "LaptopScreen" };
    lidPivot.add(screenMesh);
    interactiveObjects.push(screenMesh);

    // 4B. PHYSICAL TABLETOP POMODORO CLOCK (Matte-Black & Brushed-Brass Composite)
    const pomodoroGroup = new THREE.Group();
    pomodoroGroup.position.set(0.96, 0.07, 0.28);
    pomodoroGroup.rotation.y = -0.35;
    deskGroup.add(pomodoroGroup);

    const brushedBrassMat = new THREE.MeshStandardMaterial({
      color: 0xd4a359,
      roughness: 0.26,
      metalness: 0.85,
    });

    const pomoFoot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.032, 0.24), matteBlackMat);
    pomoFoot.position.y = 0.016;
    pomoFoot.castShadow = true;
    pomoFoot.receiveShadow = true;
    pomoFoot.userData = { name: "PomodoroClock" };
    pomodoroGroup.add(pomoFoot);
    interactiveObjects.push(pomoFoot);

    const pomoFootBrassTrim = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.008, 0.18), brushedBrassMat);
    pomoFootBrassTrim.position.y = 0.034;
    pomoFootBrassTrim.userData = { name: "PomodoroClock" };
    pomodoroGroup.add(pomoFootBrassTrim);

    const pomoStandNeck = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.07), brushedBrassMat);
    pomoStandNeck.position.set(0, 0.068, -0.02);
    pomoStandNeck.userData = { name: "PomodoroClock" };
    pomodoroGroup.add(pomoStandNeck);

    const pomoBodyPivot = new THREE.Group();
    pomoBodyPivot.position.set(0, 0.25, 0);
    pomoBodyPivot.rotation.x = -0.22;
    pomodoroGroup.add(pomoBodyPivot);

    const pomoCasing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.22, 0.12, 36),
      matteBlackMat
    );
    pomoCasing.rotation.x = Math.PI / 2;
    pomoCasing.castShadow = true;
    pomoCasing.userData = { name: "PomodoroClock" };
    pomoBodyPivot.add(pomoCasing);
    interactiveObjects.push(pomoCasing);

    const pomoBezel = new THREE.Mesh(
      new THREE.TorusGeometry(0.202, 0.014, 16, 40),
      brushedBrassMat
    );
    pomoBezel.position.z = 0.06;
    pomoBezel.userData = { name: "PomodoroClock" };
    pomoBodyPivot.add(pomoBezel);
    interactiveObjects.push(pomoBezel);

    const pomoCanvas = document.createElement("canvas");
    pomoCanvas.width = 384;
    pomoCanvas.height = 384;
    const pomoCtx = pomoCanvas.getContext("2d");
    if (pomoCtx) {
      drawPomodoroDialCanvas(
        pomoCtx,
        focusSecondsRef.current,
        focusPresetMinRef.current,
        focusRunningRef.current
      );
    }
    const pomoTex = new THREE.CanvasTexture(pomoCanvas);
    pomoTex.colorSpace = THREE.SRGBColorSpace;

    redrawPomodoroClockRef.current = () => {
      if (pomoCtx) {
        drawPomodoroDialCanvas(
          pomoCtx,
          focusSecondsRef.current,
          focusPresetMinRef.current,
          focusRunningRef.current
        );
        pomoTex.needsUpdate = true;
      }
    };

    const pomoDial = new THREE.Mesh(
      new THREE.CircleGeometry(0.19, 36),
      new THREE.MeshBasicMaterial({ map: pomoTex })
    );
    pomoDial.position.z = 0.064;
    pomoDial.userData = { name: "PomodoroClock" };
    pomoBodyPivot.add(pomoDial);
    interactiveObjects.push(pomoDial);

    const pomoCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.044, 0.044, 0.014, 20),
      matteBlackMat
    );
    pomoCollar.position.set(0, 0.215, 0);
    pomoBodyPivot.add(pomoCollar);

    const pomoCrown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.036, 0.036, 20),
      brushedBrassMat
    );
    pomoCrown.position.set(0, 0.236, 0);
    pomoCrown.userData = { name: "PomodoroClock" };
    pomoBodyPivot.add(pomoCrown);
    interactiveObjects.push(pomoCrown);

    // Static Ceramic Coffee Mug on Matching Saucer (Top-Right of Desk Mat)
    const mugGroup = new THREE.Group();
    mugGroup.position.set(1.48, 0.075, -0.24);
    deskGroup.add(mugGroup);

    const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.3 });
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.024, 28), ceramicMat);
    saucer.position.y = 0.012;
    saucer.userData = { name: "CoffeeMug" };
    mugGroup.add(saucer);
    interactiveObjects.push(saucer);

    const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.125, 0.24, 28), ceramicMat);
    mugBody.position.y = 0.14;
    mugBody.castShadow = true;
    mugBody.userData = { name: "CoffeeMug" };
    mugGroup.add(mugBody);
    interactiveObjects.push(mugBody);

    const mugHandle = new THREE.Mesh(
      new THREE.TorusGeometry(0.065, 0.018, 10, 20, Math.PI),
      ceramicMat
    );
    mugHandle.rotation.z = -Math.PI / 2;
    mugHandle.position.set(0.145, 0.145, 0);
    mugHandle.userData = { name: "CoffeeMug" };
    mugGroup.add(mugHandle);
    interactiveObjects.push(mugHandle);

    const espressoLiquid = new THREE.Mesh(
      new THREE.CircleGeometry(0.132, 24),
      new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.15 })
    );
    espressoLiquid.rotation.x = -Math.PI / 2;
    espressoLiquid.position.y = 0.252;
    mugGroup.add(espressoLiquid);

    // Gentle 3D translucent steam wisps rising slowly above mug
    const steamWisps: THREE.Mesh[] = [];
    for (let s = 0; s < 3; s++) {
      const wisp = new THREE.Mesh(
        new THREE.SphereGeometry(0.032 + s * 0.008, 10, 10),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.16,
          depthWrite: false,
        })
      );
      wisp.position.set((s - 1) * 0.04, 0.34 + s * 0.11, 0);
      mugGroup.add(wisp);
      steamWisps.push(wisp);
    }

    // 5. SLIDING PERSPECTIVE OAK SIDE TRAYS (Left: Stationery, Right: Notes)
    const trayInteriorMat = new THREE.MeshStandardMaterial({ color: 0x1a1d24, roughness: 0.78 });

    // Left Oak Tray (Stationery)
    const leftTrayGroup = new THREE.Group();
    deskGroup.add(leftTrayGroup);

    const leftTrayShell = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 1.05), oakEdgeMat);
    leftTrayShell.position.set(-2.34, -0.015, 0.16);
    leftTrayShell.userData = { name: "LeftDrawer" };
    leftTrayGroup.add(leftTrayShell);
    interactiveObjects.push(leftTrayShell);

    const leftTrayBed = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.02, 0.9), trayInteriorMat);
    leftTrayBed.position.set(-2.34, 0.022, 0.16);
    leftTrayBed.userData = { name: "LeftDrawer" };
    leftTrayGroup.add(leftTrayBed);
    interactiveObjects.push(leftTrayBed);

    // Stationery props inside left tray: cream sticky notes + brass/dark pens + silver ruler
    const stickyPad = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.03, 0.28),
      new THREE.MeshStandardMaterial({ color: 0xf7eed7, roughness: 0.6 })
    );
    stickyPad.position.set(-2.34, 0.042, -0.06);
    stickyPad.userData = { name: "LeftDrawer" };
    leftTrayGroup.add(stickyPad);
    interactiveObjects.push(stickyPad);

    const brassPen = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.42, 12),
      new THREE.MeshStandardMaterial({ color: 0xd4a359, metalness: 0.75, roughness: 0.25 })
    );
    brassPen.rotation.x = Math.PI / 2;
    brassPen.position.set(-2.42, 0.042, 0.34);
    brassPen.userData = { name: "LeftDrawer" };
    leftTrayGroup.add(brassPen);
    interactiveObjects.push(brassPen);

    const silverRuler = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 0.012, 0.46),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.22 })
    );
    silverRuler.position.set(-2.22, 0.036, 0.33);
    silverRuler.userData = { name: "LeftDrawer" };
    leftTrayGroup.add(silverRuler);
    interactiveObjects.push(silverRuler);

    // Right Oak Tray (Notes)
    const rightTrayGroup = new THREE.Group();
    deskGroup.add(rightTrayGroup);

    const rightTrayShell = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 1.05), oakEdgeMat);
    rightTrayShell.position.set(2.34, -0.015, 0.16);
    rightTrayShell.userData = { name: "RightDrawer" };
    rightTrayGroup.add(rightTrayShell);
    interactiveObjects.push(rightTrayShell);

    const rightTrayBed = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.02, 0.9), trayInteriorMat);
    rightTrayBed.position.set(2.34, 0.022, 0.16);
    rightTrayBed.userData = { name: "RightDrawer" };
    rightTrayGroup.add(rightTrayBed);
    interactiveObjects.push(rightTrayBed);

    // Lined cream notepad sheet + wooden pencil inside right tray
    const notepadMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.46, 0.64),
      new THREE.MeshBasicMaterial({ map: createLinedPadTexture() })
    );
    notepadMesh.rotation.x = -Math.PI / 2;
    notepadMesh.position.set(2.3, 0.036, 0.16);
    notepadMesh.userData = { name: "RightDrawer" };
    rightTrayGroup.add(notepadMesh);
    interactiveObjects.push(notepadMesh);

    const woodPencil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.44, 10),
      new THREE.MeshStandardMaterial({ color: 0xd99b4e, roughness: 0.55 })
    );
    woodPencil.rotation.x = Math.PI / 2;
    woodPencil.rotation.z = 0.08;
    woodPencil.position.set(2.6, 0.042, 0.18);
    woodPencil.userData = { name: "RightDrawer" };
    rightTrayGroup.add(woodPencil);
    interactiveObjects.push(woodPencil);

    // 6. THREE TRAPEZOID FRONT TOUCH PADS ON FRONT DESK APRON
    const pad1Tex = createTrapezoidPadTexture("MODE 1", "TIC-TAC-TOE", "#F59E0B");
    const pad2Tex = createTrapezoidPadTexture("MODE 2", "MAZE RUNNER", "#FB7185");
    const pad3Tex = createTrapezoidPadTexture("MODE 3", "FOCUS & BREATHE", "#34D399");

    const addFrontTrapezoidPad = (
      x: number,
      accentHex: number,
      name: string,
      tex: THREE.CanvasTexture
    ) => {
      const bezel = new THREE.Mesh(
        new THREE.BoxGeometry(1.06, 0.026, 0.42),
        new THREE.MeshStandardMaterial({
          color: 0x181b23,
          emissive: accentHex,
          emissiveIntensity: 0.18,
          roughness: 0.4,
        })
      );
      bezel.position.set(x, 0.075, 0.98);
      deskGroup.add(bezel);

      const face = new THREE.Mesh(
        new THREE.PlaneGeometry(1.0, 0.37),
        new THREE.MeshBasicMaterial({ map: tex })
      );
      face.rotation.x = -Math.PI / 2;
      face.position.set(x, 0.09, 0.98);
      face.userData = { name };
      deskGroup.add(face);
      interactiveObjects.push(face);
    };

    addFrontTrapezoidPad(-1.18, 0xf59e0b, "Mode1_TTT", pad1Tex);
    addFrontTrapezoidPad(0, 0xfb7185, "Mode2_Maze", pad2Tex);
    addFrontTrapezoidPad(1.18, 0x34d399, "Mode3_Focus", pad3Tex);

    // 7. Raycasting & Pointer Interactions
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };
    let pointerMovedDistance = 0;

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      pointerMovedDistance = 0;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      pointerMovedDistance = Math.max(pointerMovedDistance, Math.hypot(dx, dy));

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(interactiveObjects, true);
      renderer.domElement.style.cursor = intersects.length > 0 ? "pointer" : "grab";
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (pointerMovedDistance > 5) return;

      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(interactiveObjects, true);

      if (intersects.length > 0) {
        const name = intersects[0].object.userData.name;
        if (name === "Mode1_TTT") {
          soundEngine.playMechanicalClick("crisp");
          openGame("TTT");
        } else if (name === "Mode2_Maze") {
          soundEngine.playMechanicalClick("crisp");
          openGame("MAZE", 0);
        } else if (name === "Mode3_Focus") {
          soundEngine.playMechanicalClick("crisp");
          openGame("FOCUS");
        } else if (name === "LeftDrawer") {
          soundEngine.playMechanicalClick("drawer");
          onOpenDrawer?.("stationery");
        } else if (name === "RightDrawer") {
          soundEngine.playMechanicalClick("drawer");
          onOpenDrawer?.("notes");
        } else if (name === "DeskLamp") {
          soundEngine.playMechanicalClick("crisp");
          const nextLamp = !lampOnRef.current;
          lampOnRef.current = nextLamp;
          setLampOn(nextLamp);
          pulseStates.current.lamp = 1.0;
          showToast(nextLamp ? "Warm T-Bar Desk Lamp On" : "Desk Lamp Dimmed");
        } else if (name === "LaptopScreen") {
          soundEngine.playMechanicalClick("soft");
          const order: LaptopMode[] = ["Focus", "Waves", "Lo-Fi"];
          const nextMode =
            order[(order.indexOf(laptopModeRef.current) + 1) % order.length];
          laptopModeRef.current = nextMode;
          setLaptopMode(nextMode);
          pulseStates.current.laptop = 1.0;
          if (screenCtx) {
            drawLaptopScreenCanvas(
              screenCtx,
              nextMode,
              performance.now() / 1000,
              focusRunningRef.current,
              focusSecondsRef.current,
              focusPresetMinRef.current
            );
            screenTex.needsUpdate = true;
          }
          if (nextMode === "Lo-Fi") {
            onTriggerLofi?.();
            showToast("Laptop Display: Open Lo-Fi Audio Active");
          } else {
            showToast(`Laptop Display: ${nextMode} Mode`);
          }
        } else if (name === "PomodoroClock") {
          soundEngine.playMechanicalClick("crisp");
          pulseStates.current.pomodoro = 1.0;
          if (focusSecondsRef.current === 0) {
            const resetSec = focusPresetMinRef.current * 60;
            setFocusSecondsLeft(resetSec);
            setFocusRunning(true);
            showToast(`Pomodoro Started (${focusPresetMinRef.current}:00)`);
          } else {
            const nextRun = !focusRunningRef.current;
            setFocusRunning(nextRun);
            showToast(nextRun ? "Pomodoro Focus Active • Waves Synced" : "Pomodoro Paused");
          }
        } else if (name === "CoffeeMug") {
          soundEngine.playMechanicalClick("soft");
          pulseStates.current.mug = 1.0;
          showToast("Warm Espresso Cup • Quiet Focus");
        }
      }
    };

    const domElem = renderer.domElement;
    domElem.addEventListener("pointerdown", handlePointerDown);
    domElem.addEventListener("pointermove", handlePointerMove);
    domElem.addEventListener("pointerup", handlePointerUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!containerRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      if (w === 0 || h === 0) return;

      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2)
      );
      rendererRef.current.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Animation Loop
    let animationFrameId = 0;
    let clockTime = 0;
    let lastWaveDrawTime = 0;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      clockTime += 0.016;

      // Smooth sliding perspective oak side trays
      const targetLeftSlide =
        isDrawerOpenRef.current && activeDrawerTabRef.current === "stationery"
          ? -0.45
          : 0;
      const targetRightSlide =
        isDrawerOpenRef.current && activeDrawerTabRef.current === "notes"
          ? 0.45
          : 0;

      leftTrayGroup.position.x += (targetLeftSlide - leftTrayGroup.position.x) * 0.14;
      rightTrayGroup.position.x += (targetRightSlide - rightTrayGroup.position.x) * 0.14;

      // Smooth lamp lighting transitions
      const targetLampIntensity = lampOnRef.current ? 2.6 : 0.15;
      lampWarmSpot.intensity += (targetLampIntensity - lampWarmSpot.intensity) * 0.12;
      lampDotMat.color.setHex(lampOnRef.current ? 0xfbbf24 : 0x52525b);
      (lampGlowBar.material as THREE.MeshBasicMaterial).color.setHex(
        lampOnRef.current ? 0xfde68a : 0x27272a
      );

      // Gentle steam wisps rising above the static ceramic mug
      steamWisps.forEach((wisp, idx) => {
        const phase = (clockTime * 0.45 + idx * 0.33) % 1;
        wisp.position.y = 0.3 + phase * 0.34;
        wisp.position.x = Math.sin(clockTime * 1.3 + idx) * 0.025 + (idx - 1) * 0.03;
        const mat = wisp.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.sin(phase * Math.PI) * 0.16;
      });

      if (pulseStates.current.mug > 0.01) {
        pulseStates.current.mug *= 0.9;
        const s = 1 + pulseStates.current.mug * 0.06;
        mugGroup.scale.set(s, s, s);
      } else {
        mugGroup.scale.set(1, 1, 1);
      }

      // Tactile Pomodoro crown plunge animation
      if (pulseStates.current.pomodoro > 0.01) {
        pulseStates.current.pomodoro *= 0.86;
        pomoCrown.position.y = 0.236 - pulseStates.current.pomodoro * 0.014;
      } else {
        pomoCrown.position.y = focusRunningRef.current ? 0.228 : 0.236;
      }

      // Continuous glowing amber & teal focus waves on 3D laptop display while Pomodoro is active
      if (focusRunningRef.current && screenCtx && clockTime - lastWaveDrawTime >= 0.033) {
        lastWaveDrawTime = clockTime;
        drawLaptopScreenCanvas(
          screenCtx,
          laptopModeRef.current,
          clockTime,
          true,
          focusSecondsRef.current,
          focusPresetMinRef.current
        );
        screenTex.needsUpdate = true;
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      domElem.removeEventListener("pointerdown", handlePointerDown);
      domElem.removeEventListener("pointermove", handlePointerMove);
      domElem.removeEventListener("pointerup", handlePointerUp);
      redrawPomodoroClockRef.current = null;
      redrawLaptopOnceRef.current = null;
      controls.dispose();
      screenTex.dispose();
      pomoTex.dispose();
      oakTexture.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
      renderer.dispose();
      if (cpuTimeoutRef.current) window.clearTimeout(cpuTimeoutRef.current);
      if (winTimeoutRef.current) window.clearTimeout(winTimeoutRef.current);
      if (toastTimeoutRef.current) window.clearTimeout(toastTimeoutRef.current);
    };
  }, [openGame, onTriggerLofi, onOpenDrawer, showToast]);

  const activeMazeLevel = MAZE_LEVELS[mazeLevelIndex] || MAZE_LEVELS[0];
  const mazeDim = activeMazeLevel.grid.length;

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div
      id="primary-hud-center"
      ref={containerRef}
      className="relative w-full h-[58dvh] min-h-[390px] sm:h-[560px] lg:h-[620px] rounded-2xl overflow-hidden border border-white/12 bg-[#0c0e14] shadow-[0_24px_70px_rgba(0,0,0,0.75)] flex items-center justify-center select-none touch-none"
    >
      {/* Top Minimal Architectural Desk Pills */}
      <button
        type="button"
        onClick={onExitSanctuary}
        title="Return to Sanctuary Overview"
        className="absolute top-3 left-3 z-20 px-3.5 py-2 rounded-full bg-black/60 hover:bg-black/80 border border-white/12 text-[11px] font-mono tracking-wider text-amber-200 backdrop-blur-xl transition-colors cursor-pointer"
      >
        OVERHEAD HUD DESK 2.0
      </button>

      <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            soundEngine.playMechanicalClick("soft");
            resetCameraToDefault();
          }}
          className="px-3 py-2 rounded-full bg-black/60 hover:bg-black/80 border border-white/12 text-[11px] font-mono text-stone-300 hover:text-white backdrop-blur-xl transition-colors cursor-pointer"
        >
          Reset View
        </button>
        <button
          type="button"
          onClick={toggleFullscreen}
          title="Toggle Fullscreen Mode"
          className="px-3 py-2 rounded-full bg-black/60 hover:bg-black/80 border border-white/12 text-[11px] font-mono text-stone-300 hover:text-white backdrop-blur-xl transition-colors cursor-pointer"
        >
          Fullscreen
        </button>
      </div>

      {/* Interactive Desk Toast */}
      {deskToast && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-full bg-black/85 border border-amber-400/40 text-amber-200 font-mono text-xs backdrop-blur-xl shadow-xl max-w-[90vw] text-center">
          {deskToast}
        </div>
      )}

      {/* Architectural 3D Oak & Charcoal Canvas */}
      <canvas
        id="scenery-canvas"
        ref={canvasRef}
        className="w-full h-full block cursor-grab active:cursor-grabbing touch-none"
      />

      {/* Compact On-Desk Pomodoro & Game Dock (Bottom Center — clean zero-clutter HUD) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex flex-wrap md:flex-nowrap items-center justify-center gap-1.5 sm:gap-2 px-2.5 py-1.5 rounded-2xl md:rounded-full bg-[#0c0e14]/86 border border-white/12 backdrop-blur-xl max-w-[95vw] overflow-x-auto no-scrollbar shadow-2xl">
        <button
          type="button"
          onClick={() => {
            soundEngine.playMechanicalClick("crisp");
            openGame("TTT");
          }}
          className="px-2.5 py-1.5 min-h-[34px] rounded-full text-[11px] font-mono font-semibold text-amber-300 hover:bg-amber-500/15 border border-amber-500/35 whitespace-nowrap cursor-pointer transition-colors"
        >
          1 · Tic-Tac-Toe
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playMechanicalClick("crisp");
            openGame("MAZE", 0);
          }}
          className="px-2.5 py-1.5 min-h-[34px] rounded-full text-[11px] font-mono font-semibold text-rose-300 hover:bg-rose-500/15 border border-rose-500/35 whitespace-nowrap cursor-pointer transition-colors"
        >
          2 · Maze Runner
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playMechanicalClick("crisp");
            openGame("FOCUS");
          }}
          className="px-2.5 py-1.5 min-h-[34px] rounded-full text-[11px] font-mono font-semibold text-emerald-300 hover:bg-emerald-500/15 border border-emerald-500/35 whitespace-nowrap cursor-pointer transition-colors"
        >
          3 · Focus &amp; Breathe
        </button>

        {/* Synced On-Desk Pomodoro Clock Controls */}
        <div className="flex items-center gap-1.5 pl-2 border-l border-white/15 shrink-0">
          <span
            className={`text-xs font-mono font-bold tabular-nums px-1.5 ${
              focusRunning ? "text-teal-300" : "text-amber-200"
            }`}
          >
            {formatTimer(focusSecondsLeft)}
          </span>
          {[15, 25, 45].map((min) => (
            <button
              key={`dock-${min}`}
              type="button"
              onClick={() => {
                soundEngine.playMechanicalClick("soft");
                setFocusRunning(false);
                setFocusPresetMin(min);
                setFocusSecondsLeft(min * 60);
              }}
              className={`px-2 py-1 min-h-[30px] rounded-full text-[10px] font-mono cursor-pointer transition-colors ${
                focusPresetMin === min
                  ? "bg-amber-400 text-black font-bold"
                  : "bg-white/5 hover:bg-white/10 text-stone-300"
              }`}
            >
              {min}m
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("crisp");
              if (focusSecondsLeft === 0) {
                setFocusSecondsLeft(focusPresetMin * 60);
                setFocusRunning(true);
              } else {
                setFocusRunning((r) => !r);
              }
            }}
            className={`px-2.5 py-1 min-h-[30px] rounded-full text-[10px] font-mono font-bold cursor-pointer transition-colors ${
              focusRunning
                ? "bg-teal-400 text-black hover:bg-teal-300"
                : "bg-emerald-400/90 text-black hover:bg-emerald-300"
            }`}
          >
            {focusRunning ? "Pause" : "Start"}
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick("soft");
              setFocusRunning(false);
              setFocusSecondsLeft(focusPresetMin * 60);
            }}
            className="px-2 py-1 min-h-[30px] rounded-full bg-white/5 hover:bg-white/10 text-[10px] font-mono text-stone-300 hover:text-white cursor-pointer transition-colors"
          >
            Reset
          </button>
        </div>

        <span className="hidden xl:inline text-[10px] font-mono text-stone-400 pl-2 border-l border-white/10 whitespace-nowrap">
          Lamp ({lampOn ? "On" : "Dim"}) · Screen ({laptopMode})
        </span>
      </div>

      {/* Mode 1: Tic-Tac-Toe vs Medium Human-Paced CPU (Exact Neon Cyan & Magenta Palette) */}
      <div
        id="ttt-modal"
        className="casino-modal"
        style={{ display: currentGame === "TTT" ? "block" : "none" }}
      >
        <h2>TIC-TAC-TOE VS CPU</h2>
        <div className="h-5 text-[11px] font-mono text-cyan-300 tracking-wide">
          {isCpuThinking ? "Opponent thinking..." : winStatus ? "" : "Your turn (X)"}
        </div>

        <div className="ttt-grid" id="ttt-board">
          {tttBoard.map((cellValue, idx) => (
            <button
              key={idx}
              type="button"
              disabled={Boolean(cellValue) || !activeGame || isCpuThinking}
              className={`ttt-cell ${cellValue ? cellValue.toLowerCase() : ""}`}
              data-index={idx}
              onClick={() => handleCellClick(idx)}
            >
              {cellValue}
            </button>
          ))}
        </div>

        <div
          id="win-status-banner"
          style={{ display: winStatus ? "block" : "none" }}
        >
          {winStatus}
        </div>

        <button
          type="button"
          onClick={closeAllModals}
          className="mt-3 text-[11px] font-mono text-stone-400 hover:text-white uppercase tracking-widest cursor-pointer underline"
        >
          Close Session
        </button>
      </div>

      {/* Mode 2: Multi-Level Maze Runner with Smooth Turnwise Cell Glide */}
      <div
        id="maze-modal"
        className="casino-modal"
        style={{ display: currentGame === "MAZE" ? "block" : "none" }}
      >
        <h2 style={{ color: "#ff007f", textShadow: "0 0 10px #ff007f" }}>
          MAZE RUNNER
        </h2>
        <div className="text-[11px] font-mono text-cyan-300 mb-1">
          LEVEL {activeMazeLevel.level} / {MAZE_LEVELS.length} · {activeMazeLevel.name}
        </div>

        <div
          id="maze-container"
          style={{ gridTemplateColumns: `repeat(${mazeDim}, 1fr)` }}
        >
          {activeMazeLevel.grid.map((row, r) =>
            row.map((cellVal, c) => {
              const isWall = cellVal === 1;
              const isGoal = cellVal === 2;
              return (
                <div
                  key={`${r}-${c}`}
                  className={`maze-cell ${isWall ? "maze-wall" : ""}`}
                >
                  {isGoal ? "🏆" : ""}
                </div>
              );
            })
          )}

          {/* Smooth Gliding Player Token */}
          <div
            aria-label="Player marker"
            className="pointer-events-none absolute top-0 left-0 flex items-center justify-center transition-transform duration-200 ease-out"
            style={{
              width: `calc((100% - ${(mazeDim - 1) * 6}px) / ${mazeDim})`,
              height: `calc((100% - ${(mazeDim - 1) * 6}px) / ${mazeDim})`,
              transform: `translate(calc(${playerPos.c} * (100% + 6px)), calc(${playerPos.r} * (100% + 6px)))`,
            }}
          >
            <span className="w-5 h-5 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399] border border-white/60" />
          </div>
        </div>

        {/* Mobile / Touch D-Pad Controls */}
        <div className="flex justify-center items-center gap-2 mt-2 select-none">
          <button
            type="button"
            onClick={() => moveMaze("left")}
            className="w-11 h-11 rounded bg-black/60 border border-pink-500/50 text-pink-400 font-bold active:bg-pink-600 active:text-white flex items-center justify-center cursor-pointer shadow-[0_0_10px_rgba(255,0,127,0.2)]"
            title="Move Left"
          >
            ◀
          </button>
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => moveMaze("up")}
              className="w-11 h-11 rounded bg-black/60 border border-pink-500/50 text-pink-400 font-bold active:bg-pink-600 active:text-white flex items-center justify-center cursor-pointer shadow-[0_0_10px_rgba(255,0,127,0.2)]"
              title="Move Up"
            >
              ▲
            </button>
            <button
              type="button"
              onClick={() => moveMaze("down")}
              className="w-11 h-11 rounded bg-black/60 border border-pink-500/50 text-pink-400 font-bold active:bg-pink-600 active:text-white flex items-center justify-center cursor-pointer shadow-[0_0_10px_rgba(255,0,127,0.2)]"
              title="Move Down"
            >
              ▼
            </button>
          </div>
          <button
            type="button"
            onClick={() => moveMaze("right")}
            className="w-11 h-11 rounded bg-black/60 border border-pink-500/50 text-pink-400 font-bold active:bg-pink-600 active:text-white flex items-center justify-center cursor-pointer shadow-[0_0_10px_rgba(255,0,127,0.2)]"
            title="Move Right"
          >
            ▶
          </button>
        </div>

        <div
          id="win-status-banner"
          style={{ display: winStatus ? "block" : "none" }}
        >
          {winStatus}
        </div>

        <button
          type="button"
          onClick={closeAllModals}
          className="mt-3 text-[11px] font-mono text-stone-400 hover:text-white uppercase tracking-widest cursor-pointer underline"
        >
          Close Session
        </button>
      </div>

      {/* Mode 3: Focus & Breathe On-Desk Overlay */}
      {currentGame === "FOCUS" && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/65 backdrop-blur-md p-4">
          <div className="w-full max-w-md rounded-3xl bg-[#0e121a]/95 border border-emerald-400/50 p-5 shadow-[0_24px_70px_rgba(0,0,0,0.85)] space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-emerald-300">
                  Mode 3 · Architectural Desk
                </div>
                <h3 className="text-base font-bold text-white">Focus &amp; Breathe</h3>
              </div>
              <button
                type="button"
                onClick={closeAllModals}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-stone-300 hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* Calm Breathing Ring + Quick Sprint Timer */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-black/40 border border-white/10 p-3.5 flex flex-col items-center justify-center gap-2">
                <div
                  className={`w-16 h-16 rounded-full border-2 border-emerald-400/70 flex items-center justify-center transition-transform duration-1000 ${
                    breathPhase === "Inhale"
                      ? "scale-110 bg-emerald-500/20"
                      : breathPhase === "Hold"
                      ? "scale-110 bg-emerald-400/15"
                      : "scale-90 bg-emerald-500/5"
                  }`}
                >
                  <span className="text-[11px] font-mono font-semibold text-emerald-200">
                    {breathPhase}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {(["4-4-4", "4-7-8"] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setBreathPattern(p)}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-mono cursor-pointer ${
                        breathPattern === p
                          ? "bg-emerald-400 text-black font-bold"
                          : "bg-white/5 text-stone-400"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-black/40 border border-white/10 p-3.5 flex flex-col items-center justify-between gap-2">
                <div className="text-2xl font-mono font-bold tabular-nums text-white">
                  {formatTimer(focusSecondsLeft)}
                </div>
                <div className="flex items-center gap-1">
                  {[15, 25, 45].map((min) => (
                    <button
                      key={min}
                      type="button"
                      onClick={() => {
                        setFocusRunning(false);
                        setFocusPresetMin(min);
                        setFocusSecondsLeft(min * 60);
                      }}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-mono cursor-pointer ${
                        focusPresetMin === min
                          ? "bg-amber-400 text-black font-bold"
                          : "bg-white/5 text-stone-400"
                      }`}
                    >
                      {min}m
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1.5 w-full">
                  <button
                    type="button"
                    onClick={() => setFocusRunning((r) => !r)}
                    className="flex-1 py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-semibold cursor-pointer"
                  >
                    {focusRunning ? "Pause" : "Start"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFocusRunning(false);
                      setFocusSecondsLeft(focusPresetMin * 60);
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-white/10 text-stone-200 text-xs cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </div>

            {/* Live Synced Desk Scratchpad */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono text-stone-400">
                <span>Desk Scratchpad (Synced)</span>
                <span>Auto-saved</span>
              </div>
              <textarea
                value={deskScratchpad}
                onChange={(e) => setDeskScratchpad(e.target.value)}
                rows={4}
                placeholder="Jot down a thought or focus intention..."
                className="w-full rounded-2xl bg-black/50 border border-white/10 focus:border-emerald-400/60 focus:outline-none p-3 text-xs text-stone-100 font-mono resize-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* Play Again / Next Level Post-Game Modal */}
      <div
        id="play-again-modal"
        style={{ display: showPlayAgain ? "block" : "none" }}
      >
        <h3 style={{ color: "#ffd700", fontFamily: "Orbitron, sans-serif", margin: 0 }}>
          {currentGame === "MAZE" && !mazeClearedAll ? "NEXT LEVEL?" : "PLAY AGAIN?"}
        </h3>
        <div className="modal-btn-group">
          <button type="button" className="casino-btn btn-yes" onClick={restartCurrentGame}>
            {currentGame === "MAZE" && !mazeClearedAll ? "Next Level" : "Yes, Continue"}
          </button>
          <button type="button" className="casino-btn btn-no" onClick={closeAllModals}>
            No, Leave
          </button>
        </div>
      </div>
    </div>
  );
};
