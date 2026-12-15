import React, { createContext, useContext, useState, useEffect, useRef } from "react";

export type ResonanceState = "HIGH_STRESS" | "NEUTRAL" | "DEEP_FLOW";

export interface ResonanceMetrics {
  cursorRhythm: "Erratic / Rapid" | "Fluid / Calm" | "Still / Gentle";
  cursorVelocityPxSec: number;
  typingCadence: "Rapid / Intense" | "Steady / Flowing" | "Deliberate / Quiet";
  typingSpeedMs: number;
  dwellTimeSec: number;
  navigationCount: number;
}

export interface BotConfig {
  temperature: number;
  maxTokens: number;
  promptStyle: string;
}

export interface ResonanceContextValue {
  resonanceState: ResonanceState;
  manualOverrideState: ResonanceState | null;
  metrics: ResonanceMetrics;
  botConfig: BotConfig;
  setManualOverrideState: (state: ResonanceState | null) => void;
  triggerSanctuaryPulse: (color?: string) => void;
  recordNavigation: () => void;
  isPulsing: boolean;
  pulseColor: string;
}

const ResonanceContext = createContext<ResonanceContextValue | null>(null);

const BOT_CONFIGS: Record<ResonanceState, BotConfig> = {
  HIGH_STRESS: {
    temperature: 0.5,
    maxTokens: 150,
    promptStyle: "Grounded, ultra-concise, soothing, empathetic, and calming. Keep sentences short and restorative to reduce cognitive strain.",
  },
  NEUTRAL: {
    temperature: 0.7,
    maxTokens: 300,
    promptStyle: "Supportive, balanced, clear, warm, and structured.",
  },
  DEEP_FLOW: {
    temperature: 0.85,
    maxTokens: 500,
    promptStyle: "Deep, reflective, philosophical, poetic, meditative, and intellectually enriching. Invite contemplation.",
  },
};

