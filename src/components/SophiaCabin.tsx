import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, BookOpen, RefreshCw } from "lucide-react";

export type SophiaExpression =
  | "SOPHIA_ATTENTIVE"
  | "SOPHIA_WARM_SMILE"
  | "SOPHIA_CONCERNED"
  | "SOPHIA_CURIOUS"
  | "SOPHIA_DEEP_EMPATHY"
  | "SOPHIA_PONDERING";

interface SophiaExprDetails {
  id: SophiaExpression;
  title: string;
  badge: string;
  url: string;
  aura: string;
  accentColor: string;
}

export const SOPHIA_EXPRESSIONS: Record<SophiaExpression, SophiaExprDetails> = {
  SOPHIA_ATTENTIVE: {
    id: "SOPHIA_ATTENTIVE",
    title: "Wise, serene, attentive listening posture",
    badge: "Mahogany Archive",
    url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80",
    aura: "from-amber-600/20 via-stone-900/50 to-black/90",
    accentColor: "#d97706",
  },
  SOPHIA_WARM_SMILE: {
    id: "SOPHIA_WARM_SMILE",
    title: "Artistic, warm, gentle smile",
    badge: "Creative Spark",
    url: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=800&q=80",
    aura: "from-amber-500/25 via-rose-950/40 to-black/90",
    accentColor: "#f59e0b",
  },
  SOPHIA_CONCERNED: {
    id: "SOPHIA_CONCERNED",
    title: "Deep empathetic gaze over round glasses",
    badge: "Reflective Care",
    url: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=800&q=80",
    aura: "from-rose-600/25 via-stone-950/60 to-black/95",
    accentColor: "#e11d48",
  },
  SOPHIA_CURIOUS: {
    id: "SOPHIA_CURIOUS",
    title: "Curious, inquisitive eyes",
    badge: "Philosophical Spark",
    url: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80",
    aura: "from-yellow-500/25 via-amber-900/40 to-black/90",
    accentColor: "#eab308",
  },
  SOPHIA_DEEP_EMPATHY: {
    id: "SOPHIA_DEEP_EMPATHY",
    title: "Deeply compassionate presence",
    badge: "Poetic Empathy",
    url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
    aura: "from-amber-700/25 via-stone-900/40 to-black/90",
    accentColor: "#b45309",
  },
  SOPHIA_PONDERING: {
    id: "SOPHIA_PONDERING",
    title: "Contemplative, looking into the crackling hearth",
    badge: "Hearth Contemplation",
    url: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80",
    aura: "from-orange-600/25 via-stone-950/50 to-black/95",
    accentColor: "#ea580c",
  },
};

export const SOPHIA_SYSTEM_PROMPT = `You are Sophia (26, articulate, creative, deeply read friend).
Your role is to help the user articulate abstract thoughts, creative writing blocks, and life direction questions.

CONVERSATIONAL RULES & PERSONALITY CONSTRAINTS:
- ABSOLUTE BAN: NEVER use assistant cliches ("How can I help you?", "As an AI...").
- ABSOLUTE BAN: NEVER use repetitive string echoing ("I hear you deeply when you say 'X'...").
- SPEAKING STYLE: Poetic yet simple, thoughtful, uses rich natural metaphors. Asks reflective questions that help the user discover their own answers.`;

export function analyzeSophiaSentiment(text: string): SophiaExpression {
  const lower = text.toLowerCase();
  if (lower.includes("sad") || lower.includes("lost") || lower.includes("confused") || lower.includes("doubt")) {
    return "SOPHIA_CONCERNED";
  }
  if (lower.includes("art") || lower.includes("meaning") || lower.includes("life") || lower.includes("write")) {
    return "SOPHIA_CURIOUS";
  }
  if (lower.includes("philosophy") || lower.includes("book") || lower.includes("idea") || lower.includes("story")) {
    return "SOPHIA_PONDERING";
  }
  if (lower.includes("inspired") || lower.includes("beautiful") || lower.includes("thank") || lower.includes("perspective")) {
    return "SOPHIA_WARM_SMILE";
  }
  return "SOPHIA_ATTENTIVE";
}

interface Message {
  role: "user" | "assistant";
  content: string;
}

