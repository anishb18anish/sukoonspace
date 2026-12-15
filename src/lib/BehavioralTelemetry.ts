// BehavioralTelemetry.ts - Automated Behavioral Diagnostic Engine for SukoonSpace
// Analyzes user kinetic interaction during the 1-minute session without manual questionnaires.

export type DiagnosticStateName = 
  | "Stable"
  | "Excited"
  | "Low"
  | "Exhausted"
  | "Overthinking"
  | "Calculating"
  | "Avoidance"
  | "Emotional"
  | "Serious"
  | "Angry"
  | "Surprised"
  | "Panic"
  | "Sad"
  | "Happy"
  | "Nervous"
  | "Unstable";

export interface TelemetrySample {
  velocity: number;       // px/sec
  jitter: number;         // 0 to 1 angular variance (sigma)
  clickLatency: number;   // ms between clicks
  cps: number;            // clicks per second
  touchPressure: number;  // simulated or native 0 to 1
  rhythmContinuity: number; // 0 to 100%
  timestamp: number;
}

export interface DiagnosticProfile {
  id: string;
  name: DiagnosticStateName;
  auraTitle: string;
  badgeEmoji: string;
  primaryColor: string;
  secondaryColor: string;
  rgbGradient: string;
  glowShadow: string;
  nervousSystemVelocity: string;
  focusConsistency: string;
  jitterIndex: number;
  clickLatencyMs: number;
  rhythmContinuityPct: number;
  recommendation: string;
  soundHertz: number;
  frequencyName: string;
  suggestedSpace: "The Celestial Vault" | "Talk Sanctuary (Stella)" | "Ambiance Mixer" | "Deep Focus";
  calculatedAt: string;
}

