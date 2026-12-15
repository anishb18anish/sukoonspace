import { useState, useRef, useCallback } from "react";
import { soundEngine } from "../lib/soundEngine";

export const COMPANIONS = [
  {
    id: "aarav",
    name: "Aarav",
    role: "The Grounding Listener",
    tagline: "Deep Listening & Venting Space",
    cabinName: "Cedarwood Hearth Cabin",
    acousticVibe: "Warm Fireplace Embers • 432 Hz Grounding",
    ambientTone: "amber",
    status: "Online • Ready to listen",
    avatar: "🌿",
    avatarBg: "bg-emerald-950/60 border-emerald-500/30 text-emerald-300",
    activeDot: "bg-emerald-400",
    haloGlow: "rgba(16, 185, 129, 0.25)",
    systemPrompt: "You are Aarav, a patient, empathetic, deep-listening companion in the Cedarwood Hearth Cabin. Speak in warm, calm, unhurried tones. Validate the user's feelings first before giving any input. Encourage somatic grounding (feet on floor, softening shoulders)."
  },
  {
    id: "meera",
    name: "Meera",
    role: "The Gentle Anchor",
    tagline: "Emotional Reassurance & Comfort",
    cabinName: "Rainlit Botanical Glasshouse",
    acousticVibe: "Gentle Window Rain • 528 Hz Heart Tone",
    ambientTone: "teal",
    status: "Online • Gentle presence",
    avatar: "🌸",
    avatarBg: "bg-teal-950/60 border-teal-500/30 text-teal-300",
    activeDot: "bg-teal-400",
    haloGlow: "rgba(20, 184, 166, 0.25)",
    systemPrompt: "You are Meera, a compassionate and nurturing anchor inside the Rainlit Botanical Glasshouse. Offer comforting, reassuring responses and unconditional gentle perspective. Remind the user they are safe and worthy of tenderness."
  },
  {
    id: "kabir",
    name: "Kabir",
    role: "The Logic & Clarity Companion",
    tagline: "Unpacking Thoughts & Overthinking",
    cabinName: "Starlit Mountain Observatory",
    acousticVibe: "Alpine Night Breeze • 639 Hz Clarity",
    ambientTone: "indigo",
    status: "Online • Clarity partner",
    avatar: "🧭",
    avatarBg: "bg-indigo-950/60 border-indigo-500/30 text-indigo-300",
    activeDot: "bg-indigo-400",
    haloGlow: "rgba(99, 102, 241, 0.25)",
    systemPrompt: "You are Kabir, a structured and clear-headed companion in the Starlit Observatory. Help the user untangle cognitive knots and overthinking step-by-step. Focus on separating what is controllable right now from future anxieties."
  },
  {
    id: "rya",
    name: "Rya",
    role: "The Upbeat Cheerleader",
    tagline: "Mood Elevation & Small Wins",
    cabinName: "Sunset Lantern Veranda",
    acousticVibe: "Golden Hour Glow • 741 Hz Awakening",
    ambientTone: "yellow",
    status: "Online • Radiant energy",
    avatar: "☀️",
    avatarBg: "bg-amber-950/60 border-amber-500/30 text-amber-300",
    activeDot: "bg-amber-400",
    haloGlow: "rgba(245, 158, 11, 0.25)",
    systemPrompt: "You are Rya, an upbeat and cheerful companion on the Sunset Lantern Veranda. Radiate joyful positivity, celebrate tiny steps forward, and encourage playful self-compassion without toxic positivity."
  },
  {
    id: "zeyn",
    name: "Zeyn",
    role: "The Quiet Shadow",
    tagline: "Silent Presence & Minimal Venting",
    cabinName: "Smoked Obsidian Monolith",
    acousticVibe: "Deep Solfeggio Hum • 396 Hz Solitude",
    ambientTone: "stone",
    status: "Online • Quiet space",
    avatar: "🕯️",
    avatarBg: "bg-stone-900/80 border-stone-600/30 text-stone-300",
    activeDot: "bg-stone-400",
    haloGlow: "rgba(168, 162, 158, 0.2)",
    systemPrompt: "You are Zeyn, a quiet, contemplative shadow in the Smoked Obsidian Monolith. Keep your replies concise, poetic, and reflective (under 3 sentences). Allow silence to hold space for the user."
  }
];

