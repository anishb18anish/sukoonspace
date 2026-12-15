import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { TreePine, Leaf, Snowflake, Moon, Fish, ArrowRight, Link as LinkIcon, X, Check, RotateCcw, Sparkles, ChevronLeft, ChevronRight } from "lucide-react";
import { soundEngine } from "../lib/soundEngine";

// Automatically normalize common GIF service links (Giphy, Tenor, Imgur) to direct raw media URLs
export function normalizeGifUrl(url: string): string {
  if (!url) return "";
  const trimmed = url.trim();

  // Handle standard Giphy web links like:
  // https://giphy.com/gifs/travel-europe-switzerland-fxe1ajQoTN0fe2EGPw
  // or https://giphy.com/gifs/fxe1ajQoTN0fe2EGPw
  const giphyMatch = trimmed.match(/giphy\.com\/gifs\/(?:[a-zA-Z0-9_-]+-)?([a-zA-Z0-9]+)/i);
  if (giphyMatch && giphyMatch[1]) {
    const gifId = giphyMatch[1];
    return `https://i.giphy.com/${gifId}.gif`;
  }

  // Handle media.giphy.com or i.giphy.com links that might be missing extension
  if (trimmed.includes("giphy.com") && !trimmed.endsWith(".gif") && !trimmed.endsWith(".webp") && !trimmed.endsWith(".mp4")) {
    const idMatch = trimmed.match(/\/([a-zA-Z0-9]+)(?:\/giphy)?(?:\?|$)/i);
    if (idMatch && idMatch[1]) {
      return `https://i.giphy.com/${idMatch[1]}.gif`;
    }
  }

  // Handle Tenor direct links or raw image links
  return trimmed;
}

export interface ReflectingSubspaceCardsProps {
  onSelectSubspace: (subspaceId: "relax" | "greenhouse" | "snow" | "lantern" | "aquarium") => void;
  className?: string;
  gifPreviews?: {
    nature?: string | string[];
    greenhouse?: string | string[];
    snow?: string | string[];
  };
}

interface CustomGifState {
  nature: string[];
  greenhouse: string[];
  snow: string[];
}

export const DEFAULT_SUBSPACES_GIFS: CustomGifState = {
  // Nature Sanctuary (5 Giphy links)
  nature: [
    "https://i.giphy.com/fxe1ajQoTN0fe2EGPw.gif", // Switzerland alpine train & peaks
    "https://i.giphy.com/VDage88Sr6ERPUhCmv.gif", // Interlaken Thun azure waters
    "https://i.giphy.com/l4EoNCHbUXeJGTAty.gif", // Japan Suzuka verdant breeze
    "https://i.giphy.com/kNESkdVa88HLO.gif",     // Switzerland Wengen valley mountains
    "https://i.giphy.com/26Ff1vfLa1j6vz2zC.gif", // Japan scenic green path
  ],
  // The Greenhouse (1 Giphy link)
  greenhouse: [
    "https://i.giphy.com/mkYKGSh0rYnItfe16u.gif", // Greenhouse drone canopy & lush farming
  ],
  // Alpine Snow Cabin (6 Giphy links)
  snow: [
    "https://i.giphy.com/Lk0251xdptH2uC3Nvl.gif", // Winter wonderland snowy forest
    "https://i.giphy.com/E1v4GJ5LkcPHa.gif",     // Heavy falling snow drift
    "https://i.giphy.com/3o6gbgDyAwVdCMi5Hi.gif", // Warm cozy window looking out into blizzard
    "https://i.giphy.com/ISJUfQxGBPr7EBkdQg.gif", // Winter snow garden
    "https://i.giphy.com/2IbdMOnYrxoH075bi7.gif", // Peaceful snowfall & frosted lodge
    "https://i.giphy.com/DoAhHAfGcfeco.gif",     // Cozy fireplace mountain snow
  ],
};

const FALLBACK_STATIC: Record<"nature" | "greenhouse" | "snow", string> = {
  nature: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80",
  greenhouse: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=1200&q=80",
  snow: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80",
};

// Safe helper to convert stored strings or arrays into string[]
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

