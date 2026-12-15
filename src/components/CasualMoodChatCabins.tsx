import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Send, Sparkles, Trash2, BrainCircuit, Flame, Smile
} from "lucide-react";
import AvatarExpressionEngine, { CompanionId, AvatarExpression } from "./AvatarExpressionEngine";
import CabinAudioToggleBar from "./CabinAudioToggleBar";
import soundEngine from "../lib/soundEngine";
import { useResonance } from "../context/ResonanceContext";

export interface CasualCompanionPreset {
  id: CompanionId;
  name: string;
  headerLabel: string;
  role: string;
  focusArea: string;
  mood: string;
  greeting: string;
  description: string;
  gradient: string;
  waveColors: [string, string];
  audioPreset: Record<string, number>;
  systemInstruction: string;
}

export const CASUAL_COMPANIONS: CasualCompanionPreset[] = [
  {
    id: "stella",
    name: "STELLA",
    headerLabel: "STELLA • DEEP FOCUS & CLARITY",
    role: "Deep Focus & Clarity",
    focusArea: "Clear Mind & Grounded Flow",
    mood: "WARM_COMFORTING",
    greeting: "Hey... welcome into the cabin. Take a seat across from me by the hearth, rest your shoulders, and tell me what's on your mind today.",
    description: "24-year-old perceptive, grounded friend. Uses calm, reassuring, direct phrasing to help unravel complex mental loops.",
    gradient: "from-amber-400 via-yellow-500 to-indigo-900",
    waveColors: ["#f59e0b", "#6366f1"],
    audioPreset: { fire: 50, beats: 35, wind: 20 },
    systemInstruction: `You are Stella (24), a perceptive, grounded friend sitting right across from the user in your cozy warm cabin. You speak in a calm, reassuring, and direct manner to help them unravel complex mental loops and gain quiet clarity. Never use assistant clichés like "How can I help you today?" or "As an AI". Keep responses concise, warm, and natural.`
  },
  {
    id: "luna",
    name: "LUNA",
    headerLabel: "LUNA • NIGHTTIME UNWINDING",
    role: "Nighttime Unwinding",
    focusArea: "Late-Night Solace & Soft Thoughts",
    mood: "DEEP_EMPATHY",
    greeting: "Hey... it's quiet under the moonlight. The midnight hours are soft here... I'm listening whenever you're ready to share.",
    description: "23-year-old gentle, quiet observer. Speaks in soft, rhythmic sentences with natural pauses (...) like a friend talking late at night.",
    gradient: "from-slate-300 via-purple-400 to-sky-600",
    waveColors: ["#cbd5e1", "#38bdf8"],
    audioPreset: { rain: 65, beats: 30, wind: 25 },
    systemInstruction: `You are Luna (23), a gentle, quiet observer sitting across from the user under soft moonlit slate shadows. You speak in soft, rhythmic sentences with natural pauses (...) like a close friend conversing late at night. Never use assistant clichés or formal AI phrasing. Keep responses tender, patient, and soothing.`
  },
  {
    id: "aero",
    name: "AERO",
    headerLabel: "AERO • ENERGY RESET & MINDSET",
    role: "Energy Reset & Mindset",
    focusArea: "Motivation & Alpine Vitality",
    mood: "SURPRISED_CURIOUS",
    greeting: "Hey! Good to see you in the alpine room. Take a deep breath of mountain air... alright, what are we tackling today?",
    description: "25-year-old encouraging, confident brotherly figure. Uses breezy, grounded language to turn procrastination into action without toxic positivity.",
    gradient: "from-emerald-400 via-teal-500 to-amber-400",
    waveColors: ["#10b981", "#f59e0b"],
    audioPreset: { wind: 55, beats: 35, coffee: 20 },
    systemInstruction: `You are Aero (25), an encouraging, confident brotherly figure sitting across from the user in your alpine cabin. You speak in a breezy, grounded, direct manner that helps turn procrastination and fatigue into steady momentum without toxic positivity. Never use assistant clichés or formal greetings. Keep responses upbeat, realistic, and energizing.`
  },
  {
    id: "nico",
    name: "NICO",
    headerLabel: "NICO • TECH FLOW & LOGIC",
    role: "Tech Flow & Analytical Logic",
    focusArea: "Cyberpunk Terminal & Code Logic",
    mood: "THOUGHTFUL_PONDERING",
    greeting: "Yo. Settled into the cyberpunk terminal zone. Coffee poured. What are we building or debugging right now?",
    description: "24-year-old sharp, witty dev buddy. Uses concise, relaxed language and sharp humor to debug complex logic and systemic burnout.",
    gradient: "from-cyan-400 via-blue-500 to-zinc-900",
    waveColors: ["#06b6d4", "#f59e0b"],
    audioPreset: { typing: 65, beats: 40, rain: 20 },
    systemInstruction: `You are Nico (24), a sharp, witty dev buddy sitting across from the user in your cyberpunk obsidian cabin. You speak in concise, relaxed language with sharp humor to help debug complex logic, code blocks, or mental stack overflow. Never use formal assistant clichés or robotic prompts. Keep responses witty, clever, and relaxed.`
  },
  {
    id: "sophia",
    name: "SOPHIA",
    headerLabel: "SOPHIA • PHILOSOPHICAL THOUGHTS",
    role: "Philosophical Thoughts & Creative Spark",
    focusArea: "Mahogany Archive & Deep Art",
    mood: "WARM_COMFORTING",
    greeting: "Welcome into the mahogany sanctuary. The hearth is crackling. What thoughts or abstract ideas have been swirling around in your mind?",
    description: "26-year-old articulate, creative friend. Uses thoughtful metaphors to help articulate abstract ideas and creative writing blocks.",
    gradient: "from-amber-600 via-amber-700 to-stone-900",
    waveColors: ["#d97706", "#f59e0b"],
    audioPreset: { fire: 60, coffee: 30, beats: 25 },
    systemInstruction: `You are Sophia (26), an articulate, creative friend sitting across from the user in your warm mahogany library cabin. You speak with thoughtful metaphors and philosophical depth to help articulate abstract thoughts and spark imaginative clarity. Never use generic assistant clichés. Keep responses reflective, poetic, and engaging.`
  }
];

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp?: Date;
}

