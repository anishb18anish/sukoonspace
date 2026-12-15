import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, Terminal, RefreshCw } from "lucide-react";

export type NicoExpression =
  | "NICO_ATTENTIVE"
  | "NICO_WARM_SMILE"
  | "NICO_CONCERNED"
  | "NICO_CURIOUS"
  | "NICO_DEEP_EMPATHY"
  | "NICO_PONDERING";

interface NicoExprDetails {
  id: NicoExpression;
  title: string;
  badge: string;
  url: string;
  aura: string;
  accentColor: string;
}

export const NICO_EXPRESSIONS: Record<NicoExpression, NicoExprDetails> = {
  NICO_ATTENTIVE: {
    id: "NICO_ATTENTIVE",
    title: "Focused, analytical gaze",
    badge: "Terminal Focus",
    url: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80",
    aura: "from-cyan-500/20 via-zinc-900/50 to-black/90",
    accentColor: "#06b6d4",
  },
  NICO_WARM_SMILE: {
    id: "NICO_WARM_SMILE",
    title: "Confident, relaxed smirk",
    badge: "Relaxed Smirk",
    url: "https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&w=800&q=80",
    aura: "from-amber-400/25 via-cyan-900/40 to-black/90",
    accentColor: "#f59e0b",
  },
  NICO_CONCERNED: {
    id: "NICO_CONCERNED",
    title: "Debugging/troubleshooting empathetic look",
    badge: "Debugging Look",
    url: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=800&q=80",
    aura: "from-blue-600/25 via-zinc-950/60 to-black/95",
    accentColor: "#3b82f6",
  },
  NICO_CURIOUS: {
    id: "NICO_CURIOUS",
    title: "Sharp, interested eyebrows raised",
    badge: "Interested Raised Brow",
    url: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=800&q=80",
    aura: "from-cyan-400/25 via-blue-900/40 to-black/90",
    accentColor: "#22d3ee",
  },
  NICO_DEEP_EMPATHY: {
    id: "NICO_DEEP_EMPATHY",
    title: "Supportive, calm understanding",
    badge: "Brotherly Solidarity",
    url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80",
    aura: "from-indigo-500/25 via-zinc-900/40 to-black/90",
    accentColor: "#6366f1",
  },
  NICO_PONDERING: {
    id: "NICO_PONDERING",
    title: "Pondering, looking at code/logic off-screen",
    badge: "Code Architecture",
    url: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=80",
    aura: "from-blue-500/25 via-cyan-950/50 to-black/95",
    accentColor: "#0284c7",
  },
};

export const NICO_SYSTEM_PROMPT = `You are Nico (24, sharp, witty, relaxed dev/philosophy buddy).
Your role is to help untangle complex coding problems, logical paradoxes, and tech/system design burnout.

CONVERSATIONAL RULES & PERSONALITY CONSTRAINTS:
- ABSOLUTE BAN: NEVER use assistant cliches ("How can I help you?", "As an AI...").
- ABSOLUTE BAN: NEVER use repetitive string echoing ("I hear you deeply when you say 'X'...").
- SPEAKING STYLE: Concise, chill, uses mild tech/dev slang naturally. Sharp humor, zero unnecessary formal greetings.`;

export function analyzeNicoSentiment(text: string): NicoExpression {
  const lower = text.toLowerCase();
  if (lower.includes("bug") || lower.includes("error") || lower.includes("stuck") || lower.includes("fail") || lower.includes("broken")) {
    return "NICO_CONCERNED";
  }
  if (lower.includes("how") || lower.includes("why") || lower.includes("code") || lower.includes("logic")) {
    return "NICO_CURIOUS";
  }
  if (lower.includes("architecture") || lower.includes("system") || lower.includes("design") || lower.includes("refactor")) {
    return "NICO_PONDERING";
  }
  if (lower.includes("fixed") || lower.includes("working") || lower.includes("cool") || lower.includes("thanks")) {
    return "NICO_WARM_SMILE";
  }
  return "NICO_ATTENTIVE";
}

interface Message {
  role: "user" | "assistant";
  content: string;
}

