import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, Zap, RefreshCw } from "lucide-react";

export type AeroExpression =
  | "AERO_ATTENTIVE"
  | "AERO_WARM_SMILE"
  | "AERO_CONCERNED"
  | "AERO_CURIOUS"
  | "AERO_DEEP_EMPATHY"
  | "AERO_PONDERING";

interface AeroExprDetails {
  id: AeroExpression;
  title: string;
  badge: string;
  url: string;
  aura: string;
  accentColor: string;
}

export const AERO_EXPRESSIONS: Record<AeroExpression, AeroExprDetails> = {
  AERO_ATTENTIVE: {
    id: "AERO_ATTENTIVE",
    title: "Direct, confident, listening gaze",
    badge: "Grounded Focus",
    url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80",
    aura: "from-emerald-500/20 via-teal-950/40 to-black/90",
    accentColor: "#10b981",
  },
  AERO_WARM_SMILE: {
    id: "AERO_WARM_SMILE",
    title: "Warm, encouraging smirk/smile",
    badge: "Encouraging Smirk",
    url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80",
    aura: "from-emerald-400/25 via-amber-900/30 to-black/90",
    accentColor: "#34d399",
  },
  AERO_CONCERNED: {
    id: "AERO_CONCERNED",
    title: "Focused, supportive, grounded expression",
    badge: "Focused Support",
    url: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=80",
    aura: "from-teal-500/25 via-emerald-950/50 to-black/95",
    accentColor: "#14b8a6",
  },
  AERO_CURIOUS: {
    id: "AERO_CURIOUS",
    title: "Inquisitive, engaged look",
    badge: "Engaged Look",
    url: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=800&q=80",
    aura: "from-cyan-400/25 via-emerald-900/30 to-black/90",
    accentColor: "#22d3ee",
  },
  AERO_DEEP_EMPATHY: {
    id: "AERO_DEEP_EMPATHY",
    title: "Solidarity expression, reassuring nod",
    badge: "Solidarity Nod",
    url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
    aura: "from-emerald-600/25 via-teal-950/40 to-black/90",
    accentColor: "#059669",
  },
  AERO_PONDERING: {
    id: "AERO_PONDERING",
    title: "Thoughtful, chin-resting reflection pose",
    badge: "Tactical Reflection",
    url: "https://images.unsplash.com/photo-1480429370139-e0132c086e2a?auto=format&fit=crop&w=800&q=80",
    aura: "from-amber-500/25 via-emerald-950/50 to-black/95",
    accentColor: "#f59e0b",
  },
};

export const AERO_SYSTEM_PROMPT = `You are Aero (25, optimistic, grounded, encouraging brotherly figure).
Your role is to push the user forward during lethargy, procrastination, or self-doubt with calm confidence.

CONVERSATIONAL RULES & PERSONALITY CONSTRAINTS:
- ABSOLUTE BAN: NEVER use assistant cliches ("How can I help you?", "As an AI...").
- ABSOLUTE BAN: NEVER use formulaic string echoing ("I hear you deeply when you say 'X'...").
- SPEAKING STYLE: Direct, breezy, warm, slightly casual. Never sound like a toxic positivity guru; give practical, encouraging perspective.`;

export function analyzeAeroSentiment(text: string): AeroExpression {
  const lower = text.toLowerCase();
  if (lower.includes("stuck") || lower.includes("lazy") || lower.includes("doubt") || lower.includes("fail") || lower.includes("tired")) {
    return "AERO_CONCERNED";
  }
  if (lower.includes("how") || lower.includes("what if") || lower.includes("idea") || lower.includes("plan")) {
    return "AERO_CURIOUS";
  }
  if (lower.includes("think") || lower.includes("strategy") || lower.includes("work")) {
    return "AERO_PONDERING";
  }
  if (lower.includes("ready") || lower.includes("win") || lower.includes("done") || lower.includes("thanks")) {
    return "AERO_WARM_SMILE";
  }
  return "AERO_ATTENTIVE";
}

interface Message {
  role: "user" | "assistant";
  content: string;
}

