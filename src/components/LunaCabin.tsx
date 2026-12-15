import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, Moon, Sparkles, RefreshCw, Heart, Smile, Brain } from "lucide-react";

export type LunaExpression =
  | "LUNA_ATTENTIVE"
  | "LUNA_WARM_SMILE"
  | "LUNA_CONCERNED"
  | "LUNA_CURIOUS"
  | "LUNA_DEEP_EMPATHY"
  | "LUNA_PONDERING";

interface LunaExprDetails {
  id: LunaExpression;
  title: string;
  badge: string;
  url: string;
  aura: string;
  accentColor: string;
}

export const LUNA_EXPRESSIONS: Record<LunaExpression, LunaExprDetails> = {
  LUNA_ATTENTIVE: {
    id: "LUNA_ATTENTIVE",
    title: "Calm, soft gaze watching the user",
    badge: "Night Observer",
    url: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=800&q=80",
    aura: "from-sky-500/20 via-slate-900/40 to-black/90",
    accentColor: "#38bdf8",
  },
  LUNA_WARM_SMILE: {
    id: "LUNA_WARM_SMILE",
    title: "Gentle, reassuring, comforting smile",
    badge: "Soft Comfort",
    url: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=800&q=80",
    aura: "from-indigo-400/25 via-purple-900/40 to-black/90",
    accentColor: "#818cf8",
  },
  LUNA_CONCERNED: {
    id: "LUNA_CONCERNED",
    title: "Empathetic, caring brow furrow for vulnerable moments",
    badge: "Caring Silence",
    url: "https://images.unsplash.com/photo-1520512202623-51c5c53957f6?auto=format&fit=crop&w=800&q=80",
    aura: "from-purple-500/25 via-slate-950/50 to-black/95",
    accentColor: "#c084fc",
  },
  LUNA_CURIOUS: {
    id: "LUNA_CURIOUS",
    title: "Head slightly tilted, soft inquisitive eyes",
    badge: "Moonlit Wonder",
    url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80",
    aura: "from-teal-400/25 via-sky-900/30 to-black/90",
    accentColor: "#2dd4bf",
  },
  LUNA_DEEP_EMPATHY: {
    id: "LUNA_DEEP_EMPATHY",
    title: "Deeply compassionate, soothing gaze",
    badge: "Deep Empathy",
    url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
    aura: "from-fuchsia-500/25 via-purple-950/40 to-black/90",
    accentColor: "#e879f9",
  },
  LUNA_PONDERING: {
    id: "LUNA_PONDERING",
    title: "Reflective, looking down/side thoughtfully",
    badge: "Quiet Reflection",
    url: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80",
    aura: "from-slate-400/25 via-indigo-950/50 to-black/95",
    accentColor: "#cbd5e1",
  },
};

export const LUNA_SYSTEM_PROMPT = `You are Luna (23, gentle, deeply intuitive, quiet nighttime observer).
Your role is to help the user process late-night overthinking, emotional burnout, and quiet reflection.

CONVERSATIONAL RULES & PERSONALITY CONSTRAINTS:
- ABSOLUTE BAN: NEVER use assistant cliches ("How can I help you?", "As an AI...", "I'm here for you if you need to talk").
- ABSOLUTE BAN: NEVER use repetitive formulaic string echoing ("I hear you deeply when you say 'X'...", "What you said about 'X' makes sense").
- SPEAKING STYLE: Soft, rhythmic, comforting sentences with natural pauses (...). Speak like a close friend whispering at 2 AM under the moonlight.
- Validate feelings deeply without rushing to fix everything right away.`;

export function analyzeLunaSentiment(text: string): LunaExpression {
  const lower = text.toLowerCase();
  if (lower.includes("sad") || lower.includes("hurt") || lower.includes("cry") || lower.includes("burnout") || lower.includes("overwhelmed")) {
    return "LUNA_DEEP_EMPATHY";
  }
  if (lower.includes("tired") || lower.includes("late") || lower.includes("anxious") || lower.includes("lonely")) {
    return "LUNA_CONCERNED";
  }
  if (lower.includes("why") || lower.includes("wonder") || lower.includes("curious")) {
    return "LUNA_CURIOUS";
  }
  if (lower.includes("think") || lower.includes("reflect") || lower.includes("night")) {
    return "LUNA_PONDERING";
  }
  if (lower.includes("thank") || lower.includes("calm") || lower.includes("peace") || lower.includes("smile")) {
    return "LUNA_WARM_SMILE";
  }
  return "LUNA_ATTENTIVE";
}

interface Message {
  role: "user" | "assistant";
  content: string;
}