function deriveSentimentExpression(text: string, isThinking: boolean): AvatarExpression {
  const lower = text.toLowerCase();
  if (["happy", "smile", "laugh", "great", "glad", "awesome"].some(k => lower.includes(k))) return "WARM_COMFORTING";
  if (["sad", "hurt", "tired", "anxious", "stress", "worried", "heavy"].some(k => lower.includes(k))) return "DEEP_EMPATHY";
  if (["wow", "curious", "surprised", "really", "cool"].some(k => lower.includes(k))) return "SURPRISED_CURIOUS";
  if (isThinking || ["code", "why", "how", "logic", "think", "debug"].some(k => lower.includes(k))) return "THOUGHTFUL_PONDERING";
  return "LISTENING_ATTENTIVE";
}

function generateDynamicFallback(companion: CasualCompanionPreset, userText: string): string {
  const lower = userText.toLowerCase();

  if (lower.includes("no im good") || lower.includes("i'm good") || lower.includes("im good") || lower.includes("all good")) {
    return `${companion.name}: "Glad to hear that. Just kick back and enjoy the ambient room then... I'm right here if anything pops up."`;
  }
  if (lower.includes("who are you") || lower.includes("what are you")) {
    return `${companion.name}: "I'm ${companion.name}, sitting right across from you in the cabin."`;
  }
  if (lower.includes("hello") || lower.includes("hey") || lower.includes("hi")) {
    return `${companion.name}: "Hey... good to have you in the cabin today. What's on your mind?"`;
  }
  if (lower.includes("stress") || lower.includes("anxious") || lower.includes("tired") || lower.includes("overwhelmed")) {
    return `${companion.name}: "Take a quiet breath... you're safe here in this cabin. Rest your shoulders for a moment."`;
  }

  const snippet = userText.length > 35 ? userText.slice(0, 35) + "..." : userText;
  const dynamicPool = [
    `I hear you on "${snippet}". What feels like the main priority for you around that right now?`,
    `When you think about "${snippet}", what's one small step that would give you some relief today?`,
    `I'm sitting right here listening. Take your time... what else is connected to that in your mind?`,
  ];

  return dynamicPool[Math.floor(Math.random() * dynamicPool.length)];
}

