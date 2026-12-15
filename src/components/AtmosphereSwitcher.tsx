import React from "react";

interface AtmosphereSwitcherProps {
  isNightMode: boolean;
  focusVeil: number; // 0 to 100 percentage
}

export default function AtmosphereSwitcher({ isNightMode, focusVeil }: AtmosphereSwitcherProps) {
  return (
    <div className="relative w-full h-full overflow-hidden pointer-events-none rounded-2xl">
      {/* Rich ambient theme gradient */}
      <div 
        className={`absolute inset-0 transition-all duration-1000 ${
          isNightMode 
            ? "bg-gradient-to-tr from-[#020617] via-[#0f172a] to-[#1e1b4b]" 
            : "bg-gradient-to-tr from-[#0f172a] via-[#1e293b] to-[#451a03]"
        }`} 
      />

      {/* Cozy warming fireplace pulse reflection on the background glass */}
      <div className="absolute inset-0 bg-radial-gradient opacity-30 mix-blend-screen pointer-events-none" />

      {/* Focus Veil / Cinematic overlay to darken backdrop or focus attention */}
      <div 
        className="absolute inset-0 bg-black transition-opacity duration-700 pointer-events-none"
        style={{
          opacity: 0.15 + (focusVeil / 100) * 0.7
        }}
      />
    </div>
  );
}