export const ResonanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [manualOverrideState, setManualOverrideState] = useState<ResonanceState | null>(null);
  const [autoResonanceState, setAutoResonanceState] = useState<ResonanceState>("NEUTRAL");
  
  const [metrics, setMetrics] = useState<ResonanceMetrics>({
    cursorRhythm: "Fluid / Calm",
    cursorVelocityPxSec: 150,
    typingCadence: "Steady / Flowing",
    typingSpeedMs: 220,
    dwellTimeSec: 0,
    navigationCount: 0,
  });

  const [isPulsing, setIsPulsing] = useState(false);
  const [pulseColor, setPulseColor] = useState("rgba(168, 85, 247, 0.25)");

  // Tracking refs
  const mouseSamplesRef = useRef<{ dist: number; time: number }[]>([]);
  const lastMousePosRef = useRef<{ x: number; y: number; time: number } | null>(null);
  
  const keyTimestampsRef = useRef<number[]>([]);
  const navigationTimestampsRef = useRef<number[]>([]);
  const dwellStartRef = useRef<number>(Date.now());

  // Active resonance state (manual override takes precedence)
  const resonanceState = manualOverrideState || autoResonanceState;
  const botConfig = BOT_CONFIGS[resonanceState];

  // 1. Mouse Velocity Tracking
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now();
      if (lastMousePosRef.current) {
        const dx = e.clientX - lastMousePosRef.current.x;
        const dy = e.clientY - lastMousePosRef.current.y;
        const dt = (now - lastMousePosRef.current.time) / 1000;

        if (dt > 0.01) {
          const dist = Math.sqrt(dx * dx + dy * dy);
          mouseSamplesRef.current.push({ dist, time: dt });
          if (mouseSamplesRef.current.length > 15) {
            mouseSamplesRef.current.shift();
          }
        }
      }
      lastMousePosRef.current = { x: e.clientX, y: e.clientY, time: now };
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // 2. Typing Cadence Tracking
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore modifier keys
      if (["Shift", "Control", "Alt", "Meta", "CapsLock", "Tab"].includes(e.key)) return;

      const now = Date.now();
      keyTimestampsRef.current.push(now);
      if (keyTimestampsRef.current.length > 15) {
        keyTimestampsRef.current.shift();
      }
    };

    window.addEventListener("keydown", handleKeyDown, { passive: true });
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // 3. Navigation Recording
  const recordNavigation = () => {
    const now = Date.now();
    navigationTimestampsRef.current.push(now);
    dwellStartRef.current = now;
  };

  // 4. Sanctuary Pulse Trigger
  const triggerSanctuaryPulse = (customColor?: string) => {
    const colorMap: Record<ResonanceState, string> = {
      HIGH_STRESS: "rgba(245, 158, 11, 0.35)",
      NEUTRAL: "rgba(6, 182, 212, 0.35)",
      DEEP_FLOW: "rgba(168, 85, 247, 0.45)",
    };
    setPulseColor(customColor || colorMap[resonanceState]);
    setIsPulsing(true);
    setTimeout(() => {
      setIsPulsing(false);
    }, 1500);
  };

  // 5. Periodic Metrics Analysis & Resonance State Mapper Loop
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();

      // Calculate Cursor Velocity
      let avgVel = 0;
      if (mouseSamplesRef.current.length > 0) {
        const totalDist = mouseSamplesRef.current.reduce((acc, s) => acc + s.dist, 0);
        const totalTime = mouseSamplesRef.current.reduce((acc, s) => acc + s.time, 0);
        avgVel = totalTime > 0 ? Math.round(totalDist / totalTime) : 0;
      }

      // Calculate Typing Speed (avg ms between keypresses)
      let avgTypingSpeed = 250;
      if (keyTimestampsRef.current.length > 2) {
        const diffs: number[] = [];
        for (let i = 1; i < keyTimestampsRef.current.length; i++) {
          diffs.push(keyTimestampsRef.current[i] - keyTimestampsRef.current[i - 1]);
        }
        avgTypingSpeed = Math.round(diffs.reduce((a, b) => a + b, 0) / diffs.length);
      }

      // Filter navigations in last 60 seconds
      navigationTimestampsRef.current = navigationTimestampsRef.current.filter((t) => now - t < 60000);
      const navCount = navigationTimestampsRef.current.length;

      // Calculate dwell time in seconds
      const dwellSec = Math.floor((now - dwellStartRef.current) / 1000);

      // Categorize Rhythm Labels
      const cursorRhythm =
        avgVel > 750 ? "Erratic / Rapid" : avgVel > 300 ? "Fluid / Calm" : "Still / Gentle";
      
      const typingCadence =
        avgTypingSpeed < 140 ? "Rapid / Intense" : avgTypingSpeed < 320 ? "Steady / Flowing" : "Deliberate / Quiet";

      setMetrics((prev) => {
        if (
          prev.cursorRhythm === cursorRhythm &&
          prev.typingCadence === typingCadence &&
          prev.navigationCount === navCount &&
          Math.abs(prev.cursorVelocityPxSec - avgVel) < 40 &&
          Math.abs(prev.dwellTimeSec - dwellSec) < 10
        ) {
          return prev;
        }
        return {
          cursorRhythm,
          cursorVelocityPxSec: avgVel,
          typingCadence,
          typingSpeedMs: avgTypingSpeed,
          dwellTimeSec: dwellSec,
          navigationCount: navCount,
        };
      });

      // Compute Auto State Score
      let stressScore = 0;
      let flowScore = 0;

      if (avgVel > 800) stressScore += 2;
      else if (avgVel < 300) flowScore += 2;

      if (avgTypingSpeed < 130) stressScore += 2;
      else if (avgTypingSpeed >= 180 && avgTypingSpeed <= 420) flowScore += 2;

      if (navCount >= 3) stressScore += 2;
      else if (navCount <= 1) flowScore += 1;

      if (dwellSec > 40) flowScore += 2;
      else if (dwellSec < 10) stressScore += 1;

      let computedState: ResonanceState = "NEUTRAL";
      if (stressScore >= 3 && stressScore > flowScore) {
        computedState = "HIGH_STRESS";
      } else if (flowScore >= 3 && flowScore > stressScore) {
        computedState = "DEEP_FLOW";
      }

      setAutoResonanceState((prev) => (prev === computedState ? prev : computedState));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // 6. CSS Root Variable & Attribute Morphing over 3-Second Transition
  useEffect(() => {
    const root = document.documentElement;

    const values = {
      HIGH_STRESS: {
        haloGlow: "rgba(245, 158, 11, 0.28)",
        glassBlur: "8px",
        borderAccent: "rgba(251, 191, 36, 0.35)",
        bgAura: "rgba(245, 158, 11, 0.12)",
      },
      NEUTRAL: {
        haloGlow: "rgba(6, 182, 212, 0.28)",
        glassBlur: "14px",
        borderAccent: "rgba(56, 189, 248, 0.38)",
        bgAura: "rgba(6, 182, 212, 0.18)",
      },
      DEEP_FLOW: {
        haloGlow: "rgba(168, 85, 247, 0.38)",
        glassBlur: "22px",
        borderAccent: "rgba(192, 132, 252, 0.55)",
        bgAura: "rgba(168, 85, 247, 0.28)",
      },
    }[resonanceState];

    root.style.setProperty("--halo-glow-color", values.haloGlow);
    root.style.setProperty("--glass-blur-amount", values.glassBlur);
    root.style.setProperty("--border-accent-glow", values.borderAccent);
    root.style.setProperty("--bg-aura-color", values.bgAura);
    root.setAttribute("data-resonance", resonanceState.toLowerCase());
  }, [resonanceState]);

  return (
    <ResonanceContext.Provider
      value={{
        resonanceState,
        manualOverrideState,
        metrics,
        botConfig,
        setManualOverrideState,
        triggerSanctuaryPulse,
        recordNavigation,
        isPulsing,
        pulseColor,
      }}
    >
      {children}

      {/* Global Shared Sanctuary Full-Screen Ambient Ripple Effect Overlay */}
      {isPulsing && (
        <div
          className="fixed inset-0 pointer-events-none z-[999] transition-opacity duration-1000 ease-out"
          style={{
            background: `radial-gradient(circle at 50% 50%, ${pulseColor} 0%, transparent 75%)`,
            animation: "sanctuaryPulseAnim 1.5s ease-out forwards",
          }}
        />
      )}
    </ResonanceContext.Provider>
  );
};

export const useResonance = () => {
  const context = useContext(ResonanceContext);
  if (!context) {
    throw new Error("useResonance must be used within a ResonanceProvider");
  }
  return context;
};
