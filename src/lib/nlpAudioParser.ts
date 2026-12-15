import { SoundMixer } from "../types";
import { PRESETS, SoundPreset } from "../data";

export interface ParsedCraftResult {
  mixer: SoundMixer;
  title: string;
  advice: string;
  matchedPresetName: string | null;
  isCustomCraft: boolean;
}

/**
 * Natural Language Audio Imagination Parser
 * Translates mood/scene prompts into exact percentage values for the 6 acoustic sliders:
 * - lofiChords (beats)
 * - heavyRain (rain)
 * - campfire (fire)
 * - cozyCafe (coffee)
 * - mechanicalKeyboard (typing)
 * - whisperingWind (wind)
 */
export function parseAmbiancePrompt(prompt: string): ParsedCraftResult {
  const text = prompt.toLowerCase().trim();

  // Keyword definitions & acoustic weights
  let weights: SoundMixer = {
    beats: 0,                   // lofiChords
    rain: 0,                    // heavyRain
    fire: 0,                    // campfire
    coffee: 0,                  // cozyCafe
    typing: 0,                  // mechanicalKeyboard
    wind: 0,                    // whisperingWind
    distantTrain: 0,            // distant train
    oceanWaves: 0,              // ocean waves
    nightCrickets: 0,           // night crickets
    vintageOldies: 0,           // 1940s-50s English vintage oldies in another room
    deskTyping: 0,              // soft membrane desk typing
    softHumming: 0,             // soft human humming
    distantGroupLaughter: 0,    // distant group chatter & laughter (600Hz lowpass + panner)
    cricketsChorus: 0,          // continuous cricket chorus
    monsoonFrogs: 0,            // rainy season monsoon frogs
    dawnQuietBirds: 0,          // early morning dawn birds
    inAnotherRoom: 0,           // 1 for active lowpass wall filter
    lowPassCutoff: 20000,
  };

  const rainKeywords = ["rain", "rainy", "storm", "downpour", "drizzle", "thunder", "water", "shower", "window", "wet", "puddle", "umbrella"];
  const fireKeywords = ["fire", "hearth", "campfire", "fireplace", "warm", "cozy", "wood", "crackle", "ember", "snow", "cabin", "winter", "flame", "hearthside"];
  const coffeeKeywords = ["cafe", "coffee", "bistro", "chatter", "restaurant", "espresso", "latte", "crowd", "people", "shop", "barista"];
  const typingKeywords = ["keyboard", "typing", "code", "coding", "work", "office", "terminal", "keys", "tech", "laptop", "developer", "sprint", "hacker"];
  const windKeywords = ["wind", "breeze", "draft", "snow", "mountain", "air", "storm", "forest", "whisper", "whispering", "outside", "nature", "swiss", "sky", "void", "altitude", "zen"];
  const beatsKeywords = ["lofi", "beats", "chords", "music", "code", "coding", "study", "studying", "chill", "night", "late night", "focus", "flow", "synth", "piano", "melody", "sprint", "relax", "meditation"];

  // Spatial & 16-Track keyword triggers
  const trainKeywords = ["train", "railway", "locomotive", "track", "transit", "station", "distant train"];
  const waveKeywords = ["ocean", "wave", "waves", "sea", "beach", "coast", "shore", "tide", "surf", "waterfall"];
  const cricketKeywords = ["cricket", "crickets", "night", "summer night", "bugs", "insects", "porch", "starry"];
  const deskTypingKeywords = ["desk typing", "soft keys", "membrane", "quiet keyboard", "study desk", "writing", "paper"];
  const vintageOldiesKeywords = ["vintage", "oldies", "1940s", "1950s", "gramophone", "retro", "old song", "radio through wall", "nostalgia"];
  const softHummingKeywords = ["humming", "hum", "soft voice", "lullaby", "soft humming", "gentle humming"];
  const groupLaughterKeywords = ["laughing", "laughter", "friends talking in distance", "friends talking", "group chatter", "distant laughter", "porch gathering", "chatter in distance"];
  const cricketChorusKeywords = ["night crickets chorus", "cricket chorus", "crickets chorus", "cricket ensemble", "crickets chirping together"];
  const monsoonFrogKeywords = ["monsoon frogs", "rainy season frogs", "frogs", "frog croak", "frog", "croaking", "monsoon night", "monsoon"];
  const dawnBirdKeywords = ["morning birds", "dawn birds", "birds chirping", "early morning", "dawn quiet birds", "birds", "chirping birds", "dawn"];
  const anotherRoomKeywords = ["another room", "adjacent room", "next room", "through wall", "through the wall", "muffled", "distant radio", "sleeping in another room"];

  // Detect keyword triggers
  const hasRain = rainKeywords.some((k) => text.includes(k));
  const hasFire = fireKeywords.some((k) => text.includes(k));
  const hasCoffee = coffeeKeywords.some((k) => text.includes(k));
  const hasTyping = typingKeywords.some((k) => text.includes(k));
  const hasWind = windKeywords.some((k) => text.includes(k));
  const hasBeats = beatsKeywords.some((k) => text.includes(k));
  const hasTrain = trainKeywords.some((k) => text.includes(k));
  const hasWaves = waveKeywords.some((k) => text.includes(k));
  const hasCrickets = cricketKeywords.some((k) => text.includes(k));
  const hasDeskTyping = deskTypingKeywords.some((k) => text.includes(k));
  const hasVintageOldies = vintageOldiesKeywords.some((k) => text.includes(k));
  const hasSoftHumming = softHummingKeywords.some((k) => text.includes(k));
  const hasGroupLaughter = groupLaughterKeywords.some((k) => text.includes(k));
  const hasCricketChorus = cricketChorusKeywords.some((k) => text.includes(k));
  const hasMonsoonFrogs = monsoonFrogKeywords.some((k) => text.includes(k));
  const hasDawnBirds = dawnBirdKeywords.some((k) => text.includes(k));
  const hasAnotherRoom = anotherRoomKeywords.some((k) => text.includes(k));

  // Intensity modifiers
  const isHeavy = ["heavy", "intense", "strong", "pouring", "blazing", "roaring", "loud", "deep"].some((m) => text.includes(m));
  const isSoft = ["soft", "light", "gentle", "faint", "slight", "subtle", "distant", "whisper"].some((m) => text.includes(m));

  const modifier = isHeavy ? 1.3 : isSoft ? 0.6 : 1.0;

  if (hasBeats) weights.beats = Math.min(100, Math.round(70 * modifier));
  if (hasRain) weights.rain = Math.min(100, Math.round(80 * modifier));
  if (hasFire) weights.fire = Math.min(100, Math.round(75 * modifier));
  if (hasCoffee) weights.coffee = Math.min(100, Math.round(75 * modifier));
  if (hasTyping) weights.typing = Math.min(100, Math.round(65 * modifier));
  if (hasWind) weights.wind = Math.min(100, Math.round(65 * modifier));
  if (hasTrain) weights.distantTrain = Math.min(100, Math.round(75 * modifier));
  if (hasWaves) weights.oceanWaves = Math.min(100, Math.round(80 * modifier));
  if (hasCrickets) weights.nightCrickets = Math.min(100, Math.round(70 * modifier));
  if (hasDeskTyping) weights.deskTyping = Math.min(100, Math.round(70 * modifier));
  if (hasVintageOldies) weights.vintageOldies = Math.min(100, Math.round(80 * modifier));
  if (hasSoftHumming) weights.softHumming = Math.min(100, Math.round(65 * modifier));
  if (hasGroupLaughter) weights.distantGroupLaughter = Math.min(100, Math.round(70 * modifier));
  if (hasCricketChorus) weights.cricketsChorus = Math.min(100, Math.round(75 * modifier));
  if (hasMonsoonFrogs) weights.monsoonFrogs = Math.min(100, Math.round(70 * modifier));
  if (hasDawnBirds) weights.dawnQuietBirds = Math.min(100, Math.round(65 * modifier));

  if (hasAnotherRoom || text.includes("through wall") || text.includes("muffled")) {
    weights.inAnotherRoom = 1;
    weights.lowPassCutoff = 550; // Warm muffling wall filter
    if (!hasVintageOldies && (hasBeats || text.includes("music"))) {
      weights.vintageOldies = 65;
    }
  }

  // Fallback if no specific keywords matched
  if (!hasBeats && !hasRain && !hasFire && !hasCoffee && !hasTyping && !hasWind) {
    weights = {
      beats: 50,
      rain: 35,
      fire: 25,
      coffee: 20,
      typing: 15,
      wind: 30,
    };
  } else if (!hasBeats) {
    // Keep subtle lofi backing unless explicitly muted
    if (!["no music", "silent music", "no beats", "mute beats"].some((k) => text.includes(k))) {
      weights.beats = 35;
    }
  }

  // Create clean title from prompt words
  const rawWords = prompt.split(" ").filter((w) => w.length > 2);
  const titleWords = rawWords.slice(0, 4).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  const title = titleWords || "Custom Atmosphere";

  const advice = `Acoustic frequency tuned for "${prompt}". Real-time Web Audio cross-fade synthesized.`;

  // Compare against CLASSIC SANCTUARY MIXES for smart matching
  let closestPreset: SoundPreset | null = null;
  let minDistance = Infinity;

  PRESETS.forEach((preset) => {
    const dist =
      Math.abs(weights.beats - preset.mixer.beats) +
      Math.abs(weights.rain - preset.mixer.rain) +
      Math.abs(weights.fire - preset.mixer.fire) +
      Math.abs(weights.coffee - preset.mixer.coffee) +
      Math.abs(weights.typing - preset.mixer.typing) +
      Math.abs(weights.wind - preset.mixer.wind);

    if (dist < minDistance) {
      minDistance = dist;
      closestPreset = preset;
    }
  });

  // Threshold for smart match (total variance <= 60 across 6 sliders)
  const isMatch = minDistance <= 60 && closestPreset !== null;
  const matchedPresetName = isMatch && closestPreset ? (closestPreset as SoundPreset).name : null;

  return {
    mixer: weights,
    title,
    advice,
    matchedPresetName,
    isCustomCraft: !isMatch,
  };
}
