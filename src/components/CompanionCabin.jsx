import React, { useState, useRef, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Send, 
  RotateCcw, 
  ChevronLeft, 
  Users, 
  Sparkles,
  MessageSquare,
  BookOpen,
  Bookmark,
  Check,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Compass,
  X,
  ExternalLink,
  Flame,
  Radio,
  Sliders,
  Calendar,
  Layers,
  ChevronDown,
  ArrowLeft
} from "lucide-react";
import { useAuraChat, COMPANIONS, MOOD_TAGS, DAILY_RITUALS } from "../hooks/useAuraChat";
import { soundEngine } from "../lib/soundEngine";
import TherapyJournalModal from "./TherapyJournalModal";

const CABIN_ATMOSPHERES = {
  aarav: {
    baseGradient: "from-[#1c1008] via-[#0c0a09] to-[#060608]",
    hearthPrimary: "rgba(245, 158, 11, 0.34)",
    hearthSecondary: "rgba(234, 88, 12, 0.22)",
    windowTint: "rgba(251, 191, 36, 0.08)",
    sparkColors: ["rgba(251, 191, 36,", "rgba(249, 115, 22,", "rgba(253, 224, 71,"],
    driftUp: true,
    woodWarmth: "rgba(138, 72, 28, 0.11)",
  },
  meera: {
    baseGradient: "from-[#091817] via-[#080d0e] to-[#050709]",
    hearthPrimary: "rgba(45, 212, 191, 0.24)",
    hearthSecondary: "rgba(16, 185, 129, 0.16)",
    windowTint: "rgba(52, 211, 153, 0.09)",
    sparkColors: ["rgba(94, 234, 212,", "rgba(52, 211, 153,", "rgba(167, 243, 208,"],
    driftUp: false,
    woodWarmth: "rgba(45, 95, 82, 0.09)",
  },
  kabir: {
    baseGradient: "from-[#0d1121] via-[#080a12] to-[#050609]",
    hearthPrimary: "rgba(129, 140, 248, 0.24)",
    hearthSecondary: "rgba(99, 102, 241, 0.16)",
    windowTint: "rgba(165, 180, 252, 0.08)",
    sparkColors: ["rgba(199, 210, 254,", "rgba(129, 140, 248,", "rgba(224, 231, 255,"],
    driftUp: true,
    woodWarmth: "rgba(72, 82, 130, 0.08)",
  },
  rya: {
    baseGradient: "from-[#20130c] via-[#0d0a0c] to-[#060609]",
    hearthPrimary: "rgba(251, 146, 60, 0.30)",
    hearthSecondary: "rgba(244, 114, 182, 0.18)",
    windowTint: "rgba(251, 191, 36, 0.09)",
    sparkColors: ["rgba(253, 186, 116,", "rgba(244, 114, 182,", "rgba(253, 224, 71,"],
    driftUp: true,
    woodWarmth: "rgba(146, 78, 42, 0.10)",
  },
  zeyn: {
    baseGradient: "from-[#141218] via-[#090a0e] to-[#050608]",
    hearthPrimary: "rgba(245, 158, 11, 0.22)",
    hearthSecondary: "rgba(167, 139, 250, 0.18)",
    windowTint: "rgba(167, 139, 250, 0.07)",
    sparkColors: ["rgba(251, 191, 36,", "rgba(196, 181, 253,", "rgba(226, 232, 240,"],
    driftUp: true,
    woodWarmth: "rgba(98, 66, 52, 0.08)",
  },
};