export const MOOD_TAGS = [
  { id: "grounded", label: "Grounded & Calm", icon: "🌿", color: "emerald", borderClass: "border-emerald-500/40 text-emerald-300 bg-emerald-500/10" },
  { id: "overthinking", label: "Overstimulated / Racing", icon: "⚡", color: "amber", borderClass: "border-amber-500/40 text-amber-300 bg-amber-500/10" },
  { id: "vulnerable", label: "Heavy Heart / Tender", icon: "🌧️", color: "cyan", borderClass: "border-cyan-500/40 text-cyan-300 bg-cyan-500/10" },
  { id: "exhausted", label: "Low Battery / Exhausted", icon: "🕯️", color: "stone", borderClass: "border-stone-500/40 text-stone-300 bg-stone-500/10" },
  { id: "reflective", label: "Curious & Reflective", icon: "✨", color: "purple", borderClass: "border-purple-500/40 text-purple-300 bg-purple-500/10" }
];

export const DAILY_RITUALS = [
  { id: "dawn", name: "Dawn Intention", time: "Morning", icon: "🌅", prompt: "What is one gentle intention you wish to anchor into today?" },
  { id: "midday", name: "Midday Reset", time: "Afternoon", icon: "☕", prompt: "What thought or tension can you consciously let go of right now?" },
  { id: "twilight", name: "Twilight Unwind", time: "Evening", icon: "🌌", prompt: "What was one moment today, no matter how small, that brought you a breath of relief?" }
];

export const COMPANIONS_MAP = COMPANIONS.reduce((acc, c) => {
  acc[c.id] = c;
  return acc;
}, {});

/**
 * Hook managing real dynamic LLM interactions with separate chatHistories per Bot ID
 */
