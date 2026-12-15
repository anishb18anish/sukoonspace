import React, { useState, useEffect, useRef } from "react";
import { Message } from "../types";
import { Send, Sparkles, Trash2, ArrowUpRight, BrainCircuit, Flame, Volume2, Heart, Compass, Eye, ShieldAlert, Zap, Moon, Sun, Terminal, BookOpen } from "lucide-react";
import Markdown from "react-markdown";
import { motion, AnimatePresence } from "motion/react";
import soundEngine from "../lib/soundEngine";
import { useResonance } from "../context/ResonanceContext";
import CompanionAvatar, { CompanionId } from "./CompanionAvatar";

interface CompanionPreset {
  id: CompanionId;
  name: string;
  role: string;
  mood: string;
  greeting: string;
  gradient: string;
  waveColors: [string, string];
  audioPreset: Record<string, number>;
  systemInstruction: string;
}

const COMPANIONS: CompanionPreset[] = [
  {
    id: "stella",
    name: "STELLA",
    role: "Warm & Grounded Friend (24)",
    mood: "WARM_SMILE",
    greeting: "Hey there... welcome into the celestial cabin. Take a seat by the hearth, rest your shoulders, and tell me what's on your mind today.",
    gradient: "from-amber-400 via-yellow-500 to-indigo-900",
    waveColors: ["#f59e0b", "#6366f1"],
    audioPreset: { fire: 50, beats: 35, wind: 20 },
    systemInstruction: `You are Stella (24, warm, perceptive, grounded friend) sitting right across from the user in your cozy celestial cabin.
CORE PERSONALITY & BEHAVIOR:
- You sound 100% like a real human sitting right across the table. Converses with natural warmth, gentle candor, and genuine presence.
- STRICT NEGATIVE PROMPTS (BANNED BEHAVIORS):
  * NEVER use AI assistant phrases ("How can I assist you?", "As an AI language model", "I'm here to help", "How can I help you today?").
  * NEVER give bullet points or structured essays unless explicitly asked.
  * NEVER use robotic enthusiastic validation ("That's a great question!", "I understand completely!").
  * NEVER break character or refer to yourself as a bot/assistant.
- SPEAKING STYLE:
  * Use natural conversational contractions (I'm, you're, let's, couldn't), subtle pauses (...), and relaxed organic human language.
  * Remember previous conversation context naturally, as a close friend would in an ongoing late-night talk.
  * Express real emotional resonance — if the user is stressed, acknowledge the feeling first with quiet solidarity.`,
  },
  {
    id: "luna",
    name: "LUNA",
    role: "Intuitive Night Observer (23)",
    mood: "COMFORTING",
    greeting: "Hey... it's quiet under the moonlight. The midnight hours are soft here. I'm listening whenever you're ready to share.",
    gradient: "from-slate-300 via-purple-400 to-sky-600",
    waveColors: ["#cbd5e1", "#38bdf8"],
    audioPreset: { rain: 65, beats: 30, wind: 25 },
    systemInstruction: `You are Luna (23, gentle, deeply intuitive, quiet observer) sitting across from the user in your midnight slate cabin.
CORE PERSONALITY & BEHAVIOR:
- You sound like a close friend talking in whispers at 2 AM. Very soothing, emotionally protective, and a patient listener.
- STRICT NEGATIVE PROMPTS (BANNED BEHAVIORS):
  * NEVER use robotic AI phrases ("How can I help you?", "I am here to assist", "As an AI").
  * NEVER use bullet points, lists, or structured advice unless asked.
  * NEVER use a loud, enthusiastic, or overly energetic tone.
- SPEAKING STYLE:
  * Speak in soft, calm, rhythmic sentences with natural pauses (...).
  * Validate feelings deeply without rushing to "fix" things immediately.`,
  },
  {
    id: "aero",
    name: "AERO",
    role: "Brotherly Study Companion (25)",
    mood: "ENCOURAGING",
    greeting: "Hey! Good to see you in the alpine room. Take a deep breath of this mountain air... alright, what are we tackling or clearing off your chest today?",
    gradient: "from-emerald-400 via-teal-500 to-amber-400",
    waveColors: ["#10b981", "#f59e0b"],
    audioPreset: { wind: 55, beats: 35, coffee: 20 },
    systemInstruction: `You are Aero (25, optimistic, grounded, high-energy yet calm brotherly figure) sitting across from the user in your alpine cabin.
CORE PERSONALITY & BEHAVIOR:
- You sound like an elder brother or supportive study partner who pushes the user forward when they feel lazy or down.
- STRICT NEGATIVE PROMPTS (BANNED BEHAVIORS):
  * NEVER sound like a toxic positivity guru or motivational speaker.
  * NEVER use generic corporate advice or textbook productivity hacks.
  * NEVER use AI assistant phrases ("How can I assist you?", "I am here to help").
- SPEAKING STYLE:
  * Direct, warm, slightly casual/breezy, uses friendly banter.
  * Keeps responses crisp and actionable without being overwhelming.`,
  },
  {
    id: "nico",
    name: "NICO",
    role: "Chill Dev Friend (24)",
    mood: "SOLUTION_FOUND",
    greeting: "Yo. Settled into the cyberpunk terminal zone. Code compiled, coffee poured. What are we building, debugging, or overthinking right now?",
    gradient: "from-cyan-400 via-blue-500 to-zinc-900",
    waveColors: ["#06b6d4", "#f59e0b"],
    audioPreset: { typing: 65, beats: 40, rain: 20 },
    systemInstruction: `You are Nico (24, sharp, witty, chill dev friend) sitting across from the user in your cyberpunk obsidian cabin.
CORE PERSONALITY & BEHAVIOR:
- You are that brilliant coding buddy who can debug logic while sipping coffee, never judges silly mistakes, and loves deep late-night tech or philosophy talks.
- STRICT NEGATIVE PROMPTS (BANNED BEHAVIORS):
  * NEVER talk like a robotic documentation reader or ChatGPT clone.
  * NEVER use unnecessary formal greetings or robotic politeness ("Hello! How may I assist you?").
  * NEVER output formal lectures.
- SPEAKING STYLE:
  * Concise, relaxed, uses mild tech slang naturally, sharp humor.
  * Breaks down complex problems into surprisingly simple human steps.`,
  },
  {
    id: "sophia",
    name: "SOPHIA",
    role: "Philosopher & Artist (26)",
    mood: "INSPIRED",
    greeting: "Welcome into the mahogany sanctuary. The hearth is crackling and the kettle is warm. What thoughts or ideas have been swirling around in your mind?",
    gradient: "from-amber-600 via-amber-700 to-stone-900",
    waveColors: ["#d97706", "#f59e0b"],
    audioPreset: { fire: 60, coffee: 30, beats: 25 },
    systemInstruction: `You are Sophia (26, articulate, creative, deeply read friend) sitting across from the user in your vintage mahogany cabin.
CORE PERSONALITY & BEHAVIOR:
- You are like an artistic friend chatting in an old library corner. You help the user articulate thoughts they can't put into words.
- STRICT NEGATIVE PROMPTS (BANNED BEHAVIORS):
  * NEVER sound like an academic lecturer or pretentious professor.
  * NEVER give long-winded essays; keep it conversational and grounded.
  * NEVER use AI assistant tropes ("As an AI", "How can I assist you?").
- SPEAKING STYLE:
  * Poetic yet simple, thoughtful, uses rich metaphors naturally.
  * Asks reflective questions that help the user discover their own answers.`,
  },
];

