export interface Message {
  role: "user" | "assistant";
  content: string;
}

export interface SoundMixer {
  beats: number;
  rain: number;
  fire: number;
  coffee: number;
  typing: number;
  wind: number;
  distantTrain?: number;
  oceanWaves?: number;
  nightCrickets?: number;
  vintageOldies?: number;
  deskTyping?: number;
  softHumming?: number;
  distantGroupLaughter?: number;
  cricketsChorus?: number;
  monsoonFrogs?: number;
  dawnQuietBirds?: number;
  inAnotherRoom?: number;
  lowPassCutoff?: number;
  [key: string]: number | undefined;
}

export type SpaceId = "lofi" | "library" | "ghibli";

export interface StudySpace {
  id: SpaceId;
  name: string;
  description: string;
  longDescription: string;
  quote: string;
  themeColor: string; // Tailwind glow class
  textColor: string;
  primaryTone: string; // Sound preset primary
  thumbnail?: string;
  tag?: string;
}

export interface FocusSession {
  id: string;
  spaceId: SpaceId;
  spaceName: string;
  durationMinutes: number;
  date: string;
  completed: boolean;
  notes?: string;
}

export type BreathingState = "Inhale" | "Hold" | "Exhale" | "Pause";

export interface PresetData {
  beats?: number;
  rain?: number;
  fire?: number;
  coffee?: number;
  typing?: number;
  wind?: number;
  distantTrain?: number;
  oceanWaves?: number;
  nightCrickets?: number;
  vintageOldies?: number;
  deskTyping?: number;
  softHumming?: number;
  distantGroupLaughter?: number;
  cricketsChorus?: number;
  monsoonFrogs?: number;
  dawnQuietBirds?: number;
  title: string;
  breathingPattern: string;
  advice: string;
}