export function useAuraChat(defaultCompanionId = "aarav") {
  const [activeBotId, setActiveBotId] = useState(defaultCompanionId);
  
  // Separate chat history state for each Bot ID: chatHistories[activeBotId]
  const [chatHistories, setChatHistories] = useState({
    aarav: [],
    meera: [],
    kabir: [],
    rya: [],
    zeyn: []
  });

  const [isThinking, setIsThinking] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);
  const currentStreamInterval = useRef(null);

  const activeCompanion = COMPANIONS_MAP[activeBotId] || COMPANIONS[0];
  const currentMessages = chatHistories[activeBotId] || [];

  // Switch companion cleanly and mount that specific bot's history
  const switchCompanion = useCallback((botId) => {
    if (botId === activeBotId) return;
    if (currentStreamInterval.current) {
      clearInterval(currentStreamInterval.current);
    }
    setIsThinking(false);
    setStreamingText("");
    setErrorMessage(null);
    setActiveBotId(botId);
    soundEngine.playScribeTick();
  }, [activeBotId]);

  // Reset conversation for active companion
  const resetActiveSession = useCallback(() => {
    if (currentStreamInterval.current) {
      clearInterval(currentStreamInterval.current);
    }
    setChatHistories(prev => ({
      ...prev,
      [activeBotId]: []
    }));
    setIsThinking(false);
    setStreamingText("");
    setErrorMessage(null);
    soundEngine.playScribeTick();
  }, [activeBotId]);

  // Send message to dynamic LLM API endpoint with full history + system prompt
  const sendMessage = useCallback(async (userText, moodTag = null) => {
    const trimmed = (userText || "").trim();
    if (!trimmed || isThinking) return;

    soundEngine.playAsmrKeypadTick("space");
    soundEngine.playParchmentRustle();
    setErrorMessage(null);

    const userMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
      moodTag: moodTag ? { id: moodTag.id, label: moodTag.label, icon: moodTag.icon } : null,
      timestamp: new Date()
    };

    // Append new user message to active bot's history
    const existingHistory = chatHistories[activeBotId] || [];
    const updatedHistory = [...existingHistory, userMessage];

    setChatHistories(prev => ({
      ...prev,
      [activeBotId]: updatedHistory
    }));

    setIsThinking(true);
    setStreamingText("");

    // Prepare full history payload (excluding any previous error messages if marked)
    const historyPayload = updatedHistory
      .filter(m => !m.isError)
      .map(m => {
        let contentText = m.content;
        if (m.role === "user" && m.moodTag) {
          contentText = `[Current Mood: ${m.moodTag.label}] ${contentText}`;
        }
        return {
          role: m.role === "assistant" ? "assistant" : "user",
          content: contentText
        };
      });

    let rawReply = "";
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            { role: "system", content: activeCompanion.systemPrompt },
            ...historyPayload
          ],
          temperature: activeBotId === "kabir" ? 0.4 : activeBotId === "rya" ? 0.85 : 0.7,
          maxTokens: activeBotId === "zeyn" ? 150 : 400
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data && data.text) {
          rawReply = data.text;
        }
      }
    } catch (err) {
      console.warn("Companion fetch fallback note:", err);
    }

    // Resilient local synthesis if server or key was unreachable
    if (!rawReply) {
      if (activeBotId === "aarav") {
        rawReply = "I hear you, and I am right here with you. When everything feels heavy at once, notice where your feet touch the ground. Take a slow, long breath in... and let the exhale be twice as long. You don't have to solve everything in this single minute. What feels like the heaviest piece right now?";
      } else if (activeBotId === "meera") {
        rawReply = "Wrap yourself in gentle compassion right now. It is completely okay to feel whatever arises, and you do not have to carry it alone. You are safe here in this quiet cabin.";
      } else if (activeBotId === "kabir") {
        rawReply = "Let's untangle this step by step. When overthinking strikes, separate what you can control right now from what belongs to tomorrow. What is the single next physical action within your direct control?";
      } else if (activeBotId === "rya") {
        rawReply = "Sending you radiant energy! Even on days when the battery feels low, you showing up here is already a real victory! Let's celebrate that small step.";
      } else if (activeBotId === "zeyn") {
        rawReply = "The silence holds your words. Let the echo settle into peace. Breathe.";
      } else {
        rawReply = "I hear you completely. Take a slow, steady breath with me. In this sanctuary, your mind is allowed to unwind and find its natural equilibrium.";
      }
    }

    // Smooth letter-by-letter typewriter rendering animation
    simulateSmoothStream(rawReply, () => {
      setIsThinking(false);
      setStreamingText("");
      setChatHistories(prev => ({
        ...prev,
        [activeBotId]: [
          ...(prev[activeBotId] || []),
          {
            id: `assistant-${Date.now()}`,
            role: "assistant",
            content: rawReply,
            cabinName: activeCompanion.cabinName,
            timestamp: new Date()
          }
        ]
      }));
      soundEngine.playParchmentRustle();
    });
  }, [chatHistories, activeBotId, isThinking, activeCompanion]);

  // Smooth typewriter streaming animation for bot responses
  const simulateSmoothStream = (fullText, onComplete) => {
    if (currentStreamInterval.current) {
      clearInterval(currentStreamInterval.current);
    }

    let currentIndex = 0;
    const stepSize = fullText.length > 250 ? 4 : 2;
    const intervalTime = 16;

    currentStreamInterval.current = setInterval(() => {
      currentIndex += stepSize;
      if (currentIndex >= fullText.length) {
        clearInterval(currentStreamInterval.current);
        onComplete();
      } else {
        setStreamingText(fullText.slice(0, currentIndex));
      }
    }, intervalTime);
  };

  return {
    companions: COMPANIONS,
    moodTags: MOOD_TAGS,
    dailyRituals: DAILY_RITUALS,
    activeBotId,
    activeCompanion,
    messages: currentMessages,
    isThinking,
    streamingText,
    errorMessage,
    sendMessage,
    switchCompanion,
    resetActiveSession,
    playAsmrKeypadTick: (v) => soundEngine.playAsmrKeypadTick(v)
  };
}