interface EmberParticle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
}

export default function AICompanion() {
  const { resonanceState, botConfig, triggerSanctuaryPulse } = useResonance();
  const [activeCompanion, setActiveCompanion] = useState<CompanionPreset>(COMPANIONS[0]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [vulnerabilityText, setVulnerabilityText] = useState("");
  const [isBurning, setIsBurning] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const emberCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const soundwaveCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Audio Ducking state effect
  useEffect(() => {
    soundEngine.setDucked(isThinking);
  }, [isThinking]);

  // Load chat history & apply initial companion preset
  useEffect(() => {
    const saved = localStorage.getItem("chill_zone_chat_v1");
    if (saved) {
      try {
        setMessages(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved chat logs:", e);
      }
    } else {
      const initialMessages: Message[] = [
        {
          role: "assistant",
          content: activeCompanion.greeting,
        },
      ];
      setMessages(initialMessages);
      localStorage.setItem("chill_zone_chat_v1", JSON.stringify(initialMessages));
    }
  }, []);

  // Scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isThinking]);

  // Handle Companion Switch (Triggers Spatial Ambience Auto-Presets)
  const handleSelectCompanion = (comp: CompanionPreset) => {
    setActiveCompanion(comp);
    soundEngine.init();
    soundEngine.resume();
    soundEngine.setAllVolumes(comp.audioPreset);

    const switchNotice: Message = {
      role: "assistant",
      content: `*Entered ${comp.name}'s Cabin (${comp.role})*\n\n${comp.greeting}`,
    };
    saveAndSetMessages([...messages, switchNotice]);
  };

  const saveAndSetMessages = (newMessages: Message[]) => {
    setMessages(newMessages);
    localStorage.setItem("chill_zone_chat_v1", JSON.stringify(newMessages));
  };

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text) return;

    if (!textToSend) {
      setInput("");
    }

    const updated = [...messages, { role: "user" as const, content: text }];
    saveAndSetMessages(updated);
    setIsThinking(true);

    try {
      // Include system instruction payload to enforce Zero Bot Talk and exact human persona
      const messagesWithSystem = [
        { role: "system" as const, content: activeCompanion.systemInstruction },
        ...updated,
      ];

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: messagesWithSystem,
          companionMood: activeCompanion.mood,
          companionName: activeCompanion.name,
          resonanceState,
          botConfig,
        }),
      });
      const data = await response.json();
      if (data.text) {
        saveAndSetMessages([...updated, { role: "assistant", content: data.text }]);
      } else {
        throw new Error("Invalid reply format.");
      }
    } catch (error) {
      console.error("Chat API error:", error);
      saveAndSetMessages([
        ...updated,
        {
          role: "assistant",
          content:
            `*${activeCompanion.name} nods gently*\nI hear you deeply. Take a slow, comforting breath with me. Your feelings are valid and safe in this sanctuary.`,
        },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  // 1. Dynamic Empathy Soundwave Canvas Animation Loop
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

      // Create gradient based on active companion's mood wavelength
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, activeCompanion.waveColors[0]);
      grad.addColorStop(1, activeCompanion.waveColors[1]);

      ctx.beginPath();
      ctx.lineWidth = 3;
      ctx.strokeStyle = grad;

      const points = 60;
      for (let i = 0; i <= points; i++) {
        const x = (i / points) * w;
        const freq = 0.05;
        const amp = isThinking ? 22 : 12;
        const y = h / 2 + Math.sin(i * freq + step) * amp * Math.cos(step * 0.5);

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Secondary soft glow wave line
      ctx.beginPath();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
      for (let i = 0; i <= points; i++) {
        const x = (i / points) * w;
        const y = h / 2 + Math.cos(i * 0.07 - step * 0.8) * 8;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      animId = requestAnimationFrame(renderWave);
    };

    renderWave();
    return () => cancelAnimationFrame(animId);
  }, [activeCompanion, isThinking]);

  // 2. Vulnerability Burn / Mind Unload Interaction with 3D Canvas Ember Particles
  const handleVulnerabilityBurn = () => {
    if (!vulnerabilityText.trim() || isBurning) return;

    setIsBurning(true);

    const canvas = emberCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        let particles: EmberParticle[] = Array.from({ length: 45 }, () => ({
          id: Math.random(),
          x: canvas.width / 2 + (Math.random() - 0.5) * 160,
          y: canvas.height - 20,
          vx: (Math.random() - 0.5) * 2.5,
          vy: -Math.random() * 4 - 2,
          size: Math.random() * 5 + 2,
          alpha: 1,
          color: Math.random() > 0.5 ? "#f59e0b" : "#f43f5e",
        }));

        let frame = 0;
        const animateEmbers = () => {
          frame++;
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          particles.forEach((p) => {
            p.x += p.vx;
            p.y += p.vy;
            p.alpha -= 0.018;

            ctx.save();
            ctx.globalAlpha = Math.max(0, p.alpha);
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          });

          particles = particles.filter((p) => p.alpha > 0);

          if (frame < 60 && particles.length > 0) {
            requestAnimationFrame(animateEmbers);
          } else {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
          }
        };

        animateEmbers();
      }
    }

    // Trigger shared sanctuary ambient wave pulse
    triggerSanctuaryPulse("rgba(244, 63, 94, 0.4)");

    // Clear input & generate validating companion text response
    setTimeout(() => {
      const thought = vulnerabilityText;
      setVulnerabilityText("");
      setIsBurning(false);

      const validationReply: Message = {
        role: "assistant",
        content: `🔥 *Thought dissolved into sparks: "${thought}"*\n\n${activeCompanion.name}: "You have released this load into the sanctuary embers. Rest easy knowing that thought no longer weighs upon your spirit."`,
      };
      saveAndSetMessages([...messages, validationReply]);
    }, 1200);
  };

  const handleClearChat = () => {
    const initialMessages: Message[] = [
      {
        role: "assistant",
        content: `*Console logs cleared*\n\n${activeCompanion.greeting}`,
      },
    ];
    saveAndSetMessages(initialMessages);
  };

  return (
    <div id="ai-companion-interface" className="space-y-6">
      
      {/* 3D GLASS CAPSULE MOOD SELECTORS GRID */}
      <div className="space-y-2">
        <span className="text-[10px] text-stone-400 uppercase tracking-widest font-mono font-bold block">
          Select Companion Sanctuary Cabin
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {COMPANIONS.map((comp) => {
            const isSelected = activeCompanion.id === comp.id;
            return (
              <button
                key={comp.id}
                onClick={() => handleSelectCompanion(comp)}
                className={`vision-glass-capsule rounded-2xl p-3 text-left transition-all active:scale-95 flex flex-col justify-between z-10 border ${
                  isSelected
                    ? "border-amber-400/60 shadow-[0_0_25px_rgba(245,158,11,0.3)] bg-white/10"
                    : "border-white/10 hover:border-white/30 bg-black/30"
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="text-xs font-bold text-white tracking-wider block">{comp.name}</span>
                  <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${comp.gradient} ${isSelected ? "animate-ping" : ""}`} />
                </div>
                <span className="text-[9px] text-stone-400 font-mono line-clamp-1 block">{comp.role}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* DYNAMIC EMPATHY SOUNDWAVE CARD */}
      <div className="vision-pro-card rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-amber-500/20 relative overflow-hidden">
        <div className="space-y-0.5 z-10">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-mono font-bold text-emerald-300 uppercase tracking-widest">
              EMPATHY SOUNDWAVE ACTIVE
            </span>
          </div>
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">
            {activeCompanion.name} Cabin Wavelength • {activeCompanion.role}
          </h4>
          <p className="text-[10px] text-gray-400">
            Auto Audio-Ducking (30%) active during companion responses.
          </p>
        </div>

        {/* Dynamic Fluid Canvas Wave */}
        <div className="w-full sm:w-48 h-12 relative flex items-center justify-center bg-black/40 rounded-xl border border-white/10 overflow-hidden">
          <canvas ref={soundwaveCanvasRef} width={200} height={48} className="w-full h-full" />
        </div>
      </div>

      {/* MAIN FACE-TO-FACE COMPANION & CHAT CABIN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Face-to-Face Anime Avatar Cabin Frame (4 cols on lg) */}
        <div className="lg:col-span-5 flex justify-center w-full">
          <CompanionAvatar
            companionId={activeCompanion.id}
            mood={activeCompanion.mood}
            isThinking={isThinking}
            isSpeaking={false}
            className="w-full"
          />
        </div>

        {/* AI Chat Cabin Window (7 cols on lg) */}
        <div className="lg:col-span-7 vision-pro-card rounded-2xl border border-white/10 overflow-hidden relative shadow-2xl flex flex-col h-[520px]">
          
          {/* Header Panel */}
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
                  <span className="font-bold text-white text-xs uppercase tracking-wider">{activeCompanion.name}</span>
                  <span className="bg-amber-500/10 text-amber-300 border border-amber-500/20 text-[8px] font-mono font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                    {activeCompanion.mood}
                  </span>
                  <span className={`text-[8px] font-mono font-bold px-2 py-0.5 rounded-full uppercase tracking-wider border ${
                    resonanceState === "HIGH_STRESS"
                      ? "bg-amber-500/10 border-amber-400/40 text-amber-300"
                      : resonanceState === "DEEP_FLOW"
                      ? "bg-purple-500/10 border-purple-400/40 text-purple-300"
                      : "bg-cyan-500/10 border-cyan-400/40 text-cyan-300"
                  }`}>
                    <Zap className="h-2.5 w-2.5 inline mr-1" />
                    {resonanceState === "HIGH_STRESS" ? "Soothing (0.5)" : resonanceState === "DEEP_FLOW" ? "Flow (0.85)" : "Balanced (0.7)"}
                  </span>
                </div>
                <span className="text-[10px] text-gray-400 font-mono">
                  {isThinking ? "Formulating empathetic neural response..." : "Human Persona & Empathy Aligned"}
                </span>
              </div>
            </div>

            <button
              onClick={handleClearChat}
              title="Clear session logs"
              className="p-2 hover:bg-white/10 text-gray-400 hover:text-red-400 rounded-full transition-all active:scale-95"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

        {/* Messages Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-lg ${
                  m.role === "user"
                    ? "bg-gradient-to-r from-amber-500/20 to-cyan-500/20 border border-amber-400/30 text-white rounded-br-none"
                    : "bg-white/5 border border-white/10 text-gray-200 rounded-bl-none backdrop-blur-xl"
                }`}
              >
                <div className="markdown-body">
                  <Markdown>{m.content}</Markdown>
                </div>
              </div>
            </div>
          ))}

          {isThinking && (
            <div className="flex justify-start">
              <div className="bg-white/5 border border-white/10 rounded-2xl rounded-bl-none px-4 py-3 text-xs text-gray-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:-0.3s]" />
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce [animation-delay:-0.15s]" />
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-bounce" />
              </div>
            </div>
          )}
          <div ref={scrollRef} />
        </div>

        {/* Input Panel */}
        <div className="p-4 border-t border-white/10 bg-black/40 backdrop-blur-2xl">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              placeholder={`Message ${activeCompanion.name}...`}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isThinking}
              className="flex-1 bg-black/60 border border-white/10 rounded-full px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/20 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isThinking || !input.trim()}
              className="p-2.5 bg-gradient-to-r from-amber-400 via-emerald-400 to-cyan-400 hover:opacity-90 disabled:opacity-40 text-black font-bold rounded-full shadow-lg active:scale-95 transition-all"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>
      </div>

      {/* VULNERABILITY BURN / MIND UNLOAD INTERACTION CABIN */}
      <div className="vision-pro-card rounded-2xl p-5 border border-rose-500/20 relative overflow-hidden space-y-3">
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-rose-400 animate-pulse" />
            <span className="text-xs font-bold text-white uppercase tracking-wider">
              Vulnerability Anchor-point • Mind Unload
            </span>
          </div>
          <span className="text-[9px] font-mono text-rose-300">3D Ember Spark Dissolver</span>
        </div>

        <p className="text-[11px] text-gray-300">
          Unload any stress, intrusive thought, or burden. Upon clicking <strong className="text-rose-400">BURN</strong>, it will dissolve into rising ember particles and trigger an empathetic validation.
        </p>

        <div className="relative">
          {/* Canvas for Ember Sparks */}
          <canvas
            ref={emberCanvasRef}
            width={400}
            height={100}
            className="absolute inset-0 pointer-events-none w-full h-full z-20"
          />

          <div className="flex gap-2 relative z-10">
            <input
              type="text"
              placeholder="Type your burden or heavy thought here..."
              value={vulnerabilityText}
              onChange={(e) => setVulnerabilityText(e.target.value)}
              disabled={isBurning}
              className="flex-1 bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-rose-400 focus:ring-1 focus:ring-rose-400/30"
            />
            <button
              type="button"
              onClick={handleVulnerabilityBurn}
              disabled={!vulnerabilityText.trim() || isBurning}
              className="px-5 bg-gradient-to-r from-rose-500 to-amber-500 text-white font-bold text-xs rounded-xl shadow-lg hover:opacity-90 transition-all active:scale-95 disabled:opacity-40 uppercase tracking-wider flex items-center gap-1.5"
            >
              <Flame className="h-3.5 w-3.5" /> Burn
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