export const DIAGNOSTIC_PROFILES: Record<DiagnosticStateName, Omit<DiagnosticProfile, "id" | "jitterIndex" | "clickLatencyMs" | "rhythmContinuityPct" | "calculatedAt">> = {
  Stable: {
    name: "Stable",
    auraTitle: "Emerald Equilibrium Field",
    badgeEmoji: "🌱",
    primaryColor: "#10b981",
    secondaryColor: "#34d399",
    rgbGradient: "linear-gradient(135deg, #10b981, #06b6d4, #10b981)",
    glowShadow: "0 0 35px rgba(16, 185, 129, 0.6)",
    nervousSystemVelocity: "Grounded Balance (130 px/s)",
    focusConsistency: "96% High Harmonic Coherence",
    recommendation: "Your autonomic rhythm is in pristine balance. Maintain this state with gentle 432Hz ambient resonance.",
    soundHertz: 432,
    frequencyName: "432Hz Solfeggio Grounding",
    suggestedSpace: "The Celestial Vault"
  },
  Excited: {
    name: "Excited",
    auraTitle: "Solar Flare Radiance",
    badgeEmoji: "⚡",
    primaryColor: "#f59e0b",
    secondaryColor: "#fbbf24",
    rgbGradient: "linear-gradient(135deg, #f59e0b, #ef4444, #ec4899, #f59e0b)",
    glowShadow: "0 0 35px rgba(245, 158, 11, 0.6)",
    nervousSystemVelocity: "High Kinetic Momentum (640 px/s)",
    focusConsistency: "88% Dynamic Spark",
    recommendation: "Channel this vibrant creative surge into deep, focused flow before physical stamina depletes.",
    soundHertz: 528,
    frequencyName: "528Hz Creative Expansion",
    suggestedSpace: "Deep Focus"
  },
  Low: {
    name: "Low",
    auraTitle: "Deep Azure Twilight",
    badgeEmoji: "🌊",
    primaryColor: "#3b82f6",
    secondaryColor: "#60a5fa",
    rgbGradient: "linear-gradient(135deg, #1e3a8a, #3b82f6, #60a5fa)",
    glowShadow: "0 0 35px rgba(59, 130, 246, 0.5)",
    nervousSystemVelocity: "Subdued Drift (65 px/s)",
    focusConsistency: "64% Slow Inward Shift",
    recommendation: "Allow yourself to rest without guilt. Immerse in gentle acoustic hearth waves to restore vitality.",
    soundHertz: 432,
    frequencyName: "432Hz Restorative Wave",
    suggestedSpace: "Ambiance Mixer"
  },
  Exhausted: {
    name: "Exhausted",
    auraTitle: "Velvet Nebula Stasis",
    badgeEmoji: "🌙",
    primaryColor: "#6366f1",
    secondaryColor: "#818cf8",
    rgbGradient: "linear-gradient(135deg, #312e81, #6366f1, #818cf8)",
    glowShadow: "0 0 35px rgba(99, 102, 241, 0.5)",
    nervousSystemVelocity: "Depleted Kinetic Cadence (42 px/s)",
    focusConsistency: "52% Cognitive Sluggishness",
    recommendation: "Your nervous system requires immediate decompression. Power down all high-cognitive demands.",
    soundHertz: 396,
    frequencyName: "396Hz Liberation from Fatigue",
    suggestedSpace: "The Celestial Vault"
  },
  Overthinking: {
    name: "Overthinking",
    auraTitle: "Violet Synaptic Lattice",
    badgeEmoji: "🌀",
    primaryColor: "#a855f7",
    secondaryColor: "#c084fc",
    rgbGradient: "linear-gradient(135deg, #a855f7, #ec4899, #8b5cf6, #a855f7)",
    glowShadow: "0 0 35px rgba(168, 85, 247, 0.6)",
    nervousSystemVelocity: "High Angular Volatility (0.58 σ)",
    focusConsistency: "61% Looping Synaptic Swirl",
    recommendation: "Your thoughts are racing in closed cognitive loops. Anchor onto the breath halo in the Celestial Vault.",
    soundHertz: 417,
    frequencyName: "417Hz Thought Detangler",
    suggestedSpace: "The Celestial Vault"
  },
  Calculating: {
    name: "Calculating",
    auraTitle: "Cyan Precision Grid",
    badgeEmoji: "🔷",
    primaryColor: "#06b6d4",
    secondaryColor: "#22d3ee",
    rgbGradient: "linear-gradient(135deg, #0891b2, #06b6d4, #67e8f9)",
    glowShadow: "0 0 35px rgba(6, 182, 212, 0.6)",
    nervousSystemVelocity: "Structured Linear Pace (240 px/s)",
    focusConsistency: "94% High Analytical Precision",
    recommendation: "Your mental clarity is razor sharp. Perfect time for deep strategic planning and architectural problem-solving.",
    soundHertz: 528,
    frequencyName: "528Hz Synaptic Clarity",
    suggestedSpace: "Deep Focus"
  },
  Avoidance: {
    name: "Avoidance",
    auraTitle: "Amethyst Horizon Veil",
    badgeEmoji: "🔮",
    primaryColor: "#c084fc",
    secondaryColor: "#e879f9",
    rgbGradient: "linear-gradient(135deg, #7e22ce, #c084fc, #e879f9)",
    glowShadow: "0 0 35px rgba(192, 132, 252, 0.5)",
    nervousSystemVelocity: "Peripheral Hesitation (110 px/s)",
    focusConsistency: "58% Friction-Induced Delay",
    recommendation: "Notice the resistance without judgment. Take one effortless step into sanctuary soundscapes.",
    soundHertz: 528,
    frequencyName: "528Hz Friction Dissolver",
    suggestedSpace: "Talk Sanctuary (Stella)"
  },
  Emotional: {
    name: "Emotional",
    auraTitle: "Rose Quartz Resonance",
    badgeEmoji: "💗",
    primaryColor: "#f43f5e",
    secondaryColor: "#fb7185",
    rgbGradient: "linear-gradient(135deg, #e11d48, #f43f5e, #fda4af, #f43f5e)",
    glowShadow: "0 0 35px rgba(244, 63, 94, 0.6)",
    nervousSystemVelocity: "Fluctuating Amplitude Spikes",
    focusConsistency: "70% Heart-Led Awareness",
    recommendation: "Your emotional field is heightened. Converse with Stella or Luna in Talk Sanctuary for empathetic reflection.",
    soundHertz: 639,
    frequencyName: "639Hz Heart Harmonizer",
    suggestedSpace: "Talk Sanctuary (Stella)"
  },
  Serious: {
    name: "Serious",
    auraTitle: "Obsidian Steel Anchor",
    badgeEmoji: "🏛️",
    primaryColor: "#64748b",
    secondaryColor: "#94a3b8",
    rgbGradient: "linear-gradient(135deg, #334155, #64748b, #cbd5e1)",
    glowShadow: "0 0 35px rgba(100, 116, 139, 0.5)",
    nervousSystemVelocity: "Direct Unyielding Vector (180 px/s)",
    focusConsistency: "92% Resolute Discipline",
    recommendation: "You are anchored in resolute determination. Balance this focus with periodic physical breath resets.",
    soundHertz: 432,
    frequencyName: "432Hz Sovereign Focus",
    suggestedSpace: "Deep Focus"
  },
  Angry: {
    name: "Angry",
    auraTitle: "Crimson Forge Surge",
    badgeEmoji: "🔥",
    primaryColor: "#ef4444",
    secondaryColor: "#f87171",
    rgbGradient: "linear-gradient(135deg, #b91c1c, #ef4444, #f87171, #ef4444)",
    glowShadow: "0 0 35px rgba(239, 68, 68, 0.7)",
    nervousSystemVelocity: "Forceful High Acceleration (820 px/s)",
    focusConsistency: "48% Turbulent Outburst Tension",
    recommendation: "Transmute this fiery autonomic arousal into kinetic release using the Orb Dissolve canvas in Celestial Vault.",
    soundHertz: 741,
    frequencyName: "741Hz Cellular Detoxification",
    suggestedSpace: "The Celestial Vault"
  },
  Surprised: {
    name: "Surprised",
    auraTitle: "Electric Opal Aurora",
    badgeEmoji: "✨",
    primaryColor: "#38bdf8",
    secondaryColor: "#a855f7",
    rgbGradient: "linear-gradient(135deg, #38bdf8, #a855f7, #fbbf24, #38bdf8)",
    glowShadow: "0 0 35px rgba(56, 189, 248, 0.6)",
    nervousSystemVelocity: "Sudden Kinetic Latency Jump",
    focusConsistency: "78% Heightened Receptivity",
    recommendation: "Your sensory aperture is wide open. Channel this novelty into tranquil exploration of ambient mixers.",
    soundHertz: 528,
    frequencyName: "528Hz Neuroplastic Awakening",
    suggestedSpace: "Ambiance Mixer"
  },
  Panic: {
    name: "Panic",
    auraTitle: "Scarlet Alert Pulsar",
    badgeEmoji: "🚨",
    primaryColor: "#e11d48",
    secondaryColor: "#fb7185",
    rgbGradient: "linear-gradient(135deg, #9f1239, #e11d48, #fda4af, #e11d48)",
    glowShadow: "0 0 45px rgba(225, 29, 72, 0.8)",
    nervousSystemVelocity: "Sympathetic Surge Overdrive (950 px/s)",
    focusConsistency: "34% High Autonomic Distress",
    recommendation: "Emergency nervous reset indicated. Close eyes, engage in 4-7-8 breathing, and listen to 432Hz deep hearth tones.",
    soundHertz: 432,
    frequencyName: "432Hz Parasympathetic Rescue",
    suggestedSpace: "The Celestial Vault"
  },
  Sad: {
    name: "Sad",
    auraTitle: "Midnight Rain Shimmer",
    badgeEmoji: "💧",
    primaryColor: "#475569",
    secondaryColor: "#64748b",
    rgbGradient: "linear-gradient(135deg, #1e293b, #475569, #94a3b8)",
    glowShadow: "0 0 35px rgba(71, 85, 105, 0.5)",
    nervousSystemVelocity: "Downward Kinetic Sinking (55 px/s)",
    focusConsistency: "56% Tender Melancholy",
    recommendation: "Honor this gentle softness. Put on warm rain soundscapes and let Stella hold space for your feelings.",
    soundHertz: 528,
    frequencyName: "528Hz Emotional Mending",
    suggestedSpace: "Talk Sanctuary (Stella)"
  },
  Happy: {
    name: "Happy",
    auraTitle: "Golden Blossom Halo",
    badgeEmoji: "🌻",
    primaryColor: "#eab308",
    secondaryColor: "#fde047",
    rgbGradient: "linear-gradient(135deg, #ca8a04, #eab308, #fef08a, #eab308)",
    glowShadow: "0 0 35px rgba(234, 179, 8, 0.6)",
    nervousSystemVelocity: "Rhythmic Harmonic Bounce (210 px/s)",
    focusConsistency: "95% Radiant Symmetry",
    recommendation: "Your soul is light and buoyant. Radiate this joyous resonance across your creative pursuits today.",
    soundHertz: 528,
    frequencyName: "528Hz Joy & Vitality",
    suggestedSpace: "The Celestial Vault"
  },
  Nervous: {
    name: "Nervous",
    auraTitle: "Amber Quiver Current",
    badgeEmoji: "⚡",
    primaryColor: "#d97706",
    secondaryColor: "#f59e0b",
    rgbGradient: "linear-gradient(135deg, #b45309, #d97706, #fbbf24, #d97706)",
    glowShadow: "0 0 35px rgba(217, 119, 6, 0.6)",
    nervousSystemVelocity: "Micro-Tremor Hesitation (0.48 σ)",
    focusConsistency: "66% Fluttering Attention",
    recommendation: "Release physical tension from shoulders and jaw. Tap the rhythmic stars in the Celestial Vault.",
    soundHertz: 432,
    frequencyName: "432Hz Nervous Settler",
    suggestedSpace: "The Celestial Vault"
  },
  Unstable: {
    name: "Unstable",
    auraTitle: "Prismatic Chaos Prism",
    badgeEmoji: "💠",
    primaryColor: "#ec4899",
    secondaryColor: "#8b5cf6",
    rgbGradient: "linear-gradient(135deg, #ec4899, #8b5cf6, #3b82f6, #10b981, #ec4899)",
    glowShadow: "0 0 40px rgba(236, 72, 153, 0.7)",
    nervousSystemVelocity: "Extreme Variance Across Axes",
    focusConsistency: "44% Dispersed Attention",
    recommendation: "Recenter your sovereign center. Immerse in the 432Hz YouTube sanctuary stream in the Celestial Vault.",
    soundHertz: 432,
    frequencyName: "432Hz Unified Recalibration",
    suggestedSpace: "The Celestial Vault"
  }
};

