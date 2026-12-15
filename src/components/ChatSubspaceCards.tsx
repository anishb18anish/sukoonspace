import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Coffee, MessageSquare, BookOpen, ArrowRight, Link as LinkIcon, X, Check, RotateCcw, Sparkles, PenTool, Orbit } from "lucide-react";
import { soundEngine } from "../lib/soundEngine";
import { COMPANIONS } from "../hooks/useAuraChat";

// Normalize common GIF service links (Giphy, Tenor, Imgur) to direct raw media URLs
export function normalizeGifUrl(url: string): string {
  if (!url) return "";
  const trimmed = url.trim();

  // Handle standard Giphy web links
  const giphyMatch = trimmed.match(/giphy\.com\/gifs\/(?:[a-zA-Z0-9_-]+-)?([a-zA-Z0-9]+)/i);
  if (giphyMatch && giphyMatch[1]) {
    const gifId = giphyMatch[1];
    return `https://i.giphy.com/${gifId}.gif`;
  }

  // Handle media.giphy.com or i.giphy.com links
  if (trimmed.includes("giphy.com") && !trimmed.endsWith(".gif") && !trimmed.endsWith(".webp") && !trimmed.endsWith(".mp4")) {
    const idMatch = trimmed.match(/\/([a-zA-Z0-9]+)(?:\/giphy)?(?:\?|$)/i);
    if (idMatch && idMatch[1]) {
      return `https://i.giphy.com/${idMatch[1]}.gif`;
    }
  }

  return trimmed;
}

export interface ChatSubspaceCardsProps {
  onSelectSubspace: (subspaceId: "yapping" | "aichat" | "sandart" | "sketch" | "orbit", companionId?: string) => void;
  className?: string;
  gifPreviews?: {
    yapping?: string | string[];
    hearth?: string | string[];
    sandart?: string | string[];
  };
}

interface CustomChatGifs {
  yapping: string[];
  hearth: string[];
  sandart: string[];
  sketch: string[];
  orbit: string[];
}

export const DEFAULT_CHAT_GIFS: CustomChatGifs = {
  // Cozy Yapping Lounge (Warm coffee glow, rain on glass, cozy fireside banter)
  yapping: [
    "https://i.giphy.com/3o6gbgDyAwVdCMi5Hi.gif", // Cozy rainy window
    "https://i.giphy.com/DoAhHAfGcfeco.gif",     // Warm fireplace coffee glow
    "https://i.giphy.com/l4EoNCHbUXeJGTAty.gif", // Peaceful green breeze
    "https://i.giphy.com/26Ff1vfLa1j6vz2zC.gif", // Japan scenic sunlit path
  ],
  // AI Companion Hearth (Gentle starry hearth, soft aurora, mindful solace)
  hearth: [
    "https://i.giphy.com/ISJUfQxGBPr7EBkdQg.gif", // Quiet winter garden lights
    "https://i.giphy.com/VDage88Sr6ERPUhCmv.gif", // Calming azure waters
    "https://i.giphy.com/kNESkdVa88HLO.gif",     // Mountain sunrise valley
    "https://i.giphy.com/fxe1ajQoTN0fe2EGPw.gif", // Alpine train & tranquil peaks
  ],
  // Library Reading & Sandart Nook (Zen garden rake, kinetic sand ripples, botanical quiet)
  sandart: [
    "https://i.giphy.com/mkYKGSh0rYnItfe16u.gif", // Glass canopy & lush greenhouse
    "https://i.giphy.com/Lk0251xdptH2uC3Nvl.gif", // Winter wonderland forest
    "https://i.giphy.com/2IbdMOnYrxoH075bi7.gif", // Frosted quiet mountain lodge
    "https://i.giphy.com/E1v4GJ5LkcPHa.gif",     // Soft falling snow drift
  ],
  // 5-Min Sketch Zone (Luminous cosmic aurora & quiet glow)
  sketch: [
    "https://i.giphy.com/ISJUfQxGBPr7EBkdQg.gif",
    "https://i.giphy.com/VDage88Sr6ERPUhCmv.gif",
  ],
  // Zero-Gravity Harmonic Orbit
  orbit: [],
};

const FALLBACK_STATIC: Record<"yapping" | "hearth" | "sandart" | "sketch" | "orbit", string> = {
  yapping: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80",
  hearth: "https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=1200&q=80",
  sandart: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
  sketch: "",
  orbit: "",
};

