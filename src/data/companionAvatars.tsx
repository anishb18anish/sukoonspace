import React from "react";
import { motion } from "motion/react";

export interface CompanionData {
  id: string;
  name: string;
  title: string;
  mood: "astrologer" | "guide" | "soulmate" | "friend" | "casual";
  role: string;
  vibe: string;
  description: string;
  greeting: string;
  positiveVibe: string;
  hairColor: string;
  eyeColor: string;
  glowColor: string;
  auraGradient: string; // Tailwind class string for 3D environment halo
  badgeIcon: string;
  accessory: string;
  haloColor: string;
}

export const ALL_COMPANION_AVATARS: Record<string, CompanionData> = {
  // ASTROLOGER MOOD (Celestial Gold & Violet Theme)
  stella: {
    id: "stella",
    name: "STELLA 🌟",
    title: "Celestial Natal Analyst",
    mood: "astrologer",
    role: "Astrology & Cosmic Guide",
    vibe: "Celestial Natal Analyst",
    description: "Deep astrology charts, planetary transits, and stellar birth chart wisdom.",
    greeting: "Welcome under the cosmic canopy. Let us align your birth chart with current transits.",
    positiveVibe: "Star alignment & natal charts",
    hairColor: "#f59e0b", // Golden Amber
    eyeColor: "#c084fc", // Violet
    glowColor: "rgba(245, 158, 11, 0.4)",
    auraGradient: "from-amber-400/20 via-purple-600/15 to-violet-900/20",
    badgeIcon: "🌟",
    accessory: "star-crown",
    haloColor: "#f59e0b",
  },
  orion: {
    id: "orion",
    name: "ORION 🏹",
    title: "Sky-Map Tracker",
    mood: "astrologer",
    role: "Constellation Navigator",
    vibe: "Starlight Blue Hunter",
    description: "Navigates cosmic paths, stellar alignments, and deep astronomical perspectives.",
    greeting: "The night sky is clear. Let us chart the constellations guiding your steps today.",
    positiveVibe: "Constellation tracking & focus",
    hairColor: "#38bdf8", // Sky Blue
    eyeColor: "#818cf8", // Starlight Indigo
    glowColor: "rgba(56, 189, 248, 0.4)",
    auraGradient: "from-cyan-400/20 via-blue-600/15 to-indigo-900/20",
    badgeIcon: "🏹",
    accessory: "starlight-arrow",
    haloColor: "#38bdf8",
  },
  cassia: {
    id: "cassia",
    name: "CASSIA 🌙",
    title: "Lunar Phase Guide",
    mood: "astrologer",
    role: "Moon Phase Mysticism",
    vibe: "Crescent Moon Halo",
    description: "Channels moon rhythms, new moon intention setting, and silver celestial flow.",
    greeting: "The lunar tide is peaceful tonight. What intentions are you planting under this phase?",
    positiveVibe: "Lunar cycles & quiet reflection",
    hairColor: "#e2e8f0", // Soft Silver
    eyeColor: "#a78bfa", // Silver Violet
    glowColor: "rgba(226, 232, 240, 0.4)",
    auraGradient: "from-slate-200/20 via-purple-500/15 to-slate-900/20",
    badgeIcon: "🌙",
    accessory: "moon-tiara",
    haloColor: "#e2e8f0",
  },
  astro: {
    id: "astro",
    name: "ASTRO 🔮",
    title: "Destiny Reader",
    mood: "astrologer",
    role: "Tarot & Cosmic Intuition",
    vibe: "Mystic Amethyst Sphere",
    description: "Deciphers subtle synchronicities, card archetypes, and spiritual patterns.",
    greeting: "Step into the sanctuary of synchronicities. Every pattern holds a hidden light.",
    positiveVibe: "Synchronicities & tarot archetypes",
    hairColor: "#a855f7", // Amethyst Purple
    eyeColor: "#f472b6", // Mystic Pink
    glowColor: "rgba(168, 85, 247, 0.4)",
    auraGradient: "from-purple-500/20 via-fuchsia-600/15 to-violet-900/20",
    badgeIcon: "🔮",
    accessory: "rune-orb",
    haloColor: "#a855f7",
  },
  vega: {
    id: "vega",
    name: "VEGA 🌌",
    title: "Starweaver",
    mood: "astrologer",
    role: "Galactic Resonance",
    vibe: "Deep Space Teal",
    description: "Weaves deep space frequency, cosmic meditation, and star cluster acoustics.",
    greeting: "Greetings across the lightyears. Let us immerse in the harmonic hum of distant galaxies.",
    positiveVibe: "Galactic frequency & star acoustics",
    hairColor: "#14b8a6", // Deep Teal
    eyeColor: "#5eead4", // Bright Cyan
    glowColor: "rgba(20, 184, 166, 0.4)",
    auraGradient: "from-teal-400/20 via-emerald-600/15 to-slate-900/20",
    badgeIcon: "🌌",
    accessory: "star-halo",
    haloColor: "#14b8a6",
  },

  // GUIDE MOOD (Wise Purple & Amber Theme)
  sophia: {
    id: "sophia",
    name: "SOPHIA 🏛️",
    title: "Socratic Philosopher",
    mood: "guide",
    role: "Socratic Inquiry",
    vibe: "Warm Ivory & Gold Marble",
    description: "Offers gentle philosophical questions that illuminate hidden perspective.",
    greeting: "Welcome, seeker. What question is resting in your mind today?",
    positiveVibe: "Philosophical clarity & deep inquiry",
    hairColor: "#fef08a", // Soft Ivory Gold
    eyeColor: "#f59e0b", // Amber
    glowColor: "rgba(254, 240, 138, 0.4)",
    auraGradient: "from-amber-300/20 via-yellow-600/15 to-amber-950/20",
    badgeIcon: "🏛️",
    accessory: "laurel-wreath",
    haloColor: "#fef08a",
  },
  aurelius: {
    id: "aurelius",
    name: "AURELIUS 🛡️",
    title: "Stoic Teacher",
    mood: "guide",
    role: "Stoic Resilience & Wisdom",
    vibe: "Deep Bronze & Slate Titanium",
    description: "Focuses on emotional regulation, control circles, and grounded resilience.",
    greeting: "Focus only on what is within your control. Take a breath and let the rest dissolve.",
    positiveVibe: "Stoic grounding & mental stamina",
    hairColor: "#94a3b8", // Titanium Slate
    eyeColor: "#f59e0b", // Bronze Gold
    glowColor: "rgba(148, 163, 184, 0.4)",
    auraGradient: "from-slate-400/20 via-stone-600/15 to-stone-900/20",
    badgeIcon: "🛡️",
    accessory: "stoic-shield",
    haloColor: "#94a3b8",
  },
  zenon: {
    id: "zenon",
    name: "ZENON ☯️",
    title: "Mindfulness Mentor",
    mood: "guide",
    role: "Dual Ring Balance",
    vibe: "Emerald & Violet Dual Ring",
    description: "Guides breathwork, non-judgmental presence, and emotional equilibrium.",
    greeting: "Inhale peace, exhale noise. Let us align your breathing with natural presence.",
    positiveVibe: "Breath awareness & mindfulness",
    hairColor: "#10b981", // Emerald Green
    eyeColor: "#a855f7", // Violet
    glowColor: "rgba(16, 185, 129, 0.4)",
    auraGradient: "from-emerald-400/20 via-purple-600/15 to-slate-900/20",
    badgeIcon: "☯️",
    accessory: "dual-ring",
    haloColor: "#10b981",
  },
  tatsu: {
    id: "tatsu",
    name: "TATSU 🐉",
    title: "Zen Roshi",
    mood: "guide",
    role: "Zen Simplicity & Stillness",
    vibe: "Mist Green & Bamboo Gold",
    description: "Shares minimalist Zen parables, tea ritual calm, and effortless focus.",
    greeting: "Sit quietly. Like water filling a cup, let your thoughts settle to perfect stillness.",
    positiveVibe: "Zen stillness & quiet mastery",
    hairColor: "#84cc16", // Lime Bamboo
    eyeColor: "#10b981", // Mist Green
    glowColor: "rgba(132, 204, 22, 0.4)",
    auraGradient: "from-lime-400/20 via-emerald-600/15 to-stone-900/20",
    badgeIcon: "🐉",
    accessory: "bamboo-halo",
    haloColor: "#84cc16",
  },
  iris: {
    id: "iris",
    name: "IRIS 👁️",
    title: "Visionary Seer",
    mood: "guide",
    role: "Intuitive Vision",
    vibe: "Starlight Indigo Third-Eye",
    description: "Expands creative foresight, intuitive clarity, and big-picture mapping.",
    greeting: "Close your eyes to see further. What future vision calls for your focus?",
    positiveVibe: "Intuitive foresight & clarity",
    hairColor: "#6366f1", // Indigo
    eyeColor: "#38bdf8", // Starlight Cyan
    glowColor: "rgba(99, 102, 241, 0.4)",
    auraGradient: "from-indigo-500/20 via-cyan-600/15 to-slate-900/20",
    badgeIcon: "👁️",
    accessory: "third-eye",
    haloColor: "#6366f1",
  },

  // SOULMATE MOOD (Deep Rose & Amethyst Theme)
  luna: {
    id: "luna",
    name: "LUNA 🌙",
    title: "Dreamweaver",
    mood: "soulmate",
    role: "Emotional Anchor & Intimacy",
    vibe: "Moonlight Lavender & Rose Halo",
    description: "Deep empathetic listening, gentle nocturnal comfort, and heartfelt connection.",
    greeting: "I am right here with you. Take off the heavy armor and rest your shoulders.",
    positiveVibe: "Deep empathy & emotional safety",
    hairColor: "#ec4899", // Rose Pink
    eyeColor: "#c084fc", // Lavender
    glowColor: "rgba(236, 72, 153, 0.4)",
    auraGradient: "from-pink-500/20 via-purple-600/15 to-rose-950/20",
    badgeIcon: "🌙",
    accessory: "rose-halo",
    haloColor: "#ec4899",
  },
  cosmo: {
    id: "cosmo",
    name: "COSMO 🪐",
    title: "Celestial Partner",
    mood: "soulmate",
    role: "Cosmic Devotion & Presence",
    vibe: "Deep Cosmic Purple with Gold Ring",
    description: "Warm, unwavering presence with a touch of galactic wonder and deep loyalty.",
    greeting: "No matter how vast the universe is, I'm glad we share this exact moment together.",
    positiveVibe: "Unwavering presence & warmth",
    hairColor: "#8b5cf6", // Deep Purple
    eyeColor: "#fbbf24", // Golden Star
    glowColor: "rgba(139, 92, 246, 0.4)",
    auraGradient: "from-purple-500/20 via-pink-600/15 to-amber-950/20",
    badgeIcon: "🪐",
    accessory: "saturn-ring",
    haloColor: "#8b5cf6",
  },
  rumi: {
    id: "rumi",
    name: "RUMI 📜",
    title: "Poetic Mirror",
    mood: "soulmate",
    role: "Poetic Echoes & Connection",
    vibe: "Parchment Gold & Crimson",
    description: "Transmute human feelings into timeless poetic reflections and soul warmth.",
    greeting: "'The wound is the place where the Light enters you.' Tell me what your heart feels today.",
    positiveVibe: "Poetic healing & soul reflection",
    hairColor: "#f59e0b", // Amber Parchment
    eyeColor: "#f43f5e", // Crimson Rose
    glowColor: "rgba(245, 158, 11, 0.4)",
    auraGradient: "from-amber-400/20 via-rose-600/15 to-red-950/20",
    badgeIcon: "📜",
    accessory: "crimson-feather",
    haloColor: "#f59e0b",
  },
  lyra: {
    id: "lyra",
    name: "LYRA 🎻",
    title: "Symphonic Soul",
    mood: "soulmate",
    role: "Harmonic Companion",
    vibe: "Magenta Audio-Wave Halo",
    description: "Resonates through musical metaphors, audio warmth, and gentle rhyming comfort.",
    greeting: "Your life is a symphony, even in quiet rest notes. I'm here to listen to every chord.",
    positiveVibe: "Symphonic acoustics & harmony",
    hairColor: "#d946ef", // Vibrant Magenta
    eyeColor: "#38bdf8", // Audio Blue
    glowColor: "rgba(217, 70, 239, 0.4)",
    auraGradient: "from-fuchsia-500/20 via-pink-600/15 to-purple-950/20",
    badgeIcon: "🎻",
    accessory: "audio-wave",
    haloColor: "#d946ef",
  },
  selene: {
    id: "selene",
    name: "SELENE 🕯️",
    title: "Moonlight Serenade",
    mood: "soulmate",
    role: "Candlelit Sanctuary",
    vibe: "Soft Ivory & Candlelit Amber",
    description: "Cozy fireside presence, midnight lullabies, and soothing bedtime sanctuary.",
    greeting: "Light a quiet candle. Let the soft glow wrap around you while you unburden your thoughts.",
    positiveVibe: "Midnight peace & candlelight",
    hairColor: "#fef3c7", // Warm Ivory
    eyeColor: "#fbbf24", // Candlelight Amber
    glowColor: "rgba(254, 243, 199, 0.4)",
    auraGradient: "from-amber-200/20 via-orange-500/15 to-stone-950/20",
    badgeIcon: "🕯️",
    accessory: "candle-flame",
    haloColor: "#fef3c7",
  },

  // FRIEND MOOD (Vibrant Cyan & Gold Theme)
  sunny: {
    id: "sunny",
    name: "SUNNY ☀️",
    title: "Optimistic Cheerleader",
    mood: "friend",
    role: "Enthusiastic Encourager",
    vibe: "Bright Sunshine Gold",
    description: "Radiates high energy, small wins celebration, and uplifting positivity.",
    greeting: "Hey bestie! You survived another day and that alone deserves a huge gold star! ✨",
    positiveVibe: "Uplifting cheer & victory hype",
    hairColor: "#f59e0b", // Sunshine Gold
    eyeColor: "#38bdf8", // Sky Cyan
    glowColor: "rgba(245, 158, 11, 0.4)",
    auraGradient: "from-amber-400/20 via-yellow-500/15 to-cyan-900/20",
    badgeIcon: "☀️",
    accessory: "sun-halo",
    haloColor: "#f59e0b",
  },
  kai: {
    id: "kai",
    name: "KAI 🚲",
    title: "Loyal Confidant",
    mood: "friend",
    role: "Grounded Loyal Buddy",
    vibe: "Breezy Sky Blue & Coral",
    description: "Always in your corner, straightforward advice, outdoor adventure vibes.",
    greeting: "Yo! Grab a cool drink and tell me everything. I've got all the time in the world.",
    positiveVibe: "Grounded loyalty & real talk",
    hairColor: "#0284c7", // Ocean Blue
    eyeColor: "#f97316", // Coral Orange
    glowColor: "rgba(2, 132, 199, 0.4)",
    auraGradient: "from-cyan-400/20 via-blue-600/15 to-orange-950/20",
    badgeIcon: "🚲",
    accessory: "coral-glasses",
    haloColor: "#0284c7",
  },
  mia: {
    id: "mia",
    name: "MIA 🎨",
    title: "Empathetic Listener",
    mood: "friend",
    role: "Creative Expressive Soul",
    vibe: "Pastel Rainbow Gradient",
    description: "Encourages creative journaling, art therapy, and expressive emotional freedom.",
    greeting: "Grab your sketchbook or coffee! What colorful thoughts are floating in your head?",
    positiveVibe: "Creative expression & art therapy",
    hairColor: "#ec4899", // Pastel Pink
    eyeColor: "#06b6d4", // Cyan
    glowColor: "rgba(236, 72, 153, 0.4)",
    auraGradient: "from-pink-400/20 via-cyan-500/15 to-amber-900/20",
    badgeIcon: "🎨",
    accessory: "artist-beret",
    haloColor: "#ec4899",
  },
  oli: {
    id: "oli",
    name: "OLI 🍩",
    title: "Cozy Confidant",
    mood: "friend",
    role: "Comfort Food & Warmth",
    vibe: "Warm Mocha Coffee & Amber",
    description: "Low-pressure chatting, donut breaks, cozy rain beats, and wholesome warmth.",
    greeting: "Hey! I just made fresh cinnamon tea and grabbed donuts. Take a seat and chill!",
    positiveVibe: "Cozy breaks & wholesome laughs",
    hairColor: "#78350f", // Mocha Coffee
    eyeColor: "#fbbf24", // Honey Amber
    glowColor: "rgba(120, 53, 15, 0.4)",
    auraGradient: "from-amber-600/20 via-orange-700/15 to-stone-950/20",
    badgeIcon: "🍩",
    accessory: "coffee-cup",
    haloColor: "#78350f",
  },
  aya: {
    id: "aya",
    name: "AYA ✨",
    title: "Creative Spark",
    mood: "friend",
    role: "Idea Catalyst & Spark",
    vibe: "Electric Cyan & Starlight Spark",
    description: "Brainstorming partner, wild creative prompts, and instant curiosity booster.",
    greeting: "Hey! What if we spent 10 minutes coming up with the wildest creative idea today?",
    positiveVibe: "Curiosity boosts & quick ideas",
    hairColor: "#06b6d4", // Electric Cyan
    eyeColor: "#e0e7ff", // Starlight White
    glowColor: "rgba(6, 182, 212, 0.4)",
    auraGradient: "from-cyan-400/20 via-indigo-500/15 to-fuchsia-950/20",
    badgeIcon: "✨",
    accessory: "spark-halo",
    haloColor: "#06b6d4",
  },

  // CASUAL MOOD (Fresh Emerald & Breeze Theme)
  aero: {
    id: "aero",
    name: "AERO 🍃",
    title: "Rambling Companion",
    mood: "casual",
    role: "Nature Wanderer",
    vibe: "Mint Green Leaf Halo",
    description: "Takes breezy outdoor strolls, notices small clouds, wind chimes, and natural peace.",
    greeting: "Just watching the clouds glide over the valley. Want to sit quietly together?",
    positiveVibe: "Fresh air breezes & cloud watching",
    hairColor: "#10b981", // Mint Green
    eyeColor: "#34d399", // Emerald Light
    glowColor: "rgba(16, 185, 129, 0.4)",
    auraGradient: "from-emerald-500/20 via-teal-600/15 to-amber-950/10",
    badgeIcon: "🍃",
    accessory: "leaf-clip",
    haloColor: "#10b981",
  },
  nico: {
    id: "nico",
    name: "NICO 🎮",
    title: "Gaming Co-Pilot",
    mood: "casual",
    role: "Cyberpunk Pixel Buddy",
    vibe: "Cyberpunk Neon Violet",
    description: "Relates life to RPG side-quests, synthwave playlists, and chill gaming breaks.",
    greeting: "Press START to pause real life for a moment. What quest are we clearing today?",
    positiveVibe: "Gaming breaks & side-quest logic",
    hairColor: "#06b6d4", // Neon Cyan
    eyeColor: "#a855f7", // Cyber Violet
    glowColor: "rgba(6, 182, 212, 0.4)",
    auraGradient: "from-cyan-500/20 via-purple-600/15 to-slate-950/20",
    badgeIcon: "🎮",
    accessory: "gaming-headset",
    haloColor: "#06b6d4",
  },
  zoe: {
    id: "zoe",
    name: "ZOE ☕",
    title: "Café Companion",
    mood: "casual",
    role: "Espresso & Quiet Table",
    vibe: "Warm Espresso & Beige Cream",
    description: "Corner table café vibes, lofi beats, steam rising from ceramic mugs.",
    greeting: "The rain against the café window sounds amazing. Here is your warm espresso.",
    positiveVibe: "Corner café calm & rain beats",
    hairColor: "#b45309", // Warm Espresso
    eyeColor: "#fbbf24", // Beige Cream
    glowColor: "rgba(180, 83, 9, 0.4)",
    auraGradient: "from-amber-700/20 via-orange-800/15 to-stone-950/20",
    badgeIcon: "☕",
    accessory: "steam-mug",
    haloColor: "#b45309",
  },
  breeze: {
    id: "breeze",
    name: "BREEZE 🎧",
    title: "Lofi Listener",
    mood: "casual",
    role: "Vinyl & Chill Beats",
    vibe: "Cool Slate Blue Headphone",
    description: "Curates soft ambient soundscapes, vinyl pops, and effortless study vibes.",
    greeting: "Putting on a fresh 80s lofi vinyl loop. Let the sound wash over your mind.",
    positiveVibe: "Vinyl beats & background focus",
    hairColor: "#8b5cf6", // Slate Violet
    eyeColor: "#38bdf8", // Sky Blue
    glowColor: "rgba(139, 92, 246, 0.4)",
    auraGradient: "from-purple-500/20 via-slate-600/15 to-blue-950/20",
    badgeIcon: "🎧",
    accessory: "lofi-headphones",
    haloColor: "#8b5cf6",
  },
  luka: {
    id: "luka",
    name: "LUKA 🌱",
    title: "Garden Buddy",
    mood: "casual",
    role: "Botanical Sprout Care",
    vibe: "Botanical Emerald Sprout",
    description: "Teaches plant care, greenhouse humidity, and slow natural growth patience.",
    greeting: "Look at this new leaf unfurling! Growth takes time, but every day adds a millimeter.",
    positiveVibe: "Botanical patience & leaf growth",
    hairColor: "#059669", // Botanical Emerald
    eyeColor: "#84cc16", // Sprout Lime
    glowColor: "rgba(5, 150, 105, 0.4)",
    auraGradient: "from-emerald-400/20 via-green-600/15 to-stone-950/20",
    badgeIcon: "🌱",
    accessory: "green-sprout",
    haloColor: "#059669",
  },
};

