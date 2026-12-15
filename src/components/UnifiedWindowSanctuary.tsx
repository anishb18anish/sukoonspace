import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Flower2, CloudRain } from "lucide-react";
import NatureGardenWindow from "./NatureGardenWindow";
import MidnightRainWindow from "./MidnightRainWindow";
import { soundEngine } from "../lib/soundEngine";
import { logActivity } from "../lib/activityTracker";

export type WindowViewMode = "garden" | "rain";

export interface UnifiedWindowSanctuaryProps {
  onExitSubspace: () => void;
  initialMode?: WindowViewMode;
  visitorName?: string;
}

export default function UnifiedWindowSanctuary({
  onExitSubspace,
  initialMode = "garden",
  visitorName,
}: UnifiedWindowSanctuaryProps) {
  const [activeMode, setActiveMode] = useState<WindowViewMode>(initialMode);

  useEffect(() => {
    setActiveMode(initialMode);
  }, [initialMode]);

  const handleSwitchMode = (mode: WindowViewMode) => {
    if (mode === activeMode) return;
    soundEngine.playMechanicalClick("soft");
    setActiveMode(mode);
    logActivity(
      "lofi",
      mode === "rain" ? "Rainy City Window" : "Nature Garden Window",
      mode === "rain" ? "Switched to Rainy City Window" : "Switched to Garden Window",
      { spaceName: "Study Space", subspaceId: "window" }
    );
  };

  // Desktop far-left sleek segmented toggle: Garden | Rainy City
  const desktopToggle = (
    <div
      role="tablist"
      aria-label="Window view mode"
      className="flex items-center gap-0.5 p-0.5 rounded-full bg-white/[0.06] border border-white/12 shadow-inner shrink-0"
    >
      <button
        type="button"
        role="tab"
        aria-selected={activeMode === "garden"}
        onClick={() => handleSwitchMode("garden")}
        className={`h-8 px-2.5 rounded-full text-[11px] font-medium flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
          activeMode === "garden"
            ? "bg-emerald-500/25 border border-emerald-400/50 text-emerald-100 font-semibold shadow-sm"
            : "border border-transparent text-stone-300 hover:text-white hover:bg-white/[0.06]"
        }`}
      >
        <Flower2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
        <span>Garden</span>
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={activeMode === "rain"}
        onClick={() => handleSwitchMode("rain")}
        className={`h-8 px-2.5 rounded-full text-[11px] font-medium flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
          activeMode === "rain"
            ? "bg-sky-500/25 border border-sky-400/50 text-sky-100 font-semibold shadow-sm"
            : "border border-transparent text-stone-300 hover:text-white hover:bg-white/[0.06]"
        }`}
      >
        <CloudRain className="w-3.5 h-3.5 text-sky-300 shrink-0" />
        <span>Rainy City</span>
      </button>
    </div>
  );

  // Mobile (< 768px) compact segmented toggle: Garden | City
  const mobileToggle = (
    <div
      role="tablist"
      aria-label="Window view mode"
      className="flex items-center gap-0.5 p-0.5 rounded-full bg-white/[0.06] border border-white/12 shrink-0"
    >
      <button
        type="button"
        role="tab"
        aria-selected={activeMode === "garden"}
        onClick={() => handleSwitchMode("garden")}
        className={`min-h-[38px] px-2.5 py-1 rounded-full text-[11px] font-medium flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
          activeMode === "garden"
            ? "bg-emerald-500/25 border border-emerald-400/50 text-emerald-100 font-semibold"
            : "border border-transparent text-stone-300"
        }`}
      >
        <Flower2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
        <span>Garden</span>
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={activeMode === "rain"}
        onClick={() => handleSwitchMode("rain")}
        className={`min-h-[38px] px-2.5 py-1 rounded-full text-[11px] font-medium flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
          activeMode === "rain"
            ? "bg-sky-500/25 border border-sky-400/50 text-sky-100 font-semibold"
            : "border border-transparent text-stone-300"
        }`}
      >
        <CloudRain className="w-3.5 h-3.5 text-sky-300 shrink-0" />
        <span>City</span>
      </button>
    </div>
  );

  return (
    <AnimatePresence mode="wait">
      {activeMode === "garden" ? (
        <motion.div
          key="unified-window-garden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
        >
          <NatureGardenWindow
            onExitSubspace={onExitSubspace}
            visitorName={visitorName}
            windowModeToggle={desktopToggle}
            mobileModeToggle={mobileToggle}
          />
        </motion.div>
      ) : (
        <motion.div
          key="unified-window-rain"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
        >
          <MidnightRainWindow
            onExitSubspace={onExitSubspace}
            visitorName={visitorName}
            windowModeToggle={desktopToggle}
            mobileModeToggle={mobileToggle}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
