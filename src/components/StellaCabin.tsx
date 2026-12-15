import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, Sparkles, Flame, RefreshCw, Heart, Coffee, Shield } from "lucide-react";
import StellaPortraitFrame from "./StellaPortraitFrame";
import {
  StellaExpression,
  analyzeStellaSentiment,
  generateStellaOrganicFallback,
  STELLA_SYSTEM_PROMPT,
} from "./StellaPersonaEngine";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp?: Date;
}

export const StellaCabin: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [expression, setExpression] = useState<StellaExpression>("STELLA_ATTENTIVE");
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initial greeting
  const defaultGreeting = "Hey... welcome into the cabin. Take a seat across from me by the hearth, rest your shoulders, and tell me what's on your mind today.";

  useEffect(() => {
    const saved = localStorage.getItem("sukoon_stella_cabin_history_v3");
    if (saved) {
      try {
        setMessages(JSON.parse(saved));
      } catch (e) {
        setMessages([{ role: "assistant", content: defaultGreeting }]);
      }
    } else {
      setMessages([{ role: "assistant", content: defaultGreeting }]);
    }
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking]);

  const saveHistory = (newMsgs: Message[]) => {
    setMessages(newMsgs);
    localStorage.setItem("sukoon_stella_cabin_history_v3", JSON.stringify(newMsgs));
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isThinking) return;

    setInput("");
    const userMsg: Message = { role: "user", content: text, timestamp: new Date() };
    const updated = [...messages, userMsg];
    saveHistory(updated);

    // Analyze sentiment immediately
    setIsThinking(true);
    const syncResult = analyzeStellaSentiment(text);
    setExpression(syncResult.primaryExpression);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            { role: "system", content: STELLA_SYSTEM_PROMPT },
            ...updated.slice(-8).map((m) => ({ role: m.role, content: m.content })),
          ],
        }),
      });

      const data = await response.json();
      let botReply = "";

      if (data.text && !data.text.includes("GEMINI_API_KEY is currently not set")) {
        botReply = data.text;
      } else {
        botReply = generateStellaOrganicFallback(text);
      }

      const assistantMsg: Message = { role: "assistant", content: botReply, timestamp: new Date() };
      const finalMsgs = [...updated, assistantMsg];
      saveHistory(finalMsgs);

      // Post-response sentiment sync
      const postSync = analyzeStellaSentiment(text, botReply);
      setExpression(postSync.secondaryTransition || postSync.primaryExpression);
    } catch (err) {
      console.warn("API Error, using grounded organic fallback:", err);
      const botReply = generateStellaOrganicFallback(text);
      const assistantMsg: Message = { role: "assistant", content: botReply, timestamp: new Date() };
      saveHistory([...updated, assistantMsg]);
      setExpression("STELLA_WARM_SMILE");
    } finally {
      setIsThinking(false);
    }
  };

  const handleClearHistory = () => {
    saveHistory([{ role: "assistant", content: defaultGreeting }]);
    setExpression("STELLA_ATTENTIVE");
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      
      {/* Sleek, Minimalist, Organic Header */}
      <div className="bg-black/60 border border-amber-500/20 rounded-3xl p-5 backdrop-blur-2xl shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>STELLA • DEEP FOCUS & CLARITY</span>
          </div>
          <p className="text-xs text-stone-300 font-light max-w-xl">
            Perceptive & grounded friend. Unraveling complex worries into quiet clarity.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleClearHistory}
            className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 hover:border-amber-400/50 text-stone-300 hover:text-white text-xs font-medium transition-all flex items-center gap-1.5 active:scale-95"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Session</span>
          </button>
        </div>
      </div>

      {/* Main Cabin Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Realistic Portrait Frame */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center bg-black/50 border border-white/10 rounded-3xl p-6 backdrop-blur-xl shadow-2xl space-y-4">
          <StellaPortraitFrame
            expression={expression}
            isThinking={isThinking}
            isSpeaking={false}
          />

          <div className="w-full bg-white/5 border border-white/10 rounded-2xl p-3.5 text-center space-y-1">
            <div className="flex items-center justify-center gap-2 text-xs font-medium text-amber-200">
              <Flame className="w-4 h-4 text-amber-400 animate-pulse" />
              <span>Hearth Atmosphere Active</span>
            </div>
            <p className="text-[11px] text-stone-400 font-light">
              Zero bot language • Organic friend solidarity
            </p>
          </div>
        </div>

        {/* Right Column: Conversational Chat Interface */}
        <div className="lg:col-span-7 flex flex-col h-[580px] bg-black/60 border border-white/10 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-2xl">
          
          {/* Chat Header */}
          <div className="px-5 py-3.5 bg-white/5 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-semibold text-white tracking-wide">
                Sitting across the wooden table with Stella
              </span>
            </div>
            <span className="text-[10px] text-amber-300 font-mono uppercase bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
              Deep Solace
            </span>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 p-5 overflow-y-auto space-y-4 scrollbar-thin">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed shadow-lg ${
                    msg.role === "user"
                      ? "bg-amber-950/40 border border-amber-500/30 text-amber-100 rounded-tr-xs"
                      : "bg-stone-900/70 border border-white/15 text-stone-200 rounded-tl-xs"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))}

            {isThinking && (
              <div className="flex justify-start">
                <div className="bg-stone-900/60 border border-white/10 text-amber-200/80 rounded-2xl p-3 text-xs flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-ping" />
                  <span>Stella is reflecting softly...</span>
                </div>
              </div>
            )}
            <div ref={scrollRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white/5 border-t border-white/10 space-y-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-3"
            >
              <input
                type="text"
                placeholder="Share what's swirling in your mind..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 bg-black/60 border border-white/15 rounded-2xl px-4 py-3 text-xs text-white placeholder-stone-400 focus:outline-none focus:border-amber-400/80 transition-colors"
              />
              <button
                type="submit"
                disabled={!input.trim() || isThinking}
                className="p-3 bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-stone-950 font-bold rounded-2xl transition-all active:scale-95 shrink-0 shadow-lg"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

        </div>

      </div>

    </div>
  );
};

export default StellaCabin;