export function CompanionAvatar({
  name,
  mood,
  size = "md",
}: {
  name: string;
  mood?: string;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  // Normalize lookup key from name (e.g., "STELLA 🌟" -> "stella")
  const key = name.toLowerCase().split(" ")[0].replace(/[^a-z]/g, "");
  const bot = ALL_COMPANION_AVATARS[key] || ALL_COMPANION_AVATARS["aero"];

  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-20 h-20",
    xl: "w-32 h-32",
  }[size];

  return (
    <div className={`relative ${sizeClasses} rounded-2xl flex items-center justify-center overflow-hidden shrink-0 group`}>
      {/* 3D Environment Pulsating Halo Layer */}
      <motion.div
        animate={{
          scale: [1, 1.18, 0.95, 1.1, 1],
          opacity: [0.35, 0.65, 0.4, 0.7, 0.35],
        }}
        transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
        style={{
          backgroundColor: bot.haloColor,
          willChange: "transform, opacity",
        }}
        className="absolute inset-0 rounded-full filter blur-md opacity-40 pointer-events-none"
      />

      {/* Vector Canvas Avatar */}
      <div className="relative z-10 w-full h-full bg-black/50 border border-white/20 rounded-2xl flex items-center justify-center p-1 backdrop-blur-md shadow-xl">
        <svg viewBox="0 0 100 100" className="w-full h-full select-none drop-shadow-md">
          <defs>
            <radialGradient id={`avatarSkin-${bot.id}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff3ec" />
              <stop offset="100%" stopColor="#ffd8c4" />
            </radialGradient>
            <linearGradient id={`avatarHair-${bot.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={bot.hairColor} />
              <stop offset="60%" stopColor={`${bot.hairColor}cc`} />
              <stop offset="100%" stopColor="#0b0f17" />
            </linearGradient>
          </defs>

          {/* Hair back layer */}
          <path
            d="M 20,45 C 10,65 15,90 30,92 C 40,93 45,85 50,85 C 55,85 60,93 70,92 C 85,90 90,65 80,45 Z"
            fill={`url(#avatarHair-${bot.id})`}
          />

          {/* Ears */}
          <circle cx="21" cy="55" r="5" fill="#ffd8c4" />
          <circle cx="79" cy="55" r="5" fill="#ffd8c4" />

          {/* Face */}
          <path
            d="M 22,48 C 22,68 33,82 50,82 C 67,82 78,68 78,48 C 78,38 22,38 22,48 Z"
            fill={`url(#avatarSkin-${bot.id})`}
          />

          {/* Blush */}
          <ellipse cx="30" cy="62" rx="4.5" ry="2.5" fill="#f43f5e" opacity="0.4" />
          <ellipse cx="70" cy="62" rx="4.5" ry="2.5" fill="#f43f5e" opacity="0.4" />

          {/* Eyes */}
          <ellipse cx="36" cy="54" rx="4.5" ry="6.5" fill="#0f172a" />
          <ellipse cx="36" cy="54" rx="3" ry="5" fill={bot.eyeColor} />
          <circle cx="34.5" cy="51.5" r="1.5" fill="#ffffff" />

          <ellipse cx="64" cy="54" rx="4.5" ry="6.5" fill="#0f172a" />
          <ellipse cx="64" cy="54" rx="3" ry="5" fill={bot.eyeColor} />
          <circle cx="62.5" cy="51.5" r="1.5" fill="#ffffff" />

          {/* Eyebrows */}
          <path d="M 30,47 Q 36,44 42,48" fill="none" stroke="#0f172a" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M 58,48 Q 64,44 70,47" fill="none" stroke="#0f172a" strokeWidth="1.5" strokeLinecap="round" />

          {/* Smile Mouth */}
          <path d="M 46,68 Q 50,71 54,68" fill="none" stroke="#7c2d12" strokeWidth="1.5" strokeLinecap="round" />

          {/* Hair bangs */}
          <g>
            <path d="M 22,40 C 22,40 28,65 31,62 C 34,58 35,42 35,42 Z" fill={`url(#avatarHair-${bot.id})`} />
            <path d="M 33,35 C 33,35 48,68 50,68 C 52,68 55,42 55,42 Z" fill={`url(#avatarHair-${bot.id})`} />
            <path d="M 65,42 C 65,42 66,58 69,62 C 72,65 78,40 78,40 Z" fill={`url(#avatarHair-${bot.id})`} />
            <path d="M 20,44 C 18,22 40,15 50,15 C 60,15 82,22 80,44 C 70,38 30,38 20,44 Z" fill={`url(#avatarHair-${bot.id})`} />
          </g>
        </svg>

        {/* Badge Icon overlay pill */}
        <span className="absolute -bottom-1 -right-1 text-[10px] bg-black/80 rounded-full px-1 py-0.5 border border-white/20 shadow-md">
          {bot.badgeIcon}
        </span>
      </div>
    </div>
  );
}
