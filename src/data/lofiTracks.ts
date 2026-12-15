export type LofiCategory = "focus" | "rain" | "dream" | "night" | "cafe";

export interface LofiTrack {
  id: string;
  title: string;
  category: LofiCategory;
  categoryLabel: string;
  filename: string;
  url: string;
}

export const LOFI_CATEGORY_LABELS: Record<LofiCategory, string> = {
  focus: "Focus",
  rain: "Rain",
  dream: "Dream",
  night: "Night",
  cafe: "Cafe",
};

const LOWERCASE_WORDS = new Set(["on", "the", "at", "of", "in", "to", "a", "an", "and", "for", "my"]);
const UPPERCASE_WORDS = new Set(["am", "pm", "lo", "fi", "eq", "dj"]);

export function formatTrackTitle(filename: string): string {
  const base = filename.replace(/\.mp3$/i, "");
  return base
    .split("-")
    .filter(Boolean)
    .map((word, index) => {
      const lower = word.toLowerCase();
      if (UPPERCASE_WORDS.has(lower)) return lower.toUpperCase();
      if (index > 0 && LOWERCASE_WORDS.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

function buildTrack(category: LofiCategory, filename: string, customTitle?: string): LofiTrack {
  return {
    id: `${category}/${filename.replace(/\.mp3$/i, "")}`,
    title: customTitle || formatTrackTitle(filename),
    category,
    categoryLabel: LOFI_CATEGORY_LABELS[category],
    filename,
    url: `/audio/lofi/${category}/${filename}`,
  };
}

export const LOFI_TRACKS: Record<LofiCategory, LofiTrack[]> = {
  focus: [
    buildTrack("focus", "2-am-debug-loop.mp3", "2 AM Debug Loop"),
    buildTrack("focus", "first-coffee-thoughts.mp3", "First Coffee Thoughts"),
    buildTrack("focus", "morning-pages.mp3", "Morning Pages"),
    buildTrack("focus", "stacks-of-quiet-hours.mp3", "Stacks of Quiet Hours"),
  ],
  rain: [
    buildTrack("rain", "amber-sidewalks.mp3", "Amber Sidewalks"),
    buildTrack("rain", "blossoms-on-the-pavement.mp3", "Blossoms on the Pavement"),
    buildTrack("rain", "embers-after-midnight.mp3", "Embers After Midnight"),
    buildTrack("rain", "fieldnotes-at-dawn.mp3", "Fieldnotes at Dawn"),
    buildTrack("rain", "fireplace-loop.mp3", "Fireplace Loop"),
  ],
  dream: [
    buildTrack("dream", "cathedral-hiss.mp3", "Cathedral Hiss"),
    buildTrack("dream", "green-after-midnight.mp3", "Green After Midnight"),
    buildTrack("dream", "moonlit-moss.mp3", "Moonlit Moss"),
    buildTrack("dream", "polar-afterglow.mp3", "Polar Afterglow"),
    buildTrack("dream", "soft-weightless-hours.mp3", "Soft Weightless Hours"),
  ],
  night: [
    buildTrack("night", "antenna-after-midnight.mp3", "Antenna After Midnight"),
    buildTrack("night", "last-call-at-table-nine.mp3", "Last Call at Table Nine"),
    buildTrack("night", "midnight-on-my-mind.mp3", "Midnight on My Mind"),
    buildTrack("night", "midnight-window-glow.mp3", "Midnight Window Glow"),
    buildTrack("night", "warm-mile-markers.mp3", "Warm Mile Markers"),
  ],
  cafe: [
    buildTrack("cafe", "dust-on-the-morning-keys.mp3", "Dust on the Morning Keys"),
    buildTrack("cafe", "pixel-quest-save-point.mp3", "Pixel Quest Save Point"),
    buildTrack("cafe", "porchlight-golden-hour.mp3", "Porchlight Golden Hour"),
    buildTrack("cafe", "sidewalk-slow-jam.mp3", "Sidewalk Slow Jam"),
    buildTrack("cafe", "soft-gold-sky.mp3", "Soft Gold Sky"),
    buildTrack("cafe", "window-seat-daydream.mp3", "Window Seat Daydream"),
  ],
};

export const ALL_LOFI_TRACKS: LofiTrack[] = [
  ...LOFI_TRACKS.focus,
  ...LOFI_TRACKS.rain,
  ...LOFI_TRACKS.dream,
  ...LOFI_TRACKS.night,
  ...LOFI_TRACKS.cafe,
];

export const MOOD_TO_LOFI_CATEGORY: Record<string, LofiCategory> = {
  // focus: Deep Focus, Productivity, Morning Recharge
  "deep-focus": "focus",
  productivity: "focus",
  "morning-recharge": "focus",
  "fresh-start": "focus",

  // rain: Rainy Day Mood, Overwhelmed, Winding Down
  "rainy-day-mood": "rain",
  overwhelmed: "rain",
  "winding-down": "rain",

  // dream: Daydreaming, Creative Spark, Random Surfing, Boredom
  daydreaming: "dream",
  "creative-spark": "dream",
  "random-surfing": "dream",
  boredom: "dream",

  // night: Late Night Vibes, Spend Quality Time
  "late-night-vibes": "night",
  "spend-quality-time": "night",

  // cafe: Coffee Break, Relax Time, Gaming Zone, Curious Mind
  "coffee-break": "cafe",
  "relax-time": "cafe",
  "gaming-zone": "cafe",
  "curious-mind": "cafe",
};

export function getLofiCategoryForMood(moodId?: string | null): LofiCategory {
  if (!moodId) return "focus";
  return MOOD_TO_LOFI_CATEGORY[moodId] || "focus";
}

export function getTracksForCategory(category: LofiCategory): LofiTrack[] {
  return LOFI_TRACKS[category] || LOFI_TRACKS.focus;
}

export function getTracksForMood(moodId?: string | null): LofiTrack[] {
  return getTracksForCategory(getLofiCategoryForMood(moodId));
}