export default function CompanionCabin({
  onExitCabin,
  className = "",
  initialCompanionId = "aarav",
  exitLabel = "HUD",
  showFloatingBackButton = false,
  hasMobileBottomDock = true,
}) {
  const {
    companions,
    moodTags,
    dailyRituals,
    activeBotId,
    activeCompanion,
    messages,
    isThinking,
    streamingText,
    sendMessage,
    switchCompanion,
    resetActiveSession
  } = useAuraChat(initialCompanionId || "aarav");

  useEffect(() => {
    if (initialCompanionId && switchCompanion) {
      switchCompanion(initialCompanionId);
    }
  }, [initialCompanionId, switchCompanion]);

  const [inputVal, setInputVal] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isJournalOpen, setIsJournalOpen] = useState(false);
  const [isTtsEnabled, setIsTtsEnabled] = useState(false);
  const [isAsmrEnabled, setIsAsmrEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [selectedMoodTag, setSelectedMoodTag] = useState(null);
  const [voiceNotice, setVoiceNotice] = useState("");
  const [journalToast, setJournalToast] = useState(null);
  const [copiedMessageId, setCopiedMessageId] = useState(null);

  const recognitionRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const emberCanvasRef = useRef(null);
  const inputRef = useRef(null);
  const lastKeySoundTime = useRef(0);
  const userScrolledUpRef = useRef(false);

  // Time-based Daily Ritual determination
  const currentDailyRitual = useMemo(() => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) {
      return dailyRituals.find(r => r.id === "dawn") || dailyRituals[0];
    } else if (hour >= 12 && hour < 18) {
      return dailyRituals.find(r => r.id === "midday") || dailyRituals[1];
    } else {
      return dailyRituals.find(r => r.id === "twilight") || dailyRituals[2];
    }
  }, [dailyRituals]);

  // Web Speech Recognition setup
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recog = new SpeechRecognition();
      recog.continuous = false;
      recog.interimResults = false;
      recog.lang = "en-US";

      recog.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInputVal((prev) => (prev ? `${prev} ${transcript}` : transcript));
          if (isAsmrEnabled) soundEngine.playAsmrKeypadTick("tap");
        }
        setIsListening(false);
      };

      recog.onerror = () => setIsListening(false);
      recog.onend = () => setIsListening(false);
      recognitionRef.current = recog;
    }
  }, [isAsmrEnabled]);

  const toggleVoiceInput = () => {
    soundEngine.playMechanicalClick("crisp");
    if (!recognitionRef.current) {
      setVoiceNotice("Speech recognition is not supported in this browser. Please type directly.");
      setTimeout(() => setVoiceNotice(""), 3500);
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (e) {
        console.warn(e);
      }
    }
  };

  // Text-To-Speech (TTS) soothing voice playback on new incoming bot message
  useEffect(() => {
    if (!isTtsEnabled || messages.length === 0) return;
    const lastMsg = messages[messages.length - 1];
    if (lastMsg.role === "assistant" && lastMsg.content && !lastMsg.isError) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(lastMsg.content);
        utterance.rate = 0.88; // Calm, meditative pace
        utterance.pitch = 0.95; // Warm, grounded pitch
        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.warn("Speech synthesis error:", err);
      }
    }
  }, [messages, isTtsEnabled]);

  // Smoothly scroll ONLY the inner message container without jumping outer desktop page
  const handleMessagesScroll = () => {
    const el = messagesContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    userScrolledUpRef.current = distanceFromBottom > 120;
  };

  useEffect(() => {
    const el = messagesContainerRef.current;
    if (!el || userScrolledUpRef.current) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages.length, streamingText, isThinking]);

  // Focus input when companion switches without triggering browser scroll jumps
  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, [activeBotId]);

  // Handle typing with subtle ASMR keypad keystrokes
  const handleInputChange = (e) => {
    const nextVal = e.target.value;
    setInputVal(nextVal);

    if (isAsmrEnabled) {
      const now = Date.now();
      // Throttle rapid keystrokes to 45ms for pleasant rhythmic typing feel
      if (now - lastKeySoundTime.current > 45) {
        const lastChar = nextVal.slice(-1);
        const variant = lastChar === " " ? "space" : "tap";
        soundEngine.playAsmrKeypadTick(variant);
        lastKeySoundTime.current = now;
      }
    }
  };

  const handleSend = (e) => {
    if (e) e.preventDefault();
    if (!inputVal.trim() || isThinking) return;
    
    sendMessage(inputVal, selectedMoodTag);
    setInputVal("");
    // Keep mood tag for session continuity or clear if user prefers
  };

  const handleSelectCompanion = (botId) => {
    soundEngine.playMechanicalClick("drawer");
    switchCompanion(botId);
    setDrawerOpen(false);
  };

  // One-click export message excerpt to Private Cabin Journal
  const handleExportToJournal = (msg) => {
    soundEngine.playParchmentRustle();
    try {
      const savedRaw = localStorage.getItem("sukoon_therapy_journal_v1");
      const entries = savedRaw ? JSON.parse(savedRaw) : [];

      const newEntry = {
        id: `journal-${Date.now()}`,
        date: new Date().toISOString(),
        ritualType: selectedMoodTag?.id || "vent",
        title: `Dialogue Excerpt with ${activeCompanion.name}`,
        userPrompt: msg.role === "assistant" 
          ? `Soothing insight saved from ${activeCompanion.name} in the ${activeCompanion.cabinName}` 
          : "Personal reflection voiced during quiet conversation",
        userEntry: msg.content,
        analysis: {
          sentiment: "calm",
          dominantEmotion: selectedMoodTag?.label || "Equilibrium",
          mindfulnessAdvice: `Saved excerpt from ${activeCompanion.name} (${activeCompanion.cabinName}) • ${activeCompanion.acousticVibe}`,
          tunedHz: 432
        }
      };

      const updated = [newEntry, ...entries];
      localStorage.setItem("sukoon_therapy_journal_v1", JSON.stringify(updated));

      setJournalToast({
        id: Date.now(),
        text: `Excerpt bookmarked to Private Cabin Journal`,
        companionName: activeCompanion.name
      });
      setTimeout(() => setJournalToast(null), 4500);
    } catch (err) {
      console.error("Error saving journal excerpt:", err);
    }
  };

  const handleCopyText = (msgId, text) => {
    soundEngine.playMechanicalClick("soft");
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
      setCopiedMessageId(msgId);
      setTimeout(() => setCopiedMessageId(null), 2000);
    }
  };

  const activeAtmosphere = CABIN_ATMOSPHERES[activeBotId] || CABIN_ATMOSPHERES.aarav;

  // Lightweight Ember / Mist Sparks Ambient Canvas (Capped at 1.5 DPR, zero audio overlap)
  useEffect(() => {
    const canvas = emberCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let width = 0;
    let height = 0;
    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const particleCount = width < 768 ? 16 : 28;
    const particles = Array.from({ length: particleCount }, (_, i) => ({
      x: Math.random() * Math.max(320, width),
      y: Math.random() * Math.max(400, height),
      vx: (Math.random() - 0.5) * 14,
      vy: activeAtmosphere.driftUp ? -(12 + Math.random() * 22) : (10 + Math.random() * 18),
      size: 1.1 + Math.random() * 2.1,
      alpha: 0.22 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      colorPrefix: activeAtmosphere.sparkColors[i % activeAtmosphere.sparkColors.length],
    }));

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now) => {
      if (document.hidden) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.phase += dt * 1.4;
        p.x += (p.vx + Math.sin(p.phase) * 9) * dt;
        p.y += p.vy * dt;

        if (activeAtmosphere.driftUp && p.y < -12) {
          p.y = height + 8;
          p.x = Math.random() * width;
        } else if (!activeAtmosphere.driftUp && p.y > height + 12) {
          p.y = -8;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 8;
        if (p.x > width + 10) p.x = -8;

        const flicker = 0.55 + 0.45 * Math.sin(p.phase * 1.8);
        const a = Math.max(0.05, p.alpha * flicker);
        ctx.fillStyle = `${p.colorPrefix} ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("resize", resize);
    rafId = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(rafId);
    };
  }, [activeAtmosphere]);

  return (
    <div
      className={`relative w-full ${
        hasMobileBottomDock
          ? "min-h-[calc(100dvh-128px)] md:h-[calc(100dvh-116px)] md:min-h-[calc(100dvh-116px)]"
          : "min-h-[calc(100dvh-64px)] md:h-[calc(100dvh-64px)] md:min-h-[calc(100dvh-64px)]"
      } flex flex-col bg-gradient-to-b ${activeAtmosphere.baseGradient} overflow-hidden select-none ${className}`}
    >
      {/* Unified Top-Left Floating Return Pill (Standalone Companions Tab) */}
      {showFloatingBackButton && onExitCabin && (
        <button
          type="button"
          onClick={() => {
            soundEngine.playMechanicalClick("soft");
            onExitCabin();
          }}
          className="fixed top-[68px] left-3 z-40 bg-[#0B0E17]/80 backdrop-blur-md border border-white/10 rounded-full px-3 py-1.5 min-h-[36px] text-xs font-medium text-white/90 hover:text-white flex items-center gap-1.5 shadow-lg cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{exitLabel}</span>
        </button>
      )}

      {/* Architectural Cedarwood Panelling & Nocturnal Sanctuary Backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-0 opacity-75"
        style={{
          backgroundImage: `repeating-linear-gradient(90deg, ${activeAtmosphere.woodWarmth} 0px, ${activeAtmosphere.woodWarmth} 2px, transparent 2px, transparent 68px)`,
        }}
      />

      {/* Nocturnal Rain-Kissed Cabin Side Window Panes (Wide Desktop Framing) */}
      <div
        aria-hidden="true"
        className="hidden xl:block absolute inset-y-12 left-6 w-48 rounded-3xl border border-white/10 pointer-events-none z-0 overflow-hidden opacity-60"
        style={{ background: `linear-gradient(180deg, ${activeAtmosphere.windowTint}, rgba(6,8,14,0.8))` }}
      >
        <div className="absolute inset-x-0 top-1/2 h-px bg-white/10" />
        <div className="absolute inset-y-0 left-1/2 w-px bg-white/10" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_35%_25%,rgba(255,255,255,0.08),transparent_55%)]" />
      </div>
      <div
        aria-hidden="true"
        className="hidden xl:block absolute inset-y-12 right-6 w-48 rounded-3xl border border-white/10 pointer-events-none z-0 overflow-hidden opacity-60"
        style={{ background: `linear-gradient(180deg, ${activeAtmosphere.windowTint}, rgba(6,8,14,0.8))` }}
      >
        <div className="absolute inset-x-0 top-1/2 h-px bg-white/10" />
        <div className="absolute inset-y-0 left-1/2 w-px bg-white/10" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_65%_25%,rgba(255,255,255,0.08),transparent_55%)]" />
      </div>

      {/* Volumetric Backlight Halo for Companion Presence */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[560px] h-[240px] rounded-full blur-[115px] pointer-events-none transition-colors duration-700 z-0 opacity-45"
        style={{ backgroundColor: activeCompanion.haloGlow || "rgba(255,255,255,0.12)" }}
      />

      {/* Soft Flickering Fireplace Hearth Glow along Lower Edge */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.58, 0.85, 0.66, 0.9, 0.58], scale: [1, 1.03, 0.99, 1.02, 1] }}
        transition={{ duration: 6.4, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -bottom-24 left-1/2 -translate-x-1/2 w-[min(92vw,760px)] h-64 rounded-full blur-[90px] pointer-events-none z-0"
        style={{
          background: `radial-gradient(circle, ${activeAtmosphere.hearthPrimary} 0%, ${activeAtmosphere.hearthSecondary} 45%, transparent 75%)`,
        }}
      />

      {/* Ambient Ember / Mist Particle Canvas */}
      <canvas
        ref={emberCanvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
      />

      {/* =================================================================== */}
      {/* 1. TOP SANCTUARY HEADER (Minimalist, Sleek, Zero Overlap)           */}
      {/* =================================================================== */}
      <header
        className={`relative z-20 px-4 sm:px-8 py-3 border-b border-white/10 bg-[#08090e]/70 backdrop-blur-2xl flex items-center justify-between gap-2 sm:gap-3 ${
          showFloatingBackButton ? "pt-14 md:pt-3 md:pl-36" : "pt-14 md:pt-3"
        }`}
      >
        
        {/* Left: Companion Switcher Pill Button */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => {
              soundEngine.playMechanicalClick("drawer");
              setDrawerOpen(prev => !prev);
            }}
            className="group flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 hover:border-white/20 transition-all cursor-pointer shadow-sm active:scale-95 min-h-[42px]"
            title="Switch Companion or Cabin Space"
            aria-label="Open Companion Drawer"
          >
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm border shrink-0 ${activeCompanion.avatarBg}`}>
              {activeCompanion.avatar}
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-white group-hover:text-amber-200 transition-colors">
                  {activeCompanion.name}
                </span>
                <span className="text-[10px] font-mono text-stone-400 hidden sm:inline">
                  • {activeCompanion.cabinName}
                </span>
                <ChevronDown className={`w-3.5 h-3.5 text-stone-400 transition-transform duration-300 ${drawerOpen ? "rotate-180 text-white" : ""}`} />
              </div>
              <div className="text-[9px] font-mono text-stone-400 flex items-center gap-1.5 mt-0.5">
                <span className={`w-1.5 h-1.5 rounded-full ${activeCompanion.activeDot} animate-pulse`} />
                <span className="truncate max-w-[140px] sm:max-w-none">{activeCompanion.acousticVibe}</span>
              </div>
            </div>
          </button>
        </div>

        {/* Center / Right: Sensory Utilities & Action Bar */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          
          {/* ASMR Keypad Sound FX Toggle */}
          <button
            onClick={() => {
              soundEngine.playMechanicalClick("soft");
              setIsAsmrEnabled(prev => !prev);
            }}
            className={`px-2.5 sm:px-3 py-1.5 rounded-xl border text-[11px] font-mono flex items-center gap-1.5 transition-all cursor-pointer min-h-[40px] ${
              isAsmrEnabled
                ? "bg-amber-500/15 border-amber-400/40 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.2)]"
                : "bg-white/5 hover:bg-white/10 border-white/10 text-stone-400 hover:text-stone-300"
            }`}
            title={isAsmrEnabled ? "ASMR Keypad & Parchment Ticks Active" : "ASMR Sounds Muted"}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden md:inline">{isAsmrEnabled ? "ASMR Audio On" : "ASMR Off"}</span>
          </button>

          {/* TTS Voice Readout Toggle */}
          <button
            onClick={() => {
              soundEngine.playMechanicalClick("crisp");
              if (isTtsEnabled) window.speechSynthesis?.cancel();
              setIsTtsEnabled((prev) => !prev);
            }}
            className={`p-2 sm:px-2.5 sm:py-1.5 rounded-xl border text-[11px] font-mono flex items-center gap-1.5 transition-all cursor-pointer min-h-[40px] ${
              isTtsEnabled
                ? "bg-purple-500/20 border-purple-400/50 text-purple-200 shadow-[0_0_12px_rgba(168,85,247,0.3)]"
                : "bg-white/5 hover:bg-white/10 border-white/10 text-stone-400 hover:text-stone-300"
            }`}
            title={isTtsEnabled ? "Mute companion spoken voice" : "Enable soothing voice readout"}
          >
            {isTtsEnabled ? <Volume2 className="w-3.5 h-3.5 text-purple-300" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden lg:inline">{isTtsEnabled ? "Voice On" : "Voice Off"}</span>
          </button>

          {/* Private Cabin Journal View Button */}
          <button
            onClick={() => {
              soundEngine.playMechanicalClick("crisp");
              setIsJournalOpen(true);
            }}
            className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500/15 to-emerald-500/15 hover:from-cyan-500/25 hover:to-emerald-500/25 border border-cyan-400/30 text-cyan-200 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95 min-h-[40px]"
            title="Open Private Cabin Reflective Journal"
          >
            <BookOpen className="w-3.5 h-3.5 text-cyan-300" />
            <span className="hidden sm:inline">Cabin Journal</span>
          </button>

          {/* Clear Dialogue Session */}
          <button
            onClick={resetActiveSession}
            className="p-2 sm:px-2.5 sm:py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-stone-300 hover:text-white text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95 min-h-[40px]"
            title="Clear active dialogue memory"
          >
            <RotateCcw className="w-3.5 h-3.5 text-stone-400" />
            <span className="hidden xl:inline">Clear</span>
          </button>

          {onExitCabin && (
            <button
              onClick={onExitCabin}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-stone-400 hover:text-white text-xs transition-all cursor-pointer min-h-[40px]"
              title="Return to Hub"
            >
              ✕
            </button>
          )}
        </div>
      </header>

      {/* =================================================================== */}
      {/* 2. DAILY CONVERSATIONAL RITUAL CHECK-IN STRIP                       */}
      {/* =================================================================== */}
      <div className="relative z-10 px-4 sm:px-8 py-2.5 bg-black/25 border-b border-white/5">
        <div className="max-w-3xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Left: Time-of-day Ritual Recommendation */}
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-sm shrink-0">{currentDailyRitual.icon}</span>
            <span className="font-semibold text-stone-200 tracking-wide shrink-0">
              {currentDailyRitual.name}:
            </span>
            <span className="text-stone-400 text-[11px] hidden sm:inline font-light italic truncate">
              &ldquo;{currentDailyRitual.prompt}&rdquo;
            </span>
          </div>

          {/* Quick Prompt Insertion Chip */}
          <button
            onClick={() => {
              soundEngine.playMechanicalClick("soft");
              setInputVal(currentDailyRitual.prompt);
              inputRef.current?.focus({ preventScroll: true });
            }}
            className="px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-stone-300 hover:text-white transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
          >
            <span>Use Ritual Prompt</span>
            <Sparkles className="w-3 h-3 text-amber-300" />
          </button>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 3. MESSAGE STREAM (Centered Max-W-3XL Inside Full-Bleed Sanctuary)  */}
      {/* =================================================================== */}
      <main
        ref={messagesContainerRef}
        onScroll={handleMessagesScroll}
        className="relative flex-1 overflow-y-auto px-4 sm:px-6 py-6 z-10"
      >
        <div className="w-full max-w-3xl mx-auto space-y-5 min-h-full flex flex-col">
        
        {/* Empty state: Warm cabin welcome */}
        {messages.length === 0 && (
          <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center p-6 my-auto max-w-lg mx-auto">
            <div className={`w-16 h-16 rounded-3xl flex items-center justify-center text-3xl border mb-3 shadow-xl backdrop-blur-xl ${activeCompanion.avatarBg}`}>
              {activeCompanion.avatar}
            </div>
            <h3 className="text-lg font-semibold text-stone-100 mb-1">
              Welcome to the {activeCompanion.cabinName}
            </h3>
            <p className="text-xs text-amber-300/90 font-mono mb-2">
              {activeCompanion.acousticVibe}
            </p>
            <p className="text-xs text-stone-400 leading-relaxed font-light mb-6">
              This space is dedicated to unhurried emotional decompression. Speak freely, pause as long as you need, and untangle your thoughts at your own pace.
            </p>

            {/* Quick starter ritual chips */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                onClick={() => {
                  soundEngine.playMechanicalClick("soft");
                  setInputVal("I'm feeling mentally scattered today. Can we start with a slow breathing check-in?");
                  inputRef.current?.focus();
                }}
                className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-stone-300 hover:text-white transition-all cursor-pointer"
              >
                🌿 Slow breathing check-in
              </button>
              <button
                onClick={() => {
                  soundEngine.playMechanicalClick("soft");
                  setInputVal("I just need to vent something out without needing you to solve it right now.");
                  inputRef.current?.focus();
                }}
                className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-stone-300 hover:text-white transition-all cursor-pointer"
              >
                🕯️ Vent without solutions
              </button>
              <button
                onClick={() => {
                  soundEngine.playMechanicalClick("soft");
                  setInputVal("Can you help me untangle what's making me feel so overwhelmed right now?");
                  inputRef.current?.focus();
                }}
                className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-stone-300 hover:text-white transition-all cursor-pointer"
              >
                🧭 Untangle overwhelm
              </button>
            </div>
          </div>
        )}

        {/* Message bubble stream */}
        <AnimatePresence initial={false}>
          {messages.map((msg) => {
            const isUser = msg.role === "user";
            const isError = !!msg.isError;
            const isCopied = copiedMessageId === msg.id;

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className={`group relative flex items-start gap-3 ${isUser ? "justify-end" : "justify-start"}`}
              >
                {/* Companion Avatar */}
                {!isUser && (
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border text-xs mt-1 shadow-md ${activeCompanion.avatarBg}`}>
                    {activeCompanion.avatar}
                  </div>
                )}

                {/* Message Bubble Container */}
                <div className="flex flex-col max-w-[88%] sm:max-w-xl">
                  
                  {/* Mood Tag Badge (attached to user message or companion response) */}
                  {msg.moodTag && (
                    <div className="flex items-center gap-1.5 mb-1 px-2 py-0.5 self-end rounded-full text-[10px] font-mono bg-white/5 border border-white/10 text-stone-300">
                      <span>{msg.moodTag.icon}</span>
                      <span>{msg.moodTag.label}</span>
                    </div>
                  )}

                  {/* Bubble Content */}
                  <div
                    className={`relative text-sm leading-relaxed ${
                      isUser
                        ? "bg-gradient-to-br from-stone-800 to-stone-900 text-stone-100 border border-stone-700/60 rounded-3xl rounded-tr-md px-5 py-3.5 shadow-lg"
                        : isError
                        ? "bg-red-950/30 border border-red-500/40 text-red-200 rounded-3xl rounded-tl-md px-5 py-3.5 backdrop-blur-xl shadow-md"
                        : "bg-white/[0.04] hover:bg-white/[0.06] border border-white/10 text-stone-200 rounded-3xl rounded-tl-md px-5 py-4 backdrop-blur-2xl shadow-md transition-colors"
                    }`}
                  >
                    <p className="whitespace-pre-wrap font-sans font-light tracking-wide leading-relaxed">
                      {msg.content}
                    </p>

                    {/* Companion Cabin Signature on assistant message */}
                    {!isUser && (
                      <div className="mt-2.5 pt-2 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-stone-500">
                        <span>{activeCompanion.name} • {activeCompanion.cabinName}</span>
                        <span>{new Date(msg.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    )}
                  </div>

                  {/* Discreet Message Action Bar: Bookmark to Journal & Copy */}
                  <div className={`flex items-center gap-1 mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity ${isUser ? "justify-end" : "justify-start pl-1"}`}>
                    
                    {/* Export to Journal Button */}
                    <button
                      onClick={() => handleExportToJournal(msg)}
                      className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-mono text-stone-400 hover:text-cyan-300 transition-all cursor-pointer flex items-center gap-1"
                      title="Export excerpt to Private Cabin Journal"
                    >
                      <Bookmark className="w-3 h-3 text-cyan-400" />
                      <span>Save to Journal</span>
                    </button>

                    {/* Copy text */}
                    <button
                      onClick={() => handleCopyText(msg.id, msg.content)}
                      className="p-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-mono text-stone-400 hover:text-white transition-all cursor-pointer"
                      title="Copy text"
                    >
                      {isCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <span className="text-[10px]">Copy</span>}
                    </button>
                  </div>

                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Real-time streaming companion bubble with typewriter effect */}
        {isThinking && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-start gap-3 justify-start"
          >
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border text-xs mt-1 shadow-md ${activeCompanion.avatarBg}`}>
              {activeCompanion.avatar}
            </div>

            <div className="max-w-[88%] sm:max-w-xl text-sm leading-relaxed bg-white/[0.05] border border-white/10 text-stone-200 rounded-3xl rounded-tl-md px-5 py-4 backdrop-blur-2xl shadow-md">
              {streamingText ? (
                <p className="whitespace-pre-wrap font-sans font-light tracking-wide leading-relaxed">
                  {streamingText}
                  <span className="inline-block w-1.5 h-3.5 bg-cyan-300 ml-1.5 align-middle animate-pulse" />
                </p>
              ) : (
                <div className="flex items-center gap-2 py-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                  <span className="text-xs text-stone-400 font-mono ml-2">
                    {activeCompanion.name} is reflecting...
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        )}

        </div>
      </main>

      {/* Floating Journal Export Toast Notification */}
      <AnimatePresence>
        {journalToast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.95 }}
            className="absolute bottom-28 left-1/2 -translate-x-1/2 z-40 px-4 py-2.5 rounded-2xl bg-black/90 border border-cyan-400/40 text-xs text-white shadow-2xl backdrop-blur-2xl flex items-center gap-3"
          >
            <Check className="w-4 h-4 text-cyan-300 shrink-0" />
            <span>{journalToast.text}</span>
            <button
              onClick={() => {
                soundEngine.playMechanicalClick("crisp");
                setIsJournalOpen(true);
                setJournalToast(null);
              }}
              className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 font-semibold cursor-pointer text-[11px]"
            >
              View Journal
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =================================================================== */}
      {/* 4. FOOTER: MOOD TAG SELECTOR & INPUT BAR                           */}
      {/* =================================================================== */}
      <footer
        className={`relative z-20 px-4 sm:px-6 pt-3 bg-[#07080c]/75 border-t border-white/10 backdrop-blur-2xl ${
          hasMobileBottomDock
            ? "pb-24 md:pb-5"
            : "pb-[max(1.25rem,env(safe-area-inset-bottom))] md:pb-6"
        }`}
      >
        <div className="w-full max-w-3xl mx-auto space-y-2.5">
        
        {/* Subtle Voice Notice Banner if speech recognition unavailable */}
        {voiceNotice && (
          <div className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-[11px] text-amber-200 text-center animate-pulse">
            {voiceNotice}
          </div>
        )}

        {/* Mood Tracking Tag Chips Selector */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-[10px] font-mono text-stone-500 uppercase tracking-wider shrink-0 mr-1">
            Mood Tag:
          </span>
          {moodTags.map((tag) => {
            const isSelected = selectedMoodTag?.id === tag.id;
            return (
              <button
                key={tag.id}
                type="button"
                onClick={() => {
                  soundEngine.playMechanicalClick("soft");
                  setSelectedMoodTag(isSelected ? null : tag);
                }}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium flex items-center gap-1.5 transition-all cursor-pointer shrink-0 border ${
                  isSelected
                    ? `${tag.borderClass} shadow-[0_0_12px_rgba(255,255,255,0.15)] ring-1 ring-white/20`
                    : "bg-white/[0.03] hover:bg-white/[0.07] border-white/10 text-stone-400 hover:text-stone-200"
                }`}
                title={isSelected ? "Click to clear mood tag" : `Tag conversation as ${tag.label}`}
              >
                <span>{tag.icon}</span>
                <span>{tag.label}</span>
                {isSelected && <span className="w-1 h-1 rounded-full bg-white ml-0.5" />}
              </button>
            );
          })}
          {selectedMoodTag && (
            <button
              onClick={() => {
                soundEngine.playMechanicalClick("soft");
                setSelectedMoodTag(null);
              }}
              className="text-[10px] font-mono text-stone-500 hover:text-stone-300 underline cursor-pointer px-1.5"
            >
              Clear
            </button>
          )}
        </div>

        {/* Input Bar Form */}
        <form onSubmit={handleSend} className="relative flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={inputVal}
            onChange={handleInputChange}
            placeholder={`Message ${activeCompanion.name} in ${activeCompanion.cabinName}...`}
            disabled={isThinking}
            className="flex-1 px-4 py-3 bg-white/[0.04] hover:bg-white/[0.07] focus:bg-black/60 border border-white/10 focus:border-cyan-400/50 rounded-2xl text-sm text-stone-100 placeholder-stone-500 outline-none transition-all shadow-inner"
          />

          {/* Speech Dictation Button */}
          <button
            type="button"
            onClick={toggleVoiceInput}
            className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all cursor-pointer shrink-0 min-h-[44px] min-w-[44px] border ${
              isListening
                ? "bg-rose-500/20 border-rose-500/50 text-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.4)] animate-pulse"
                : "bg-white/5 hover:bg-white/10 border-white/10 text-stone-400 hover:text-white"
            }`}
            title={isListening ? "Listening... click to pause" : "Click to speak voice message"}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          {/* Send Button */}
          <button
            type="submit"
            disabled={!inputVal.trim() || isThinking}
            className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all cursor-pointer shrink-0 min-h-[44px] min-w-[44px] ${
              inputVal.trim() && !isThinking
                ? "bg-white text-stone-950 font-semibold hover:bg-stone-200 active:scale-95 shadow-md"
                : "bg-white/5 text-stone-600 border border-white/5 cursor-not-allowed"
            }`}
            title="Send message"
          >
            <Send className="w-4 h-4 ml-0.5" />
          </button>
        </form>
        </div>
      </footer>

      {/* =================================================================== */}
      {/* 5. HIDDEN COLLAPSIBLE COMPANION & CABIN DRAWER (Apple Vision Pro)  */}
      {/* =================================================================== */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 flex">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                soundEngine.playMechanicalClick("soft");
                setDrawerOpen(false);
              }}
              className="absolute inset-0 bg-black/75 backdrop-blur-md"
            />

            {/* Left Glass Drawer Body */}
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="relative w-80 sm:w-96 h-full bg-[#080a10]/95 border-r border-white/15 backdrop-blur-3xl shadow-[0_0_60px_rgba(0,0,0,0.95)] flex flex-col justify-between p-6 z-10 overflow-y-auto"
            >
              {/* Drawer Header */}
              <div className="space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-white/10">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-stone-300">
                      <Users className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white tracking-wide">
                        Companion Cabins
                      </h3>
                      <p className="text-[10px] font-mono text-stone-400">
                        5 Sanctuary Disciplines
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      soundEngine.playMechanicalClick("soft");
                      setDrawerOpen(false);
                    }}
                    className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-stone-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Companions List */}
                <div className="space-y-2">
                  {companions.map((comp) => {
                    const isSelected = comp.id === activeBotId;
                    return (
                      <button
                        key={comp.id}
                        onClick={() => handleSelectCompanion(comp.id)}
                        className={`w-full p-3.5 rounded-2xl text-left flex items-start gap-3.5 transition-all cursor-pointer border ${
                          isSelected
                            ? "bg-white/10 border-white/25 text-white shadow-lg ring-1 ring-white/15"
                            : "bg-white/[0.02] hover:bg-white/[0.06] border-white/5 text-stone-400 hover:text-stone-200"
                        }`}
                      >
                        {/* Avatar */}
                        <div className="relative shrink-0 mt-0.5">
                          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-lg border ${comp.avatarBg}`}>
                            {comp.avatar}
                          </div>
                          <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-black ${comp.activeDot}`} />
                        </div>

                        {/* Details */}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <h4 className={`text-xs font-semibold ${isSelected ? "text-white font-bold" : "text-stone-200"}`}>
                              {comp.name}
                            </h4>
                            <span className="text-[9px] font-mono text-stone-500 uppercase">
                              {comp.id}
                            </span>
                          </div>
                          <p className="text-[11px] text-amber-200/90 font-medium truncate mt-0.5">
                            {comp.cabinName}
                          </p>
                          <p className="text-[10px] text-stone-400 truncate opacity-80 mt-0.5 font-mono">
                            {comp.acousticVibe}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Drawer Footer */}
              <div className="pt-6 border-t border-white/10 space-y-3">
                <div className="p-3 rounded-2xl bg-white/[0.02] border border-white/5 text-[10px] font-mono text-stone-400 leading-relaxed">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-semibold mb-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>SUKOON SANCTUARY CABINS</span>
                  </div>
                  Each companion is calibrated for distinct cognitive states: venting, somatic breathing, logic untangling, and quiet presence.
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Guided Reflective Therapy Journal Modal */}
      <TherapyJournalModal
        isOpen={isJournalOpen}
        onClose={() => setIsJournalOpen(false)}
        activeCompanionName={activeCompanion.name}
      />

    </div>
  );
}
