import React, { useState, useEffect, useRef } from "react";
import { ArrowLeft, MessageSquare, Volume2, VolumeX, Sparkles, Send, Users, BookOpen, Laptop, Zap, ExternalLink, Maximize2, Minimize2, Play, Pause, Moon, Eye, EyeOff, Gauge, Sliders } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { soundEngine } from "../lib/soundEngine";

interface StudySectionProps {
  onExitSubspace: () => void;
  ambientSoundsEnabled: boolean;
  onToggleAmbientSounds: () => void;
}

interface StudyVideo {
  id: string;
  title: string;
  location: string;
  country: string;
  category: "Lofi Focus" | "Rainy Desk" | "Aesthetic Bedroom" | "Café Vibe" | "Midnight Coding";
  description: string;
}

const STUDY_VIDEOS: StudyVideo[] = [
  {
    id: "eIoHJBA43lk",
    title: "Anime Study Girl Sanctuary",
    location: "Retro Tokyo Bedroom",
    country: "Japan",
    category: "Lofi Focus",
    description: "The classic study atmosphere. Warm desk lighting, a sleeping cat, and a slow-turning fan helping you focus."
  },
  {
    id: "OL3GnUnxrCc",
    title: "Cozy Bedroom Rain Loops",
    location: "Green Greenhouse Study",
    country: "Sweden",
    category: "Aesthetic Bedroom",
    description: "Write notes while soft neon light mixes with natural rain dripping down giant greenhouse windows."
  },
  {
    id: "YlnUCFUSyew",
    title: "Late Night Rain on Glass",
    location: "Seaside Attic Office",
    country: "Norway",
    category: "Rainy Desk",
    description: "Scribble on your journal as heavy storms beat against your desk window looking over moody Nordic fjords."
  },
  {
    id: "8WzW93KJ8FU",
    title: "Lofi Dream Desk Focus",
    location: "Cyberpunk Tokyo Tower view",
    country: "Japan",
    category: "Midnight Coding",
    description: "Sit next to high-tech screens and glowing vaporwave lights as neon trains zoom across Shinjuku lines."
  },
  {
    id: "waosMIRyDjw",
    title: "Aesthetic Café & Espresso Steam",
    location: "Rainy Seoul Coffee Shop",
    country: "South Korea",
    category: "Café Vibe",
    description: "Immerse yourself in gentle keyboard clacks, soft jazz notes, and the smell of roasting dark coffee beans."
  },
  {
    id: "tntOCGkgt98",
    title: "Autumn Leaves Study Nook",
    location: "Kyoto Forest Chalet",
    country: "Japan",
    category: "Lofi Focus",
    description: "Faded golden leaves drift outside a cozy wooden cabin. Settle down with smooth retro hip-hop beats."
  },
  {
    id: "5w6v1bL6y8s",
    title: "Neon Rain City Terminal",
    location: "Akihabara Cyber Lounge",
    country: "Japan",
    category: "Midnight Coding",
    description: "Code on terminal windows while enjoying soft synth patterns looking down over wet electronic streets."
  },
  {
    id: "7MvTzSgT1-g",
    title: "Snowy Window library",
    location: "Helsinki Fireplace Study",
    country: "Finland",
    category: "Café Vibe",
    description: "Soft snowflakes land gently outside a cozy warm study library. Sip hot cocoa while working on long-term goals."
  }
];

interface ChatMessage {
  id: string;
  sender: string;
  avatar: string;
  avatarColor: string;
  text: string;
  timestamp: Date;
  isBot: boolean;
}