function parseGifArray(raw: unknown, defaultArray: string[]): string[] {
  if (Array.isArray(raw)) {
    const cleaned = raw.map((item) => normalizeGifUrl(String(item))).filter(Boolean);
    return cleaned.length > 0 ? cleaned : defaultArray;
  }
  if (typeof raw === "string" && raw.trim()) {
    const list = raw
      .split(/[\n,]+/)
      .map((s) => normalizeGifUrl(s))
      .filter(Boolean);
    return list.length > 0 ? list : defaultArray;
  }
  return defaultArray;
}

export default function ChatSubspaceCards({
  onSelectSubspace,
  className = "",
  gifPreviews = {},
}: ChatSubspaceCardsProps) {
  // Load custom pasted URLs from localStorage if present
  const [customGifs, setCustomGifs] = useState<CustomChatGifs>(() => {
    try {
      const saved = localStorage.getItem("sukoon_chat_subspace_multigifs");
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          yapping: parseGifArray(parsed.yapping, DEFAULT_CHAT_GIFS.yapping),
          hearth: parseGifArray(parsed.hearth, DEFAULT_CHAT_GIFS.hearth),
          sandart: parseGifArray(parsed.sandart, DEFAULT_CHAT_GIFS.sandart),
          sketch: parseGifArray(parsed.sketch, DEFAULT_CHAT_GIFS.sketch),
          orbit: DEFAULT_CHAT_GIFS.orbit,
        };
      }
    } catch (e) {}
    return {
      yapping: gifPreviews.yapping ? parseGifArray(gifPreviews.yapping, DEFAULT_CHAT_GIFS.yapping) : DEFAULT_CHAT_GIFS.yapping,
      hearth: gifPreviews.hearth ? parseGifArray(gifPreviews.hearth, DEFAULT_CHAT_GIFS.hearth) : DEFAULT_CHAT_GIFS.hearth,
      sandart: gifPreviews.sandart ? parseGifArray(gifPreviews.sandart, DEFAULT_CHAT_GIFS.sandart) : DEFAULT_CHAT_GIFS.sandart,
      sketch: DEFAULT_CHAT_GIFS.sketch,
      orbit: DEFAULT_CHAT_GIFS.orbit,
    };
  });

  // Track active GIF index for each card
  const [activeIndexes, setActiveIndexes] = useState<{
    yapping: number;
    hearth: number;
    sandart: number;
    sketch: number;
    orbit: number;
  }>({
    yapping: 0,
    hearth: 0,
    sandart: 0,
    sketch: 0,
    orbit: 0,
  });

  // Smooth crossfade timer every 6 seconds matching Reflecting space
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndexes((prev) => ({
        yapping: customGifs.yapping.length > 0 ? (prev.yapping + 1) % customGifs.yapping.length : 0,
        hearth: customGifs.hearth.length > 0 ? (prev.hearth + 1) % customGifs.hearth.length : 0,
        sandart: customGifs.sandart.length > 0 ? (prev.sandart + 1) % customGifs.sandart.length : 0,
        sketch: customGifs.sketch.length > 0 ? (prev.sketch + 1) % customGifs.sketch.length : 0,
        orbit: 0,
      }));
    }, 6000);

    return () => clearInterval(timer);
  }, [customGifs]);

  // Modal state for pasting / editing GIF URLs
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTextInputs, setModalTextInputs] = useState<{
    yapping: string;
    hearth: string;
    sandart: string;
  }>({
    yapping: customGifs.yapping.join("\n"),
    hearth: customGifs.hearth.join("\n"),
    sandart: customGifs.sandart.join("\n"),
  });
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleOpenModal = () => {
    soundEngine.playMechanicalClick("crisp");
    setModalTextInputs({
      yapping: customGifs.yapping.join("\n"),
      hearth: customGifs.hearth.join("\n"),
      sandart: customGifs.sandart.join("\n"),
    });
    setSavedSuccess(false);
    setModalOpen(true);
  };

  const handleSaveUrls = (e: React.FormEvent) => {
    e.preventDefault();
    soundEngine.playHaloChime();

    const updated: CustomChatGifs = {
      yapping: parseGifArray(modalTextInputs.yapping, DEFAULT_CHAT_GIFS.yapping),
      hearth: parseGifArray(modalTextInputs.hearth, DEFAULT_CHAT_GIFS.hearth),
      sandart: parseGifArray(modalTextInputs.sandart, DEFAULT_CHAT_GIFS.sandart),
      sketch: customGifs.sketch,
      orbit: customGifs.orbit,
    };

    setCustomGifs(updated);
    setActiveIndexes({ yapping: 0, hearth: 0, sandart: 0, sketch: 0, orbit: 0 });

    try {
      localStorage.setItem("sukoon_chat_subspace_multigifs", JSON.stringify(updated));
    } catch (err) {}

    setSavedSuccess(true);
    setTimeout(() => {
      setModalOpen(false);
      setSavedSuccess(false);
    }, 700);
  };

  const handleResetDefaults = () => {
    soundEngine.playMechanicalClick("drawer");
    setCustomGifs(DEFAULT_CHAT_GIFS);
    setModalTextInputs({
      yapping: DEFAULT_CHAT_GIFS.yapping.join("\n"),
      hearth: DEFAULT_CHAT_GIFS.hearth.join("\n"),
      sandart: DEFAULT_CHAT_GIFS.sandart.join("\n"),
    });
    setActiveIndexes({ yapping: 0, hearth: 0, sandart: 0, sketch: 0, orbit: 0 });
    try {
      localStorage.removeItem("sukoon_chat_subspace_multigifs");
    } catch (err) {}
  };

  // Subspace cards definition matching ReflectingSubspaceCards exact aesthetics
  const subspaces = [
    {
      id: "yapping" as const,
      name: "Cozy Yapping Lounge",
      tag: "CASUAL CHATTER • 432 HZ",
      description: "Low-pressure conversation corner. Playful topic sparks, stream of consciousness, and cozy tea vibes.",
      icon: Coffee,
      glowColor: "hover:border-amber-400/60 hover:shadow-[0_12px_40px_rgba(245,158,11,0.25)]",
      accentBg: "from-amber-950/40 via-yellow-900/20 to-black/80",
      accentIconColor: "text-amber-400",
      badgeColor: "bg-amber-500/10 text-amber-300 border-amber-500/20",
      indicatorColor: "bg-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.9)]",
      gifs: customGifs.yapping,
      currentIndex: activeIndexes.yapping,
      onSelectIndex: (idx: number) => {
        soundEngine.playMechanicalClick("soft");
        setActiveIndexes((prev) => ({ ...prev, yapping: idx }));
      },
      fallbackImg: FALLBACK_STATIC.yapping,
      buttonText: "Enter Lounge",
    },
    {
      id: "aichat" as const,
      name: "AI Companion Hearth",
      tag: "AI SANCTUARY • 528 HZ",
      description: "Empathetic, responsive cabins for deep listening, clarity, and emotional calibration with 5 AI personas.",
      icon: MessageSquare,
      glowColor: "hover:border-pink-400/60 hover:shadow-[0_12px_40px_rgba(244,114,182,0.25)]",
      accentBg: "from-pink-950/40 via-rose-900/20 to-black/80",
      accentIconColor: "text-[#ffade0]",
      badgeColor: "bg-pink-500/10 text-[#ffade0] border-pink-500/20",
      indicatorColor: "bg-pink-400 shadow-[0_0_10px_rgba(244,114,182,0.9)]",
      gifs: customGifs.hearth,
      currentIndex: activeIndexes.hearth,
      onSelectIndex: (idx: number) => {
        soundEngine.playMechanicalClick("soft");
        setActiveIndexes((prev) => ({ ...prev, hearth: idx }));
      },
      fallbackImg: FALLBACK_STATIC.hearth,
      buttonText: "Enter Hearth",
      hasCompanionSelector: true,
    },
    {
      id: "sandart" as const,
      name: "Library & Sandart Nook",
      tag: "ZEN FOCUS • 396 HZ",
      description: "Interactive particle sand canvas with tactile rake physics, soothing ASMR friction, and quiet reading.",
      icon: BookOpen,
      glowColor: "hover:border-emerald-400/60 hover:shadow-[0_12px_40px_rgba(52,211,153,0.25)]",
      accentBg: "from-emerald-950/40 via-teal-900/20 to-black/80",
      accentIconColor: "text-emerald-400",
      badgeColor: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
      indicatorColor: "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]",
      gifs: customGifs.sandart,
      currentIndex: activeIndexes.sandart,
      onSelectIndex: (idx: number) => {
        soundEngine.playMechanicalClick("soft");
        setActiveIndexes((prev) => ({ ...prev, sandart: idx }));
      },
      fallbackImg: FALLBACK_STATIC.sandart,
      buttonText: "Enter Nook",
    },
    {
      id: "sketch" as const,
      name: "5-Minute Sketch Zone",
      tag: "LUMINOUS CANVAS • 5 MIN",
      description: "Ephemeral luminous canvas for zero-pressure doodling.",
      icon: PenTool,
      glowColor: "hover:border-cyan-400/60 hover:shadow-[0_12px_40px_rgba(34,211,238,0.25)]",
      accentBg: "from-[#07090E]/90 via-cyan-950/35 to-amber-950/30",
      accentIconColor: "text-cyan-300",
      badgeColor: "bg-cyan-500/10 text-cyan-300 border-cyan-500/25",
      indicatorColor: "bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.9)]",
      gifs: customGifs.sketch,
      currentIndex: activeIndexes.sketch,
      onSelectIndex: (idx: number) => {
        soundEngine.playMechanicalClick("soft");
        setActiveIndexes((prev) => ({ ...prev, sketch: idx }));
      },
      fallbackImg: FALLBACK_STATIC.sketch,
      buttonText: "Enter Sketch",
    },
    {
      id: "orbit" as const,
      name: "Zero-Gravity Harmonic Orbit",
      tag: "COSMIC SANCTUARY • 432 HZ",
      description: "Launch crystal orbs into slow 432Hz deep-space harmonies",
      icon: Orbit,
      glowColor: "hover:border-indigo-400/60 hover:shadow-[0_12px_40px_rgba(99,102,241,0.28)]",
      accentBg: "from-[#04060A]/95 via-indigo-950/35 to-cyan-950/25",
      accentIconColor: "text-cyan-300",
      badgeColor: "bg-indigo-500/15 text-cyan-200 border-cyan-400/25",
      indicatorColor: "bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.9)]",
      gifs: customGifs.orbit,
      currentIndex: activeIndexes.orbit,
      onSelectIndex: () => {},
      fallbackImg: FALLBACK_STATIC.orbit,
      buttonText: "Enter Orbit",
    },
  ];

  return (
    <div className={`w-full max-w-7xl mx-auto flex flex-col items-center select-none ${className}`}>
      {/* Top Header Bar with Custom GIF Link Trigger matching Reflecting HUD */}
      <div className="flex items-center justify-between w-full mb-4 px-1">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-pulse shadow-[0_0_8px_rgba(244,114,182,0.8)]" />
          <span className="text-[10px] font-mono tracking-[0.3em] uppercase text-stone-400">
            SELECT CHAT SUBSPACE
          </span>
        </div>

        {/* Edit GIF Links Action Button */}
        <button
          onClick={handleOpenModal}
          className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 hover:border-pink-400/40 text-[10px] font-mono uppercase tracking-wider text-stone-300 hover:text-[#ffade0] transition-all cursor-pointer backdrop-blur-xl"
        >
          <LinkIcon className="w-3 h-3 text-[#ffade0]" />
          <span>Manage GIF Loops</span>
        </button>
      </div>

      {/* 5 Responsive Subspace Cards: Responsive Vertical Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 w-full px-4 md:px-8 pb-24 md:pb-8" style={{ touchAction: "pan-y" }}>
        {subspaces.map((sub) => {
          const IconComponent = sub.icon;
          const currentGif = sub.gifs[sub.currentIndex] || sub.fallbackImg;

          return (
            <motion.div
              key={sub.id}
              whileHover={{ y: -6 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
              className={`group relative h-[210px] sm:h-[360px] lg:h-[420px] rounded-[28px] overflow-hidden border border-white/10 bg-[#0B0E17]/88 md:bg-transparent md:backdrop-blur-2xl transition-all duration-300 shadow-2xl flex flex-col justify-between p-5 sm:p-6 cursor-pointer ${sub.glowColor}`}
              onClick={() => {
                soundEngine.playMechanicalClick("crisp");
                onSelectSubspace(sub.id);
              }}
            >
              {/* Live Preview Container (Accommodates Animated GIFs with Crossfade Loop) */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none bg-[#07090E]">
                {sub.id === "sketch" && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      background:
                        "radial-gradient(circle at 30% 30%, rgba(34,211,238,0.22), transparent 55%), radial-gradient(circle at 75% 70%, rgba(245,158,11,0.18), transparent 55%)",
                    }}
                  />
                )}
                {sub.id === "orbit" && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-[#04060A]"
                    style={{
                      background:
                        "radial-gradient(circle at 50% 42%, rgba(251,191,36,0.24) 0%, rgba(34,211,238,0.16) 28%, rgba(99,102,241,0.14) 54%, #04060A 85%)",
                    }}
                  >
                    <div className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 rounded-full border border-dashed border-cyan-300/25" />
                    <div className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border border-dashed border-amber-300/30" />
                    <div className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-amber-100 shadow-[0_0_24px_rgba(253,224,71,0.9)]" />
                  </div>
                )}
                {currentGif && (
                  <AnimatePresence mode="popLayout">
                    <motion.img
                      key={currentGif}
                      src={currentGif}
                      alt={sub.name}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.55 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.8, ease: "easeInOut" }}
                      onError={(e) => {
                        const img = e.target as HTMLImageElement;
                        if (sub.fallbackImg) {
                          img.src = sub.fallbackImg;
                        } else {
                          img.style.display = "none";
                        }
                      }}
                      className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 group-hover:opacity-75 transition-transform duration-700 ease-out"
                    />
                  </AnimatePresence>
                )}

                {/* Frosted Atmospheric Contrast Overlay */}
                <div
                  className={`absolute inset-0 bg-gradient-to-t ${sub.accentBg} md:backdrop-blur-[1px] opacity-85 group-hover:opacity-75 transition-opacity`}
                />
              </div>

              {/* Top Tag & Tone Icon */}
              <div className="relative z-10 flex items-center justify-between w-full">
                <span
                  className={`text-[9px] font-mono tracking-[0.2em] uppercase px-3 py-1 rounded-full border md:backdrop-blur-xl ${sub.badgeColor}`}
                >
                  {sub.tag}
                </span>

                {/* Subspace Icon */}
                <div className="w-8 h-8 rounded-full bg-black/75 md:bg-black/60 border border-white/10 md:backdrop-blur-xl flex items-center justify-center">
                  <IconComponent className={`w-4 h-4 ${sub.accentIconColor}`} />
                </div>
              </div>

              {/* Bottom Card Content */}
              <div className="relative z-10 space-y-3 sm:space-y-4">
                {/* Visual Progress Indicator Dots for Multi-GIF Looping */}
                {sub.gifs.length > 1 && (
                  <div
                    className="flex items-center gap-1.5 py-1 px-2 rounded-full bg-black/50 border border-white/10 backdrop-blur-md w-fit"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {sub.gifs.map((_, dotIdx) => {
                      const isActive = dotIdx === sub.currentIndex;
                      return (
                        <button
                          key={dotIdx}
                          type="button"
                          onClick={() => sub.onSelectIndex(dotIdx)}
                          title={`Switch to GIF ${dotIdx + 1}`}
                          className={`transition-all duration-300 rounded-full cursor-pointer ${
                            isActive
                              ? `w-4 h-1.5 ${sub.indicatorColor}`
                              : "w-1.5 h-1.5 bg-white/30 hover:bg-white/60"
                          }`}
                        />
                      );
                    })}
                  </div>
                )}

                <div>
                  <h3 className="font-sans font-black text-lg xl:text-xl text-white tracking-wider uppercase group-hover:text-amber-100 transition-colors drop-shadow-sm">
                    {sub.name}
                  </h3>
                  <p className="text-xs text-stone-300 mt-1.5 line-clamp-2 leading-relaxed font-light">
                    {sub.description}
                  </p>
                </div>

                {/* Quick Companion Selector for AI Companion Hearth */}
                {sub.hasCompanionSelector && (
                  <div
                    className="flex items-center gap-1.5 overflow-x-auto py-0.5 no-scrollbar"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {COMPANIONS.map((bot) => (
                      <button
                        key={bot.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          soundEngine.playMechanicalClick("crisp");
                          onSelectSubspace("aichat", bot.id);
                        }}
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-full border border-white/10 ${bot.avatarBg} text-white/90 hover:border-pink-400 hover:scale-105 active:scale-95 transition-all whitespace-nowrap`}
                        title={`Chat directly with ${bot.name} (${bot.role})`}
                      >
                        {bot.name}
                      </button>
                    ))}
                  </div>
                )}

                {/* Minimalist 3D Glass Pill Enter Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    soundEngine.playMechanicalClick("crisp");
                    onSelectSubspace(sub.id);
                  }}
                  className="w-full py-3 px-5 rounded-full bg-white/15 md:bg-white/10 hover:bg-white/20 border border-white/15 hover:border-pink-400/40 md:backdrop-blur-2xl text-white font-semibold text-xs tracking-widest uppercase transition-all duration-300 active:scale-95 flex items-center justify-center gap-2 group-hover:shadow-[0_0_20px_rgba(255,173,224,0.15)] cursor-pointer"
                >
                  <span>{sub.buttonText}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-stone-300 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* MODAL: Paste / Manage Direct Web Links for Multi-GIF Loops                */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className="relative w-full max-w-lg bg-[#0c0e14] border border-pink-400/40 rounded-3xl p-6 shadow-[0_0_50px_rgba(244,114,182,0.25)] z-10 space-y-4 max-h-[90vh] overflow-y-auto"
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-pink-400" />
                  <h3 className="font-sans font-black text-base uppercase text-white tracking-wider">
                    Manage Chat Subspace GIF Loops
                  </h3>
                </div>
                <button
                  onClick={() => setModalOpen(false)}
                  className="p-1 rounded-full text-stone-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs text-stone-300 leading-relaxed">
                Paste one or multiple GIF links (separated by line breaks or commas) per subspace. The cards will loop through each GIF seamlessly with a 6-second crossfade.
              </p>

              <form onSubmit={handleSaveUrls} className="space-y-4">
                {/* Cozy Yapping Lounge URLs */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-mono text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Coffee className="w-3.5 h-3.5" />
                      Cozy Yapping Lounge GIF Links ({customGifs.yapping.length})
                    </label>
                  </div>
                  <textarea
                    rows={3}
                    placeholder="Paste Giphy or direct .gif URLs (one per line)..."
                    value={modalTextInputs.yapping}
                    onChange={(e) => setModalTextInputs({ ...modalTextInputs, yapping: e.target.value })}
                    className="w-full bg-black/50 border border-white/10 focus:border-amber-400 rounded-xl p-3 text-xs text-white font-mono outline-none resize-none"
                  />
                </div>

                {/* AI Companion Hearth URLs */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-mono text-pink-300 uppercase tracking-wider flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5" />
                      AI Companion Hearth GIF Links ({customGifs.hearth.length})
                    </label>
                  </div>
                  <textarea
                    rows={3}
                    placeholder="Paste Giphy or direct .gif URLs (one per line)..."
                    value={modalTextInputs.hearth}
                    onChange={(e) => setModalTextInputs({ ...modalTextInputs, hearth: e.target.value })}
                    className="w-full bg-black/50 border border-white/10 focus:border-pink-400 rounded-xl p-3 text-xs text-white font-mono outline-none resize-none"
                  />
                </div>

                {/* Library & Sandart Nook URLs */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-mono text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" />
                      Library & Sandart Nook GIF Links ({customGifs.sandart.length})
                    </label>
                  </div>
                  <textarea
                    rows={3}
                    placeholder="Paste Giphy or direct .gif URLs (one per line)..."
                    value={modalTextInputs.sandart}
                    onChange={(e) => setModalTextInputs({ ...modalTextInputs, sandart: e.target.value })}
                    className="w-full bg-black/50 border border-white/10 focus:border-emerald-400 rounded-xl p-3 text-xs text-white font-mono outline-none resize-none"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={handleResetDefaults}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-[10px] font-mono uppercase text-stone-400 hover:text-white bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Curated Defaults</span>
                  </button>

                  <button
                    type="submit"
                    className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-pink-400 to-rose-400 text-black font-bold text-xs uppercase tracking-widest hover:opacity-90 active:scale-95 transition-all cursor-pointer shadow-lg"
                  >
                    {savedSuccess ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Applied Loops!</span>
                      </>
                    ) : (
                      <span>Save & Apply Loops</span>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
