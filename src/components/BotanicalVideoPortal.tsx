import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { CloudRain, Leaf, Sparkles } from "lucide-react";

interface BotanicalVideoPortalProps {
  isNightMode: boolean;
  weatherState: "rain" | "autumn" | "spring";
  focusVeil: number; // 0 to 100 percentage
}

export default function BotanicalVideoPortal({
  isNightMode,
  weatherState,
  focusVeil,
}: BotanicalVideoPortalProps) {
  // YouTube Video IDs provided:
  // Daytime: https://www.youtube.com/watch?v=581pBC83wxs
  // Nighttime: https://www.youtube.com/watch?v=P-Y7hJ1AWY8
  const dayVideoId = "581pBC83wxs";
  const nightVideoId = "P-Y7hJ1AWY8";

  const activeVideoId = isNightMode ? nightVideoId : dayVideoId;

  // Render floating botanical/weather particles depending on active state
  const renderWeatherParticles = () => {
    switch (weatherState) {
      case "rain":
        return (
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
            {/* Glass panel lines */}
            <div className="absolute inset-0 grid grid-cols-3 border-x border-white/5 opacity-40" />
            
            {/* Sliding rain streams down the window */}
            {Array.from({ length: 10 }).map((_, idx) => (
              <motion.div
                key={`rain-stream-${idx}`}
                initial={{ y: -100, x: `${10 + idx * 9}%`, opacity: 0 }}
                animate={{
                  y: ["0%", "110%"],
                  opacity: [0, 0.4, 0.4, 0],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 2 + Math.random() * 2,
                  delay: idx * 0.3,
                  ease: "linear",
                }}
                className="absolute w-[1.5px] h-20 bg-gradient-to-b from-transparent via-cyan-200/40 to-transparent blur-[0.5px]"
              />
            ))}

            {/* Slower small droplets sliding down */}
            {Array.from({ length: 12 }).map((_, idx) => (
              <motion.div
                key={`rain-drop-${idx}`}
                initial={{ y: -50, x: `${5 + idx * 8}%`, scale: 0.8 }}
                animate={{
                  y: ["0%", "110%"],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 4 + Math.random() * 4,
                  delay: idx * 0.4,
                  ease: "easeIn",
                }}
                className="absolute w-1.5 h-1.5 rounded-full bg-cyan-100/30 blur-[0.2px]"
              />
            ))}
          </div>
        );

      case "autumn":
        return (
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
            {/* Drifting golden autumn leaves */}
            {Array.from({ length: 12 }).map((_, idx) => {
              const delay = idx * 0.6;
              const duration = 6 + Math.random() * 6;
              return (
                <motion.div
                  key={`leaf-${idx}`}
                  initial={{ 
                    y: -100, 
                    x: `${5 + Math.random() * 90}%`, 
                    rotate: 0, 
                    opacity: 0,
                    scale: 0.5 + Math.random() * 0.7 
                  }}
                  animate={{
                    y: ["0%", "110%"],
                    x: [null, `${10 + Math.random() * 80}%`],
                    rotate: [0, 180, 360],
                    opacity: [0, 0.7, 0.7, 0],
                  }}
                  transition={{
                    repeat: Infinity,
                    duration,
                    delay,
                    ease: "easeInOut",
                  }}
                  className="absolute text-amber-500/50 drop-shadow-[0_4px_6px_rgba(245,158,11,0.1)]"
                >
                  <Leaf className="h-4 w-4 fill-amber-500/20" />
                </motion.div>
              );
            })}
          </div>
        );

      case "spring":
        return (
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
            {/* God-rays/Sunbeams emanating from top right */}
            <div className="absolute top-0 right-0 w-[450px] h-[450px] bg-gradient-to-bl from-emerald-400/10 via-teal-300/2 to-transparent blur-3xl rounded-bl-full pointer-events-none mix-blend-screen" />
            
            {/* Floating flower pollen / sparkles */}
            {Array.from({ length: 15 }).map((_, idx) => (
              <motion.div
                key={`pollen-${idx}`}
                initial={{ 
                  y: "110%", 
                  x: `${10 + Math.random() * 80}%`, 
                  opacity: 0,
                  scale: 0.3 + Math.random() * 0.5
                }}
                animate={{
                  y: ["110%", "-10%"],
                  x: [null, `${10 + Math.random() * 80}%`],
                  opacity: [0, 0.6, 0.6, 0],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 8 + Math.random() * 7,
                  delay: idx * 0.5,
                  ease: "easeOut",
                }}
                className="absolute w-2 h-2 rounded-full bg-emerald-300/30 blur-[1px]"
              />
            ))}
          </div>
        );
      default:
        return null;
    }
  };

  // Tone grading depending on weather state
  const getToneGradingStyles = () => {
    switch (weatherState) {
      case "autumn":
        return "bg-gradient-to-b from-amber-600/15 via-orange-500/10 to-transparent mix-blend-color-burn saturate-[1.15]";
      case "spring":
        return "bg-gradient-to-b from-emerald-500/15 via-teal-500/10 to-transparent mix-blend-color-dodge saturate-[1.2] hue-rotate-[10deg]";
      case "rain":
      default:
        return "bg-gradient-to-b from-blue-900/10 via-cyan-950/5 to-transparent mix-blend-overlay";
    }
  };

  return (
    <div className="absolute inset-0 bg-stone-950 overflow-hidden select-none">
      {/* Dynamic Ambient Botanical Color Field Backdrop */}
      <div 
        className={`absolute inset-0 transition-all duration-1000 ${
          isNightMode 
            ? "bg-gradient-to-tr from-[#022c22] via-[#041113] to-[#0f172a]" 
            : "bg-gradient-to-tr from-[#064e3b] via-[#111827] to-[#14532d]"
        }`} 
      />

      {/* Tone Grading Layer */}
      <div className={`absolute inset-0 transition-all duration-1000 pointer-events-none z-10 ${getToneGradingStyles()}`} />

      {/* Ambient glass greenhouse shadows */}
      <div className="absolute inset-0 bg-black/25 pointer-events-none z-10" />

      {/* Weather Particles and effects */}
      <AnimatePresence mode="popLayout">
        {renderWeatherParticles()}
      </AnimatePresence>

      {/* Master Cognitive Veil / Focus Backdrop Blur */}
      <div 
        className="absolute inset-0 bg-black transition-all duration-700 pointer-events-none z-20"
        style={{
          backdropFilter: `blur(${(focusVeil / 100) * 20}px)`,
          opacity: 0.1 + (focusVeil / 100) * 0.65,
        }}
      />
    </div>
  );
}