export const DAILY_AURA_STORAGE_KEY = "sukoon_daily_aura_profile_v1";

// Helper: Check if 24 hours have passed since last daily checkin
export const isDailyCheckinDue = (): boolean => {
  try {
    const raw = localStorage.getItem(DAILY_AURA_STORAGE_KEY);
    if (!raw) return true;
    const data: DiagnosticProfile = JSON.parse(raw);
    const lastTime = new Date(data.calculatedAt).getTime();
    const now = Date.now();
    const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;
    return isNaN(lastTime) || now - lastTime > TWENTY_FOUR_HOURS;
  } catch (e) {
    return true;
  }
};

export const getSavedDailyProfile = (): DiagnosticProfile | null => {
  try {
    const raw = localStorage.getItem(DAILY_AURA_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DiagnosticProfile;
  } catch (e) {
    return null;
  }
};

export const saveDailyAuraProfile = (profile: DiagnosticProfile) => {
  try {
    localStorage.setItem(DAILY_AURA_STORAGE_KEY, JSON.stringify(profile));
  } catch (e) {
    console.warn("Error saving daily aura profile", e);
  }
};

// Main Algorithmic Classifier: Maps 1-minute telemetry interaction into 1 of 15 Diagnostic Profile States
export function analyzeTelemetrySamples(samples: TelemetrySample[]): DiagnosticProfile {
  if (!samples || samples.length === 0) {
    // Default fallback to Stable
    const base = DIAGNOSTIC_PROFILES.Stable;
    return {
      ...base,
      id: `profile-${Date.now()}`,
      jitterIndex: 0.22,
      clickLatencyMs: 380,
      rhythmContinuityPct: 92,
      calculatedAt: new Date().toISOString()
    };
  }

  // Calculate aggregations
  const avgVelocity = samples.reduce((acc, s) => acc + s.velocity, 0) / samples.length;
  const avgJitter = samples.reduce((acc, s) => acc + s.jitter, 0) / samples.length;
  const avgClickLatency = samples.reduce((acc, s) => acc + s.clickLatency, 0) / samples.length;
  const maxCps = Math.max(...samples.map(s => s.cps));
  const avgRhythmContinuity = samples.reduce((acc, s) => acc + s.rhythmContinuity, 0) / samples.length;

  let state: DiagnosticStateName = "Stable";

  // Decision Tree Classifier
  if (avgVelocity > 800 || (maxCps >= 4.5 && avgJitter > 0.6)) {
    if (avgJitter > 0.65) state = "Panic";
    else state = "Angry";
  } else if (maxCps >= 3.2 || (avgVelocity > 500 && avgRhythmContinuity > 75)) {
    state = "Excited";
  } else if (avgJitter > 0.52) {
    if (avgVelocity > 350) state = "Overthinking";
    else if (avgClickLatency > 600) state = "Avoidance";
    else state = "Nervous";
  } else if (avgVelocity < 75 && avgClickLatency > 700) {
    if (avgRhythmContinuity < 50) state = "Exhausted";
    else if (avgJitter < 0.15) state = "Sad";
    else state = "Low";
  } else if (avgJitter > 0.42 && avgRhythmContinuity < 60) {
    state = "Emotional";
  } else if (avgVelocity > 180 && avgVelocity < 320 && avgJitter < 0.28 && avgRhythmContinuity > 85) {
    state = "Calculating";
  } else if (avgVelocity > 140 && avgVelocity < 260 && avgJitter < 0.22) {
    state = "Serious";
  } else if (avgRhythmContinuity > 88 && avgJitter < 0.35 && maxCps >= 1.5) {
    state = "Happy";
  } else if (avgJitter > 0.45 && avgRhythmContinuity < 55) {
    state = "Unstable";
  } else if (avgClickLatency > 850 && avgVelocity > 300) {
    state = "Surprised";
  } else {
    state = "Stable";
  }

  const base = DIAGNOSTIC_PROFILES[state];

  const profile: DiagnosticProfile = {
    ...base,
    id: `aura-${Date.now()}`,
    jitterIndex: Math.round(avgJitter * 100) / 100,
    clickLatencyMs: Math.round(avgClickLatency),
    rhythmContinuityPct: Math.round(avgRhythmContinuity),
    calculatedAt: new Date().toISOString()
  };

  saveDailyAuraProfile(profile);
  return profile;
}