export default function ReflectingSubspaceCards({
  onSelectSubspace,
  className = "",
  gifPreviews = {},
}: ReflectingSubspaceCardsProps) {
  // Load custom pasted URLs from localStorage if present
  const [customGifs, setCustomGifs] = useState<CustomGifState>(() => {
    try {
      const saved = localStorage.getItem("sukoon_subspace_multigifs");
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          nature: parseGifArray(parsed.nature, DEFAULT_SUBSPACES_GIFS.nature),
          greenhouse: parseGifArray(parsed.greenhouse, DEFAULT_SUBSPACES_GIFS.greenhouse),
          snow: parseGifArray(parsed.snow, DEFAULT_SUBSPACES_GIFS.snow),
        };
      }
    } catch (e) {}
    return {
      nature: gifPreviews.nature ? parseGifArray(gifPreviews.nature, DEFAULT_SUBSPACES_GIFS.nature) : DEFAULT_SUBSPACES_GIFS.nature,
      greenhouse: gifPreviews.greenhouse ? parseGifArray(gifPreviews.greenhouse, DEFAULT_SUBSPACES_GIFS.greenhouse) : DEFAULT_SUBSPACES_GIFS.greenhouse,
      snow: gifPreviews.snow ? parseGifArray(gifPreviews.snow, DEFAULT_SUBSPACES_GIFS.snow) : DEFAULT_SUBSPACES_GIFS.snow,
    };
  });

  // Track active GIF index for each card
  const [activeIndexes, setActiveIndexes] = useState<{
    nature: number;
    greenhouse: number;
    snow: number;
  }>({
    nature: 0,
    greenhouse: 0,
    snow: 0,
  });

  // Smooth crossfade timer every 6 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndexes((prev) => ({
        nature: customGifs.nature.length > 0 ? (prev.nature + 1) % customGifs.nature.length : 0,
        greenhouse: customGifs.greenhouse.length > 0 ? (prev.greenhouse + 1) % customGifs.greenhouse.length : 0,
        snow: customGifs.snow.length > 0 ? (prev.snow + 1) % customGifs.snow.length : 0,
      }));
    }, 6000);

    return () => clearInterval(timer);
  }, [customGifs]);

  // Modal state for pasting / editing GIF URLs
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTextInputs, setModalTextInputs] = useState<{
    nature: string;
    greenhouse: string;
    snow: string;
  }>({
    nature: customGifs.nature.join("\n"),
    greenhouse: customGifs.greenhouse.join("\n"),
    snow: customGifs.snow.join("\n"),
  });
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Mobile carousel swipe snap tracking
  const carouselRef = useRef<HTMLDivElement>(null);
  const [activeMobileIdx, setActiveMobileIdx] = useState(0);

  const handleCarouselScroll = () => {
    if (!carouselRef.current) return;
    const { scrollLeft, clientWidth } = carouselRef.current;
    if (clientWidth > 0) {
      const idx = Math.round(scrollLeft / (clientWidth * 0.85));
      setActiveMobileIdx(Math.max(0, Math.min(4, idx)));
    }
  };

  const scrollToMobileCard = (index: number) => {
    soundEngine.playMechanicalClick("soft");
    setActiveMobileIdx(index);
    if (!carouselRef.current) return;
    const cardWidth = carouselRef.current.clientWidth * 0.85;
    carouselRef.current.scrollTo({
      left: index * cardWidth,
      behavior: "smooth",
    });
  };

  const handleOpenModal = () => {
    soundEngine.playMechanicalClick("crisp");
    setModalTextInputs({
      nature: customGifs.nature.join("\n"),
      greenhouse: customGifs.greenhouse.join("\n"),
      snow: customGifs.snow.join("\n"),
    });
    setSavedSuccess(false);
    setModalOpen(true);
  };

  const handleSaveUrls = (e: React.FormEvent) => {
    e.preventDefault();
    soundEngine.playHaloChime();

    const updated: CustomGifState = {
      nature: parseGifArray(modalTextInputs.nature, DEFAULT_SUBSPACES_GIFS.nature),
      greenhouse: parseGifArray(modalTextInputs.greenhouse, DEFAULT_SUBSPACES_GIFS.greenhouse),
      snow: parseGifArray(modalTextInputs.snow, DEFAULT_SUBSPACES_GIFS.snow),
    };

    setCustomGifs(updated);
    setActiveIndexes({ nature: 0, greenhouse: 0, snow: 0 });

    try {
      localStorage.setItem("sukoon_subspace_multigifs", JSON.stringify(updated));
    } catch (err) {}

    setSavedSuccess(true);
    setTimeout(() => {
      setModalOpen(false);
      setSavedSuccess(false);
    }, 700);
  };

  const handleResetDefaults = () => {
    soundEngine.playMechanicalClick("drawer");
    setCustomGifs(DEFAULT_SUBSPACES_GIFS);
    setModalTextInputs({
      nature: DEFAULT_SUBSPACES_GIFS.nature.join("\n"),
      greenhouse: DEFAULT_SUBSPACES_GIFS.greenhouse.join("\n"),
      snow: DEFAULT_SUBSPACES_GIFS.snow.join("\n"),
    });
    setActiveIndexes({ nature: 0, greenhouse: 0, snow: 0 });
    try {
      localStorage.removeItem("sukoon_subspace_multigifs");
    } catch (err) {}
  };

  const subspaces = [
    {
      id: "relax" as const,
      name: "Nature Sanctuary",
      tag: "DEEP FOREST • 432 HZ",
      description: "Sunlit pine forest clearing with a tranquil stream and cedar mountain winds.",
      icon: TreePine,
      glowColor: "hover:border-cyan-400/60 hover:shadow-[0_12px_40px_rgba(6,182,212,0.25)]",
      accentBg: "from-cyan-950/40 via-teal-900/20 to-black/80",
      accentIconColor: "text-cyan-300",
      badgeColor: "bg-cyan-500/10 text-cyan-300 border-cyan-500/20",
      indicatorColor: "bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.9)]",
      gifs: customGifs.nature,
      currentIndex: activeIndexes.nature,
      onSelectIndex: (idx: number) => {
        soundEngine.playMechanicalClick("soft");
        setActiveIndexes((prev) => ({ ...prev, nature: idx }));
      },
      fallbackImg: FALLBACK_STATIC.nature,
    },
    {
      id: "greenhouse" as const,
      name: "The Greenhouse",
      tag: "BOTANICAL HEAL • 528 HZ",
      description: "Glass atrium filled with lush exotic flora, gentle humidity, and whispering leaves.",
      icon: Leaf,
      glowColor: "hover:border-emerald-400/60 hover:shadow-[0_12px_40px_rgba(52,211,153,0.25)]",
      accentBg: "from-emerald-950/40 via-green-900/20 to-black/80",
      accentIconColor: "text-emerald-400",
      badgeColor: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
      indicatorColor: "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]",
      gifs: customGifs.greenhouse,
      currentIndex: activeIndexes.greenhouse,
      onSelectIndex: (idx: number) => {
        soundEngine.playMechanicalClick("soft");
        setActiveIndexes((prev) => ({ ...prev, greenhouse: idx }));
      },
      fallbackImg: FALLBACK_STATIC.greenhouse,
    },
    {
      id: "snow" as const,
      name: "Alpine Snow Cabin",
      tag: "BLIZZARD HAVEN • 417 HZ",
      description: "Warm timber lodge enveloped by heavy snowfall, crackling logs, and winter stillness.",
      icon: Snowflake,
      glowColor: "hover:border-blue-400/60 hover:shadow-[0_12px_40px_rgba(96,165,250,0.25)]",
      accentBg: "from-blue-950/40 via-indigo-900/20 to-black/80",
      accentIconColor: "text-blue-300",
      badgeColor: "bg-blue-500/10 text-blue-300 border-blue-500/20",
      indicatorColor: "bg-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.9)]",
      gifs: customGifs.snow,
      currentIndex: activeIndexes.snow,
      onSelectIndex: (idx: number) => {
        soundEngine.playMechanicalClick("soft");
        setActiveIndexes((prev) => ({ ...prev, snow: idx }));
      },
      fallbackImg: FALLBACK_STATIC.snow,
    },
    {
      id: "lantern" as const,
      name: "Somatic Lantern Drift",
      tag: "MOONLIT RELEASE • 4-7-8",
      description: "Release heavy thoughts into a moonlit sky with soothing AI whispers.",
      icon: Moon,
      glowColor: "hover:border-amber-400/60 hover:shadow-[0_12px_40px_rgba(245,158,11,0.28)]",
      accentBg: "from-indigo-950/60 via-[#0b1024]/55 to-black/85",
      accentIconColor: "text-amber-300",
      badgeColor: "bg-amber-500/15 text-amber-200 border-amber-400/30",
      indicatorColor: "bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.9)]",
      gifs: [] as string[],
      currentIndex: 0,
      onSelectIndex: () => {},
      fallbackImg: "",
      isLanternScene: true,
    },
    {
      id: "aquarium" as const,
      name: "Grand Aquascape Hall",
      tag: "MOSS & KOI • 60FPS",
      description: "Gaze into a lush moss-carpeted aquascape with breathing koi & gentle ripples",
      icon: Fish,
      glowColor: "hover:border-emerald-400/60 hover:shadow-[0_12px_40px_rgba(16,185,129,0.28)]",
      accentBg: "from-[#04141A]/90 via-emerald-950/35 to-black/85",
      accentIconColor: "text-emerald-300",
      badgeColor: "bg-emerald-500/15 text-emerald-200 border-emerald-400/30",
      indicatorColor: "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]",
      gifs: [] as string[],
      currentIndex: 0,
      onSelectIndex: () => {},
      fallbackImg: "",
      isAquariumScene: true,
    },
  ];

  return (
    <div className={`w-full max-w-6xl mx-auto flex flex-col items-center select-none ${className}`}>
      {/* Top Header Bar with Custom GIF Link Trigger */}
      <div className="flex items-center justify-between w-full mb-4 px-1">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
          <span className="text-[10px] font-mono tracking-[0.3em] uppercase text-stone-400">
            SELECT REFLECTING SUBSPACE
          </span>
        </div>

        {/* Edit GIF Links Action Button */}
        <button
          onClick={handleOpenModal}
          className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 hover:border-amber-400/40 text-[10px] font-mono uppercase tracking-wider text-stone-300 hover:text-amber-300 transition-all cursor-pointer backdrop-blur-xl"
        >
          <LinkIcon className="w-3 h-3 text-amber-400" />
          <span>Manage GIF Loops</span>
        </button>
      </div>

      {/* 5 Navigable Cards: Responsive Vertical Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 w-full px-4 md:px-8 pb-24 md:pb-8">
        {subspaces.map((sub, sIdx) => {
          const IconComponent = sub.icon;
          const currentGif = sub.gifs[sub.currentIndex] || sub.fallbackImg;
          const isLanternScene = "isLanternScene" in sub && sub.isLanternScene;
          const isAquariumScene = "isAquariumScene" in sub && sub.isAquariumScene;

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
              {/* Live Preview Container (Animated GIFs or Nocturnal Vector Vista) */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {isLanternScene ? (
                  <div className="absolute inset-0 bg-gradient-to-b from-[#07090E] via-[#0e1530] to-[#080b18] group-hover:scale-105 transition-transform duration-700 ease-out">
                    {/* Moon Glow */}
                    <div className="absolute top-12 right-10 w-16 h-16 rounded-full bg-sky-100/90 blur-[1px] shadow-[0_0_50px_rgba(186,230,253,0.55)]" />
                    <div className="absolute top-6 right-4 w-32 h-32 rounded-full bg-indigo-400/15 blur-2xl" />
                    {/* Floating Lanterns */}
                    <div className="absolute top-28 left-1/2 -translate-x-1/2 w-8 h-10 rounded-t-md rounded-b-sm bg-gradient-to-b from-orange-400 via-amber-300 to-yellow-100 opacity-90 shadow-[0_0_32px_rgba(251,191,36,0.7)]" />
                    <div className="absolute top-20 left-1/4 w-4 h-5 rounded-t-sm bg-gradient-to-b from-amber-400 to-yellow-100 opacity-70 shadow-[0_0_18px_rgba(251,191,36,0.55)]" />
                    <div className="absolute top-40 right-1/4 w-5 h-6 rounded-t-sm bg-gradient-to-b from-amber-400 to-yellow-100 opacity-75 shadow-[0_0_20px_rgba(251,191,36,0.55)]" />
                    {/* Lake Shimmer Horizon */}
                    <div className="absolute bottom-0 inset-x-0 h-[36%] bg-gradient-to-b from-[#0f1733]/90 to-[#04060c] border-t border-sky-300/15" />
                    <div className="absolute bottom-14 left-1/2 -translate-x-1/2 w-24 h-8 rounded-full bg-amber-400/20 blur-xl" />
                  </div>
                ) : isAquariumScene ? (
                  <div className="absolute inset-0 bg-gradient-to-b from-[#071D2E] via-[#051422] to-[#030A10] group-hover:scale-105 transition-transform duration-700 ease-out">
                    {/* Overhead Light Beams */}
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(175deg, rgba(125,211,252,0.18) 0%, rgba(16,185,129,0.08) 45%, transparent 78%)",
                      }}
                    />
                    {/* Pearl & Coral Koi Silhouettes */}
                    <div className="absolute top-28 left-12 w-14 h-5 rounded-full bg-gradient-to-r from-rose-400 via-white to-rose-300 opacity-80 rotate-[-8deg] shadow-[0_0_20px_rgba(255,255,255,0.25)]" />
                    <div className="absolute top-40 right-10 w-12 h-4 rounded-full bg-gradient-to-l from-amber-300 via-white to-rose-400 opacity-75 rotate-[10deg] shadow-[0_0_18px_rgba(251,191,36,0.25)]" />
                    {/* Moss Carpet & Riverbed */}
                    <div className="absolute bottom-0 inset-x-0 h-[28%] bg-gradient-to-t from-[#06090c] via-emerald-950/90 to-emerald-600/35 border-t border-emerald-400/25" />
                  </div>
                ) : (
                  <AnimatePresence mode="popLayout">
                    <motion.img
                      key={currentGif}
                      src={currentGif}
                      alt={sub.name}
                      loading="lazy"
                      decoding="async"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.55 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.8, ease: "easeInOut" }}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = sub.fallbackImg;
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
              <div className="relative z-10 space-y-4">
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

                {/* Minimalist 3D Glass Pill Enter Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    soundEngine.playMechanicalClick("crisp");
                    onSelectSubspace(sub.id);
                  }}
                  className="w-full py-3 px-5 rounded-full bg-white/15 md:bg-white/10 hover:bg-white/20 border border-white/15 hover:border-amber-400/40 md:backdrop-blur-2xl text-white font-semibold text-xs tracking-widest uppercase transition-all duration-300 active:scale-95 flex items-center justify-center gap-2 group-hover:shadow-[0_0_20px_rgba(251,191,36,0.15)] cursor-pointer"
                >
                  <span>Enter {sub.name.split(" ")[0]}</span>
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
              className="relative w-full max-w-lg bg-[#0c0e14] border border-amber-400/40 rounded-3xl p-6 shadow-[0_0_50px_rgba(245,158,11,0.25)] z-10 space-y-4 max-h-[90vh] overflow-y-auto"
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-400" />
                  <h3 className="font-sans font-black text-base uppercase text-white tracking-wider">
                    Manage Subspace GIF Loops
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
                Paste one or multiple GIF links (separated by line breaks or commas) per compartment. The cards will loop through each GIF seamlessly with a 6-second crossfade.
              </p>

              <form onSubmit={handleSaveUrls} className="space-y-4">
                {/* Nature Sanctuary URLs */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-mono text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                      <TreePine className="w-3.5 h-3.5" />
                      Nature Sanctuary GIF Links ({customGifs.nature.length})
                    </label>
                  </div>
                  <textarea
                    rows={3}
                    placeholder="Paste Giphy or direct .gif URLs (one per line)..."
                    value={modalTextInputs.nature}
                    onChange={(e) => setModalTextInputs({ ...modalTextInputs, nature: e.target.value })}
                    className="w-full bg-black/50 border border-white/10 focus:border-cyan-400 rounded-xl p-3 text-xs text-white font-mono outline-none resize-none"
                  />
                </div>

                {/* Greenhouse URLs */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-mono text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Leaf className="w-3.5 h-3.5" />
                      The Greenhouse GIF Links ({customGifs.greenhouse.length})
                    </label>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Paste Giphy or direct .gif URLs (one per line)..."
                    value={modalTextInputs.greenhouse}
                    onChange={(e) => setModalTextInputs({ ...modalTextInputs, greenhouse: e.target.value })}
                    className="w-full bg-black/50 border border-white/10 focus:border-emerald-400 rounded-xl p-3 text-xs text-white font-mono outline-none resize-none"
                  />
                </div>

                {/* Snow Cabin URLs */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-mono text-blue-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Snowflake className="w-3.5 h-3.5" />
                      Alpine Snow Cabin GIF Links ({customGifs.snow.length})
                    </label>
                  </div>
                  <textarea
                    rows={4}
                    placeholder="Paste Giphy or direct .gif URLs (one per line)..."
                    value={modalTextInputs.snow}
                    onChange={(e) => setModalTextInputs({ ...modalTextInputs, snow: e.target.value })}
                    className="w-full bg-black/50 border border-white/10 focus:border-blue-400 rounded-xl p-3 text-xs text-white font-mono outline-none resize-none"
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
                    className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-black font-bold text-xs uppercase tracking-widest hover:opacity-90 active:scale-95 transition-all cursor-pointer shadow-lg"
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