const BOT_STUDY_PERSONAS = [
  { name: "Rin 🎧", avatar: "🎧", color: "text-purple-300 bg-purple-500/10 border-purple-500/20" },
  { name: "Haru 📚", avatar: "📚", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
  { name: "Minji ☕", avatar: "☕", color: "text-[#ffade0] bg-[#ffade0]/10 border-[#ffade0]/20" },
  { name: "Sora 💻", avatar: "💻", color: "text-cyan-300 bg-cyan-500/10 border-cyan-500/20" }
];

const STUDY_THOUGHTS = [
  "This lofi rhythm is hitting just right. My study productivity is spiking today!",
  "Are you guys working on coding, writing, or just chilling? I'm doing some biology reviews.",
  "Let's put on some pomodoro timers together! 25 minutes of deep focus.",
  "Nothing beats the sound of rain paired with a warm lofi synth track.",
  "Remember to take a sip of water and roll your shoulders back! Don't hunch.",
  "Honestly, writing code in this atmosphere is such a vibe.",
  "I'm feeling so focused right now. Glad I joined this study section.",
  "This scene makes me want to brew another cup of matcha latte."
];

const SCENE_POINTS_OF_VIEW: Record<string, string[]> = {
  "eIoHJBA43lk": [
    "The way the soft desk light reflects off the wood paneling with the sleeping cat is so serene.",
    "Look at that vintage room fan turning lazily in the background. It matches the lofi chords perfectly.",
    "Honestly, Rin's study room is the ultimate productivity standard. Sips matcha, flips page, repeats.",
    "Anyone else watching the sleeping kitty? That's my main motivation right now.",
    "I love how the warm yellow desk lamp cuts through the moody evening shadows of Tokyo.",
    "I'm matching my breathing with the slow, steady rhythm of the cat's breathing."
  ],
  "OL3GnUnxrCc": [
    "Those lush green greenhouse plants surrounding the workspace look so crisp. Peak bio-harmony!",
    "The way the neon pink and purple hues hit those monstera leaves is an absolute aesthetic dream.",
    "The rain trickling down those tall greenhouse glass panes over Sweden is incredibly grounding.",
    "Imagine coding in a high-tech glass greenhouse while a rainstorm washes over the roof.",
    "I can almost feel the oxygen-rich, fresh air of this plant-filled haven.",
    "The contrast of clean neon tubes and wild green ferns is my favorite design pairing."
  ],
  "YlnUCFUSyew": [
    "That stormy view overlooking the dark Norwegian fjords is majestic. Pure Nordic noir feel.",
    "Listening to the heavy wind and raindrops thrashing against that attic window while dry inside...",
    "There is something deeply comforting about being tucked under a cozy wooden roof during a massive storm.",
    "The warm lantern light on the desk makes this coastal attic feel like a safe-haven from the world.",
    "Scribbling on my physical journal right now, matching the scratching pen in the loop.",
    "Watching the distant sea lighthouse flash while working on coding projects... so therapeutic."
  ],
  "8WzW93KJ8FU": [
    "That view of Tokyo Tower glowing in the night sky is absolutely spectacular. Cyberpunk dreams.",
    "The vaporwave purple and hot cyan light bouncing off the dual-monitors is such a coder's vibe.",
    "Mesmerized by the neon passenger trains moving across the city lines in the background.",
    "Feels like I'm inside a high-tech Shinjuku penthouse writing lines of futuristic AI code.",
    "This lighting is so easy on the eyes. Keeps me alert and hyper-focused.",
    "Look at the rain streaking the glass with those colorful neon reflections!"
  ],
  "waosMIRyDjw": [
    "The delicate steam curling up from that hot espresso cup is so relaxing to watch.",
    "Seoul cafes always nail the warm wood-and-concrete interior look. So clean and spacious.",
    "The gentle, distant clatter of mugs and mechanical keyboard clicks makes me feel less lonely.",
    "I've got a hot latte right here next to my laptop to match this exact aesthetic.",
    "The raindrops on the street outside the cafe window make the inside feel twenty times cozier.",
    "That subtle jazz piano line blended with the lofi beat is pure auditory gold."
  ],
  "tntOCGkgt98": [
    "The golden Kyoto autumn leaves drifting outside the window are beautiful. Autumn has the best focus vibes.",
    "The forest chalet cabin looks so warm and inviting. Wood and warmth.",
    "The way the deep oranges and reds of the forest glow against the cool rain is spectacular.",
    "Sipping green tea while coding to match this Kyoto mountain chalet mood.",
    "This is the ultimate retreat. No car engines, no sirens, just falling leaves and acoustic beats.",
    "Those amber tones inside the wooden cottage are incredibly soothing."
  ],
  "5w6v1bL6y8s": [
    "The wet streets of Akihabara reflecting those giant neon billboards... stunning digital rain.",
    "This terminal view setup is exactly what I need for a deep-focus coding sprint.",
    "The low-frequency synthesizer pads are perfect for block-programming and logic flow.",
    "Akihabara at night, rain-slicked roads, and a terminal window. Peak cyberpunk vibe.",
    "Those glowing server lights and wet glass reflections are absolute eye candy.",
    "Anyone else debugging code with this Akihabara lounge playing in the background?"
  ],
  "7MvTzSgT1-g": [
    "The quiet library with the snow piling up outside the window is magical.",
    "The contrast of the freezing Helsinki snowfall and the blazing, crackling stone fireplace is perfect.",
    "Cozying up with some documentation while the fireplace logs slowly burn down.",
    "This feels like studying inside a beautiful, secluded Scandinavian monastery.",
    "Watching the snow drift down between the tall pine trees is so pacifying.",
    "I love the soft light coming from the candle jars on the bookshelves."
  ]
};

const LOCATION_STUDY_THOUGHTS: Record<string, string[]> = {
  Japan: [
    "Tokyo vibes are unmatched. The perfect blend of traditional lofi and cyberpunk cozy.",
    "Rin looks so serene studying next to the window. Absolute goals.",
    "Ah, a rainy evening in Gion or Akihabara is exactly where I'd love to study."
  ],
  Sweden: [
    "The Nordic rainy aesthetic is perfect for deep-focus concentration.",
    "All those green greenhouse plants look so refreshing. Clean air vibes!"
  ],
  Norway: [
    "A cozy attic over the fjords... I would get so much writing done there.",
    "The moody lighting is spectacular. So dark and comforting."
  ],
  "South Korea": [
    "Seoul cafes always have the absolute best aesthetic study tables.",
    "I can practically hear the gentle clinking of cups and hushed gossip in the background."
  ]
};

export default function StudySection({
  onExitSubspace,
  ambientSoundsEnabled,
  onToggleAmbientSounds
}: StudySectionProps) {
  const [selectedVideo, setSelectedVideo] = useState<StudyVideo | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [showLocationOverlay, setShowLocationOverlay] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [userJoined, setUserJoined] = useState(false);
  const [userInput, setUserInput] = useState("");
  const [isBotTyping, setIsBotTyping] = useState(false);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const chatContainerRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const playerContainerRef = useRef<HTMLDivElement | null>(null);

  // Video Premium Custom Settings States
  const [activeFilter, setActiveFilter] = useState<"none" | "warm" | "cool" | "vintage" | "vibrant" | "dream">("none");
  const [eqPreset, setEqPreset] = useState<"flat" | "bass" | "vocal" | "lofi" | "ambient">("flat");
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isCinemaMode, setIsCinemaMode] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [volume, setVolume] = useState<number>(80);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [videoQuality, setVideoQuality] = useState<string>("default");

  // Spatial Focus Halo Monolith States
  const [haloMinutes, setHaloMinutes] = useState<number>(25);
  const [haloTimeRemaining, setHaloTimeRemaining] = useState<number>(25 * 60);
  const [isHaloActive, setIsHaloActive] = useState<boolean>(false);
  const [rainCondensationActive, setRainCondensationActive] = useState<boolean>(true);

  // Halo countdown effect
  useEffect(() => {
    let interval: any = null;
    if (isHaloActive && haloTimeRemaining > 0) {
      interval = setInterval(() => {
        setHaloTimeRemaining(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            setIsHaloActive(false);
            soundEngine.playHaloChime();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isHaloActive, haloTimeRemaining]);

  const toggleHaloTimer = (minutes?: number) => {
    if (minutes !== undefined && minutes !== haloMinutes) {
      setHaloMinutes(minutes);
      setHaloTimeRemaining(minutes * 60);
      setIsHaloActive(true);
      soundEngine.playHaloChime();
    } else {
      if (!isHaloActive && haloTimeRemaining === 0) {
        setHaloTimeRemaining(haloMinutes * 60);
      }
      setIsHaloActive(!isHaloActive);
      if (!isHaloActive) {
        soundEngine.playHaloChime();
      }
    }
  };

  const resetHaloTimer = () => {
    setIsHaloActive(false);
    setHaloTimeRemaining(haloMinutes * 60);
  };

  const formatHaloDisplay = () => {
    const m = Math.floor(haloTimeRemaining / 60);
    const s = haloTimeRemaining % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const haloProgress = 1 - (haloTimeRemaining / (haloMinutes * 60));

  // Floating Controls Auto-hide & click feedback states
  const [showControls, setShowControls] = useState(true);
  const [flashPlayState, setFlashPlayState] = useState<"play" | "pause" | null>(null);
  const controlsTimeoutRef = useRef<any>(null);

  // Sleep Countdown Timer States
  const [sleepTimerOption, setSleepTimerOption] = useState<number>(0); // 0 = off, 15, 30, 45, 60
  const [timeLeft, setTimeLeft] = useState<number>(0); // in seconds
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  // Reset player state when changing videos
  useEffect(() => {
    setIsVideoPlaying(true);
    setIsVideoMuted(true);
    setPlaybackSpeed(1.0);
    setIsCinemaMode(false);
    setSleepTimerOption(0);
    setTimeLeft(0);
    setIsTimerRunning(false);
    setVolume(80);
    setCurrentTime(0);
    setVideoQuality("default");
    setShowControls(true);
    setFlashPlayState(null);
  }, [selectedVideo]);

  const handleMouseMovePlayer = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = setTimeout(() => {
      if (isVideoPlaying) {
        setShowControls(false);
      }
    }, 3000);
  };

  const handleMouseLeavePlayer = () => {
    if (isVideoPlaying) {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, 1000);
    }
  };

  useEffect(() => {
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, []);

  // Local playhead tracking for seeking
  useEffect(() => {
    let playheadInterval: any;
    if (isVideoPlaying && selectedVideo) {
      playheadInterval = setInterval(() => {
        setCurrentTime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(playheadInterval);
  }, [isVideoPlaying, selectedVideo]);

  const sendPlayerCommand = (func: string, args: any = "") => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      try {
        iframeRef.current.contentWindow.postMessage(
          JSON.stringify({ event: "command", func, args }),
          "*"
        );
      } catch (e) {
        console.error("Failed to post message to iframe", e);
      }
    }
  };

  const handleTogglePlay = () => {
    if (isVideoPlaying) {
      sendPlayerCommand("pauseVideo");
      setIsVideoPlaying(false);
      setFlashPlayState("pause");
    } else {
      sendPlayerCommand("playVideo");
      setIsVideoPlaying(true);
      // Re-apply playback speed on play just in case
      sendPlayerCommand("setPlaybackRate", playbackSpeed);
      setFlashPlayState("play");
    }
    setTimeout(() => setFlashPlayState(null), 500);
  };

  const handleToggleMute = () => {
    if (isVideoMuted) {
      sendPlayerCommand("unMute");
      setIsVideoMuted(false);
    } else {
      sendPlayerCommand("mute");
      setIsVideoMuted(true);
    }
  };

  const handlePlaybackSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    sendPlayerCommand("setPlaybackRate", speed);
  };

  const handleSelectSleepTimer = (mins: number) => {
    setSleepTimerOption(mins);
    if (mins > 0) {
      setTimeLeft(mins * 60);
      setIsTimerRunning(true);
    } else {
      setTimeLeft(0);
      setIsTimerRunning(false);
    }
  };

  // Timer countdown handler
  useEffect(() => {
    let intervalId: any;
    if (isTimerRunning && timeLeft > 0) {
      intervalId = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(intervalId);
            setIsTimerRunning(false);
            setSleepTimerOption(0);
            sendPlayerCommand("pauseVideo");
            setIsVideoPlaying(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setIsTimerRunning(false);
    }
    return () => clearInterval(intervalId);
  }, [isTimerRunning, timeLeft]);

  const formatTimeLeft = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const formatElapsedTime = (totalSecs: number) => {
    const hours = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    if (hours > 0) {
      return `${hours}:${mins < 10 ? "0" : ""}${mins}:${secs < 10 ? "0" : ""}${secs}`;
    }
    return `${mins < 10 ? "0" : ""}${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const handleSeekForward = () => {
    const newTime = currentTime + 15;
    setCurrentTime(newTime);
    sendPlayerCommand("seekTo", [newTime, true]);
  };

  const handleSeekBackward = () => {
    const newTime = Math.max(0, currentTime - 15);
    setCurrentTime(newTime);
    sendPlayerCommand("seekTo", [newTime, true]);
  };

  const handleScrubTimeline = (seconds: number) => {
    setCurrentTime(seconds);
    sendPlayerCommand("seekTo", [seconds, true]);
  };

  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume);
    sendPlayerCommand("setVolume", newVolume);
    if (newVolume > 0 && isVideoMuted) {
      sendPlayerCommand("unMute");
      setIsVideoMuted(false);
    } else if (newVolume === 0 && !isVideoMuted) {
      sendPlayerCommand("mute");
      setIsVideoMuted(true);
    }
  };

  const handleVideoQualityChange = (quality: string) => {
    setVideoQuality(quality);
    sendPlayerCommand("setPlaybackQuality", quality);
  };

  const handleToggleFullscreen = () => {
    if (!playerContainerRef.current) return;
    if (!document.fullscreenElement) {
      playerContainerRef.current.requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch(err => console.error("Fullscreen error", err));
    } else {
      document.exitFullscreen()
        .then(() => setIsFullscreen(false))
        .catch(err => console.error("Exit fullscreen error", err));
    }
  };

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  const FILTER_STYLES = {
    none: "",
    warm: "sepia(0.25) saturate(1.25) contrast(1.05) brightness(0.95)",
    cool: "hue-rotate(200deg) saturate(1.15) brightness(0.9) contrast(1.1)",
    vintage: "sepia(0.4) saturate(0.85) contrast(0.95) brightness(0.92)",
    vibrant: "saturate(1.5) contrast(1.2) brightness(1.03)",
    dream: "contrast(0.95) saturate(1.1) brightness(1.05) blur(0.6px)"
  };

  const renderEqualizerBars = () => {
    // Generate bars dynamically with tailored animation styles
    const barsCount = 5;
    const bars = [];
    
    for (let i = 0; i < barsCount; i++) {
      let animName = "eq-flat";
      let duration = "0.6s";
      let delay = `${i * 0.1}s`;

      if (eqPreset === "bass") {
        animName = i < 2 ? "eq-bass-heavy" : "eq-bass-light";
        duration = i < 2 ? "0.4s" : "0.7s";
      } else if (eqPreset === "lofi") {
        animName = i < 3 ? "eq-lofi-heavy" : "eq-lofi-muted";
        duration = i < 3 ? "0.5s" : "0.9s";
      } else if (eqPreset === "vocal") {
        animName = (i === 2 || i === 3) ? "eq-vocal-mid" : "eq-vocal-side";
        duration = (i === 2 || i === 3) ? "0.3s" : "0.7s";
      } else if (eqPreset === "ambient") {
        animName = "eq-ambient";
        duration = `${1.0 + i * 0.15}s`;
      } else {
        // flat
        animName = "eq-flat";
        duration = `${0.5 + (i % 3) * 0.1}s`;
      }

      bars.push(
        <div
          key={i}
          className="w-1 rounded-full bg-cyan-400"
          style={{
            animationName: animName,
            animationDuration: duration,
            animationTimingFunction: "ease-in-out",
            animationIterationCount: "infinite",
            animationDirection: "alternate",
            animationDelay: delay,
            height: "100%"
          }}
        />
      );
    }
    return bars;
  };

  const categories = ["All", "Lofi Focus", "Rainy Desk", "Aesthetic Bedroom", "Café Vibe", "Midnight Coding"];
  const filteredVideos = activeCategory === "All"
    ? STUDY_VIDEOS
    : STUDY_VIDEOS.filter(v => v.category === activeCategory);

  // Scroll to bottom without browser window/screen refocusing
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages, isBotTyping]);

  // Handle overlay
  useEffect(() => {
    if (selectedVideo) {
      setShowLocationOverlay(true);
      const timer = setTimeout(() => {
        setShowLocationOverlay(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [selectedVideo]);

  // Simulated Chat Bot Conversation loop
  useEffect(() => {
    if (!selectedVideo) {
      setChatMessages([]);
      return;
    }

    const initialMsgs: ChatMessage[] = [
      {
        id: "stud-init-1",
        sender: "Rin 🎧",
        avatar: "🎧",
        avatarColor: "text-purple-300 bg-purple-500/10 border-purple-500/20",
        text: `Hey study squad! Grabbed my headphones and ready to tackle some assignments. Beautiful theme here in ${selectedVideo.location}.`,
        timestamp: new Date(Date.now() - 25000),
        isBot: true
      },
      {
        id: "stud-init-2",
        sender: "Haru 📚",
        avatar: "📚",
        avatarColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
        text: `Hey Rin! Same, opening my textbooks now. Let's stay accountable and focused.`,
        timestamp: new Date(Date.now() - 10000),
        isBot: true
      }
    ];
    setChatMessages(initialMsgs);

    const interval = setInterval(() => {
      const bot = BOT_STUDY_PERSONAS[Math.floor(Math.random() * BOT_STUDY_PERSONAS.length)];
      
      // Determine bot-specific personalized thought text
      let thoughtText = "";
      const isEastAsian = selectedVideo.country === "Japan" || selectedVideo.country === "South Korea";
      
      if (bot.name.includes("Rin")) {
        const asianThoughts = [
          `Just put on some vintage Japanese lofi beats. Fits this ${selectedVideo.location} vibe perfectly! 🎧`,
          `The soft night lights here remind me of Tokyo's quiet lo-fi alleys. *Sips matcha*`,
          `This scene makes me want to brew another cup of warm green tea.`,
          `Anyone else matching their rhythm to these slow lofi drums? 🎧`
        ];
        const generalThoughts = [
          `This lofi track has the best chill bassline. Helping me breeze through my biology flashcards! 🎧`,
          `Headphones on, world off. Let's melt into these chords and get some work done.`,
          `My matcha latte is warm and the sound is crisp. Peak studying vibes!`,
          `Honestly, listening to these mellow guitar riffs is such a focus hack.`
        ];
        const pool = isEastAsian ? asianThoughts : generalThoughts;
        thoughtText = pool[Math.floor(Math.random() * pool.length)];
      } 
      else if (bot.name.includes("Haru")) {
        const asianThoughts = [
          `Taking a quick posture check! Remember to roll your shoulders back and drink some water. 📚`,
          `This structured study nook is so inspiring. Time to smash this textbook chapter!`,
          `Let's put on some pomodoro timers together! 25 minutes of deep focus. 📚`
        ];
        const generalThoughts = [
          `Starting a fresh 25-minute Pomodoro block. Who is staying accountable with me? 📚`,
          `Textbook open, mind clear. Let's make some serious progress today, squad.`,
          `Remember to stretch your neck and look away from the screen for a bit! Eyes need rest too.`,
          `Keeping a steady pace. Consistency beats intensity every single time!`
        ];
        const pool = isEastAsian ? asianThoughts : generalThoughts;
        thoughtText = pool[Math.floor(Math.random() * pool.length)];
      } 
      else if (bot.name.includes("Minji")) {
        const asianThoughts = [
          `The rain outside in this scene makes me crave a hot sweet potato latte. ☕`,
          `Writing down my daily goals in my physical diary. The warm espresso steam is so cozy!`,
          `This café vibe is exactly the sanctuary I needed today. ☕`
        ];
        const generalThoughts = [
          `Just brewed a fresh hazelnut coffee. This warm lighting is my absolute dream workspace! ☕`,
          `Listening to the rain patter against the window while writing notes. So incredibly comforting.`,
          `I'm nibbling on a warm cookie. Treating myself for reaching my study targets today!`,
          `Cozy lighting makes all the difference when you're working on tough assignments.`
        ];
        const pool = isEastAsian ? asianThoughts : generalThoughts;
        thoughtText = pool[Math.floor(Math.random() * pool.length)];
      } 
      else {
        // Sora 💻
        const asianThoughts = [
          `Coding in this Akihabara-style cyber neon lounge is next-level. Those mechanical key clicks! 💻`,
          `This city transit view is perfect for my midnight debugging session. Vaporwave dreams!`,
          `This background matches my terminal color theme perfectly. Getting so much work done.`
        ];
        const generalThoughts = [
          `Just customized my IDE color theme to match this glowing background! Neon keeps me coding. 💻`,
          `Listening to keyboard typing sounds to double my focus. Time to squash these bugs!`,
          `Loving these deep ambient tracks. Getting a solid 200 lines of clean, refactored code written.`,
          `Terminal is compiled, tests are green. Feels amazing to make progress! 💻`
        ];
        const pool = isEastAsian ? asianThoughts : generalThoughts;
        thoughtText = pool[Math.floor(Math.random() * pool.length)];
      }

      const newMsg: ChatMessage = {
        id: Date.now().toString(),
        sender: bot.name,
        avatar: bot.avatar,
        avatarColor: bot.color,
        text: thoughtText,
        timestamp: new Date(),
        isBot: true
      };

      setChatMessages(prev => [...prev, newMsg]);
    }, 14000 + Math.random() * 8000); // 14-22 seconds

    return () => clearInterval(interval);
  }, [selectedVideo]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || !selectedVideo) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "You (Focus Mode)",
      avatar: "👤",
      avatarColor: "text-purple-400 bg-purple-500/15 border-purple-400/30",
      text: userInput.trim(),
      timestamp: new Date(),
      isBot: false
    };

    setChatMessages(prev => [...prev, userMsg]);
    const inputSnapshot = userInput.trim().toLowerCase();
    setUserInput("");

    setIsBotTyping(true);
    setTimeout(() => {
      setIsBotTyping(false);

      const bot = BOT_STUDY_PERSONAS[Math.floor(Math.random() * BOT_STUDY_PERSONAS.length)];
      let replyText = "";

      if (inputSnapshot.includes("study") || inputSnapshot.includes("exam") || inputSnapshot.includes("test") || inputSnapshot.includes("assignment") || inputSnapshot.includes("work")) {
        const studyReplies = [
          `You've got this! Remember to take short breaks so your brain can process the concepts.`,
          `Study hard, friend! Let's get that A. What subject are you grinding on?`,
          `Decluttering your mind is step one. Let this lofi loop help you flow through the task.`
        ];
        replyText = studyReplies[Math.floor(Math.random() * studyReplies.length)];
      } else if (inputSnapshot.includes("code") || inputSnapshot.includes("coding") || inputSnapshot.includes("program") || inputSnapshot.includes("developer")) {
        const codeReplies = [
          `Coding in a lofi room is peak comfort. Hope your bugs get resolved easily!`,
          `Make sure to stretch your hands! Carpal tunnel is real. Stay hydrated too!`,
          `Lofi beats and clean lines of code... absolute Zen.`
        ];
        replyText = codeReplies[Math.floor(Math.random() * codeReplies.length)];
      } else if (inputSnapshot.includes("tired") || inputSnapshot.includes("sleepy") || inputSnapshot.includes("exhausted") || inputSnapshot.includes("hard")) {
        const tiredReplies = [
          `Hang in there! Maybe it's time for a 5-minute breathing session. Focus on the slow exhale.`,
          `Make sure to stand up and stretch! Get some blood flowing. We're proud of your effort.`,
          `Rest is also a part of work. If you need to sleep, don't feel guilty. Take care of yourself!`
        ];
        replyText = tiredReplies[Math.floor(Math.random() * tiredReplies.length)];
      } else {
        const generalReplies = [
          `Exactly! The atmosphere here really helps clear all the clutter from my head.`,
          `That sounds wonderful. Let's keep working diligently together!`,
          `Yeah! We've got a great study squad going today. Glad you're here.`,
          `Agreed! Love having you in the loop.`
        ];
        replyText = generalReplies[Math.floor(Math.random() * generalReplies.length)];
      }

      const botMsg: ChatMessage = {
        id: `bot-reply-${Date.now()}`,
        sender: bot.name,
        avatar: bot.avatar,
        avatarColor: bot.color,
        text: replyText,
        timestamp: new Date(),
        isBot: true
      };

      setChatMessages(prev => [...prev, botMsg]);
    }, 1500 + Math.random() * 1200);
  };

  return (
    <div id="study-section-subspace" className="space-y-6">
      
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-500/10 text-[#ecb1ff] shadow-[0_0_15px_rgba(236,177,255,0.15)]">
            <Laptop className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              Study Section <span className="text-[9px] bg-purple-500/20 text-purple-300 font-mono font-bold px-2 py-0.5 rounded-full border border-purple-400/20">STUDY ROOM</span>
            </h2>
            <p className="text-[10px] text-gray-400">Stream highly aesthetic chill-out rooms paired with accountability companion bots.</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3 self-stretch md:self-auto justify-between border-t border-white/5 pt-3.5 md:pt-0 md:border-0">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Universal Ambient Loops:</span>
            <button
              onClick={onToggleAmbientSounds}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold tracking-wider uppercase transition-all ${
                ambientSoundsEnabled
                  ? "bg-purple-500/15 border border-purple-400 text-purple-300 shadow-[0_0_10px_rgba(236,177,255,0.15)]"
                  : "bg-black/30 border border-white/5 text-gray-500 hover:text-white"
              }`}
            >
              {ambientSoundsEnabled ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
              {ambientSoundsEnabled ? "Active (ON)" : "Muted (OFF)"}
            </button>
          </div>

          {selectedVideo && (
            <button
              onClick={() => setSelectedVideo(null)}
              className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white bg-white/5 border border-white/5 hover:border-white/15 px-3.5 py-1.5 rounded-full transition-all"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Grid
            </button>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!selectedVideo ? (
          // Grid of study spaces with Spatial Focus Halo Hero
          <motion.div
            key="study-grid"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-8"
          >
            {/* ========================================== */}
            {/* THE ARCHITECT'S MONOLITH & SPATIAL FOCUS HALO */}
            {/* ========================================== */}
            <div className="p-6 md:p-8 rounded-[32px] bg-black/60 backdrop-blur-3xl border border-white/10 shadow-2xl relative overflow-hidden">
              {/* Raindrop condensation overlay layer */}
              {rainCondensationActive && (
                <div 
                  className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px] animate-pulse" 
                  style={{ animationDuration: "6s" }} 
                />
              )}

              <div className="flex flex-col lg:flex-row items-center justify-between gap-8 relative z-10">
                {/* Left: Halo Monolith Specs & Timer Selectors */}
                <div className="space-y-4 max-w-lg text-center lg:text-left">
                  <div className="flex items-center justify-center lg:justify-start gap-2">
                    <span className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-[9px] font-mono font-bold text-cyan-300 uppercase tracking-widest flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3 text-cyan-300" />
                      THE ARCHITECT'S MONOLITH
                    </span>
                    <span className="text-[10px] font-mono text-stone-400">
                      SPATIAL FOCUS HALO
                    </span>
                  </div>

                  <h3 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">
                    Luminescent Focus Halo
                  </h3>

                  <p className="text-xs md:text-sm text-stone-300 font-light leading-relaxed">
                    A zero-friction deep-work chamber. The breathing ring synchronizes with your task intervals while rain condensation flows down the glass facade.
                  </p>

                  {/* Focus Duration Selectors */}
                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-1">
                    <button
                      onClick={() => toggleHaloTimer(25)}
                      className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
                        haloMinutes === 25
                          ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 shadow-[0_0_15px_rgba(6,182,212,0.2)]"
                          : "bg-white/5 border border-white/10 text-stone-400 hover:text-white"
                      }`}
                    >
                      25m Deep Work
                    </button>
                    <button
                      onClick={() => toggleHaloTimer(50)}
                      className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
                        haloMinutes === 50
                          ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 shadow-[0_0_15px_rgba(6,182,212,0.2)]"
                          : "bg-white/5 border border-white/10 text-stone-400 hover:text-white"
                      }`}
                    >
                      50m Ultra Flow
                    </button>
                    <button
                      onClick={() => toggleHaloTimer(5)}
                      className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
                        haloMinutes === 5
                          ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 shadow-[0_0_15px_rgba(6,182,212,0.2)]"
                          : "bg-white/5 border border-white/10 text-stone-400 hover:text-white"
                      }`}
                    >
                      5m Reset Breath
                    </button>
                  </div>
                </div>

                {/* Right: Center Breathing Halo Ring */}
                <div className="relative flex flex-col items-center justify-center">
                  <div className="relative w-48 h-48 md:w-56 md:h-56 flex items-center justify-center">
                    {/* SVG Circular Progress Ring */}
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="50%"
                        cy="50%"
                        r="42%"
                        className="stroke-white/10"
                        strokeWidth="3"
                        fill="transparent"
                      />
                      <circle
                        cx="50%"
                        cy="50%"
                        r="42%"
                        className="stroke-cyan-400 transition-all duration-1000"
                        strokeWidth="3"
                        strokeDasharray={2 * Math.PI * 90}
                        strokeDashoffset={2 * Math.PI * 90 * (1 - haloProgress)}
                        strokeLinecap="round"
                        fill="transparent"
                        style={{ filter: "drop-shadow(0 0 8px rgba(6, 182, 212, 0.6))" }}
                      />
                    </svg>

                    {/* Ambient Breathing Luminescence */}
                    <motion.div
                      animate={{
                        scale: isHaloActive ? [1, 1.08, 1] : 1,
                        opacity: isHaloActive ? [0.4, 0.7, 0.4] : 0.3,
                      }}
                      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                      className="absolute inset-4 rounded-full bg-cyan-400/10 blur-xl pointer-events-none"
                    />

                    {/* Center Display */}
                    <div className="absolute flex flex-col items-center justify-center text-center">
                      <span className="text-3xl md:text-4xl font-black font-mono text-white tracking-wider">
                        {formatHaloDisplay()}
                      </span>
                      <span className="text-[10px] font-mono text-cyan-300 uppercase tracking-widest mt-1">
                        {isHaloActive ? "Focus Active" : "Paused"}
                      </span>
                    </div>
                  </div>

                  {/* Halo Control Buttons */}
                  <div className="flex items-center gap-3 mt-4">
                    <button
                      onClick={() => toggleHaloTimer()}
                      className={`px-6 py-2.5 rounded-full text-xs font-mono font-bold uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-lg active:scale-95 ${
                        isHaloActive
                          ? "bg-rose-500/20 border border-rose-500/40 text-rose-200 hover:bg-rose-500/30"
                          : "bg-gradient-to-r from-cyan-400 to-teal-300 text-stone-950 hover:brightness-110 shadow-[0_0_20px_rgba(6,182,212,0.3)]"
                      }`}
                    >
                      {isHaloActive ? (
                        <>
                          <Pause className="w-3.5 h-3.5 fill-current" />
                          <span>Pause</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Start Flow</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={resetHaloTimer}
                      className="p-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-stone-400 hover:text-white transition-all active:scale-95"
                      title="Reset Halo Timer"
                    >
                      <Zap className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Category selection scroll bar */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide whitespace-nowrap border transition-all ${
                    activeCategory === cat
                      ? "bg-gradient-to-r from-purple-500/15 to-cyan-500/15 border-purple-400 text-purple-300"
                      : "bg-black/20 border-white/5 text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVideos.map(video => {
                const thumbUrl = `https://img.youtube.com/vi/${video.id}/hqdefault.jpg`;
                return (
                  <motion.div
                    key={video.id}
                    whileHover={{ y: -5 }}
                    onClick={() => setSelectedVideo(video)}
                    className="group bg-[#141416]/50 border border-white/5 hover:border-purple-500/20 rounded-2xl overflow-hidden cursor-pointer shadow-xl relative"
                  >
                    <div className="relative aspect-video w-full overflow-hidden bg-black/40">
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80 z-10" />
                      
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
                        <div className="p-3.5 rounded-full bg-purple-500/20 text-[#ecb1ff] border border-purple-500/40 shadow-[0_0_20px_rgba(236,177,255,0.4)] backdrop-blur-md scale-95 group-hover:scale-100 transition-transform">
                          <BookOpen className="h-5 w-5 animate-pulse" />
                        </div>
                      </div>

                      <img
                        src={thumbUrl}
                        alt={video.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80 group-hover:opacity-95"
                      />

                      <span className="absolute top-3 left-3 bg-black/60 border border-white/10 text-[9px] uppercase font-bold text-purple-300 px-2 py-0.5 rounded-md z-20">
                        {video.category}
                      </span>

                      <span className="absolute bottom-3 right-3 text-[10px] font-mono text-gray-400 uppercase z-20 flex items-center gap-1.5">
                        📍 {video.country}
                      </span>
                    </div>

                    <div className="p-5 space-y-2">
                      <h3 className="font-sans font-bold text-white text-sm group-hover:text-[#ecb1ff] transition-colors">
                        {video.title}
                      </h3>
                      <p className="text-xs text-gray-400 font-mono font-medium">
                        {video.location}
                      </p>
                      <p className="text-[11px] text-gray-500 leading-relaxed">
                        {video.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        ) : (
          // Cinema panel with chat
          <motion.div
            key="study-cinema-panel"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative"
          >
            {/* Ambient Darkened Backdrop for Cinema Mode */}
            <AnimatePresence>
              {isCinemaMode && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.96 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setIsCinemaMode(false)}
                  className="fixed inset-0 bg-black/95 z-[25] cursor-pointer transition-all duration-700 backdrop-blur-md"
                />
              )}
            </AnimatePresence>

            {/* 16:9 player */}
            <div className={`lg:col-span-8 flex flex-col space-y-4 transition-all duration-500 ${isCinemaMode ? "z-[28] relative" : ""}`}>
              <div
                ref={playerContainerRef}
                onMouseMove={handleMouseMovePlayer}
                onMouseLeave={handleMouseLeavePlayer}
                className={`relative w-full aspect-video rounded-3xl overflow-hidden shadow-[0_25px_50px_-12px_rgba(0,0,0,0.8)] border border-white/10 bg-black group transition-all duration-500 ${
                  isCinemaMode ? "ring-2 ring-purple-500/30 scale-[1.01]" : ""
                } ${!showControls && isVideoPlaying ? "cursor-none" : ""}`}
              >
                <iframe
                  ref={iframeRef}
                  title={selectedVideo.title}
                  src={`https://www.youtube-nocookie.com/embed/${selectedVideo.id}?autoplay=1&mute=1&loop=1&playlist=${selectedVideo.id}&controls=0&modestbranding=1&rel=0&iv_load_policy=3&showinfo=0&playsinline=1&enablejsapi=1`}
                  allow="autoplay; encrypted-media"
                  allowFullScreen
                  style={{ filter: FILTER_STYLES[activeFilter] }}
                  className="w-full h-full border-0 absolute inset-0 z-10 transition-all duration-500"
                />

                {/* CSS Animations for Equalizer */}
                <style>{`
                  @keyframes eq-flat {
                    0%, 100% { height: 20%; }
                    50% { height: 100%; }
                  }
                  @keyframes eq-bass-heavy {
                    0%, 100% { height: 35%; }
                    50% { height: 100%; }
                  }
                  @keyframes eq-bass-light {
                    0%, 100% { height: 10%; }
                    50% { height: 45%; }
                  }
                  @keyframes eq-lofi-heavy {
                    0%, 100% { height: 20%; }
                    50% { height: 70%; }
                  }
                  @keyframes eq-lofi-muted {
                    0%, 100% { height: 10%; }
                    50% { height: 25%; }
                  }
                  @keyframes eq-vocal-mid {
                    0%, 100% { height: 25%; }
                    50% { height: 95%; }
                  }
                  @keyframes eq-vocal-side {
                    0%, 100% { height: 15%; }
                    50% { height: 45%; }
                  }
                  @keyframes eq-ambient {
                    0%, 100% { height: 15%; }
                    50% { height: 65%; }
                  }
                `}</style>

                {/* Transparent Click-to-Play/Pause & DoubleClick-to-Fullscreen Overlay */}
                <div 
                  className="absolute inset-0 z-12 cursor-pointer" 
                  onClick={handleTogglePlay}
                  onDoubleClick={handleToggleFullscreen}
                />

                {/* Center play/pause flash indicator */}
                <AnimatePresence>
                  {flashPlayState && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1.2 }}
                      exit={{ opacity: 0, scale: 1.5 }}
                      transition={{ duration: 0.4, ease: "easeOut" }}
                      className="absolute inset-0 z-18 flex items-center justify-center pointer-events-none"
                    >
                      <div className="p-5 rounded-full bg-black/60 border border-white/10 text-white backdrop-blur-md shadow-2xl flex items-center justify-center">
                        {flashPlayState === "play" ? (
                          <Play className="h-10 w-10 fill-white text-[#ecb1ff]" />
                        ) : (
                          <Pause className="h-10 w-10 text-[#ecb1ff]" />
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Styled Center Overlay */}
                <AnimatePresence>
                  {showLocationOverlay && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9, y: 15 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 1.05, filter: "blur(8px)" }}
                      transition={{ duration: 0.7 }}
                      className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm pointer-events-none"
                    >
                      <motion.span
                        initial={{ letterSpacing: "0.1em" }}
                        animate={{ letterSpacing: "0.25em" }}
                        className="text-[10px] uppercase font-bold text-[#ecb1ff] tracking-[0.25em]"
                      >
                        entering atmosphere
                      </motion.span>
                      <h2 className="text-xl md:text-3xl font-serif text-white font-bold tracking-wide mt-2 drop-shadow-[0_4px_12px_rgba(0,0,0,1)] uppercase">
                        {selectedVideo.location}
                      </h2>
                      <span className="text-xs text-gray-300 uppercase tracking-widest mt-1 font-mono">
                        {selectedVideo.country}
                      </span>
                      <div className="w-16 h-[1.5px] bg-gradient-to-r from-transparent via-[#ecb1ff] to-transparent mt-4" />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Sleep Timer Countdown Pulse HUD */}
                <AnimatePresence>
                  {isTimerRunning && timeLeft > 0 && (
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ 
                        opacity: showControls ? 1 : 0, 
                        x: showControls ? 0 : -15,
                        pointerEvents: showControls ? "auto" : "none" 
                      }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="absolute top-4 left-4 z-20 bg-black/80 border border-emerald-500/30 text-emerald-300 font-mono text-[10px] uppercase font-bold px-3 py-1.5 rounded-full shadow-2xl flex items-center gap-1.5 backdrop-blur-md"
                    >
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block shrink-0" />
                      <span>Timer active: {formatTimeLeft(timeLeft)}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.button
                  animate={{ 
                    opacity: showControls ? 1 : 0, 
                    y: showControls ? 0 : -15,
                    pointerEvents: showControls ? "auto" : "none" 
                  }}
                  transition={{ duration: 0.3 }}
                  onClick={() => setSelectedVideo(null)}
                  className="absolute top-4 right-4 z-20 flex items-center gap-1.5 px-3.5 py-2 bg-black/80 hover:bg-black text-white rounded-full text-[10px] uppercase font-bold border border-white/10 shadow-2xl transition-all hover:scale-105 active:scale-95"
                >
                  <Zap className="h-3 w-3 text-[#ecb1ff] shrink-0" /> End Session
                </motion.button>

                {/* Custom Cinematic Controller Bar Overlay */}
                <motion.div 
                  animate={{ 
                    opacity: showControls ? 0.95 : 0, 
                    y: showControls ? 0 : 15,
                    pointerEvents: showControls ? "auto" : "none"
                  }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="absolute bottom-4 left-4 right-4 z-20 flex flex-col gap-2.5 px-4 py-3 bg-black/80 hover:bg-black/95 backdrop-blur-md rounded-2xl border border-white/10 shadow-2xl transition-all duration-300"
                >
                  {/* Timeline Scrubber */}
                  <div className="flex items-center gap-3 w-full">
                    <span className="text-[10px] font-mono text-purple-300 select-none shrink-0 bg-white/5 px-2 py-0.5 rounded border border-white/5">
                      {formatElapsedTime(currentTime)}
                    </span>
                    
                    {/* Progress Slider */}
                    <input
                      type="range"
                      min={0}
                      max={3600}
                      value={currentTime}
                      onChange={(e) => handleScrubTimeline(parseInt(e.target.value))}
                      className="w-full h-1 rounded-lg appearance-none cursor-pointer bg-white/10 accent-purple-400 hover:accent-purple-300 focus:outline-none transition-all duration-150"
                      title="Drag to Seek"
                    />
                    
                    <span className="text-[10px] font-mono text-gray-400 select-none shrink-0 bg-white/5 px-2 py-0.5 rounded border border-white/5">
                      60:00
                    </span>
                  </div>

                  {/* Actions & Settings Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    {/* Left Controls: Play / Pause, Seek Actions, Volume, Cinema Mode */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        onClick={handleTogglePlay}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-white transition-all active:scale-95"
                        title={isVideoPlaying ? "Pause Session" : "Play Session"}
                      >
                        {isVideoPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-white" />}
                      </button>

                      {/* Precise Seek buttons */}
                      <div className="flex items-center bg-white/5 rounded-lg border border-white/5 p-0.5">
                        <button
                          onClick={handleSeekBackward}
                          className="px-1.5 py-1 text-[9px] font-bold text-gray-300 hover:text-white hover:bg-white/5 rounded transition-all active:scale-95"
                          title="Rewind 15s"
                        >
                          -15s
                        </button>
                        <span className="w-[1px] h-3 bg-white/10" />
                        <button
                          onClick={handleSeekForward}
                          className="px-1.5 py-1 text-[9px] font-bold text-gray-300 hover:text-white hover:bg-white/5 rounded transition-all active:scale-95"
                          title="Forward 15s"
                        >
                          +15s
                        </button>
                      </div>

                      {/* Premium Volume Slider HUD */}
                      <div className="flex items-center gap-1.5 bg-white/5 p-1 rounded-lg border border-white/5">
                        <button
                          onClick={handleToggleMute}
                          className={`p-1 rounded transition-all active:scale-95 ${
                            isVideoMuted
                              ? "bg-red-500/10 text-red-400"
                              : "text-white hover:bg-white/10"
                          }`}
                          title={isVideoMuted ? "Unmute Sound" : "Mute Sound"}
                        >
                          {isVideoMuted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
                        </button>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={isVideoMuted ? 0 : volume}
                          onChange={(e) => handleVolumeChange(parseInt(e.target.value))}
                          className="w-14 sm:w-20 h-1 rounded-lg appearance-none cursor-pointer bg-white/20 accent-purple-400 focus:outline-none"
                          title="Adjust Volume"
                        />
                        <span className="text-[8px] font-mono text-purple-300 w-5 text-right font-bold pr-1">
                          {isVideoMuted ? 0 : volume}%
                        </span>
                      </div>

                      {/* Cinema Mode Toggle Button */}
                      <button
                        onClick={() => setIsCinemaMode(!isCinemaMode)}
                        className={`p-1.5 rounded-lg transition-all active:scale-95 ${
                          isCinemaMode
                            ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                            : "bg-white/5 hover:bg-white/15 text-white"
                        }`}
                        title={isCinemaMode ? "Lights On (Exit Cinema Mode)" : "Lights Out (Immersive Cinema)"}
                      >
                        {isCinemaMode ? <Eye className="h-3.5 w-3.5 animate-pulse" /> : <EyeOff className="h-3.5 w-3.5" />}
                      </button>

                      <span className="text-[9px] font-mono tracking-widest text-gray-400 hidden lg:inline uppercase">
                        {isCinemaMode ? "CINEMA MODE" : "STUDY SESSION"}
                      </span>
                    </div>

                    {/* Right Controls: Speed, Sleep Timer, Filters, EQ presets, Fullscreen */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      
                      {/* Interactive Playback Speed Select */}
                      <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded-lg border border-white/5" title="Playback speed pace">
                        <Gauge className="h-3 w-3 text-purple-400 ml-1 shrink-0" />
                        <select
                          value={playbackSpeed}
                          onChange={(e) => handlePlaybackSpeedChange(parseFloat(e.target.value))}
                          className="bg-transparent text-[9px] font-bold text-purple-300 focus:outline-none cursor-pointer pr-1"
                        >
                          <option value="0.5" className="bg-[#141416] text-white">0.5x Slow</option>
                          <option value="0.75" className="bg-[#141416] text-white">0.75x Drift</option>
                          <option value="1.0" className="bg-[#141416] text-white">1.0x Normal</option>
                          <option value="1.25" className="bg-[#141416] text-white">1.25x Swift</option>
                          <option value="1.5" className="bg-[#141416] text-white">1.5x Brisk</option>
                        </select>
                      </div>

                      {/* Video Quality Control Select */}
                      <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded-lg border border-white/5" title="Video stream quality">
                        <Sliders className="h-3 w-3 text-purple-400 ml-1 shrink-0" />
                        <select
                          value={videoQuality}
                          onChange={(e) => handleVideoQualityChange(e.target.value)}
                          className="bg-transparent text-[9px] font-bold text-purple-300 focus:outline-none cursor-pointer pr-1"
                        >
                          <option value="default" className="bg-[#141416] text-white">Auto Quality</option>
                          <option value="hd1080" className="bg-[#141416] text-white">1080p FHD</option>
                          <option value="hd720" className="bg-[#141416] text-white">720p HD</option>
                          <option value="large" className="bg-[#141416] text-white">480p SD</option>
                          <option value="medium" className="bg-[#141416] text-white">360p Compact</option>
                        </select>
                      </div>

                      {/* Sleep Timer Select */}
                      <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded-lg border border-white/5" title="Auto sleep countdown timer">
                        <Moon className="h-3 w-3 text-emerald-400 ml-1 shrink-0" />
                        <select
                          value={sleepTimerOption}
                          onChange={(e) => handleSelectSleepTimer(parseInt(e.target.value))}
                          className="bg-transparent text-[9px] font-bold text-emerald-400 focus:outline-none cursor-pointer pr-1"
                        >
                          <option value="0" className="bg-[#141416] text-white">Timer Off</option>
                          <option value="15" className="bg-[#141416] text-white">15 Min</option>
                          <option value="30" className="bg-[#141416] text-white">30 Min</option>
                          <option value="45" className="bg-[#141416] text-white">45 Min</option>
                          <option value="60" className="bg-[#141416] text-white">60 Min</option>
                        </select>
                      </div>

                      {/* Visual filter pill selection */}
                      <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded-lg border border-white/5">
                        <span className="text-[8px] uppercase tracking-wider text-gray-500 font-bold px-1.5">Filter</span>
                        <select
                          value={activeFilter}
                          onChange={(e) => setActiveFilter(e.target.value as any)}
                          className="bg-transparent text-[9px] font-bold text-cyan-300 focus:outline-none cursor-pointer pr-1"
                        >
                          <option value="none" className="bg-[#141416] text-white">None</option>
                          <option value="warm" className="bg-[#141416] text-white">Warm Sunset</option>
                          <option value="cool" className="bg-[#141416] text-white">Cool Cyber</option>
                          <option value="vintage" className="bg-[#141416] text-white">Retro Film</option>
                          <option value="vibrant" className="bg-[#141416] text-white">Vibrant HDR</option>
                          <option value="dream" className="bg-[#141416] text-white">Dream Glow</option>
                        </select>
                      </div>

                      {/* Audio EQ Preset Pill Selection */}
                      <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded-lg border border-white/5">
                        <span className="text-[8px] uppercase tracking-wider text-gray-500 font-bold px-1.5">EQ Presets</span>
                        <select
                          value={eqPreset}
                          onChange={(e) => setEqPreset(e.target.value as any)}
                          className="bg-transparent text-[9px] font-bold text-cyan-300 focus:outline-none cursor-pointer pr-1"
                        >
                          <option value="flat" className="bg-[#141416] text-white">Flat</option>
                          <option value="bass" className="bg-[#141416] text-white">Deep Bass</option>
                          <option value="vocal" className="bg-[#141416] text-white">Vocals</option>
                          <option value="lofi" className="bg-[#141416] text-white">Lo-Fi Muffle</option>
                          <option value="ambient" className="bg-[#141416] text-white">Ambient Space</option>
                        </select>
                      </div>

                      {/* Animated Equalizer Visualizer */}
                      <div className="flex items-end gap-[1.5px] h-3 w-4 px-0.5 shrink-0" title={`Active EQ Profile: ${eqPreset}`}>
                        {renderEqualizerBars()}
                      </div>

                      {/* Fullscreen Button */}
                      <button
                        onClick={handleToggleFullscreen}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-white transition-all active:scale-95"
                        title="Toggle Fullscreen Mode"
                      >
                        {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* description block */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-xl flex justify-between items-center gap-4">
                <div>
                  <span className="text-[10px] text-purple-300 uppercase font-bold tracking-widest block">Study Nook Active</span>
                  <h3 className="text-base font-bold text-white mt-0.5">{selectedVideo.location}, {selectedVideo.country}</h3>
                  <p className="text-xs text-gray-400 mt-1 leading-relaxed max-w-2xl">{selectedVideo.description}</p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <a
                    href={`https://www.youtube.com/watch?v=${selectedVideo.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-[10px] text-gray-400 hover:text-[#ecb1ff] uppercase font-bold tracking-wider"
                  >
                    Original Video <ExternalLink className="h-3 w-3" />
                  </a>
                  <span className="text-[10px] text-gray-500 font-mono mt-0.5">Mute/Unmute audio on the video player</span>
                </div>
              </div>
            </div>

            {/* Chat Box on Right */}
            <div className={`lg:col-span-4 flex flex-col h-[460px] lg:h-[500px] bg-black/30 border border-white/10 rounded-3xl overflow-hidden backdrop-blur-xl hover:border-purple-500/20 transition-all ${isCinemaMode ? "z-[28] relative bg-[#141416]/95" : ""}`}>
              
              <div className="p-4 bg-white/5 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-full bg-purple-500/10 text-[#ecb1ff]">
                    <Users className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">Lofi Cohorts</h4>
                    <span className="text-[9px] text-gray-400 font-mono flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block" />
                      {4 + (userJoined ? 1 : 0)} active co-grinders
                    </span>
                  </div>
                </div>
                <span className="text-[10px] text-purple-300 font-bold uppercase tracking-widest bg-purple-500/10 px-2 py-0.5 rounded-md border border-purple-500/20">
                  Live
                </span>
              </div>
 
              <div ref={chatContainerRef} className="flex-1 p-4 overflow-y-auto space-y-3.5 scrollbar-thin">
                {chatMessages.map(msg => (
                  <div key={msg.id} className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-md border font-semibold ${msg.avatarColor}`}>
                        {msg.avatar} {msg.sender}
                      </span>
                      <span className="text-[8px] text-gray-500 font-mono">
                        {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                      </span>
                    </div>
                    <div className="pl-2 border-l border-white/5 py-0.5">
                      <p className="text-xs text-gray-300 leading-relaxed break-words font-sans">
                        {msg.text}
                      </p>
                    </div>
                  </div>
                ))}

                {isBotTyping && (
                  <div className="flex items-center gap-2 text-xs text-gray-500 pl-2">
                    <span className="animate-bounce">●</span>
                    <span className="animate-bounce delay-100">●</span>
                    <span className="animate-bounce delay-200">●</span>
                    <span className="text-[9px] font-mono uppercase tracking-wider">Haru is typing...</span>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              <div className="p-4 bg-white/5 border-t border-white/10">
                {!userJoined ? (
                  <div className="text-center space-y-3 py-2">
                    <p className="text-[10px] text-gray-400 font-medium">Join the study nook to collaborate and keep accountability with bots!</p>
                    <button
                      onClick={() => setUserJoined(true)}
                      className="w-full py-2 bg-gradient-to-r from-purple-400 to-cyan-400 hover:from-purple-300 hover:to-cyan-300 text-black text-[11px] font-bold uppercase tracking-wider rounded-xl shadow-lg active:scale-95 transition-all flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="h-3.5 w-3.5" /> Join Focus Session
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSendMessage} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Discuss notes or say hi..."
                      value={userInput}
                      onChange={e => setUserInput(e.target.value)}
                      className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-purple-400"
                    />
                    <button
                      type="submit"
                      disabled={!userInput.trim()}
                      className="p-2 bg-[#ecb1ff] hover:bg-purple-300 text-black rounded-xl transition-colors disabled:opacity-40 shrink-0"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </form>
                )}
              </div>

            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
