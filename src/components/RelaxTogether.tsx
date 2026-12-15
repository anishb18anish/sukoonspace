import React, { useState, useEffect, useRef, useMemo } from "react";
import { 
  ArrowLeft, MessageSquare, Volume2, VolumeX, Sparkles, Send, Users, Compass, 
  Tv, Zap, Maximize2, Minimize2, Play, Pause, Moon, Eye, EyeOff, 
  Gauge, Sliders, Settings, X, Bookmark, MapPin, ChevronRight, Check, Film, Wifi, RefreshCw,
  ChevronUp, ChevronDown, Sun
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { soundEngine } from "../lib/soundEngine";
import { logActivity } from "../lib/activityTracker";
import { getChaptersForVideo, ScenicChapter, getVideoFrameStill } from "../data/scenicChapters";
import {
  saveStreamSession,
  getCachedStreamSession,
  clearCachedStreamSession,
  formatSecondsToTime,
  CachedStreamSession,
} from "../lib/streamSessionCache";

interface RelaxTogetherProps {
  onExitSubspace: () => void;
  ambientSoundsEnabled: boolean;
  onToggleAmbientSounds: () => void;
  resumeCachedStream?: boolean;
}

interface ScenicVideo {
  id: string;
  title: string;
  location: string;
  country: string;
  category: "Nature" | "Urban" | "Aesthetic Walk" | "Relaxing Travel" | "Rainy Night";
  description: string;
}

const SCENIC_VIDEOS: ScenicVideo[] = [
  {
    id: "xBPy6gyhSOk",
    title: "Summer Valley Wanderer",
    location: "Lauterbrunnen Valley",
    country: "Switzerland",
    category: "Nature",
    description: "Stroll through lush green meadows, rustic barns, and soaring mountain waterfalls in ultimate clarity."
  },
  {
    id: "xg-HnW_ouaI",
    title: "Cozy Kyoto Night Alleyways",
    location: "Gion Streets, Kyoto",
    country: "Japan",
    category: "Rainy Night",
    description: "Experience the calming neon glow of wet cobblestones and historic paper lanterns on a quiet evening."
  },
  {
    id: "a0lJTTHN5Z8",
    title: "Alpine Vista Train Journey",
    location: "Landwasser Viaduct Rail",
    country: "Switzerland",
    category: "Relaxing Travel",
    description: "Gaze from the window of a red train cutting through steep, snowy passes and pristine pine valleys."
  },
  {
    id: "CiJAore4DTE",
    title: "Midnight Shuto Expressway Drive",
    location: "Tokyo City Highways",
    country: "Japan",
    category: "Relaxing Travel",
    description: "An immersive driver POV weaving past Tokyo's glowing cyberpunk signs, bridges, and city lights."
  },
  {
    id: "F399teRPBaY",
    title: "Yasaka Pagoda Evening Walk",
    location: "Higashiyama Ward, Kyoto",
    country: "Japan",
    category: "Aesthetic Walk",
    description: "A tranquil walk leading to Kyoto's towering five-story pagoda during a serene, misty drizzle."
  },
  {
    id: "lD1SMp-3qps",
    title: "Mountain Village Pathway",
    location: "Grindelwald Chalet Lanes",
    country: "Switzerland",
    category: "Aesthetic Walk",
    description: "Stroll alongside gorgeous alpine cottages standing proudly under the shadow of the colossal Eiger peak."
  },
  {
    id: "Cda3XlEOotM",
    title: "Matterhorn Meadow Trek",
    location: "Zermatt Glacial Trails",
    country: "Switzerland",
    category: "Nature",
    description: "Hike beside freezing glacial streams and wild fields with the sharp silhouette of the Matterhorn in view."
  },
  {
    id: "UV6Q6V_u2Pc",
    title: "Emerald Canopy Forest Cruise",
    location: "Gotthard Pass Road",
    country: "Switzerland",
    category: "Relaxing Travel",
    description: "Cruise down winding valley highways framed by thick pine forests, misty rivers, and soaring hills."
  },
  {
    id: "d4FCAfFctQ0",
    title: "Kyoto Dusk Twilight Lanterns",
    location: "Traditional Tea Streets",
    country: "Japan",
    category: "Urban",
    description: "Wander past wooden merchant homes and sliding paper doors as twilight blankets the old capital."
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
  isSystem?: boolean;
}

const BOT_PERSONAS = [
  { name: "Yuki 🌸", avatar: "🌸", color: "text-[#ffade0] bg-[#ffade0]/10 border-[#ffade0]/20" },
  { name: "Kai ☕", avatar: "☕", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
  { name: "Claire 🍃", avatar: "🍃", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
  { name: "Finn 🚀", avatar: "🚀", color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20" }
];

export default function RelaxTogether({
  onExitSubspace,
  ambientSoundsEnabled,
  onToggleAmbientSounds,
  resumeCachedStream = false,
}: RelaxTogetherProps) {
  const [selectedVideo, setSelectedVideo] = useState<ScenicVideo | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [showLocationOverlay, setShowLocationOverlay] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [userJoined, setUserJoined] = useState(false);
  const [userInput, setUserInput] = useState("");
  const [isBotTyping, setIsBotTyping] = useState(false);
  
  // Stream Session Cache & Resumption Play Prompt States
  const [restoredPrompt, setRestoredPrompt] = useState<{
    isOpen: boolean;
    time: number;
    formattedTime: string;
    title: string;
    location: string;
  } | null>(null);
  
  const [mobileTab, setMobileTab] = useState<"view" | "chat">("view");
  const [isMobileChatDrawerExpanded, setIsMobileChatDrawerExpanded] = useState(false);

  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const mobileChatScrollRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const seekDebounceRef = useRef<NodeJS.Timeout | null>(null);
  const scrubberRef = useRef<HTMLDivElement | null>(null);

  // Safe inner message list scrolling (strictly trapped within inner container)
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
    if (mobileChatScrollRef.current) {
      mobileChatScrollRef.current.scrollTop = mobileChatScrollRef.current.scrollHeight;
    }
  }, [chatMessages, isBotTyping, userJoined]);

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

  // Aggressive network pre-buffering and download rate stabilization states
  const [videoLoadedFraction, setVideoLoadedFraction] = useState<number>(0.35);
  const [isBuffering, setIsBuffering] = useState<boolean>(false);
  const [adaptiveBufferMode, setAdaptiveBufferMode] = useState<"adaptive" | "high" | "eco">("adaptive");

  // Floating Controls Auto-hide & Settings Popover states
  const [showControls, setShowControls] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isChapterListOpen, setIsChapterListOpen] = useState(false);
  const [flashPlayState, setFlashPlayState] = useState<"play" | "pause" | null>(null);
  const controlsTimeoutRef = useRef<any>(null);

  // Touch Gesture States (Brightness, Volume, Horizontal Seek)
  const [videoBrightness, setVideoBrightness] = useState<number>(100);
  const [gestureHud, setGestureHud] = useState<{
    type: "brightness" | "volume" | "seek";
    value: number;
    targetSeconds?: number;
    deltaSeconds?: number;
  } | null>(null);
  const gestureTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTapTimeRef = useRef<number>(0);
  const gestureStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    rectWidth: number;
    rectHeight: number;
    zone: "left" | "right" | "center";
    activeType: "brightness" | "volume" | "seek" | null;
    startBrightness: number;
    startVolume: number;
    startTimeSec: number;
    pendingSeekTarget: number | null;
    moved: boolean;
  } | null>(null);

  // Scrubber Hover Preview state
  const [hoverScrubber, setHoverScrubber] = useState<{
    isHovering: boolean;
    time: number;
    xPercent: number;
    chapter: ScenicChapter | null;
  }>({
    isHovering: false,
    time: 0,
    xPercent: 0,
    chapter: null
  });

  // Sleep Countdown Timer States
  const [sleepTimerOption, setSleepTimerOption] = useState<number>(0); // 0 = off, 15, 30, 45, 60
  const [timeLeft, setTimeLeft] = useState<number>(0); // in seconds
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  // Load scenic chapters for active video
  const chapters = useMemo(() => {
    return selectedVideo ? getChaptersForVideo(selectedVideo.id) : [];
  }, [selectedVideo?.id]);

  // Track triggered milestone chat observations during current video stream
  const triggeredMilestonesRef = useRef<Set<string>>(new Set());

  // Current active chapter based on playhead
  const currentChapter = useMemo(() => {
    if (!chapters.length) return null;
    const found = chapters.slice().reverse().find(c => currentTime >= c.timestamp);
    return found || chapters[0];
  }, [chapters, currentTime]);

  const currentChapterIdx = useMemo(() => {
    if (!currentChapter) return 0;
    const idx = chapters.findIndex(c => c.id === currentChapter.id);
    return idx >= 0 ? idx : 0;
  }, [chapters, currentChapter]);

  const isResumingFromCacheRef = useRef<boolean>(false);
  const initialStartTimeRef = useRef<number>(0);
  const [reloadKey, setReloadKey] = useState<number>(0);
  const [streamError, setStreamError] = useState<boolean>(false);
  const [iframeLoaded, setIframeLoaded] = useState<boolean>(false);

  // Store cached session reference without auto-launching on entry
  const cachedSessionRef = useRef<CachedStreamSession | null>(null);

  useEffect(() => {
    const cached = getCachedStreamSession();
    if (cached) {
      cachedSessionRef.current = cached;
    }
  }, []);

  // Continuously cache active nature stream session to sessionStorage (cleared on browser tab close)
  useEffect(() => {
    if (!selectedVideo) return;

    saveStreamSession({
      videoId: selectedVideo.id,
      videoTitle: selectedVideo.title,
      location: selectedVideo.location,
      country: selectedVideo.country,
      category: selectedVideo.category,
      timestampSeconds: currentTime,
    });

    const interval = setInterval(() => {
      saveStreamSession({
        videoId: selectedVideo.id,
        videoTitle: selectedVideo.title,
        location: selectedVideo.location,
        country: selectedVideo.country,
        category: selectedVideo.category,
        timestampSeconds: currentTime,
      });
    }, 2500);

    return () => {
      clearInterval(interval);
      if (selectedVideo) {
        saveStreamSession({
          videoId: selectedVideo.id,
          videoTitle: selectedVideo.title,
          location: selectedVideo.location,
          country: selectedVideo.country,
          category: selectedVideo.category,
          timestampSeconds: currentTime,
        });
      }
    };
  }, [selectedVideo?.id, currentTime]);

  // Reset player state when changing videos (skip if resuming from cache)
  useEffect(() => {
    if (isResumingFromCacheRef.current) {
      isResumingFromCacheRef.current = false;
      return;
    }
    initialStartTimeRef.current = 0;
    setStreamError(false);
    setIframeLoaded(false);
    setIsVideoPlaying(true);
    setIsVideoMuted(true);
    setPlaybackSpeed(1.0);
    setIsCinemaMode(false);
    setIsSettingsOpen(false);
    setIsChapterListOpen(false);
    setSleepTimerOption(0);
    setTimeLeft(0);
    setIsTimerRunning(false);
    setVolume(80);
    setVideoBrightness(100);
    setGestureHud(null);
    setCurrentTime(0);
    setVideoQuality("default");
    setShowControls(true);
    setFlashPlayState(null);
    triggeredMilestonesRef.current.clear();
  }, [selectedVideo]);

  // Memoized YouTube Embed URL: CRITICAL - must NEVER recalculate or change on currentTime or isVideoPlaying
  // Updating iframe src on each playhead tick destroys the iframe DOM and causes a permanent black screen reload loop!
  const iframeSrc = useMemo(() => {
    if (!selectedVideo) return "";
    const startSec = Math.floor(initialStartTimeRef.current || 0);
    const originParam = typeof window !== "undefined" && window.location.origin
      ? `&origin=${encodeURIComponent(window.location.origin)}`
      : "";
    return `https://www.youtube-nocookie.com/embed/${selectedVideo.id}?autoplay=1&mute=1&loop=1&playlist=${selectedVideo.id}${startSec > 0 ? `&start=${startSec}` : ""}&controls=0&showinfo=0&rel=0&iv_load_policy=3&playsinline=1&enablejsapi=1&modestbranding=1&disablekb=1${originParam}`;
  }, [selectedVideo?.id, reloadKey]);

  const handleIframeLoad = () => {
    setIframeLoaded(true);
    setStreamError(false);
    setIsBuffering(false);
    if (restoredPrompt?.isOpen || !isVideoPlaying) {
      sendPlayerCommand("pauseVideo");
    } else {
      sendPlayerCommand("playVideo");
    }
  };

  const handleMouseMovePlayer = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = setTimeout(() => {
      if (isVideoPlaying && !isSettingsOpen && !isChapterListOpen) {
        setShowControls(false);
      }
    }, 2500);
  };

  const handleVideoFrameTap = () => {
    setShowControls((prev) => {
      const next = !prev;
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
      if (next && isVideoPlaying && !isSettingsOpen && !isChapterListOpen) {
        controlsTimeoutRef.current = setTimeout(() => {
          setShowControls(false);
        }, 2500);
      }
      return next;
    });
  };

  const handleMouseLeavePlayer = () => {
    if (isVideoPlaying && !isSettingsOpen && !isChapterListOpen) {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, 1000);
    }
  };

  // Auto-fade HUD and bottom controls after 2.5s of active playback (crucial on touch devices)
  useEffect(() => {
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
      controlsTimeoutRef.current = null;
    }
    if (selectedVideo && isVideoPlaying && showControls && !isSettingsOpen && !isChapterListOpen) {
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, 2500);
    }
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [selectedVideo?.id, isVideoPlaying, showControls, isSettingsOpen, isChapterListOpen]);

  useEffect(() => {
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
      if (gestureTimeoutRef.current) {
        clearTimeout(gestureTimeoutRef.current);
      }
    };
  }, []);

  const handleGesturePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (gestureTimeoutRef.current) {
      clearTimeout(gestureTimeoutRef.current);
      gestureTimeoutRef.current = null;
    }
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unsupported
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
    const zone: "left" | "right" | "center" =
      relX < 0.28 ? "left" : relX > 0.72 ? "right" : "center";

    gestureStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      rectWidth: rect.width,
      rectHeight: rect.height,
      zone,
      activeType: null,
      startBrightness: videoBrightness,
      startVolume: isVideoMuted ? 0 : volume,
      startTimeSec: currentTime,
      pendingSeekTarget: null,
      moved: false,
    };
  };

  const handleGesturePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = gestureStateRef.current;
    if (!g || g.pointerId !== e.pointerId) return;

    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    if (Math.hypot(dx, dy) > 8) {
      g.moved = true;
    }

    if (!g.activeType) {
      if ((g.zone === "left" || g.zone === "right") && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 14) {
        g.activeType = g.zone === "left" ? "brightness" : "volume";
      } else if (g.zone === "center" && Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 18) {
        g.activeType = "seek";
      } else {
        return;
      }
    }

    if (g.activeType === "brightness") {
      const span = Math.max(130, g.rectHeight * 0.65);
      const delta = (-dy / span) * 100;
      const nextBrightness = Math.round(Math.max(30, Math.min(130, g.startBrightness + delta)));
      setVideoBrightness(nextBrightness);
      setGestureHud({ type: "brightness", value: nextBrightness });
    } else if (g.activeType === "volume") {
      const span = Math.max(130, g.rectHeight * 0.65);
      const delta = (-dy / span) * 100;
      const nextVolume = Math.round(Math.max(0, Math.min(100, g.startVolume + delta)));
      handleVolumeChange(nextVolume);
      setGestureHud({ type: "volume", value: nextVolume });
    } else if (g.activeType === "seek") {
      const maxDrag = Math.max(110, g.rectWidth * 0.45);
      const deltaSec = Math.round(Math.max(-30, Math.min(30, (dx / maxDrag) * 30)));
      const targetSec = Math.max(0, Math.min(3600, g.startTimeSec + deltaSec));
      g.pendingSeekTarget = targetSec;
      setGestureHud({
        type: "seek",
        value: Math.round((targetSec / 3600) * 100),
        targetSeconds: targetSec,
        deltaSeconds: deltaSec,
      });
    }
  };

  const handleGesturePointerEnd = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    const g = gestureStateRef.current;
    if (!g || g.pointerId !== e.pointerId) return;
    gestureStateRef.current = null;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }

    if (!cancelled && g.activeType === "seek" && g.pendingSeekTarget !== null) {
      handleScrubTimeline(g.pendingSeekTarget);
    }

    if (g.activeType) {
      if (gestureTimeoutRef.current) clearTimeout(gestureTimeoutRef.current);
      gestureTimeoutRef.current = setTimeout(() => {
        setGestureHud(null);
      }, 400);
      return;
    }

    if (!cancelled && !g.moved) {
      const now = Date.now();
      if (now - lastTapTimeRef.current < 280) {
        lastTapTimeRef.current = 0;
        handleToggleFullscreen();
      } else {
        lastTapTimeRef.current = now;
        handleVideoFrameTap();
      }
    }
  };

  // Local playhead tracking & Milestone detection
  useEffect(() => {
    let playheadInterval: any;
    if (isVideoPlaying && selectedVideo) {
      playheadInterval = setInterval(() => {
        setCurrentTime((prev) => {
          const nextTime = prev + 1;

          // Check if we hit any chapter milestone for companion reaction sync
          if (chapters.length > 0) {
            chapters.forEach((ch) => {
              if (
                nextTime >= ch.timestamp &&
                !triggeredMilestonesRef.current.has(ch.id) &&
                nextTime - ch.timestamp <= 12
              ) {
                triggeredMilestonesRef.current.add(ch.id);
                if (ch.companionComment) {
                  const bot = BOT_PERSONAS[ch.companionComment.botIndex] || BOT_PERSONAS[0];
                  const milestoneMsg: ChatMessage = {
                    id: `milestone-${ch.id}-${Date.now()}`,
                    sender: bot.name,
                    avatar: bot.avatar,
                    avatarColor: bot.color,
                    text: `${ch.companionComment.text} 📍 [${ch.title}]`,
                    timestamp: new Date(),
                    isBot: true
                  };
                  setChatMessages((msgs) => [...msgs, milestoneMsg]);
                }
              }
            });
          }

          return nextTime;
        });
      }, 1000);
    }
    return () => clearInterval(playheadInterval);
  }, [isVideoPlaying, selectedVideo, chapters]);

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

  // YouTube IFrame API Telemetry & Watchdog listener
  useEffect(() => {
    const handleIframeMessage = (event: MessageEvent) => {
      try {
        if (typeof event.data !== "string") return;
        const data = JSON.parse(event.data);

        // Error detection
        if (data.event === "onError" || (data.event === "infoDelivery" && data.info?.errorCode)) {
          console.warn("YouTube stream issue detected:", data);
          setStreamError(true);
        }

        // YouTube info delivery telemetry
        if (data.event === "infoDelivery" && data.info) {
          if (typeof data.info.videoLoadedFraction === "number") {
            setVideoLoadedFraction(Math.max(0, Math.min(1, data.info.videoLoadedFraction)));
          }
          if (typeof data.info.currentTime === "number" && Math.abs(data.info.currentTime - currentTime) > 4) {
            setCurrentTime(Math.round(data.info.currentTime));
          }
          if (typeof data.info.playerState === "number") {
            if (data.info.playerState === 3) {
              setIsBuffering(true);
            } else if (data.info.playerState === 1) {
              setIsBuffering(false);
              setStreamError(false);
            }
          }
        } else if (data.event === "onStateChange") {
          if (data.info === 3) {
            setIsBuffering(true);
          } else if (data.info === 1) {
            setIsBuffering(false);
            setStreamError(false);
          }
        }
      } catch {
        // Ignore non-JSON postMessages
      }
    };

    window.addEventListener("message", handleIframeMessage);
    return () => window.removeEventListener("message", handleIframeMessage);
  }, [currentTime]);

  // Gentle buffer recovery watchdog - ensures playback continues without hammering player
  useEffect(() => {
    let watchdog: any;
    if (isVideoPlaying && selectedVideo && isBuffering) {
      watchdog = setTimeout(() => {
        sendPlayerCommand("playVideo");
      }, 3500);
    }
    return () => clearTimeout(watchdog);
  }, [isVideoPlaying, selectedVideo?.id, isBuffering]);

  const handleTogglePlay = () => {
    soundEngine.playMechanicalClick("crisp");
    if (isVideoPlaying) {
      sendPlayerCommand("pauseVideo");
      setIsVideoPlaying(false);
      setFlashPlayState("pause");
      setShowControls(true);
    } else {
      sendPlayerCommand("playVideo");
      setIsVideoPlaying(true);
      sendPlayerCommand("setPlaybackRate", playbackSpeed);
      setFlashPlayState("play");
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
      controlsTimeoutRef.current = setTimeout(() => {
        if (!isSettingsOpen && !isChapterListOpen) {
          setShowControls(false);
        }
      }, 2500);
    }
    setTimeout(() => setFlashPlayState(null), 500);
  };

  const handleToggleMute = () => {
    soundEngine.playMechanicalClick("soft");
    if (isVideoMuted) {
      sendPlayerCommand("unMute");
      setIsVideoMuted(false);
    } else {
      sendPlayerCommand("mute");
      setIsVideoMuted(true);
    }
  };

  const handlePlaybackSpeedChange = (speed: number) => {
    soundEngine.playMechanicalClick("soft");
    setPlaybackSpeed(speed);
    sendPlayerCommand("setPlaybackRate", speed);
  };

  const handleSelectSleepTimer = (mins: number) => {
    soundEngine.playMechanicalClick("soft");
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
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return `${mins < 10 ? "0" : ""}${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const debouncedSeekTo = (targetSeconds: number) => {
    if (seekDebounceRef.current) {
      clearTimeout(seekDebounceRef.current);
    }
    seekDebounceRef.current = setTimeout(() => {
      sendPlayerCommand("seekTo", [targetSeconds, true]);
    }, 200);
  };

  const handleSeekForward = () => {
    soundEngine.playMechanicalClick("soft");
    const newTime = currentTime + 15;
    setCurrentTime(newTime);
    debouncedSeekTo(newTime);
  };

  const handleSeekBackward = () => {
    soundEngine.playMechanicalClick("soft");
    const newTime = Math.max(0, currentTime - 15);
    setCurrentTime(newTime);
    debouncedSeekTo(newTime);
  };

  const handleScrubTimeline = (seconds: number) => {
    setCurrentTime(seconds);
    debouncedSeekTo(seconds);
  };

  const handleJumpToChapter = (chapter: ScenicChapter) => {
    soundEngine.playHaloChime();
    setCurrentTime(chapter.timestamp);
    debouncedSeekTo(chapter.timestamp);
    setIsChapterListOpen(false);
  };

  // Hover Scrubber calculations
  const handleScrubberMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!scrubberRef.current) return;
    const rect = scrubberRef.current.getBoundingClientRect();
    const clampedX = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const percent = (clampedX / rect.width) * 100;
    const hoverSeconds = Math.round((clampedX / rect.width) * 3600); // Standard 60 min loop

    // Find the chapter corresponding to hovered timestamp
    const matched = chapters.slice().reverse().find(c => hoverSeconds >= c.timestamp) || chapters[0] || null;

    setHoverScrubber({
      isHovering: true,
      time: hoverSeconds,
      xPercent: percent,
      chapter: matched
    });
  };

  const handleScrubberMouseLeave = () => {
    setHoverScrubber(prev => ({ ...prev, isHovering: false }));
  };

  const handleScrubberClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!scrubberRef.current) return;
    const rect = scrubberRef.current.getBoundingClientRect();
    const clampedX = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const targetSeconds = Math.round((clampedX / rect.width) * 3600);
    handleScrubTimeline(targetSeconds);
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
    soundEngine.playMechanicalClick("soft");
    setVideoQuality(quality);
    sendPlayerCommand("setPlaybackQuality", quality);
  };

  const handleToggleFullscreen = () => {
    soundEngine.playMechanicalClick("crisp");
    if (!playerContainerRef.current) return;

    if (!document.fullscreenElement && !isFullscreen) {
      // Trigger adaptive stream pre-buffer prior to entering fullscreen
      if (adaptiveBufferMode === "adaptive") {
        sendPlayerCommand("setPlaybackQuality", "default");
      }
      sendPlayerCommand("playVideo");

      if (playerContainerRef.current.requestFullscreen) {
        playerContainerRef.current.requestFullscreen()
          .then(() => setIsFullscreen(true))
          .catch(() => {
            // Graceful fallback to in-app full viewport theater mode for sandboxed iframes
            setIsFullscreen(true);
          });
      } else {
        setIsFullscreen(true);
      }
    } else {
      if (document.fullscreenElement) {
        document.exitFullscreen()
          .then(() => setIsFullscreen(false))
          .catch(() => setIsFullscreen(false));
      } else {
        setIsFullscreen(false);
      }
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

  const categories = ["All", "Nature", "Aesthetic Walk", "Relaxing Travel", "Rainy Night", "Urban"];
  const filteredVideos = activeCategory === "All" 
    ? SCENIC_VIDEOS 
    : SCENIC_VIDEOS.filter(v => v.category === activeCategory);

  // Handle Location Name Title Overlay
  useEffect(() => {
    if (selectedVideo) {
      setShowLocationOverlay(true);
      const timer = setTimeout(() => {
        setShowLocationOverlay(false);
      }, 4500);
      return () => clearTimeout(timer);
    }
  }, [selectedVideo]);

  const isDuplicateOrParrot = (candidateText: string, messages: ChatMessage[]) => {
    const cleanCand = candidateText.toLowerCase().replace(/[^a-z0-9]/g, "");
    const recent = messages.slice(-15);
    for (const msg of recent) {
      const cleanMsg = msg.text.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (cleanMsg.length > 5 && (cleanMsg === cleanCand || cleanMsg.includes(cleanCand) || cleanCand.includes(cleanMsg))) {
        return true;
      }
    }
    return false;
  };

  // Handler for joining the conversation WITH REAL-TIME TIMESTAMP & CHAPTER SYNC
  const handleJoinCircle = () => {
    setUserJoined(true);
    soundEngine.playHaloChime();

    const joinMsg: ChatMessage = {
      id: `system-join-${Date.now()}`,
      sender: "System",
      avatar: "✨",
      avatarColor: "text-purple-300 bg-purple-500/10 border-purple-500/20",
      text: "✨ Anish joined the aesthetic circle",
      timestamp: new Date(),
      isBot: false,
      isSystem: true
    };

    const activeCh = currentChapter || chapters[0];
    const timeStr = formatElapsedTime(currentTime);
    const welcomeBot = BOT_PERSONAS[0]; // Yuki 🌸

    const personaWelcomeMsg: ChatMessage = {
      id: `welcome-ts-${Date.now()}`,
      sender: welcomeBot.name,
      avatar: welcomeBot.avatar,
      avatarColor: welcomeBot.color,
      text: `Welcome to the circle, Anish! ✨ You arrived at such a serene moment (${timeStr})—we're currently passing ${activeCh ? `through ${activeCh.title}` : selectedVideo?.location}!`,
      timestamp: new Date(),
      isBot: true
    };

    setChatMessages((prev) => [...prev, joinMsg, personaWelcomeMsg]);
  };

  // Simulated Multi-Agent Co-Watching Conversation loop
  useEffect(() => {
    if (!selectedVideo) {
      setChatMessages([]);
      return;
    }

    setChatMessages((prev) => {
      if (prev.length > 0) return prev;
      return [
        {
          id: `init-1-${selectedVideo.id}`,
          sender: "Yuki 🌸",
          avatar: "🌸",
          avatarColor: "text-[#ffade0] bg-[#ffade0]/10 border-[#ffade0]/20",
          text: `Hey everyone! Let's enjoy this scene together. Loving the vibe of ${selectedVideo.location}.`,
          timestamp: new Date(Date.now() - 30000),
          isBot: true
        },
        {
          id: `init-2-${selectedVideo.id}`,
          sender: "Kai ☕",
          avatar: "☕",
          avatarColor: "text-amber-400 bg-amber-500/10 border-amber-500/20",
          text: `Totally agree with Yuki. Holding my warm tea right now. The atmosphere is so peaceful.`,
          timestamp: new Date(Date.now() - 15000),
          isBot: true
        }
      ];
    });

    let timeoutId: NodeJS.Timeout;

    const scheduleNextBotMessage = () => {
      const delay = Math.floor(10000 + Math.random() * 14000);
      timeoutId = setTimeout(() => {
        const isSwiss = selectedVideo.country === "Switzerland";
        const bot = BOT_PERSONAS[Math.floor(Math.random() * BOT_PERSONAS.length)];
        let candidates: string[] = [];

        if (Math.random() < 0.5) {
          if (bot.name.includes("Yuki")) {
            candidates = [
              `Kai, is your tea still warm? The view over ${selectedVideo.location} feels like a dreamy canvas! 🌸`,
              `Finn, the lighting in this scene is absolutely gorgeous right now.`,
              `Claire, doesn't the fresh mountain air look so crisp in this valley? 🌸`,
              `I love how peaceful the pacing is here with all of us watching together.`
            ];
          } else if (bot.name.includes("Kai")) {
            candidates = [
              `Totally agree with Yuki. The pacing here is so relaxing. ☕`,
              `Finn, imagine listening to ambient lofi synths on this exact road. Perfect pairing.`,
              `Claire, you'd love the quiet pine trees framing this shot. ☕`,
              `Taking another slow sip of tea. This atmosphere is pure therapeutic bliss.`
            ];
          } else if (bot.name.includes("Claire")) {
            candidates = [
              `Look at those mountains in the distance! Nature really resets our internal clock. 🍃`,
              `Kai, I'm taking a deep breath along with you. The air here looks pristine.`,
              `Yuki, the wildflower colors in this shot are so vibrant! 🍃`,
              `Every time I look at this landscape, my mind feels completely clear.`
            ];
          } else {
            candidates = [
              `Wait Kai, look at that track cutting through the valley! Absolute peak design. 🚀`,
              `Yuki, this whole view looks like a high-budget anime background!`,
              `Claire, this scenery makes me want to start a new exploration quest. 🚀`,
              `The high dynamic range on this video stream is top tier.`
            ];
          }
        } else {
          if (bot.name.includes("Yuki")) {
            const swis = [
              `Gosh, the valleys in Switzerland are so beautiful! Looks like a fairytale. 🌸`,
              `I love the blooming flowers outside the chalets in this scene. So aesthetic!`,
              `The soft ambient lighting here makes me feel so warm and happy.`
            ];
            const jap = [
              `Kyoto's evening lights are so romantic! I love the glowing lanterns. 🌸`,
              `Ooh, the wet street reflections look like a shiny watercolor canvas.`,
              `Those wooden sliding doors are so charming. It feels so nostalgic.`
            ];
            candidates = isSwiss ? swis : jap;
          } else if (bot.name.includes("Kai")) {
            const swis = [
              `Perfect spot to wrap myself in a blanket with a warm chamomile tea. ☕`,
              `The mountain air looks crisp. Makes me want a hot bowl of soup.`,
              `Just listening to the quiet and drinking some fresh drip coffee.`
            ];
            const jap = [
              `The warmth of the street lanterns makes me crave some hot ramen. ☕`,
              `Walking down a Gion alleyway with a hot matcha latte in hand is goals.`,
              `It's so grounding to just watch the lights glow in the misty night.`
            ];
            candidates = isSwiss ? swis : jap;
          } else if (bot.name.includes("Claire")) {
            const swis = [
              `Look at those pine trees! I can practically smell the crisp resin and fresh snow. 🍃`,
              `I love how lush and green the meadows are. Nature really is the best healer.`,
              `The scale of those mountain peaks is absolutely staggering. Truly grounding.`
            ];
            const jap = [
              `I love the tiny moss growing in the cracks of the cobblestone. 🍃`,
              `Even in the city, Kyoto feels so deeply connected to nature and the seasons.`,
              `Let's take a slow, deep breath and feel the earth beneath us right now.`
            ];
            candidates = isSwiss ? swis : jap;
          } else {
            const swis = [
              `That red train cutting through the snowy passes is elite engineering. 🚀`,
              `Riding through those mountains must feel like exploring a fresh sandbox game.`,
              `I wonder what the star map looks like from that peak at midnight.`
            ];
            const jap = [
              `The Shuto Expressway drive is an absolute vibe. Cyberpunk dreams! 🚀`,
              `This neon aesthetic is perfect for looping some retro synthwave tracks.`,
              `Tokyo nights have this incredible high-energy yet peaceful flow. 🚀`
            ];
            candidates = isSwiss ? swis : jap;
          }
        }

        setChatMessages((prevMsgs) => {
          let chosenThought = candidates.find(c => !isDuplicateOrParrot(c, prevMsgs));
          if (!chosenThought) {
            chosenThought = `${bot.name.split(' ')[0]} enjoys the peaceful moment at ${selectedVideo.location}. ✨`;
          }

          const newMsg: ChatMessage = {
            id: `bot-${Date.now()}`,
            sender: bot.name,
            avatar: bot.avatar,
            avatarColor: bot.color,
            text: chosenThought,
            timestamp: new Date(),
            isBot: true
          };

          return [...prevMsgs, newMsg];
        });

        scheduleNextBotMessage();
      }, delay);
    };

    scheduleNextBotMessage();
    return () => clearTimeout(timeoutId);
  }, [selectedVideo?.id]);

  // Handle User message submission
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || !selectedVideo) return;

    soundEngine.playMechanicalClick("crisp");
    const rawText = userInput.trim();
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "Anish 👤",
      avatar: "👤",
      avatarColor: "text-cyan-400 bg-cyan-500/15 border-cyan-400/30",
      text: rawText,
      timestamp: new Date(),
      isBot: false
    };

    setChatMessages((prev) => [...prev, userMsg]);
    const inputSnapshot = rawText.toLowerCase();
    setUserInput("");

    setIsBotTyping(true);

    setTimeout(() => {
      setIsBotTyping(false);
      const bot = BOT_PERSONAS[Math.floor(Math.random() * BOT_PERSONAS.length)];
      let replyText = "";

      const isGreeting = inputSnapshot.match(/\b(hi|hello|hey|howdy|sup|greetings|good morning|good evening|how are you|how r u)\b/i);

      if (isGreeting) {
        if (bot.name.includes("Yuki")) {
          replyText = `Hey Anish! So glad you joined our circle! 🌸 We're currently taking in ${currentChapter?.title || selectedVideo.location}.`;
        } else if (bot.name.includes("Kai")) {
          replyText = `Hello Anish! ☕ Doing great, sipping hot tea at ${formatElapsedTime(currentTime)}. How is your day going?`;
        } else if (bot.name.includes("Claire")) {
          replyText = `Hi Anish! 🍃 Welcome. Take a deep breath with us as we watch this scene.`;
        } else {
          replyText = `Yo Anish! 🚀 Good to see you in the chat. The stream quality on this vista is top tier!`;
        }
      } else {
        if (bot.name.includes("Yuki")) {
          replyText = `Spot on Anish! 🌸 ${currentChapter ? `Passing ${currentChapter.title} right now` : selectedVideo.location} makes everything feel so peaceful.`;
        } else if (bot.name.includes("Kai")) {
          replyText = `Totally agree Anish. ☕ Unwinding here with the group at ${formatElapsedTime(currentTime)} is so relaxing.`;
        } else if (bot.name.includes("Claire")) {
          replyText = `Such a nice reflection, Anish! 🍃 Nature moves at its own calm pace, and this view is pure stillness.`;
        } else {
          replyText = `Elite observation Anish! 🚀 Visuals here are top tier. Glad we're all watching together!`;
        }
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

      setChatMessages((prev) => [...prev, botMsg]);
    }, 1800 + Math.random() * 1000);
  };

  return (
    <div id="relax-together-subspace" className="w-full space-y-6">
      
      {/* Header controls bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#00f1fe]/10 text-[#00f1fe] shadow-[0_0_15px_rgba(0,241,254,0.15)]">
            <Compass className="h-5 w-5 animate-spin-slow" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              Nature <span className="text-[9px] bg-cyan-500/20 text-cyan-300 font-mono font-bold px-2 py-0.5 rounded-full border border-cyan-400/20">LIVE CINEMA STREAM</span>
            </h2>
            <p className="text-[10px] text-gray-400">Stream stunning 4K cinema sceneries paired with peaceful lo-fi background companions.</p>
          </div>
        </div>

        {/* Ambient Loops and Playlist switches */}
        <div className="flex items-center gap-3 self-stretch md:self-auto justify-between border-t border-white/5 pt-3.5 md:pt-0 md:border-0">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Universal Ambient Loops:</span>
            <button
              onClick={onToggleAmbientSounds}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold tracking-wider uppercase transition-all cursor-pointer ${
                ambientSoundsEnabled
                  ? "bg-cyan-500/15 border border-cyan-400 text-cyan-300 shadow-[0_0_10px_rgba(0,241,254,0.15)]"
                  : "bg-black/30 border border-white/5 text-gray-500 hover:text-white"
              }`}
            >
              {ambientSoundsEnabled ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
              {ambientSoundsEnabled ? "Active (ON)" : "Muted (OFF)"}
            </button>
          </div>

          {selectedVideo && (
            <button
              onClick={() => {
                soundEngine.playMechanicalClick("drawer");
                setSelectedVideo(null);
              }}
              className="flex items-center gap-1.5 text-xs text-gray-300 hover:text-white bg-white/5 border border-white/10 hover:border-cyan-400/40 px-3.5 py-1.5 rounded-full transition-all cursor-pointer backdrop-blur-md"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Grid
            </button>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!selectedVideo ? (
          // Explore Options Bento Grid
          <motion.div
            key="explore-grid"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            {/* Category selection scroll bar */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => {
                    soundEngine.playMechanicalClick("soft");
                    setActiveCategory(cat);
                  }}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide whitespace-nowrap border transition-all cursor-pointer ${
                    activeCategory === cat
                      ? "bg-gradient-to-r from-cyan-500/15 to-purple-500/15 border-cyan-400 text-cyan-300 shadow-sm"
                      : "bg-black/20 border-white/5 text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Grid layout */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filteredVideos.map(video => {
                const thumbUrl = `https://img.youtube.com/vi/${video.id}/hqdefault.jpg`;
                return (
                  <motion.div
                    key={video.id}
                    whileHover={{ y: -5 }}
                    onClick={() => {
                      soundEngine.playMechanicalClick("crisp");
                      const cached = cachedSessionRef.current;
                      if (cached && cached.videoId === video.id) {
                        isResumingFromCacheRef.current = true;
                        initialStartTimeRef.current = cached.timestampSeconds;
                        setCurrentTime(cached.timestampSeconds);
                        setIsVideoPlaying(false);
                        setRestoredPrompt({
                          isOpen: true,
                          time: cached.timestampSeconds,
                          formattedTime: cached.formattedTime,
                          title: video.title,
                          location: video.location,
                        });
                      }
                      setSelectedVideo(video);
                      logActivity("library", "Nature Sanctuary", `Watched ${video.location}`, {
                        spaceName: "Reflecting",
                        subspaceId: "relax",
                      });
                    }}
                    className="group bg-[#141416]/50 border border-white/5 hover:border-cyan-500/30 rounded-2xl overflow-hidden cursor-pointer shadow-xl relative transition-all duration-300 hover:shadow-[0_0_30px_rgba(6,182,212,0.15)]"
                  >
                    {/* Thumbnail video image frame */}
                    <div className="relative aspect-video w-full overflow-hidden bg-black/40">
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80 z-10" />
                      
                      {/* Play action icon overlay */}
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
                        <div className="p-3.5 rounded-full bg-[#00f1fe]/20 text-[#00f1fe] border border-[#00f1fe]/40 shadow-[0_0_20px_rgba(0,241,254,0.4)] backdrop-blur-md scale-95 group-hover:scale-100 transition-transform">
                          <Tv className="h-5 w-5 animate-pulse" />
                        </div>
                      </div>

                      <img
                        src={thumbUrl}
                        alt={video.title}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80 group-hover:opacity-95"
                      />

                      {/* Top left Badge */}
                      <span className="absolute top-3 left-3 bg-black/60 border border-white/10 text-[9px] uppercase font-bold text-cyan-300 px-2 py-0.5 rounded-md z-20 backdrop-blur-md">
                        {video.category}
                      </span>

                      {/* Bot left country code */}
                      <span className="absolute bottom-3 right-3 text-[10px] font-mono text-gray-400 uppercase z-20 flex items-center gap-1.5 bg-black/50 px-2 py-0.5 rounded backdrop-blur-sm">
                        📍 {video.country}
                      </span>
                    </div>

                    {/* Meta texts */}
                    <div className="p-5 space-y-2">
                      <div className="flex justify-between items-start">
                        <h3 className="font-sans font-bold text-white text-sm group-hover:text-cyan-300 transition-colors">
                          {video.title}
                        </h3>
                      </div>
                      <p className="text-xs text-gray-400 font-mono font-medium">
                        {video.location}
                      </p>
                      <p className="text-[11px] text-gray-500 leading-relaxed line-clamp-2">
                        {video.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        ) : (
          // Bespoke In-App Theater + Live AI Companion Chat
          <motion.div
            key="cinema-panel"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-4"
          >
            {/* Sleek ← All Scenes pill button */}
            <div className="flex items-center justify-between px-1">
              <button
                onClick={() => {
                  soundEngine.playMechanicalClick("drawer");
                  setSelectedVideo(null);
                }}
                className="flex items-center gap-2 text-xs font-bold text-stone-200 hover:text-cyan-300 bg-[#0d0e15]/90 border border-white/10 px-4 py-2 rounded-full backdrop-blur-xl transition-all shadow-md cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> ← All Scenes
              </button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative items-start md:max-h-[540px]">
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

              {/* The 16:9 Video Canvas Frame (Left on Desktop, Top Edge-to-Edge on Mobile) */}
              <div className={`w-full lg:col-span-8 space-y-4 transition-all duration-500 md:max-h-[540px] ${isCinemaMode ? "z-[28] relative" : ""}`}>
                
                {/* Edge-to-edge bleed counteracting SpaceViewer mobile horizontal padding */}
                <div className={isFullscreen ? "" : "-mx-3 sm:mx-0"}>
                  {/* Main 16:9 Aspect Video Player Screen with In-App Aesthetics */}
                  <div 
                    ref={playerContainerRef}
                    onMouseMove={handleMouseMovePlayer}
                    onMouseLeave={handleMouseLeavePlayer}
                    className={isFullscreen
                      ? "fixed inset-0 z-50 w-screen h-[100dvh] rounded-none border-0 bg-black flex items-center justify-center select-none overflow-hidden"
                      : "w-full aspect-video max-h-[45dvh] md:max-h-none rounded-none sm:rounded-xl md:rounded-3xl overflow-hidden relative border-y sm:border border-white/15 shadow-[0_0_50px_rgba(0,0,0,0.8)] bg-black group select-none transition-all duration-300"
                    }
                  >
                    {/* Scenic Vista Poster Underlay (eliminates black screen while stream establishes) */}
                    <img
                      src={`https://img.youtube.com/vi/${selectedVideo.id}/maxresdefault.jpg`}
                      alt={selectedVideo.title}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${selectedVideo.id}/hqdefault.jpg`;
                      }}
                      className={`absolute inset-0 w-full h-full object-cover filter brightness-75 z-0 pointer-events-none transition-opacity duration-700 ${
                        iframeLoaded && !streamError ? "opacity-0" : "opacity-100"
                      }`}
                    />

                    {/* YouTube IFrame Embed (Chromeless with controls=0, showinfo=0, modestbranding=1) */}
                    <iframe
                      ref={iframeRef}
                      key={`${selectedVideo.id}-${reloadKey}`}
                      loading="eager"
                      onLoad={handleIframeLoad}
                      className="absolute inset-0 w-full h-full object-cover border-0 z-10 transition-[filter] duration-200"
                      src={iframeSrc}
                      title={selectedVideo.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      style={{
                        filter: `brightness(${(videoBrightness / 100).toFixed(2)}) ${FILTER_STYLES[activeFilter]}`.trim(),
                        transform: isFullscreen ? "scale(1.0)" : "scale(1.02)",
                        willChange: "transform",
                        backfaceVisibility: "hidden"
                      }}
                      allowFullScreen
                    />

                  {/* Stream Fallback & Quick Recovery Overlay */}
                  <AnimatePresence>
                    {streamError && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-30 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center space-y-3"
                      >
                        <div className="p-3 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 shadow-[0_0_20px_rgba(6,182,212,0.3)]">
                          <RefreshCw className="w-6 h-6 animate-spin" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Stream Signal Calibrating</h4>
                          <p className="text-xs text-stone-300 max-w-sm font-sans">
                            Live visual buffer syncing with acoustic stream. Tap below to reload stream instantly.
                          </p>
                        </div>
                        <div className="flex items-center gap-2 pt-1 pointer-events-auto">
                          <button
                            onClick={() => {
                              soundEngine.playMechanicalClick("crisp");
                              setStreamError(false);
                              setReloadKey(k => k + 1);
                            }}
                            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-cyan-500 hover:from-cyan-300 hover:to-cyan-400 text-stone-950 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-md"
                          >
                            Reload Live Stream
                          </button>
                          <button
                            onClick={() => {
                              soundEngine.playMechanicalClick("soft");
                              const alt = SCENIC_VIDEOS.find(v => v.id !== selectedVideo.id) || SCENIC_VIDEOS[0];
                              setStreamError(false);
                              setSelectedVideo(alt);
                            }}
                            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-mono transition-all cursor-pointer border border-white/10"
                          >
                            Switch Vista
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Anti-Chrome Cinematic Top Vignette Overlay */}
                  <div className="absolute top-0 inset-x-0 h-20 bg-gradient-to-b from-black/85 via-black/40 to-transparent pointer-events-none z-15" />

                  {/* Anti-Chrome Cinematic Bottom Vignette Overlay */}
                  <div className="absolute bottom-0 inset-x-0 h-36 bg-gradient-to-t from-black/95 via-black/50 to-transparent pointer-events-none z-15" />

                  {/* Transparent Touch Gesture & Controls Toggle Overlay (Left Brightness / Right Volume / Center Seek) */}
                  <div 
                    className="absolute inset-0 z-16 cursor-pointer select-none"
                    style={{ touchAction: "none" }}
                    onPointerDown={handleGesturePointerDown}
                    onPointerMove={handleGesturePointerMove}
                    onPointerUp={(e) => handleGesturePointerEnd(e, false)}
                    onPointerCancel={(e) => handleGesturePointerEnd(e, true)}
                  />

                  {/* Touch Gesture Floating HUD Pills (Brightness / Volume / Seek Preview) */}
                  <AnimatePresence>
                    {gestureHud?.type === "brightness" && (
                      <motion.div
                        key="gesture-hud-brightness"
                        initial={{ opacity: 0, x: -10, scale: 0.95 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: -10, scale: 0.95 }}
                        transition={{ duration: 0.18 }}
                        className="absolute left-4 top-1/2 -translate-y-1/2 z-30 pointer-events-none flex flex-col items-center gap-2 px-3 py-3 rounded-2xl bg-black/75 border border-white/15 backdrop-blur-xl shadow-2xl"
                      >
                        <Sun className="w-4 h-4 text-amber-300 shrink-0" />
                        <div className="w-1.5 h-24 rounded-full bg-white/15 overflow-hidden flex flex-col justify-end">
                          <div
                            className="w-full rounded-full bg-gradient-to-t from-amber-400 to-yellow-200 transition-all duration-75"
                            style={{ height: `${Math.round(((gestureHud.value - 30) / 100) * 100)}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-mono font-bold text-white tabular-nums">
                          {gestureHud.value}%
                        </span>
                      </motion.div>
                    )}

                    {gestureHud?.type === "volume" && (
                      <motion.div
                        key="gesture-hud-volume"
                        initial={{ opacity: 0, x: 10, scale: 0.95 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 10, scale: 0.95 }}
                        transition={{ duration: 0.18 }}
                        className="absolute right-4 top-1/2 -translate-y-1/2 z-30 pointer-events-none flex flex-col items-center gap-2 px-3 py-3 rounded-2xl bg-black/75 border border-white/15 backdrop-blur-xl shadow-2xl"
                      >
                        {gestureHud.value === 0 ? (
                          <VolumeX className="w-4 h-4 text-rose-300 shrink-0" />
                        ) : (
                          <Volume2 className="w-4 h-4 text-cyan-300 shrink-0" />
                        )}
                        <div className="w-1.5 h-24 rounded-full bg-white/15 overflow-hidden flex flex-col justify-end">
                          <div
                            className="w-full rounded-full bg-gradient-to-t from-cyan-400 to-purple-300 transition-all duration-75"
                            style={{ height: `${gestureHud.value}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-mono font-bold text-white tabular-nums">
                          {gestureHud.value}%
                        </span>
                      </motion.div>
                    )}

                    {gestureHud?.type === "seek" && (
                      <motion.div
                        key="gesture-hud-seek"
                        initial={{ opacity: 0, scale: 0.94 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.94 }}
                        transition={{ duration: 0.16 }}
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none flex flex-col items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-black/75 border border-white/15 backdrop-blur-xl shadow-2xl min-w-[180px]"
                      >
                        <div className="flex items-center gap-2 text-xs font-mono font-bold tabular-nums">
                          <span className={(gestureHud.deltaSeconds ?? 0) >= 0 ? "text-cyan-300" : "text-amber-300"}>
                            {(gestureHud.deltaSeconds ?? 0) >= 0 ? `+${gestureHud.deltaSeconds ?? 0}s` : `${gestureHud.deltaSeconds ?? 0}s`}
                          </span>
                          <span className="text-stone-400">→</span>
                          <span className="text-white">
                            {formatElapsedTime(gestureHud.targetSeconds ?? currentTime)} / 60:00
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-purple-400 transition-all duration-75"
                            style={{ width: `${Math.min(100, Math.max(0, gestureHud.value))}%` }}
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Play/Pause Animated Central Flash Feedback */}
                  <AnimatePresence>
                    {flashPlayState && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1.2 }}
                        exit={{ opacity: 0, scale: 1.5 }}
                        transition={{ duration: 0.35, ease: "easeOut" }}
                        className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none"
                      >
                        <div className="p-4 rounded-full bg-black/75 border border-white/20 text-white backdrop-blur-md shadow-2xl flex items-center justify-center">
                          {flashPlayState === "play" ? (
                            <Play className="h-8 w-8 fill-white text-cyan-400" />
                          ) : (
                            <Pause className="h-8 w-8 text-cyan-400" />
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Stylish Location Overlay (Center) */}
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
                          className="text-[10px] uppercase font-bold text-cyan-300 tracking-[0.25em]"
                        >
                          now traveling to
                        </motion.span>
                        <h2 className="text-xl md:text-3xl font-serif text-white font-bold tracking-wide mt-2 drop-shadow-[0_4px_12px_rgba(0,0,0,1)] uppercase">
                          {selectedVideo.location}
                        </h2>
                        <span className="text-xs text-gray-300 uppercase tracking-widest mt-1 font-mono">
                          {selectedVideo.country}
                        </span>
                        <div className="w-16 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent mt-4" />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Top Bar HUD Elements */}
                  <div className={`absolute top-4 inset-x-4 z-20 flex items-center justify-between transition-opacity duration-300 ${showControls ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}>
                    <div className="flex items-center gap-2">
                      {/* Sleep Timer Countdown Pulse HUD */}
                      {isTimerRunning && timeLeft > 0 ? (
                        <motion.div
                          initial={{ opacity: 0, x: -15 }}
                          animate={{ opacity: showControls ? 1 : 0, x: showControls ? 0 : -15 }}
                          className="bg-black/80 border border-emerald-500/40 text-emerald-300 font-mono text-[10px] uppercase font-bold px-3 py-1.5 rounded-full shadow-2xl flex items-center gap-1.5 backdrop-blur-md pointer-events-auto"
                        >
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping shrink-0" />
                          <span>Timer: {formatTimeLeft(timeLeft)}</span>
                        </motion.div>
                      ) : null}

                      {/* Adaptive Network Pre-Buffering & Download Status Indicator */}
                      <div className="flex items-center gap-1.5 bg-black/75 border border-cyan-400/30 px-3 py-1 rounded-full backdrop-blur-md text-[10px] text-cyan-300 font-mono uppercase tracking-wider shadow-lg">
                        <span className={`w-1.5 h-1.5 rounded-full ${isBuffering ? "bg-amber-400 animate-ping" : "bg-cyan-400 animate-pulse"}`} />
                        <span className="hidden sm:inline">
                          {isBuffering
                            ? `Stabilizing Stream • ${Math.round(videoLoadedFraction * 100)}% Pre-buffered`
                            : `Adaptive Stream • ${Math.round(videoLoadedFraction * 100)}% Pre-buffered`}
                        </span>
                        <span className="sm:hidden">
                          {Math.round(videoLoadedFraction * 100)}% Buf
                        </span>
                      </div>

                      {/* Manual Stream Reload Action */}
                      <button
                        onClick={() => {
                          soundEngine.playMechanicalClick("soft");
                          setReloadKey((k) => k + 1);
                        }}
                        className="p-1.5 rounded-full bg-black/75 hover:bg-black/90 text-stone-300 hover:text-cyan-300 border border-white/10 hover:border-cyan-400/40 pointer-events-auto cursor-pointer transition-all shadow-md active:scale-95"
                        title="Reload Live Stream Connection"
                      >
                        <RefreshCw className="w-3 h-3" />
                      </button>
                    </div>

                    {/* End Session Button */}
                    <button
                      onClick={() => {
                        soundEngine.playMechanicalClick("drawer");
                        setSelectedVideo(null);
                      }}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 bg-black/80 hover:bg-black text-stone-200 hover:text-white rounded-full text-[10px] uppercase font-bold border border-white/15 shadow-2xl transition-all hover:scale-105 active:scale-95 pointer-events-auto cursor-pointer backdrop-blur-md"
                    >
                      <Zap className="h-3 w-3 text-cyan-400 shrink-0" /> End Session
                    </button>
                  </div>

                  {/* ========================================================================= */}
                  {/* FLOATING GLASS ISLAND DOCK (Bottom Controller Island)                     */}
                  {/* ========================================================================= */}
                  <motion.div 
                    animate={{ 
                      opacity: showControls || isSettingsOpen || isChapterListOpen ? 0.98 : 0, 
                      y: showControls || isSettingsOpen || isChapterListOpen ? 0 : 20,
                      pointerEvents: showControls || isSettingsOpen || isChapterListOpen ? "auto" : "none"
                    }}
                    transition={{ duration: 0.28, ease: "easeOut" }}
                    className="absolute bottom-3.5 left-3.5 right-3.5 z-25 flex flex-col gap-2 p-3 bg-black/75 hover:bg-black/85 backdrop-blur-2xl rounded-2xl border border-white/15 shadow-[0_10px_40px_rgba(0,0,0,0.85)] transition-all duration-300"
                  >
                    {/* TIMELINE SCRUBBER WITH CHAPTER MILESTONES & HOVER PREVIEW */}
                    <div className="relative w-full">
                      
                      {/* Floating Hover Tooltip Card (Displays Upcoming Scenic Focus Part + Image Still) */}
                      <AnimatePresence>
                        {hoverScrubber.isHovering && hoverScrubber.chapter && (
                          <motion.div
                            initial={{ opacity: 0, y: 8, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 6, scale: 0.95 }}
                            transition={{ duration: 0.15 }}
                            style={{ 
                              left: `${Math.min(Math.max(hoverScrubber.xPercent, 18), 82)}%`,
                              transform: "translateX(-50%)"
                            }}
                            className="absolute bottom-6 z-40 w-64 sm:w-72 bg-[#0c0e14]/95 border border-cyan-400/40 rounded-2xl p-2.5 shadow-[0_0_35px_rgba(6,182,212,0.35)] backdrop-blur-2xl pointer-events-none flex flex-col gap-2"
                          >
                            {/* Scenic View Video Frame Still Screenshot */}
                            <div className="relative h-28 w-full rounded-xl overflow-hidden bg-black/60 border border-white/10 group/thumb">
                              <img
                                src={hoverScrubber.chapter.thumbnailUrl || getVideoFrameStill(selectedVideo.id, hoverScrubber.time)}
                                alt={hoverScrubber.chapter.title}
                                loading="lazy"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                  // Fallback to high-res video still frame
                                  (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${selectedVideo.id}/hqdefault.jpg`;
                                }}
                                className="w-full h-full object-cover filter brightness-95"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                              
                              {/* Live Video Frame Still Tag */}
                              <div className="absolute top-1.5 left-2 flex items-center gap-1 bg-black/80 border border-cyan-400/30 px-1.5 py-0.5 rounded text-[8px] font-mono text-cyan-300 font-bold backdrop-blur-sm">
                                <Film className="w-2.5 h-2.5 text-cyan-400" />
                                <span>VIDEO FRAME STILL</span>
                              </div>

                              <span className="absolute bottom-1.5 right-2 text-[9px] font-mono text-cyan-300 font-bold bg-black/80 px-1.5 py-0.5 rounded border border-cyan-400/30">
                                {formatElapsedTime(hoverScrubber.time)}
                              </span>
                            </div>

                            {/* Chapter Title & Focus Part */}
                            <div className="space-y-0.5 px-1">
                              <div className="flex items-center gap-1 text-[9px] font-mono uppercase text-cyan-300 tracking-wider font-semibold">
                                <Bookmark className="w-2.5 h-2.5" />
                                <span>Upcoming Scenic Vista</span>
                              </div>
                              <h4 className="text-xs font-bold text-white tracking-tight leading-tight line-clamp-1">
                                {hoverScrubber.chapter.title}
                              </h4>
                              <p className="text-[10px] text-stone-300 font-sans leading-relaxed line-clamp-2">
                                {hoverScrubber.chapter.focusPart}
                              </p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Interactive Scrub Track */}
                      <div 
                        ref={scrubberRef}
                        onMouseMove={handleScrubberMouseMove}
                        onMouseLeave={handleScrubberMouseLeave}
                        onClick={handleScrubberClick}
                        className="group/track relative flex items-center h-4 cursor-pointer w-full select-none"
                      >
                        {/* Background track line */}
                        <div className="w-full h-1.5 rounded-full bg-white/15 group-hover/track:h-2 transition-all relative overflow-hidden">
                          {/* Aggressive Network Pre-Buffer Bar (Shows downloaded buffer fraction ahead) */}
                          <div 
                            className="absolute inset-y-0 left-0 bg-cyan-400/30 rounded-full transition-all duration-500"
                            style={{ width: `${Math.min(100, Math.max(videoLoadedFraction * 100, ((currentTime / 3600) * 100) + 6))}%` }}
                            title={`Aggressive Network Buffer: ${Math.round(videoLoadedFraction * 100)}% pre-loaded`}
                          />

                          {/* Played Progress bar fill */}
                          <div 
                            className="h-full bg-gradient-to-r from-cyan-400 to-purple-400 rounded-full relative z-10"
                            style={{ width: `${Math.min(100, (currentTime / 3600) * 100)}%` }}
                          />
                        </div>

                        {/* Chapter milestone ticks on the progress bar */}
                        {chapters.map((ch) => {
                          const tickPercent = (ch.timestamp / 3600) * 100;
                          const isPassed = currentTime >= ch.timestamp;
                          return (
                            <div
                              key={ch.id}
                              style={{ left: `${tickPercent}%` }}
                              title={`${ch.title} (${formatElapsedTime(ch.timestamp)})`}
                              className={`absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full border transition-all -ml-1 ${
                                isPassed
                                  ? "bg-cyan-400 border-white shadow-[0_0_8px_rgba(6,182,212,0.8)]"
                                  : "bg-black/80 border-white/40 hover:scale-125"
                              }`}
                            />
                          );
                        })}

                        {/* Scrubber Knob */}
                        <div 
                          className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-white rounded-full shadow-lg border border-cyan-400 pointer-events-none -ml-1.5"
                          style={{ left: `${Math.min(100, (currentTime / 3600) * 100)}%` }}
                        />
                      </div>
                    </div>

                    {/* CONTROLS & SETTINGS ROW */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                      
                      {/* Left: Play/Pause, -15s/+15s, Time, Active Chapter Pill */}
                      <div className="flex items-center gap-2">
                        {/* Play/Pause */}
                        <button
                          onClick={handleTogglePlay}
                          className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all active:scale-95 cursor-pointer shadow-sm"
                          title={isVideoPlaying ? "Pause Video" : "Play Video"}
                        >
                          {isVideoPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-white" />}
                        </button>

                        {/* Seek Buttons */}
                        <div className="flex items-center bg-white/10 rounded-xl border border-white/10 p-0.5">
                          <button
                            onClick={handleSeekBackward}
                            className="px-2 py-1 text-[10px] font-bold text-stone-300 hover:text-white hover:bg-white/10 rounded-lg transition-all active:scale-95 cursor-pointer"
                            title="Rewind 15 seconds"
                          >
                            -15s
                          </button>
                          <span className="w-[1px] h-3 bg-white/15" />
                          <button
                            onClick={handleSeekForward}
                            className="px-2 py-1 text-[10px] font-bold text-stone-300 hover:text-white hover:bg-white/10 rounded-lg transition-all active:scale-95 cursor-pointer"
                            title="Forward 15 seconds"
                          >
                            +15s
                          </button>
                        </div>

                        {/* Current Time / Total */}
                        <div className="flex items-center gap-1 text-[10px] font-mono text-stone-300 bg-white/5 px-2.5 py-1 rounded-xl border border-white/10">
                          <span className="text-cyan-300 font-bold">{formatElapsedTime(currentTime)}</span>
                          <span className="text-stone-500">/</span>
                          <span className="text-stone-400">60:00</span>
                        </div>

                        {/* Active Chapter Pill (Click to open chapter jump menu) */}
                        {currentChapter && (
                          <button
                            onClick={() => {
                              soundEngine.playMechanicalClick("soft");
                              setIsChapterListOpen(!isChapterListOpen);
                              setIsSettingsOpen(false);
                            }}
                            className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/30 text-[10px] font-mono text-cyan-300 hover:text-white transition-all cursor-pointer truncate max-w-[200px]"
                            title="Click to jump to another scenic chapter"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shrink-0" />
                            <span className="truncate">Ch. {currentChapterIdx + 1} • {currentChapter.title}</span>
                          </button>
                        )}
                      </div>

                      {/* Right: Volume, Cinema Mode, Settings Popover Trigger, Fullscreen */}
                      <div className="flex items-center gap-2">
                        
                        {/* Volume Control */}
                        <div className="flex items-center gap-1.5 bg-white/10 p-1 rounded-xl border border-white/10">
                          <button
                            onClick={handleToggleMute}
                            className={`p-1 rounded-lg transition-all active:scale-95 cursor-pointer ${
                              isVideoMuted
                                ? "bg-red-500/20 text-red-400"
                                : "text-white hover:bg-white/10"
                            }`}
                            title={isVideoMuted ? "Unmute Video" : "Mute Video"}
                          >
                            {isVideoMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                          </button>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={isVideoMuted ? 0 : volume}
                            onChange={(e) => handleVolumeChange(parseInt(e.target.value))}
                            className="w-14 sm:w-18 h-1 rounded-lg appearance-none cursor-pointer bg-white/20 accent-cyan-400 focus:outline-none"
                            title="Volume"
                          />
                        </div>

                        {/* Cinema Mode Toggle */}
                        <button
                          onClick={() => {
                            soundEngine.playMechanicalClick("soft");
                            setIsCinemaMode(!isCinemaMode);
                          }}
                          className={`p-2 rounded-xl transition-all active:scale-95 cursor-pointer border ${
                            isCinemaMode
                              ? "bg-cyan-500/20 text-cyan-300 border-cyan-400/40 shadow-sm"
                              : "bg-white/10 hover:bg-white/20 text-stone-300 hover:text-white border-white/10"
                          }`}
                          title={isCinemaMode ? "Exit Cinema Lights" : "Cinema Lights Out"}
                        >
                          {isCinemaMode ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                        </button>

                        {/* Collapsible Settings Popover Button */}
                        <button
                          onClick={() => {
                            soundEngine.playMechanicalClick("soft");
                            setIsSettingsOpen(!isSettingsOpen);
                            setIsChapterListOpen(false);
                          }}
                          className={`p-2 rounded-xl transition-all active:scale-95 cursor-pointer border flex items-center gap-1 ${
                            isSettingsOpen
                              ? "bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-cyan-300 border-cyan-400 shadow-sm"
                              : "bg-white/10 hover:bg-white/20 text-stone-300 hover:text-white border-white/10"
                          }`}
                          title="Video & Acoustic Settings"
                        >
                          <Settings className="h-4 w-4" />
                        </button>

                        {/* Fullscreen Toggle */}
                        <button
                          onClick={handleToggleFullscreen}
                          className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-stone-300 hover:text-white transition-all active:scale-95 cursor-pointer border border-white/10"
                          title="Toggle Fullscreen"
                        >
                          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                  </motion.div>

                  {/* ========================================================================= */}
                  {/* COLLAPSIBLE GLASS SETTINGS POPOVER (Positioned directly above Dock)       */}
                  {/* ========================================================================= */}
                  <AnimatePresence>
                    {isSettingsOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 15, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 15, scale: 0.96 }}
                        transition={{ duration: 0.2 }}
                        className="absolute bottom-20 right-4 z-35 w-80 max-w-[calc(100vw-32px)] bg-[#0c0e14]/95 border border-cyan-400/40 rounded-2xl p-4 shadow-[0_0_40px_rgba(6,182,212,0.3)] backdrop-blur-2xl space-y-4 max-h-[75vh] overflow-y-auto"
                      >
                        {/* Popover Header */}
                        <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                          <div className="flex items-center gap-2">
                            <Sliders className="w-4 h-4 text-cyan-400" />
                            <h4 className="text-xs font-mono font-bold uppercase text-white tracking-wider">
                              Player & Acoustic Suite
                            </h4>
                          </div>
                          <button
                            onClick={() => setIsSettingsOpen(false)}
                            className="p-1 rounded-full text-stone-400 hover:text-white cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        {/* 1. Playback Pace */}
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
                            <Gauge className="w-3 h-3 text-cyan-400" /> Playback Pace
                          </label>
                          <div className="grid grid-cols-5 gap-1">
                            {[0.5, 0.75, 1.0, 1.25, 1.5].map((speed) => (
                              <button
                                key={speed}
                                onClick={() => handlePlaybackSpeedChange(speed)}
                                className={`py-1 text-[10px] font-mono rounded-lg border transition-all cursor-pointer ${
                                  playbackSpeed === speed
                                    ? "bg-cyan-500/20 text-cyan-300 border-cyan-400 font-bold"
                                    : "bg-white/5 border-white/10 text-stone-400 hover:text-white"
                                }`}
                              >
                                {speed}x
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* 2. Visual Atmosphere Filter */}
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
                            <Sparkles className="w-3 h-3 text-purple-400" /> Color Filter
                          </label>
                          <div className="grid grid-cols-3 gap-1.5">
                            {[
                              { id: "none", name: "None" },
                              { id: "warm", name: "Warm" },
                              { id: "cool", name: "Cool" },
                              { id: "vintage", name: "Retro" },
                              { id: "vibrant", name: "Vibrant" },
                              { id: "dream", name: "Dream" },
                            ].map((f) => (
                              <button
                                key={f.id}
                                onClick={() => {
                                  soundEngine.playMechanicalClick("soft");
                                  setActiveFilter(f.id as any);
                                }}
                                className={`py-1.5 px-2 text-[10px] rounded-lg border text-center transition-all cursor-pointer ${
                                  activeFilter === f.id
                                    ? "bg-purple-500/20 text-purple-300 border-purple-400 font-bold"
                                    : "bg-white/5 border-white/10 text-stone-400 hover:text-white"
                                }`}
                              >
                                {f.name}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* 3. Audio EQ Profile */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <label className="text-[10px] font-mono uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
                              <Volume2 className="w-3 h-3 text-cyan-400" /> Audio EQ Profile
                            </label>
                            <div className="flex items-end gap-[1.5px] h-3 w-4 px-0.5">
                              {renderEqualizerBars()}
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-1.5">
                            {[
                              { id: "flat", name: "Flat" },
                              { id: "bass", name: "Bass" },
                              { id: "vocal", name: "Vocal" },
                              { id: "lofi", name: "Lo-Fi" },
                              { id: "ambient", name: "Space" },
                            ].map((eq) => (
                              <button
                                key={eq.id}
                                onClick={() => {
                                  soundEngine.playMechanicalClick("soft");
                                  setEqPreset(eq.id as any);
                                }}
                                className={`py-1.5 px-2 text-[10px] rounded-lg border text-center transition-all cursor-pointer ${
                                  eqPreset === eq.id
                                    ? "bg-cyan-500/20 text-cyan-300 border-cyan-400 font-bold"
                                    : "bg-white/5 border-white/10 text-stone-400 hover:text-white"
                                }`}
                              >
                                {eq.name}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* 4. Sleep Countdown Timer */}
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
                            <Moon className="w-3 h-3 text-emerald-400" /> Sleep Timer
                          </label>
                          <div className="grid grid-cols-5 gap-1">
                            {[0, 15, 30, 45, 60].map((mins) => (
                              <button
                                key={mins}
                                onClick={() => handleSelectSleepTimer(mins)}
                                className={`py-1 text-[10px] font-mono rounded-lg border transition-all cursor-pointer ${
                                  sleepTimerOption === mins
                                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-400 font-bold"
                                    : "bg-white/5 border-white/10 text-stone-400 hover:text-white"
                                }`}
                              >
                                {mins === 0 ? "Off" : `${mins}m`}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* 5. Stream Quality Selection */}
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
                            <Tv className="w-3 h-3 text-stone-400" /> Stream Quality
                          </label>
                          <div className="grid grid-cols-4 gap-1">
                            {[
                              { id: "default", name: "Auto" },
                              { id: "hd1080", name: "1080p" },
                              { id: "hd720", name: "720p" },
                              { id: "large", name: "480p" },
                            ].map((q) => (
                              <button
                                key={q.id}
                                onClick={() => handleVideoQualityChange(q.id)}
                                className={`py-1 text-[10px] font-mono rounded-lg border transition-all cursor-pointer ${
                                  videoQuality === q.id
                                    ? "bg-white/20 text-white border-white/40 font-bold"
                                    : "bg-white/5 border-white/10 text-stone-400 hover:text-white"
                                }`}
                              >
                                {q.name}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* 6. Adaptive Resolution & Pre-Buffer Stabilization Suite */}
                        <div className="space-y-2 border-t border-white/10 pt-2.5">
                          <div className="flex items-center justify-between">
                            <label className="text-[10px] font-mono uppercase tracking-wider text-cyan-300 flex items-center gap-1.5 font-bold">
                              <Zap className="w-3 h-3 text-cyan-400" /> Pre-Buffer Stabilization
                            </label>
                            <span className="text-[9px] font-mono text-cyan-300 font-bold bg-cyan-950/80 px-1.5 py-0.5 rounded border border-cyan-400/30">
                              {Math.round(videoLoadedFraction * 100)}% Cached
                            </span>
                          </div>
                          
                          {/* Live buffer cache level gauge */}
                          <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden relative">
                            <div 
                              className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full transition-all duration-500"
                              style={{ width: `${Math.min(100, Math.max(videoLoadedFraction * 100, 15))}%` }}
                            />
                          </div>

                          <div className="grid grid-cols-3 gap-1 pt-0.5">
                            {[
                              { id: "adaptive", label: "Adaptive Stable", desc: "Zero-Stutter" },
                              { id: "high", label: "Max 1080p", desc: "Full Res" },
                              { id: "eco", label: "Eco Smooth", desc: "Low Latency" }
                            ].map((mode) => (
                              <button
                                key={mode.id}
                                onClick={() => {
                                  soundEngine.playMechanicalClick("soft");
                                  setAdaptiveBufferMode(mode.id as any);
                                  if (mode.id === "adaptive") {
                                    handleVideoQualityChange("default");
                                  } else if (mode.id === "high") {
                                    handleVideoQualityChange("hd1080");
                                  } else {
                                    handleVideoQualityChange("hd720");
                                  }
                                }}
                                className={`py-1 px-1 text-[9px] font-mono rounded-lg border text-center transition-all cursor-pointer flex flex-col items-center ${
                                  adaptiveBufferMode === mode.id
                                    ? "bg-cyan-500/20 text-cyan-300 border-cyan-400 font-bold shadow-sm"
                                    : "bg-white/5 border-white/10 text-stone-400 hover:text-white"
                                }`}
                              >
                                <span>{mode.label}</span>
                                <span className="text-[8px] text-stone-500 opacity-80">{mode.desc}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* ========================================================================= */}
                  {/* CHAPTER JUMP DRAWER (When clicking Chapter pill on dock)                  */}
                  {/* ========================================================================= */}
                  <AnimatePresence>
                    {isChapterListOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 15, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 15, scale: 0.96 }}
                        transition={{ duration: 0.2 }}
                        className="absolute bottom-20 left-4 z-35 w-84 max-w-[calc(100vw-32px)] bg-[#0c0e14]/95 border border-cyan-400/40 rounded-2xl p-4 shadow-[0_0_40px_rgba(6,182,212,0.3)] backdrop-blur-2xl space-y-2.5 max-h-[75vh] overflow-y-auto"
                      >
                        <div className="flex items-center justify-between border-b border-white/10 pb-2">
                          <div className="flex items-center gap-2">
                            <Bookmark className="w-4 h-4 text-cyan-400" />
                            <h4 className="text-xs font-mono font-bold uppercase text-white tracking-wider">
                              Scenic Chapters & Video Stills
                            </h4>
                          </div>
                          <button
                            onClick={() => setIsChapterListOpen(false)}
                            className="p-1 rounded-full text-stone-400 hover:text-white cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="space-y-2">
                          {chapters.map((ch, idx) => {
                            const isCurrent = currentChapter?.id === ch.id;
                            return (
                              <div
                                key={ch.id}
                                onClick={() => handleJumpToChapter(ch)}
                                className={`flex items-center gap-3 p-2 rounded-xl border transition-all cursor-pointer ${
                                  isCurrent
                                    ? "bg-cyan-500/20 border-cyan-400/50 shadow-sm"
                                    : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
                                }`}
                              >
                                <div className="relative w-14 h-11 shrink-0 rounded-lg overflow-hidden border border-white/10">
                                  <img
                                    src={ch.thumbnailUrl || getVideoFrameStill(selectedVideo.id, ch.timestamp)}
                                    alt={ch.title}
                                    loading="lazy"
                                    decoding="async"
                                    referrerPolicy="no-referrer"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${selectedVideo.id}/hqdefault.jpg`;
                                    }}
                                    className="w-full h-full object-cover"
                                  />
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                                  <span className="absolute bottom-0.5 right-1 text-[7px] font-mono text-cyan-300 font-bold">
                                    STILL
                                  </span>
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[9px] font-mono text-cyan-300 font-bold">
                                      Ch. {idx + 1} • {formatElapsedTime(ch.timestamp)}
                                    </span>
                                    {isCurrent && (
                                      <span className="text-[8px] bg-cyan-400 text-black font-bold uppercase px-1.5 py-0.2 rounded-full">
                                        Current
                                      </span>
                                    )}
                                  </div>
                                  <h5 className="text-xs font-bold text-white truncate">{ch.title}</h5>
                                  <p className="text-[10px] text-stone-400 truncate">{ch.focusPart}</p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* STREAM SESSION RESTORATION PLAY PROMPT (Apple Vision Pro Glass) */}
                  <AnimatePresence>
                    {restoredPrompt?.isOpen && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-40 bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6 select-none"
                      >
                        <motion.div
                          initial={{ scale: 0.9, y: 15 }}
                          animate={{ scale: 1, y: 0 }}
                          exit={{ scale: 0.9, y: 15 }}
                          transition={{ type: "spring", damping: 25, stiffness: 240 }}
                          className="max-w-md w-full rounded-3xl bg-[#080a10]/95 border border-cyan-400/40 p-6 sm:p-7 shadow-[0_0_60px_rgba(0,241,254,0.3)] space-y-4 text-center relative overflow-hidden"
                        >
                          {/* Radial Glow */}
                          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-44 h-44 bg-cyan-500/20 blur-3xl rounded-full pointer-events-none" />

                          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-[10px] font-mono uppercase tracking-widest font-bold">
                            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                            Cached Session • Exact Stream Resumed
                          </div>

                          <div className="space-y-1">
                            <h3 className="text-lg sm:text-xl font-bold text-white tracking-wide">
                              {restoredPrompt.title}
                            </h3>
                            <p className="text-xs text-stone-400 font-mono">
                              📍 {restoredPrompt.location}
                            </p>
                          </div>

                          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 space-y-1">
                            <div className="text-[10px] font-mono text-stone-400 uppercase tracking-wider">
                              Playback Resumption Point
                            </div>
                            <div className="text-2xl font-bold font-mono text-amber-300">
                              {restoredPrompt.formattedTime}
                            </div>
                            <div className="text-[10px] font-mono text-stone-400">
                              Paused at exact timestamp
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                            <button
                              onClick={() => {
                                soundEngine.playMechanicalClick("crisp");
                                sendPlayerCommand("seekTo", [restoredPrompt.time, true]);
                                sendPlayerCommand("playVideo");
                                setIsVideoPlaying(true);
                                setRestoredPrompt(null);
                              }}
                              className="w-full sm:flex-1 py-3 px-5 rounded-2xl bg-gradient-to-r from-cyan-400 to-cyan-500 hover:from-cyan-300 hover:to-cyan-400 text-stone-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-[0_0_25px_rgba(0,241,254,0.4)] active:scale-95 cursor-pointer"
                            >
                              <Play className="w-4 h-4 fill-current" />
                              <span>Resume Playback</span>
                            </button>

                            <button
                              onClick={() => {
                                soundEngine.playMechanicalClick("soft");
                                sendPlayerCommand("seekTo", [0, true]);
                                sendPlayerCommand("playVideo");
                                setCurrentTime(0);
                                setIsVideoPlaying(true);
                                setRestoredPrompt(null);
                              }}
                              className="w-full sm:w-auto py-3 px-4 rounded-2xl bg-white/5 hover:bg-white/10 text-stone-300 hover:text-white border border-white/10 text-xs font-mono transition-all cursor-pointer"
                            >
                              From 00:00
                            </button>
                          </div>
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                </div>

                {/* Video description info card below player */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 sm:p-5 backdrop-blur-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <span className="text-[10px] text-cyan-400 uppercase font-bold tracking-widest block">
                      Currently Streaming
                    </span>
                    <h3 className="text-base font-bold text-white mt-0.5">
                      {selectedVideo.location}, {selectedVideo.country}
                    </h3>
                    <p className="text-xs text-stone-300 mt-1 leading-relaxed max-w-2xl font-light">
                      {selectedVideo.description}
                    </p>
                  </div>
                </div>

                {/* ========================================================================= */}
                {/* MOBILE-ONLY: Collapsible Live Chat Drawer (< 768px Vertical Stack)        */}
                {/* ========================================================================= */}
                <div className="block md:hidden bg-stone-900/60 backdrop-blur-2xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl transition-all duration-300">
                  {/* Collapsible Header Strip */}
                  <div
                    onClick={() => {
                      soundEngine.playMechanicalClick("soft");
                      setIsMobileChatDrawerExpanded(!isMobileChatDrawerExpanded);
                    }}
                    className="p-3.5 bg-white/5 border-b border-white/10 flex items-center justify-between cursor-pointer active:bg-white/10 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="p-1.5 rounded-full bg-cyan-500/10 text-cyan-300 shrink-0">
                        <Users className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-bold text-white uppercase tracking-wider">Aesthetic Circle</h4>
                          <span className="text-[9px] text-purple-300 font-bold uppercase tracking-widest bg-purple-500/15 px-1.5 py-0.2 rounded border border-purple-500/20">
                            Live Sync
                          </span>
                        </div>
                        <span className="text-[9px] text-stone-400 font-mono flex items-center gap-1 mt-0.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block" />
                          {4 + (userJoined ? 1 : 0)} watching • {isMobileChatDrawerExpanded ? "Tap to fold" : "Tap to open chat"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] font-mono font-bold text-cyan-400 bg-cyan-950/60 px-2 py-1 rounded-full border border-cyan-400/30 flex items-center gap-1">
                        {isMobileChatDrawerExpanded ? (
                          <>
                            <span>Fold</span>
                            <ChevronDown className="w-3.5 h-3.5" />
                          </>
                        ) : (
                          <>
                            <span>Chat</span>
                            <ChevronUp className="w-3.5 h-3.5" />
                          </>
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Preview quote ticker when collapsed */}
                  {!isMobileChatDrawerExpanded && (
                    <div
                      onClick={() => {
                        soundEngine.playMechanicalClick("soft");
                        setIsMobileChatDrawerExpanded(true);
                      }}
                      className="px-3.5 py-2.5 bg-black/40 flex items-center gap-2 text-xs text-stone-300 cursor-pointer hover:bg-black/50 transition-colors border-t border-white/5"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-purple-400 shrink-0 animate-pulse" />
                      <p className="text-[11px] text-stone-300 truncate font-light flex-1">
                        {chatMessages.filter(m => !m.isSystem).slice(-1)[0]?.sender ? (
                          <span className="font-semibold text-purple-300">
                            {chatMessages.filter(m => !m.isSystem).slice(-1)[0]?.sender}:{" "}
                          </span>
                        ) : null}
                        {chatMessages.filter(m => !m.isSystem).slice(-1)[0]?.text || "Companions reacting to the current scenic stream..."}
                      </p>
                    </div>
                  )}

                  {/* Expanded Chat Drawer Contents */}
                  <AnimatePresence>
                    {isMobileChatDrawerExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="flex flex-col overflow-hidden"
                      >
                        {/* Chat Messages scroll area */}
                        <div ref={mobileChatScrollRef} className="overflow-y-auto max-h-[280px] flex flex-col justify-end gap-3 p-3.5 bg-black/30">
                          {chatMessages.map(msg => (
                            msg.isSystem ? (
                              <div key={msg.id} className="my-1 py-1 px-3 bg-purple-500/15 border border-purple-500/25 rounded-full text-center text-[10px] font-mono text-purple-300 font-medium tracking-wide shadow-sm">
                                {msg.text}
                              </div>
                            ) : (
                              <div key={msg.id} className="space-y-1">
                                <div className="flex items-center gap-1.5">
                                  <span className={`text-[10px] px-1.5 py-0.5 rounded-md border font-semibold ${msg.avatarColor}`}>
                                    {msg.avatar} {msg.sender}
                                  </span>
                                  <span className="text-[8px] text-gray-500 font-mono">
                                    {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                                  </span>
                                </div>
                                <div className="pl-2 border-l border-white/10 py-0.5">
                                  <p className="text-xs text-stone-200 leading-relaxed break-words font-sans font-light">
                                    {msg.text}
                                  </p>
                                </div>
                              </div>
                            )
                          ))}

                          {isBotTyping && (
                            <div className="flex items-center gap-2 text-xs text-gray-400 pl-2">
                              <span className="animate-bounce">●</span>
                              <span className="animate-bounce delay-100">●</span>
                              <span className="animate-bounce delay-200">●</span>
                              <span className="text-[9px] font-mono uppercase tracking-wider text-cyan-300">Companions typing...</span>
                            </div>
                          )}
                        </div>

                        {/* Input Area / Join Button */}
                        <div className="p-3 bg-white/5 border-t border-white/10 shrink-0">
                          {!userJoined ? (
                            <div className="text-center space-y-1.5 py-1">
                              <p className="text-[10px] text-gray-400 font-medium">
                                Join our aesthetic circle to chat live with AI companions!
                              </p>
                              <button
                                onClick={handleJoinCircle}
                                className="w-full py-2 bg-gradient-to-r from-cyan-400 to-purple-400 text-black text-[11px] font-bold uppercase tracking-wider rounded-xl shadow-lg active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <Sparkles className="h-3.5 w-3.5" /> Join Conversation
                              </button>
                            </div>
                          ) : (
                            <form onSubmit={handleSendMessage} className="flex gap-2">
                              <input
                                type="text"
                                placeholder="Comment on this vista..."
                                value={userInput}
                                onChange={e => setUserInput(e.target.value)}
                                className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
                              />
                              <button
                                type="submit"
                                disabled={!userInput.trim()}
                                className="p-2 bg-cyan-400 text-black rounded-xl transition-colors disabled:opacity-40 shrink-0 cursor-pointer shadow-sm"
                              >
                                <Send className="h-3.5 w-3.5" />
                              </button>
                            </form>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* ========================================================================= */}
              {/* INTERACTIVE LIVE AI COMPANION CHAT SECTION (Desktop Right Column)         */}
              {/* ========================================================================= */}
              <div className="hidden md:flex lg:col-span-4 flex-col md:h-[540px] md:max-h-[540px] bg-[#0B0E17]/90 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl justify-between">
                
                {/* Chat Header */}
                <div className="p-4 bg-white/5 border-b border-white/10 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-full bg-cyan-500/10 text-cyan-300">
                      <Users className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider">Aesthetic Circle</h4>
                      <span className="text-[9px] text-gray-400 font-mono flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block" />
                        {4 + (userJoined ? 1 : 0)} companions watching live
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] text-purple-300 font-bold uppercase tracking-widest bg-purple-500/10 px-2 py-0.5 rounded-md border border-purple-500/20">
                    Live Sync
                  </span>
                </div>

                {/* Chat messages scroll viewport */}
                <div className="overflow-y-auto max-h-[calc(45dvh-120px)] md:max-h-[390px] flex flex-col justify-end gap-3 p-4">
                  {chatMessages.map(msg => (
                    msg.isSystem ? (
                      <div key={msg.id} className="my-1 py-1 px-3 bg-purple-500/15 border border-purple-500/25 rounded-full text-center text-[10px] font-mono text-purple-300 font-medium tracking-wide shadow-sm">
                        {msg.text}
                      </div>
                    ) : (
                      <div key={msg.id} className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-md border font-semibold ${msg.avatarColor}`}>
                            {msg.avatar} {msg.sender}
                          </span>
                          <span className="text-[8px] text-gray-500 font-mono">
                            {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                          </span>
                        </div>
                        <div className="pl-2 border-l border-white/10 py-0.5">
                          <p className="text-xs text-stone-200 leading-relaxed break-words font-sans font-light">
                            {msg.text}
                          </p>
                        </div>
                      </div>
                    )
                  ))}

                  {/* Bot typing simulation bubble */}
                  {isBotTyping && (
                    <div className="flex items-center gap-2 text-xs text-gray-400 pl-2">
                      <span className="animate-bounce">●</span>
                      <span className="animate-bounce delay-100">●</span>
                      <span className="animate-bounce delay-200">●</span>
                      <span className="text-[9px] font-mono uppercase tracking-wider text-cyan-300">Companions typing...</span>
                    </div>
                  )}
                </div>

                {/* Chat Input Area / Join Button */}
                <div className="p-4 bg-white/5 border-t border-white/10 shrink-0">
                  {!userJoined ? (
                    <div className="text-center space-y-2 py-1">
                      <p className="text-[10px] text-gray-400 font-medium">
                        Join our aesthetic circle to chat live with AI companions calibrated to the scenic views!
                      </p>
                      <button
                        onClick={handleJoinCircle}
                        className="w-full py-2.5 bg-gradient-to-r from-cyan-400 to-purple-400 hover:from-cyan-300 hover:to-purple-300 text-black text-[11px] font-bold uppercase tracking-wider rounded-xl shadow-lg active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className="h-3.5 w-3.5" /> Join Conversation
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSendMessage} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Comment on the vista or ask a companion..."
                        value={userInput}
                        onChange={e => setUserInput(e.target.value)}
                        className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
                      />
                      <button
                        type="submit"
                        disabled={!userInput.trim()}
                        className="p-2 bg-cyan-400 hover:bg-cyan-300 text-black rounded-xl transition-colors disabled:opacity-40 shrink-0 cursor-pointer shadow-sm"
                      >
                        <Send className="h-4 w-4" />
                      </button>
                    </form>
                  )}
                </div>

              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
