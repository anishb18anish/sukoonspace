import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  Send,
  BookOpen,
  Leaf,
  Droplets,
  Sun,
  Moon,
  Clock,
  Compass,
  Smile,
  ShieldCheck,
  ChevronRight,
  Flame,
  Award,
} from "lucide-react";
import {
  BotanicalPlant,
  BOTANICAL_PLANTS,
  STORYTELLERS,
  StorytellerPersona,
  StoryMessage,
  SEASONAL_CONCEPTS,
  SeasonalConcept,
} from "../data/botanicalStreams";
import { soundEngine } from "../lib/soundEngine";
import { addPoints } from "../lib/activityTracker";

interface BotanicalStorytellerChatProps {
  activePlant: BotanicalPlant;
  onSelectPlant: (plant: BotanicalPlant) => void;
  activeSeason: SeasonalConcept;
  onSelectSeason: (season: SeasonalConcept) => void;
  waterCount?: number;
  recentWhisper?: string;
}

export default function BotanicalStorytellerChat({
  activePlant,
  onSelectPlant,
  activeSeason,
  onSelectSeason,
  waterCount = 0,
  recentWhisper = "",
}: BotanicalStorytellerChatProps) {
  const [messages, setMessages] = useState<StoryMessage[]>([]);
  const [userInput, setUserInput] = useState("");
  const [activeStoryteller, setActiveStoryteller] = useState<StorytellerPersona>(STORYTELLERS[0]);
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Initialize with initial captivating narrative for the starting plant & season
  useEffect(() => {
    const initialStory: StoryMessage = {
      id: "initial-story-1",
      personaId: "flora",
      personaName: "Flora 🌿",
      avatar: "🌿",
      color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
      plantId: activePlant.id,
      seasonTag: activeSeason.name,
      storyTitle: `${activePlant.name} • ${activePlant.folkloreTitle}`,
      narrativeText: `${activePlant.narrativeStory}\n\n"${activePlant.wisdomInsight}"`,
      timestamp: "Just now",
      isAiStory: true,
      visualConcept: "growth",
    };

    setMessages([initialStory]);
  }, []);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Storyteller reacts when user clicks on a plant
  const handlePlantClick = (plant: BotanicalPlant) => {
    soundEngine.playMechanicalClick("crisp");
    onSelectPlant(plant);

    const narrator = STORYTELLERS[Math.floor(Math.random() * STORYTELLERS.length)];
    const plantStoryMsg: StoryMessage = {
      id: `story-plant-${plant.id}-${Date.now()}`,
      personaId: narrator.id,
      personaName: narrator.name,
      avatar: narrator.avatar,
      color: narrator.color,
      plantId: plant.id,
      seasonTag: activeSeason.name,
      storyTitle: `${plant.name}: ${plant.folkloreTitle}`,
      narrativeText: `Behold the ${plant.name} (${plant.scientificName}). Originating in the ${plant.origin}, this botanical marvel teaches us the virtue of ${plant.element}.\n\n${plant.narrativeStory}\n\nWisdom to carry: "${plant.wisdomInsight}"`,
      timestamp: "Just now",
      isAiStory: true,
      visualConcept: "growth",
    };

    setIsTyping(true);
    setTimeout(() => {
      setMessages((prev) => [...prev, plantStoryMsg]);
      setIsTyping(false);
    }, 450);
  };

  // Storyteller reacts when user clicks on a seasonal concept
  const handleSeasonClick = (season: SeasonalConcept) => {
    soundEngine.playMechanicalClick("soft");
    onSelectSeason(season);

    const narrator = STORYTELLERS[Math.floor(Math.random() * STORYTELLERS.length)];
    const seasonMsg: StoryMessage = {
      id: `story-season-${season.id}-${Date.now()}`,
      personaId: narrator.id,
      personaName: narrator.name,
      avatar: narrator.avatar,
      color: narrator.color,
      plantId: activePlant.id,
      seasonTag: season.name,
      storyTitle: `${season.icon} ${season.name} Transition: ${activePlant.name}`,
      narrativeText: `As the atmosphere shifts into ${season.name} (${season.subtitle}), the ${activePlant.name} harmonizes its cellular respiration.\n\n${season.narrativePrompt}\n\nNotice how the plant doesn't rush through the seasons; it honors each cycle as vital preparation for full flowering.`,
      timestamp: "Just now",
      isAiStory: true,
      visualConcept: season.weatherEffect as any,
    };

    setIsTyping(true);
    setTimeout(() => {
      setMessages((prev) => [...prev, seasonMsg]);
      setIsTyping(false);
    }, 400);
  };

  // React to recent whisper
  useEffect(() => {
    if (!recentWhisper) return;

    const narrator = STORYTELLERS[0]; // Flora
    const whisperReaction: StoryMessage = {
      id: `whisper-reply-${Date.now()}`,
      personaId: narrator.id,
      personaName: narrator.name,
      avatar: narrator.avatar,
      color: narrator.color,
      plantId: activePlant.id,
      storyTitle: `Botanical Absorption of Intention`,
      narrativeText: `The ${activePlant.name} absorbs your thought: "${recentWhisper}". Like morning dew entering thirsty stomata, mindful words nurture the plant's quiet resilience.`,
      timestamp: "Just now",
      isAiStory: true,
      visualConcept: "growth",
    };

    setMessages((prev) => [...prev, whisperReaction]);
  }, [recentWhisper]);

  // Freeform user question / reflection
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim()) return;

    soundEngine.playMechanicalClick("crisp");
    const userText = userInput.trim();
    setUserInput("");

    const userMsg: StoryMessage = {
      id: `user-${Date.now()}`,
      personaId: "user",
      personaName: "You (Operator)",
      avatar: "👤",
      color: "text-amber-300 bg-amber-500/10 border-amber-500/20",
      narrativeText: userText,
      timestamp: "Just now",
      isAiStory: false,
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    // AI Storyteller bespoke response
    setTimeout(() => {
      const narrator = activeStoryteller;
      let reply = "";

      if (userText.toLowerCase().includes("origin") || userText.toLowerCase().includes("where")) {
        reply = `The ${activePlant.name} traces its lineage back to the ${activePlant.origin}. There, it learned to endure extreme shifts in mist and shade, cultivating its reputation as '${activePlant.folkloreTitle}'.`;
      } else if (userText.toLowerCase().includes("water") || userText.toLowerCase().includes("rain")) {
        reply = `Water carries mineral memory. When rain falls in the greenhouse, the ${activePlant.name} expands its root fibers, converting somatic moisture directly into steady vertical strength.`;
      } else if (userText.toLowerCase().includes("season") || userText.toLowerCase().includes("winter")) {
        reply = `During ${activeSeason.name}, the plant slows its outward expansion. Nature teaches that periods of quiet conservation are just as vital as seasons of visible blooming.`;
      } else {
        reply = `A profound reflection, friend. In the presence of ${activePlant.name}, every breath we synchronize feeds the greenhouse canopy with gentle carbon, and in return, it breathes pure tranquility back to us.`;
      }

      const replyMsg: StoryMessage = {
        id: `reply-${Date.now()}`,
        personaId: narrator.id,
        personaName: narrator.name,
        avatar: narrator.avatar,
        color: narrator.color,
        plantId: activePlant.id,
        storyTitle: `Wisdom from ${narrator.name}`,
        narrativeText: reply,
        timestamp: "Just now",
        isAiStory: true,
      };

      setMessages((prev) => [...prev, replyMsg]);
      setIsTyping(false);
      addPoints(10);
    }, 900);
  };

  return (
    <div className="w-full h-full rounded-3xl bg-[#080a10]/95 border border-white/10 backdrop-blur-3xl p-4 sm:p-5 shadow-2xl flex flex-col justify-between space-y-4">
      
      {/* ========================================================================= */}
      {/* 1. TOP BOTANICAL PLANTS & SEASONAL SCENARIOS SELECTOR                      */}
      {/* ========================================================================= */}
      <div className="space-y-3 border-b border-white/10 pb-3">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-white font-mono">
              AI Botanical Storytellers
            </h3>
          </div>
          <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
            Interactive Lore
          </span>
        </div>

        {/* 4 Clickable Plant Lore Badges */}
        <div className="space-y-1">
          <div className="text-[9px] font-mono uppercase tracking-wider text-stone-400 flex items-center justify-between">
            <span>Select Plant Lore</span>
            <span className="text-emerald-400">Click to narrate</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {BOTANICAL_PLANTS.map((p) => {
              const isSelected = activePlant.id === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => handlePlantClick(p)}
                  className={`p-2 rounded-xl border text-left transition-all cursor-pointer truncate flex items-center gap-2 ${
                    isSelected
                      ? "bg-emerald-500/20 border-emerald-400/60 shadow-[0_0_15px_rgba(52,211,153,0.2)] text-white"
                      : "bg-white/[0.02] border-white/5 hover:border-white/20 text-stone-300"
                  }`}
                >
                  <span className="text-sm">🌱</span>
                  <div className="truncate">
                    <div className="text-xs font-semibold truncate leading-tight">{p.name}</div>
                    <div className="text-[8px] font-mono text-stone-400 truncate">{p.element}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4 Clickable Seasonal Visual Concepts */}
        <div className="space-y-1">
          <div className="text-[9px] font-mono uppercase tracking-wider text-stone-400">
            Seasonal Visual Concepts
          </div>
          <div className="grid grid-cols-4 gap-1">
            {SEASONAL_CONCEPTS.map((s) => {
              const isSelected = activeSeason.id === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => handleSeasonClick(s)}
                  className={`py-1.5 px-2 rounded-xl border text-center transition-all cursor-pointer ${
                    isSelected
                      ? "bg-cyan-500/20 border-cyan-400 text-cyan-300 font-bold shadow-sm"
                      : "bg-white/[0.02] border-white/5 hover:bg-white/5 text-stone-400 hover:text-white"
                  }`}
                  title={s.subtitle}
                >
                  <span className="text-xs block">{s.icon}</span>
                  <span className="text-[8px] font-mono block truncate">{s.name.split(" ")[0]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. CHAT & STORYTELLING FEED                                               */}
      {/* ========================================================================= */}
      <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 max-h-[340px] sm:max-h-[380px]">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`p-3.5 rounded-2xl border transition-all ${
              msg.isAiStory
                ? "bg-white/[0.02] border-white/10 hover:border-emerald-400/30"
                : "bg-amber-500/[0.05] border-amber-400/20 ml-6"
            }`}
          >
            {/* Header: Narrator Name & Avatar */}
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <span className="text-sm">{msg.avatar}</span>
                <span className="text-xs font-bold text-white tracking-wide">
                  {msg.personaName}
                </span>
                {msg.seasonTag && (
                  <span className="text-[8px] font-mono px-1.5 py-0.5 rounded-full bg-white/5 text-stone-400">
                    {msg.seasonTag}
                  </span>
                )}
              </div>
              <span className="text-[9px] font-mono text-stone-500">{msg.timestamp}</span>
            </div>

            {/* Story Title Badge */}
            {msg.storyTitle && (
              <div className="text-[10px] font-mono uppercase tracking-widest text-emerald-300 font-bold mb-1 flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-emerald-400" />
                {msg.storyTitle}
              </div>
            )}

            {/* Narrative Story Content */}
            <p className="text-xs text-stone-200 leading-relaxed font-sans whitespace-pre-line">
              {msg.narrativeText}
            </p>
          </div>
        ))}

        {isTyping && (
          <div className="p-3 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center gap-2 text-stone-400 text-xs font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>Storyteller is weaving the plant lore...</span>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* ========================================================================= */}
      {/* 3. QUICK CHIPS & FREEFORM CHAT INPUT                                      */}
      {/* ========================================================================= */}
      <div className="space-y-2 border-t border-white/10 pt-3">
        {/* Quick Mindful Prompt Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[9px] font-mono scrollbar-none">
          {[
            "Tell me about its origin",
            "How does rain heal roots?",
            "What is wabi-sabi in plants?",
          ].map((chip, i) => (
            <button
              key={i}
              onClick={() => {
                setUserInput(chip);
              }}
              className="px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 text-stone-300 hover:text-white border border-white/10 whitespace-nowrap cursor-pointer transition-colors"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="Ask Flora, Jasper, or Hana about plant wisdom..."
            className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder-stone-500 focus:outline-none focus:border-emerald-400/50 font-mono"
          />
          <button
            type="submit"
            className="p-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold transition-all cursor-pointer shadow-md"
            title="Send reflection"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