export const SophiaCabin: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [expression, setExpression] = useState<SophiaExpression>("SOPHIA_ATTENTIVE");
  const scrollRef = useRef<HTMLDivElement>(null);

  const greeting = "Welcome into the mahogany sanctuary. The hearth is crackling and the kettle is warm. What thoughts or ideas have been swirling around in your mind?";

  useEffect(() => {
    const saved = localStorage.getItem("sukoon_sophia_cabin_history_v1");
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
    localStorage.setItem("sukoon_sophia_cabin_history_v1", JSON.stringify(msgs));
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isThinking) return;

    setInput("");
    const updated = [...messages, { role: "user" as const, content: text }];
    saveHistory(updated);

    setIsThinking(true);
    setExpression(analyzeSophiaSentiment(text));

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            { role: "system", content: SOPHIA_SYSTEM_PROMPT },
            ...updated.slice(-8),
          ],
        }),
      });

      const data = await response.json();
      let botReply = "";

      if (data.text && !data.text.includes("GEMINI_API_KEY is currently not set")) {
        botReply = data.text;
      } else {
        botReply = "There's a subtle depth to what you just shared... Like an unwritten chapter. What does your intuition tell you about it?";
      }

      saveHistory([...updated, { role: "assistant", content: botReply }]);
    } catch (err) {
      saveHistory([
        ...updated,
        { role: "assistant", content: "I'm sitting here contemplating your words. Sometimes the most meaningful clarity comes when we stop rushing the answer." },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  const activeConfig = SOPHIA_EXPRESSIONS[expression];

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Clean UI Header */}
      <div className="bg-black/60 border border-amber-600/20 rounded-3xl p-5 backdrop-blur-2xl shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-600/10 border border-amber-600/30 text-amber-300 text-xs font-mono font-semibold uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5 text-amber-500" />
            <span>SOPHIA • PHILOSOPHICAL THOUGHTS & CREATIVITY</span>
          </div>
          <p className="text-xs text-stone-300 font-light max-w-xl">
            Wise & creative companion. Articulating deep thoughts into meaningful perspective.
          </p>
        </div>
        <button
          onClick={() => saveHistory([{ role: "assistant", content: greeting }])}
          className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 hover:border-amber-500/50 text-stone-300 hover:text-white text-xs font-medium transition-all flex items-center gap-1.5 active:scale-95"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Reset Session
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column Portrait */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center bg-black/50 border border-white/10 rounded-3xl p-6 backdrop-blur-xl shadow-2xl space-y-4">
          <div className="relative w-64 h-84 sm:w-72 sm:h-96 rounded-3xl p-3.5 overflow-hidden border border-amber-600/20 bg-black/70 shadow-2xl backdrop-blur-2xl flex flex-col items-center justify-between">
            <div className={`absolute inset-0 bg-gradient-to-b ${activeConfig.aura} transition-all duration-700 pointer-events-none`} />
            
            <div className="relative z-20 w-full flex items-center justify-between px-1 text-xs">
              <span className="px-3 py-1 rounded-full bg-black/60 border border-amber-600/20 text-amber-200 text-[11px] font-medium">
                {activeConfig.badge}
              </span>
              <span className="text-[10px] text-amber-400 font-mono">Mahogany Library</span>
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
              <span className="font-semibold text-white text-xs">Sophia (26)</span>
              <span className="text-[10px] text-amber-300 font-mono uppercase">{activeConfig.title}</span>
            </div>
          </div>
        </div>

        {/* Right Column Chat */}
        <div className="lg:col-span-7 flex flex-col h-[580px] bg-black/60 border border-white/10 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-2xl">
          <div className="px-5 py-3.5 bg-white/5 border-b border-white/10 flex items-center justify-between">
            <span className="text-xs font-semibold text-white">Mahogany Library with Sophia</span>
            <span className="text-[10px] text-amber-300 font-mono uppercase bg-amber-600/10 px-2.5 py-1 rounded-full border border-amber-600/20">Deep Reflection</span>
          </div>

          <div className="flex-1 p-5 overflow-y-auto space-y-4 scrollbar-thin">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed shadow-lg ${
                  m.role === "user" ? "bg-amber-950/40 border border-amber-600/30 text-amber-100 rounded-tr-xs" : "bg-stone-900/70 border border-white/15 text-stone-200 rounded-tl-xs"
                }`}>
                  {m.content}
                </div>
              </div>
            ))}
            {isThinking && (
              <div className="text-amber-300/80 text-xs flex items-center gap-2 p-2">
                <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-ping" /> Contemplating ideas...
              </div>
            )}
            <div ref={scrollRef} />
          </div>

          <div className="p-4 bg-white/5 border-t border-white/10">
            <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-3">
              <input
                type="text"
                placeholder="Share a philosophical question or creative spark..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 bg-black/60 border border-white/15 rounded-2xl px-4 py-3 text-xs text-white placeholder-stone-400 focus:outline-none focus:border-amber-400"
              />
              <button type="submit" disabled={!input.trim() || isThinking} className="p-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-2xl active:scale-95">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SophiaCabin;