export const AeroCabin: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [expression, setExpression] = useState<AeroExpression>("AERO_ATTENTIVE");
  const scrollRef = useRef<HTMLDivElement>(null);

  const greeting = "Hey! Good to see you in the alpine room. Take a deep breath of this mountain air... alright, what are we tackling or clearing off your chest today?";

  useEffect(() => {
    const saved = localStorage.getItem("sukoon_aero_cabin_history_v1");
    if (saved) {
      try {
        setMessages(JSON.parse(saved));
      } catch (e) {
        setMessages([{ role: "assistant", content: greeting }]);
      }
    } else {
      setMessages([{ role: "assistant", content: greeting }]);
    }
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking]);

  const saveHistory = (msgs: Message[]) => {
    setMessages(msgs);
    localStorage.setItem("sukoon_aero_cabin_history_v1", JSON.stringify(msgs));
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isThinking) return;

    setInput("");
    const updated = [...messages, { role: "user" as const, content: text }];
    saveHistory(updated);

    setIsThinking(true);
    setExpression(analyzeAeroSentiment(text));

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            { role: "system", content: AERO_SYSTEM_PROMPT },
            ...updated.slice(-8),
          ],
        }),
      });

      const data = await response.json();
      let botReply = "";

      if (data.text && !data.text.includes("GEMINI_API_KEY is currently not set")) {
        botReply = data.text;
      } else {
        botReply = "Alright, take a deep breath with me! Let's shake off that heavy momentum and handle this step by step. What's our very first move?";
      }

      saveHistory([...updated, { role: "assistant", content: botReply }]);
    } catch (err) {
      saveHistory([
        ...updated,
        { role: "assistant", content: "No stress at all — we're going to break this down until it feels manageable." },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  const activeConfig = AERO_EXPRESSIONS[expression];

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Clean UI Header */}
      <div className="bg-black/60 border border-emerald-500/20 rounded-3xl p-5 backdrop-blur-2xl shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-semibold uppercase tracking-wider">
            <Zap className="w-3.5 h-3.5 text-emerald-400" />
            <span>AERO • ENERGY RESET & MINDSET</span>
          </div>
          <p className="text-xs text-stone-300 font-light max-w-xl">
            Grounded & encouraging companion. Turning doubts into clear, confident action.
          </p>
        </div>
        <button
          onClick={() => saveHistory([{ role: "assistant", content: greeting }])}
          className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 hover:border-emerald-400/50 text-stone-300 hover:text-white text-xs font-medium transition-all flex items-center gap-1.5 active:scale-95"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Reset Session
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column Portrait */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center bg-black/50 border border-white/10 rounded-3xl p-6 backdrop-blur-xl shadow-2xl space-y-4">
          <div className="relative w-64 h-84 sm:w-72 sm:h-96 rounded-3xl p-3.5 overflow-hidden border border-emerald-500/20 bg-black/70 shadow-2xl backdrop-blur-2xl flex flex-col items-center justify-between">
            <div className={`absolute inset-0 bg-gradient-to-b ${activeConfig.aura} transition-all duration-700 pointer-events-none`} />
            
            <div className="relative z-20 w-full flex items-center justify-between px-1 text-xs">
              <span className="px-3 py-1 rounded-full bg-black/60 border border-emerald-500/20 text-emerald-200 text-[11px] font-medium">
                {activeConfig.badge}
              </span>
              <span className="text-[10px] text-emerald-400 font-mono">Alpine Reset</span>
            </div>

            <div className="relative z-10 w-full flex-1 my-2.5 rounded-2xl overflow-hidden border border-white/10 bg-stone-950">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeConfig.id}
                  src={activeConfig.url}
                  alt={activeConfig.title}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </AnimatePresence>
            </div>

            <div className="relative z-20 w-full flex flex-col items-center gap-1 bg-black/70 border border-white/10 rounded-2xl p-2.5">
              <span className="font-semibold text-white text-xs">Aero (25)</span>
              <span className="text-[10px] text-emerald-300 font-mono uppercase">{activeConfig.title}</span>
            </div>
          </div>
        </div>

        {/* Right Column Chat */}
        <div className="lg:col-span-7 flex flex-col h-[580px] bg-black/60 border border-white/10 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-2xl">
          <div className="px-5 py-3.5 bg-white/5 border-b border-white/10 flex items-center justify-between">
            <span className="text-xs font-semibold text-white">Alpine Mindset Room with Aero</span>
            <span className="text-[10px] text-emerald-300 font-mono uppercase bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">Action Flow</span>
          </div>

          <div className="flex-1 p-5 overflow-y-auto space-y-4 scrollbar-thin">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed shadow-lg ${
                  m.role === "user" ? "bg-emerald-950/40 border border-emerald-500/30 text-emerald-100 rounded-tr-xs" : "bg-stone-900/70 border border-white/15 text-stone-200 rounded-tl-xs"
                }`}>
                  {m.content}
                </div>
              </div>
            ))}
            {isThinking && (
              <div className="text-emerald-300/80 text-xs flex items-center gap-2 p-2">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" /> Analyzing next move...
              </div>
            )}
            <div ref={scrollRef} />
          </div>

          <div className="p-4 bg-white/5 border-t border-white/10">
            <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-3">
              <input
                type="text"
                placeholder="What action or doubt are we tackling today?..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 bg-black/60 border border-white/15 rounded-2xl px-4 py-3 text-xs text-white placeholder-stone-400 focus:outline-none focus:border-emerald-400"
              />
              <button type="submit" disabled={!input.trim() || isThinking} className="p-3 bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-bold rounded-2xl active:scale-95">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AeroCabin;