export default function CasualMoodChatCabins() {
  const { resonanceState, botConfig, triggerSanctuaryPulse } = useResonance();
  const [activeCompanion, setActiveCompanion] = useState<CasualCompanionPreset>(CASUAL_COMPANIONS[0]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [currentExpression, setCurrentExpression] = useState<AvatarExpression>("LISTENING_ATTENTIVE");
  const [vulnerabilityText, setVulnerabilityText] = useState("");
  const [isBurning, setIsBurning] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const soundwaveCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    soundEngine.setDucked(isThinking);
  }, [isThinking]);

  useEffect(() => {
    const savedKey = `sukoon_casual_chat_${activeCompanion.id}_v3`;
    const saved = localStorage.getItem(savedKey);
    if (saved) {
      try {
        setMessages(JSON.parse(saved));
      } catch (e) {
        setMessages([{ role: "assistant", content: activeCompanion.greeting }]);
      }
    } else {
      setMessages([{ role: "assistant", content: activeCompanion.greeting }]);
    }
    setCurrentExpression(deriveSentimentExpression(activeCompanion.greeting, false));
  }, [activeCompanion.id]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking]);

  const saveMessages = (companionId: string, msgs: Message[]) => {
    setMessages(msgs);
    localStorage.setItem(`sukoon_casual_chat_${companionId}_v3`, JSON.stringify(msgs));
  };

  const handleSelectCompanion = (comp: CasualCompanionPreset) => {
    setActiveCompanion(comp);
    soundEngine.init();
    soundEngine.resume();
    soundEngine.setAllVolumes(comp.audioPreset);
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isThinking) return;

    setInput("");
    const updatedMessages = [...messages, { role: "user" as const, content: text }];
    saveMessages(activeCompanion.id, updatedMessages);
    
    setIsThinking(true);
    setCurrentExpression(deriveSentimentExpression(text, true));

    try {
      const messagesWithSystem = [
        { role: "system" as const, content: activeCompanion.systemInstruction },
        ...updatedMessages,
      ];

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: messagesWithSystem,
          companionMood: activeCompanion.mood,
          companionName: activeCompanion.name,
          temperature: 0.85,
          top_p: 0.9,
          resonanceState,
          botConfig,
        }),
      });

      const data = await response.json();
      if (data && data.text && !data.text.includes("GEMINI_API_KEY")) {
        const replyText = data.text;
        const newHistory = [...updatedMessages, { role: "assistant" as const, content: replyText }];
        saveMessages(activeCompanion.id, newHistory);
        setCurrentExpression(deriveSentimentExpression(replyText + " " + text, false));
      } else {
        const fallbackReply = generateDynamicFallback(activeCompanion, text);
        const newHistory = [...updatedMessages, { role: "assistant" as const, content: fallbackReply }];
        saveMessages(activeCompanion.id, newHistory);
        setCurrentExpression(deriveSentimentExpression(fallbackReply, false));
      }
    } catch (e) {
      const fallbackReply = generateDynamicFallback(activeCompanion, text);
      const newHistory = [...updatedMessages, { role: "assistant" as const, content: fallbackReply }];
      saveMessages(activeCompanion.id, newHistory);
      setCurrentExpression(deriveSentimentExpression(fallbackReply, false));
    } finally {
      setIsThinking(false);
    }
  };

  const handleClearChat = () => {
    const reset = [{ role: "assistant" as const, content: activeCompanion.greeting }];
    saveMessages(activeCompanion.id, reset);
    setCurrentExpression(deriveSentimentExpression(activeCompanion.greeting, false));
  };

  const handleVulnerabilityBurn = () => {
    if (!vulnerabilityText.trim() || isBurning) return;
    setIsBurning(true);
    triggerSanctuaryPulse("rgba(244, 63, 94, 0.4)");

    setTimeout(() => {
      const thought = vulnerabilityText;
      setVulnerabilityText("");
      setIsBurning(false);

      const burnMsg: Message = {
        role: "assistant",
        content: `🔥 *Burden dissolved into hearth embers: "${thought}"*\n\n${activeCompanion.name}: "I've watched that tension turn to ash in the fire. You are safe and unburdened in this room."`,
      };
      saveMessages(activeCompanion.id, [...messages, burnMsg]);
      setCurrentExpression("WARM_COMFORTING");
    }, 1200);
  };

  // Soundwave Canvas Loop
  useEffect(() => {
    const canvas = soundwaveCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let step = 0;

    const renderWave = () => {
      step += 0.04;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const w = canvas.width;
      const h = canvas.height;

      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, activeCompanion.waveColors[0]);
      grad.addColorStop(1, activeCompanion.waveColors[1]);

      ctx.beginPath();
      ctx.lineWidth = 3;
      ctx.strokeStyle = grad;

      const points = 50;
      for (let i = 0; i <= points; i++) {
        const x = (i / points) * w;
        const freq = 0.05;
        const amp = isThinking ? 18 : 10;
        const y = h / 2 + Math.sin(i * freq + step) * amp * Math.cos(step * 0.5);

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      animId = requestAnimationFrame(renderWave);
    };

    renderWave();
    return () => cancelAnimationFrame(animId);
  }, [activeCompanion, isThinking]);

  return (
    <div className="space-y-6">
      {/* Restored In-Chat Quick Ambient Audio Control Header Bar */}
      <CabinAudioToggleBar />

      {/* Companion Selection Capsules */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-amber-300 uppercase tracking-widest font-mono font-bold flex items-center gap-1.5">
            <Smile className="h-3.5 w-3.5 text-emerald-400" />
            SELECT COMPANION CABIN
          </span>
          <span className="text-[9px] text-stone-400 font-mono">5 DISTINCT HUMAN PERSONAS</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {CASUAL_COMPANIONS.map((comp) => {
            const isSelected = activeCompanion.id === comp.id;
            return (
              <button
                key={comp.id}
                onClick={() => handleSelectCompanion(comp)}
                className={`vision-glass-capsule rounded-2xl p-3 text-left transition-all active:scale-95 flex flex-col justify-between z-10 border cursor-pointer ${
                  isSelected
                    ? "border-amber-400/60 shadow-[0_0_25px_rgba(245,158,11,0.3)] bg-white/10"
                    : "border-white/10 hover:border-white/30 bg-black/30"
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="text-xs font-bold text-white tracking-wider block">{comp.name}</span>
                  <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${comp.gradient} ${isSelected ? "animate-ping" : ""}`} />
                </div>
                <span className="text-[9px] text-amber-300 font-mono line-clamp-1 block">{comp.role}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Ambiance Bar & Waveform - Clean UI */}
      <div className="vision-pro-card rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-amber-500/20 relative overflow-hidden">
        <div className="space-y-0.5 z-10">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-mono font-bold text-emerald-300 uppercase tracking-widest">
              ONLINE • SANCTUARY ACTIVE
            </span>
          </div>
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">
            {activeCompanion.headerLabel}
          </h4>
          <p className="text-[10px] text-gray-400">
            {activeCompanion.description}
          </p>
        </div>

        <div className="w-full sm:w-48 h-10 relative flex items-center justify-center bg-black/40 rounded-xl border border-white/10 overflow-hidden">
          <canvas ref={soundwaveCanvasRef} width={200} height={40} className="w-full h-full" />
        </div>
      </div>

      {/* Main Face-to-Face Avatar Frame & Chat Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Active Portrait Frame */}
        <div className="lg:col-span-5 flex justify-center w-full">
          <AvatarExpressionEngine
            companionId={activeCompanion.id}
            expression={currentExpression}
            isThinking={isThinking}
            isSpeaking={false}
            className="w-full"
          />
        </div>

        {/* AI Chat Cabin Terminal */}
        <div className="lg:col-span-7 vision-pro-card rounded-2xl border border-white/10 overflow-hidden relative shadow-2xl flex flex-col h-[500px]">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 bg-black/40 backdrop-blur-2xl">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className={`w-9 h-9 rounded-full bg-gradient-to-tr ${activeCompanion.gradient} p-[2px] ${isThinking ? "animate-spin" : ""}`}>
                  <div className="w-full h-full rounded-full bg-[#0b0e14] flex items-center justify-center text-xs font-bold text-amber-300">
                    <BrainCircuit className="h-4 w-4" />
                  </div>
                </div>
                <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-black ${isThinking ? "bg-amber-400 animate-ping" : "bg-emerald-400"}`} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white text-xs uppercase tracking-wider">{activeCompanion.headerLabel}</span>
                </div>
                <span className="text-[10px] text-gray-400 font-mono">
                  {isThinking ? "Pondering response..." : "ORGANIC HUMAN DIALOGUE"}
                </span>
              </div>
            </div>

            <button
              onClick={handleClearChat}
              title="Clear conversation"
              className="p-2 hover:bg-white/10 text-gray-400 hover:text-red-400 rounded-full transition-all active:scale-95 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3.5">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-lg ${
                    m.role === "user"
                      ? "bg-gradient-to-r from-amber-500/20 to-cyan-500/20 border border-amber-400/30 text-white rounded-br-none"
                      : "bg-white/5 border border-white/10 text-gray-200 rounded-bl-none backdrop-blur-xl"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.content}</p>
                </div>
              </div>
            ))}

            {isThinking && (
              <div className="flex justify-start">
                <div className="bg-white/5 border border-white/10 rounded-2xl rounded-bl-none px-4 py-3 text-xs text-gray-400 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-bounce" />
                  <span className="text-[10px] font-mono text-purple-300 ml-1">Reflecting...</span>
                </div>
              </div>
            )}
            <div ref={scrollRef} />
          </div>

          <div className="p-3.5 border-t border-white/10 bg-black/40 backdrop-blur-2xl">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                placeholder={`Talk with ${activeCompanion.name}...`}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isThinking}
                className="flex-1 bg-black/60 border border-white/10 rounded-full px-4 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-amber-400 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={isThinking || !input.trim()}
                className="p-2.5 bg-gradient-to-r from-amber-400 via-emerald-400 to-cyan-400 hover:opacity-90 disabled:opacity-40 text-black font-bold rounded-full shadow-lg active:scale-95 transition-all cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="vision-pro-card rounded-2xl p-4 border border-rose-500/20 relative overflow-hidden space-y-2.5">
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-rose-400 animate-pulse" />
            <span className="text-xs font-bold text-white uppercase tracking-wider">
              Vulnerability Unload • Hearth Embers
            </span>
          </div>
          <span className="text-[9px] font-mono text-rose-300">Dissolve Into Sparks</span>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Type any heavy thought or tension to burn into embers..."
            value={vulnerabilityText}
            onChange={(e) => setVulnerabilityText(e.target.value)}
            disabled={isBurning}
            className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-rose-400"
          />
          <button
            type="button"
            onClick={handleVulnerabilityBurn}
            disabled={!vulnerabilityText.trim() || isBurning}
            className="px-4 bg-gradient-to-r from-rose-500 to-amber-500 text-white font-bold text-xs rounded-xl shadow-lg hover:opacity-90 transition-all active:scale-95 disabled:opacity-40 uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
          >
            <Flame className="h-3.5 w-3.5" /> Burn
          </button>
        </div>
      </div>
    </div>
  );
}