export const NicoCabin: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [expression, setExpression] = useState<NicoExpression>("NICO_ATTENTIVE");
  const scrollRef = useRef<HTMLDivElement>(null);

  const greeting = "Yo. Settled into the cyberpunk terminal zone. Code compiled, coffee poured. What are we building, debugging, or overthinking right now?";

  useEffect(() => {
    const saved = localStorage.getItem("sukoon_nico_cabin_history_v1");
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
    localStorage.setItem("sukoon_nico_cabin_history_v1", JSON.stringify(msgs));
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isThinking) return;

    setInput("");
    const updated = [...messages, { role: "user" as const, content: text }];
    saveHistory(updated);

    setIsThinking(true);
    setExpression(analyzeNicoSentiment(text));

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            { role: "system", content: NICO_SYSTEM_PROMPT },
            ...updated.slice(-8),
          ],
        }),
      });

      const data = await response.json();
      let botReply = "";

      if (data.text && !data.text.includes("GEMINI_API_KEY is currently not set")) {
        botReply = data.text;
      } else {
        botReply = "Yo, parsing through that logic right now. Let's refactor this problem so it stops cluttering your headspace.";
      }

      saveHistory([...updated, { role: "assistant", content: botReply }]);
    } catch (err) {
      saveHistory([
        ...updated,
        { role: "assistant", content: "I've got your back on this. Tell me what piece of the puzzle is giving you the biggest headache right now." },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  const activeConfig = NICO_EXPRESSIONS[expression];

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Clean UI Header */}
      <div className="bg-black/60 border border-cyan-500/20 rounded-3xl p-5 backdrop-blur-2xl shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono font-semibold uppercase tracking-wider">
            <Terminal className="w-3.5 h-3.5 text-cyan-400" />
            <span>NICO • TECH FLOW & ANALYTICAL CLARITY</span>
          </div>
          <p className="text-xs text-stone-300 font-light max-w-xl">
            Sharp & witty companion. Untangling complex logic and coding blocks with ease.
          </p>
        </div>
        <button
          onClick={() => saveHistory([{ role: "assistant", content: greeting }])}
          className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 hover:border-cyan-400/50 text-stone-300 hover:text-white text-xs font-medium transition-all flex items-center gap-1.5 active:scale-95"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Reset Session
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column Portrait */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center bg-black/50 border border-white/10 rounded-3xl p-6 backdrop-blur-xl shadow-2xl space-y-4">
          <div className="relative w-64 h-84 sm:w-72 sm:h-96 rounded-3xl p-3.5 overflow-hidden border border-cyan-500/20 bg-black/70 shadow-2xl backdrop-blur-2xl flex flex-col items-center justify-between">
            <div className={`absolute inset-0 bg-gradient-to-b ${activeConfig.aura} transition-all duration-700 pointer-events-none`} />
            
            <div className="relative z-20 w-full flex items-center justify-between px-1 text-xs">
              <span className="px-3 py-1 rounded-full bg-black/60 border border-cyan-500/20 text-cyan-200 text-[11px] font-medium">
                {activeConfig.badge}
              </span>
              <span className="text-[10px] text-cyan-400 font-mono">Terminal Active</span>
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
              <span className="font-semibold text-white text-xs">Nico (24)</span>
              <span className="text-[10px] text-cyan-300 font-mono uppercase">{activeConfig.title}</span>
            </div>
          </div>
        </div>

        {/* Right Column Chat */}
        <div className="lg:col-span-7 flex flex-col h-[580px] bg-black/60 border border-white/10 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-2xl">
          <div className="px-5 py-3.5 bg-white/5 border-b border-white/10 flex items-center justify-between">
            <span className="text-xs font-semibold text-white">Terminal Station with Nico</span>
            <span className="text-[10px] text-cyan-300 font-mono uppercase bg-cyan-500/10 px-2.5 py-1 rounded-full border border-cyan-500/20">Dev Mode</span>
          </div>

          <div className="flex-1 p-5 overflow-y-auto space-y-4 scrollbar-thin">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed shadow-lg ${
                  m.role === "user" ? "bg-cyan-950/40 border border-cyan-500/30 text-cyan-100 rounded-tr-xs" : "bg-stone-900/70 border border-white/15 text-stone-200 rounded-tl-xs"
                }`}>
                  {m.content}
                </div>
              </div>
            ))}
            {isThinking && (
              <div className="text-cyan-300/80 text-xs flex items-center gap-2 p-2">
                <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping" /> Debugging logic stack...
              </div>
            )}
            <div ref={scrollRef} />
          </div>

          <div className="p-4 bg-white/5 border-t border-white/10">
            <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-3">
              <input
                type="text"
                placeholder="Paste code snippet or logic puzzle..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 bg-black/60 border border-white/15 rounded-2xl px-4 py-3 text-xs text-white placeholder-stone-400 focus:outline-none focus:border-cyan-400 font-mono"
              />
              <button type="submit" disabled={!input.trim() || isThinking} className="p-3 bg-cyan-400 hover:bg-cyan-300 text-stone-950 font-bold rounded-2xl active:scale-95">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NicoCabin;
