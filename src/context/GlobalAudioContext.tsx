import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from "react";
import { soundEngine } from "../lib/soundEngine";

export type AudioEQPreset = "solfeggio-432" | "lofi-sanctuary" | "theta-clarity" | "warm-rain" | "crystal-focus";

export interface GlobalAudioContextType {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  isEqActive: boolean;
  selectedEqPreset: AudioEQPreset;
  isExpanded: boolean;
  isPlayerVisible: boolean;
  videoId: string;
  initialStartTime: number;
  trackTitle: string;
  trackArtist: string;
  togglePlay: () => void;
  play: () => void;
  pause: () => void;
  seek: (seconds: number) => void;
  setVolume: (vol: number) => void;
  toggleMute: () => void;
  toggleEq: () => void;
  setSelectedEqPreset: (preset: AudioEQPreset) => void;
  setIsExpanded: React.Dispatch<React.SetStateAction<boolean>>;
  setIsPlayerVisible: React.Dispatch<React.SetStateAction<boolean>>;
}

const GlobalAudioContext = createContext<GlobalAudioContextType | null>(null);

export const EQ_PRESETS_DATA: { id: AudioEQPreset; name: string; tag: string; freq: string; desc: string }[] = [
  {
    id: "solfeggio-432",
    name: "432Hz Solfeggio",
    tag: "AURA EQUILIBRIUM",
    freq: "432 Hz",
    desc: "Natural harmonic frequency to ease autonomic nervous tension and ground cognitive rhythm."
  },
  {
    id: "lofi-sanctuary",
    name: "Lofi Sanctuary",
    tag: "COZY MELLOW",
    freq: "Warm Tape",
    desc: "Gentle low-pass filtered beats with subtle harmonic vinyl warmth."
  },
  {
    id: "theta-clarity",
    name: "Theta Clarity",
    tag: "DEEP MEDITATION",
    freq: "6.5 Hz Wave",
    desc: "Binaural entrainment frequency to soothe rapid overactive Beta brainwaves."
  },
  {
    id: "warm-rain",
    name: "Warm Rain & Hearth",
    tag: "ACOUSTIC ISOLATION",
    freq: "Pink Noise",
    desc: "Continuous organic rain condensation and gentle crackling ember backdrop."
  },
  {
    id: "crystal-focus",
    name: "Crystal Resonance",
    tag: "HIGH SYNAPSE",
    freq: "528 Hz",
    desc: "Miracle tone associated with cellular balance and crystalline cognitive clarity."
  },
];

export const GlobalAudioProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const videoId = "wltaygS3ROU";
  const initialStartTime = 1079; // 17m59s
  const trackTitle = "432Hz Sanctuary Stream • Solfeggio Equilibrium";
  const trackArtist = "Cyberpunk Zen Sanctuary • Solfeggio 432Hz Master";

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(initialStartTime);
  const [duration, setDuration] = useState<number>(3600); // 1 hour continuous loop
  const [volume, setVolumeState] = useState<number>(75);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isEqActive, setIsEqActive] = useState<boolean>(true);
  const [selectedEqPreset, setSelectedEqPreset] = useState<AudioEQPreset>("solfeggio-432");
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [isPlayerVisible, setIsPlayerVisible] = useState<boolean>(true);

  const timerRef = useRef<any>(null);

  // Persistent Progress Ticker (0 network buffering)
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= duration) return initialStartTime;
          return prev + 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, duration, initialStartTime]);

  const play = () => {
    setIsPlaying(true);
    soundEngine.setMasterVolume(isMuted ? 0 : volume);
    if (isEqActive) {
      soundEngine.startSolfeggio432Hz();
    }
  };

  const pause = () => {
    setIsPlaying(false);
    soundEngine.stopSolfeggio432Hz();
  };

  const togglePlay = () => {
    soundEngine.playScribeTick();
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  };

  const seek = (seconds: number) => {
    setCurrentTime(seconds);
  };

  const setVolume = (vol: number) => {
    setVolumeState(vol);
    if (isMuted && vol > 0) setIsMuted(false);
    soundEngine.setMasterVolume(vol);
  };

  const toggleMute = () => {
    soundEngine.playScribeTick();
    if (isMuted) {
      setIsMuted(false);
      soundEngine.setMasterVolume(volume);
    } else {
      setIsMuted(true);
      soundEngine.setMasterVolume(0);
    }
  };

  const toggleEq = () => {
    soundEngine.playScribeTick();
    setIsEqActive(prev => {
      const next = !prev;
      if (next && isPlaying) {
        soundEngine.startSolfeggio432Hz();
      } else {
        soundEngine.stopSolfeggio432Hz();
      }
      return next;
    });
  };

  return (
    <GlobalAudioContext.Provider
      value={{
        isPlaying,
        currentTime,
        duration,
        volume,
        isMuted,
        isEqActive,
        selectedEqPreset,
        isExpanded,
        isPlayerVisible,
        videoId,
        initialStartTime,
        trackTitle,
        trackArtist,
        togglePlay,
        play,
        pause,
        seek,
        setVolume,
        toggleMute,
        toggleEq,
        setSelectedEqPreset,
        setIsExpanded,
        setIsPlayerVisible,
      }}
    >
      {children}
    </GlobalAudioContext.Provider>
  );
};

export const useGlobalAudio = (): GlobalAudioContextType => {
  const context = useContext(GlobalAudioContext);
  if (!context) {
    throw new Error("useGlobalAudio must be used within a GlobalAudioProvider");
  }
  return context;
};

export default GlobalAudioContext;