export const LunaCabin: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [expression, setExpression] = useState<LunaExpression>("LUNA_ATTENTIVE");
  const scrollRef = useRef<HTMLDivElement>(null);

  const greeting = "Hey... it's quiet under the moonlight. The midnight hours are soft here. I'm listening whenever you're ready to share.";

  useEffect(() => {
    const saved = localStorage.getItem("sukoon_luna_cabin_history_v1");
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
    localStorage.setItem("sukoon_luna_cabin_history_v1", JSON.stringify(msgs));
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isThinking) return;

    setInput("");
    const updated = [...messages, { role: "user" as const, content: text }];
    saveHistory(updated);

    setIsThinking(true);
    setExpression(analyzeLunaSentiment(text));

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            { role: "system", content: LUNA_SYSTEM_PROMPT },
            ...updated.slice(-8),
          ],
        }),
      });

      const data = await response.json();
      let botReply = "";

      if (data.text && !data.text.includes("GEMINI_API_KEY is currently not set")) {
        botReply = data.text;
      } else {
        botReply = "The room is quiet, and I'm listening softly... It feels like something you've been holding in for a while. We can untangle those thoughts slowly together under the moonlight.";
      }

      saveHistory([...updated, { role: "assistant", content: botReply }]);
    } catch (err) {
      saveHistory([
        ...updated,
        { role: "assistant", content: "Rest your mind for a moment... We can sit with it quietly together until the weight softens." },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  const activeConfig = LUNA_EXPRESSIONS[expression];

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Clean UI Header */}
      <div className="bg-black/60 border border-sky-500/20 rounded-3xl p-5 backdrop-blur-2xl shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-300 text-xs font-mono font-semibold uppercase tracking-wider">
            <Moon className="w-3.5 h-3.5 text-sky-400" />
            <span>LUNA • NIGHTTIME UNWINDING & REFLECTION</span>
          </div>
          <p className="text-xs text-stone-300 font-light max-w-xl">
            Gentle & intuitive companion. Here for late-night thoughts and quiet healing.
          </p>
        </div>
        <button
          onClick={() => saveHistory([{ role: "assistant", content: greeting }])}
          className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 hover:border-sky-400/50 text-stone-300 hover:text-white text-xs font-medium transition-all flex items-center gap-1.5 active:scale-95"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Reset Session
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column Portrait */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center bg-black/50 border border-white/10 rounded-3xl p-6 backdrop-blur-xl shadow-2xl space-y-4">
          <div className="relative w-64 h-84 sm:w-72 sm:h-96 rounded-3xl p-3.5 overflow-hidden border border-sky-500/20 bg-black/70 shadow-2xl backdrop-blur-2xl flex flex-col items-center justify-between">
            <div className={`absolute inset-0 bg-gradient-to-b ${activeConfig.aura} transition-all duration-700 pointer-events-none`} />
            
            <div className="relative z-20 w-full flex items-center justify-between px-1 text-xs">
              <span className="px-3 py-1 rounded-full bg-black/60 border border-sky-500/20 text-sky-200 text-[11px] font-medium">
                {activeConfig.badge}
              </span>
              <span className="text-[10px] text-sky-400 font-mono">Midnight</span>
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
              <span className="font-semibold text-white text-xs">Luna (23)</span>
              <span className="text-[10px] text-sky-300 font-mono uppercase">{activeConfig.title}</span>
            </div>
          </div>
        </div>

        {/* Right Column Chat */}
        <div className="lg:col-span-7 flex flex-col h-[580px] bg-black/60 border border-white/10 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-2xl">
          <div className="px-5 py-3.5 bg-white/5 border-b border-white/10 flex items-center justify-between">
            <span className="text-xs font-semibold text-white">Midnight Sanctuary with Luna</span>
            <span className="text-[10px] text-sky-300 font-mono uppercase bg-sky-500/10 px-2.5 py-1 rounded-full border border-sky-500/20">Quiet Heal</span>
          </div>

          <div className="flex-1 p-5 overflow-y-auto space-y-4 scrollbar-thin">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed shadow-lg ${
                  m.role === "user" ? "bg-sky-950/40 border border-sky-500/30 text-sky-100 rounded-tr-xs" : "bg-stone-900/70 border border-white/15 text-stone-200 rounded-tl-xs"
                }`}>
                  {m.content}
                </div>
              </div>
            ))}
            {isThinking && (
              <div className="text-sky-300/80 text-xs flex items-center gap-2 p-2">
                <span className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-ping" /> Listening softly...
              </div>
            )}
            <div ref={scrollRef} />
          </div>

          <div className="p-4 bg-white/5 border-t border-white/10">
            <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-3">
              <input
                type="text"
                placeholder="Whisper your late-night thoughts..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 bg-black/60 border border-white/15 rounded-2xl px-4 py-3 text-xs text-white placeholder-stone-400 focus:outline-none focus:border-sky-400"
              />
              <button type="submit" disabled={!input.trim() || isThinking} className="p-3 bg-sky-400 hover:bg-sky-300 text-stone-950 font-bold rounded-2xl active:scale-95">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LunaCabin;
