import React, { useState, useEffect } from "react";
import { SoundMixer } from "../types";
import { PRESETS, SoundPreset } from "../data";
import { soundEngine } from "../lib/soundEngine";
import { parseAmbiancePrompt, ParsedCraftResult } from "../lib/nlpAudioParser";
import { Sparkles, Sliders, Volume2, Code, CloudRain, Flame, Coffee, Compass, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import ClassicSanctuaryMixes from "./ClassicSanctuaryMixes";

export interface CustomCraftCard {
  id: string;
  title: string;
  mixer: SoundMixer;
  advice: string;
  prompt: string;
}

export interface AiAmbianceCraftsmanProps {
  currentMixer: SoundMixer;
  onChangeMixer: (newMixer: SoundMixer) => void;
  onApplyPresetPattern?: (pattern: string) => void;
  className?: string;
}

/**
 * AI AMBIANCE CRAFTSMAN - Generative Audio Imagination Engine
 * Features:
 * 1. AI Imagination NLP Engine for 6 acoustic sliders (lofiChords, heavyRain, campfire, cozyCafe, mechanicalKeyboard, whisperingWind)
 * 2. Smart Preset Matching against CLASSIC SANCTUARY MIXES with Champagne Amber aura boundary
 * 3. Dynamic insertion of 3D Glass Pill cards for unique custom crafts (✨ Custom AI Craft: [Parsed Name])
 * 4. 1.2-second Web Audio gain cross-fading & sparkle soundwave processing animation
 */
export default function AiAmbianceCraftsman({
  currentMixer,
  onChangeMixer,
  onApplyPresetPattern,
  className = "",
}: AiAmbianceCraftsmanProps) {
  const [prompt, setPrompt] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeCraftInfo, setActiveCraftInfo] = useState<ParsedCraftResult | null>(null);
  const [customCraftCards, setCustomCraftCards] = useState<CustomCraftCard[]>([]);
  const [activePresetName, setActivePresetName] = useState<string | null>(null);
  const [activeCustomCraftId, setActiveCustomCraftId] = useState<string | null>(null);

  // Check if currentMixer matches any existing preset or custom card on mount or update
  useEffect(() => {
    let matchedName: string | null = null;
    PRESETS.forEach((p) => {
      const isExact =
        p.mixer.beats === currentMixer.beats &&
        p.mixer.rain === currentMixer.rain &&
        p.mixer.fire === currentMixer.fire &&
        p.mixer.coffee === currentMixer.coffee &&
        p.mixer.typing === currentMixer.typing &&
        p.mixer.wind === currentMixer.wind;
      if (isExact) matchedName = p.name;
    });

    if (matchedName) {
      setActivePresetName(matchedName);
      setActiveCustomCraftId(null);
    }
  }, [currentMixer]);

  // Handle NLP & API imagination processing
  const handleProcessImagination = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isProcessing) return;

    setIsProcessing(true);

    // 1. Fast local NLP parsing baseline
    const localResult = parseAmbiancePrompt(prompt);
    let finalMixer: SoundMixer = localResult.mixer;
    let finalTitle: string = localResult.title;
    let finalAdvice: string = localResult.advice;
    let finalMatchedPreset: string | null = localResult.matchedPresetName;

    // 2. Try LLM API Payload in parallel if available
    try {
      const res = await fetch("/api/assistant/preset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moodPrompt: prompt }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.preset) {
          const p = data.preset;
          finalMixer = {
            ...localResult.mixer,
            beats: Math.min(100, Math.max(0, p.beats ?? localResult.mixer.beats)),
            rain: Math.min(100, Math.max(0, p.rain ?? localResult.mixer.rain)),
            fire: Math.min(100, Math.max(0, p.fire ?? localResult.mixer.fire)),
            coffee: Math.min(100, Math.max(0, p.coffee ?? localResult.mixer.coffee)),
            typing: Math.min(100, Math.max(0, p.typing ?? localResult.mixer.typing)),
            wind: Math.min(100, Math.max(0, p.wind ?? localResult.mixer.wind)),
            distantTrain: Math.min(100, Math.max(0, p.distantTrain ?? localResult.mixer.distantTrain ?? 0)),
            oceanWaves: Math.min(100, Math.max(0, p.oceanWaves ?? localResult.mixer.oceanWaves ?? 0)),
            nightCrickets: Math.min(100, Math.max(0, p.nightCrickets ?? localResult.mixer.nightCrickets ?? 0)),
            vintageOldies: Math.min(100, Math.max(0, p.vintageOldies ?? localResult.mixer.vintageOldies ?? 0)),
            deskTyping: Math.min(100, Math.max(0, p.deskTyping ?? localResult.mixer.deskTyping ?? 0)),
            softHumming: Math.min(100, Math.max(0, p.softHumming ?? localResult.mixer.softHumming ?? 0)),
            distantGroupLaughter: Math.min(100, Math.max(0, p.distantGroupLaughter ?? localResult.mixer.distantGroupLaughter ?? 0)),
            cricketsChorus: Math.min(100, Math.max(0, p.cricketsChorus ?? localResult.mixer.cricketsChorus ?? 0)),
            monsoonFrogs: Math.min(100, Math.max(0, p.monsoonFrogs ?? localResult.mixer.monsoonFrogs ?? 0)),
            dawnQuietBirds: Math.min(100, Math.max(0, p.dawnQuietBirds ?? localResult.mixer.dawnQuietBirds ?? 0)),
          };
          if (p.title) finalTitle = p.title;
          if (p.advice) finalAdvice = p.advice;
          if (p.breathingPattern && onApplyPresetPattern) {
            onApplyPresetPattern(p.breathingPattern);
          }
        }
      }
    } catch (err) {
      console.warn("LLM preset API fallback to local NLP engine:", err);
    }

    // Re-check smart preset matching against PRESETS with final mixer weights
    let closestPresetName: string | null = null;
    let minDiff = Infinity;
    PRESETS.forEach((preset) => {
      const diff =
        Math.abs(finalMixer.beats - preset.mixer.beats) +
        Math.abs(finalMixer.rain - preset.mixer.rain) +
        Math.abs(finalMixer.fire - preset.mixer.fire) +
        Math.abs(finalMixer.coffee - preset.mixer.coffee) +
        Math.abs(finalMixer.typing - preset.mixer.typing) +
        Math.abs(finalMixer.wind - preset.mixer.wind);
      if (diff < minDiff) {
        minDiff = diff;
        closestPresetName = preset.name;
      }
    });

    const isSmartMatch = minDiff <= 60 && closestPresetName !== null;

    // 3. Audio Engine 1.2s Real-time Cross-Fade
    soundEngine.crossFadeTo(finalMixer, 1.2);
    onChangeMixer(finalMixer);

    if (isSmartMatch && closestPresetName) {
      setActivePresetName(closestPresetName);
      setActiveCustomCraftId(null);
      setActiveCraftInfo({
        mixer: finalMixer,
        title: closestPresetName,
        advice: `Matched preset "${closestPresetName}" based on acoustic parameters.`,
        matchedPresetName: closestPresetName,
        isCustomCraft: false,
      });
    } else {
      // Unique prompt -> Dynamically insert a temporary 3D Glass Pill card
      const newCustomId = `custom-craft-${Date.now()}`;
      const newCustomCard: CustomCraftCard = {
        id: newCustomId,
        title: finalTitle,
        mixer: finalMixer,
        advice: finalAdvice,
        prompt: prompt,
      };

      setCustomCraftCards((prev) => [newCustomCard, ...prev.slice(0, 2)]);
      setActivePresetName(null);
      setActiveCustomCraftId(newCustomId);
      setActiveCraftInfo({
        mixer: finalMixer,
        title: finalTitle,
        advice: finalAdvice,
        matchedPresetName: null,
        isCustomCraft: true,
      });
    }

    setTimeout(() => {
      setIsProcessing(false);
    }, 400);
  };

  // Select a preset card directly
  const handleSelectPreset = (preset: SoundPreset) => {
    soundEngine.crossFadeTo(preset.mixer, 1.2);
    onChangeMixer(preset.mixer);
    setActivePresetName(preset.name);
    setActiveCustomCraftId(null);
    if (onApplyPresetPattern) {
      onApplyPresetPattern(preset.breathingPattern);
    }
  };

  // Select a custom craft pill card
  const handleSelectCustomCraft = (craft: CustomCraftCard) => {
    soundEngine.crossFadeTo(craft.mixer, 1.2);
    onChangeMixer(craft.mixer);
    setActivePresetName(null);
    setActiveCustomCraftId(craft.id);
  };

  const getPresetIcon = (iconName: string) => {
    switch (iconName) {
      case "Code":
        return <Code className="h-4 w-4 text-cyan-400 shrink-0" />;
      case "CloudRain":
        return <CloudRain className="h-4 w-4 text-blue-400 shrink-0" />;
      case "Flame":
        return <Flame className="h-4 w-4 text-amber-400 shrink-0" />;
      case "Coffee":
        return <Coffee className="h-4 w-4 text-orange-400 shrink-0" />;
      default:
        return <Compass className="h-4 w-4 text-emerald-400 shrink-0" />;
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* AI AMBIANCE CRAFTSMAN INPUT BOX */}
      <div className="bg-gradient-to-b from-[#121422]/90 to-[#0b0c16]/90 border border-white/10 hover:border-amber-400/30 rounded-[28px] p-6 backdrop-blur-2xl shadow-2xl relative overflow-hidden transition-all duration-300">
        {/* Glowing Background Orbs */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header Title */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-gradient-to-br from-amber-400/20 to-purple-500/20 border border-amber-400/30 rounded-xl text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.2)]">
              <Sparkles className="h-4 w-4 text-amber-300 animate-pulse" />
            </div>
            <div>
              <h3 className="font-bold text-xs uppercase tracking-widest text-stone-100 font-sans">
                AI Ambiance Craftsman
              </h3>
              <p className="text-[10px] text-stone-400">Generative Audio Imagination Engine</p>
            </div>
          </div>
          <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-amber-300 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-400/20">
            NLP WEB AUDIO 1.2s FADE
          </span>
        </div>

        {/* Natural Language Prompt Input */}
        <form onSubmit={handleProcessImagination} className="space-y-3">
          <p className="text-xs text-stone-300 leading-relaxed font-sans">
            Describe a mood, scene, memory, or season (e.g. <span className="text-amber-300 font-medium italic">"Late night rainy cafe while coding"</span> or <span className="text-cyan-300 font-medium italic">"A silent wooden hearth in Swiss snow"</span>):
          </p>

          <div className="relative flex items-center">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Enter your audio imagination prompt..."
              className="w-full bg-black/60 border border-white/15 focus:border-amber-400 rounded-2xl px-4 py-3 text-xs text-white placeholder-stone-500 focus:outline-none focus:ring-1 focus:ring-amber-400/50 transition-all pr-12 shadow-inner font-sans"
            />

            {/* Submit Button with Magic Sparkle / Soundwave Animation */}
            <button
              type="submit"
              disabled={isProcessing || !prompt.trim()}
              className="absolute right-2 p-2 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black font-bold rounded-xl transition-all disabled:opacity-30 active:scale-95 shadow-[0_0_15px_rgba(245,158,11,0.4)] cursor-pointer flex items-center justify-center min-w-[36px] min-h-[36px]"
              title="Synthesize Ambiance"
            >
              {isProcessing ? (
                /* Subtle magic sparkle soundwave animation */
                <div className="flex items-center gap-0.5 px-0.5">
                  <motion.span
                    animate={{ height: ["4px", "14px", "4px"] }}
                    transition={{ repeat: Infinity, duration: 0.5, ease: "easeInOut" }}
                    className="w-0.5 bg-black rounded-full inline-block"
                  />
                  <motion.span
                    animate={{ height: ["12px", "4px", "12px"] }}
                    transition={{ repeat: Infinity, duration: 0.5, ease: "easeInOut", delay: 0.15 }}
                    className="w-0.5 bg-black rounded-full inline-block"
                  />
                  <motion.span
                    animate={{ height: ["6px", "16px", "6px"] }}
                    transition={{ repeat: Infinity, duration: 0.5, ease: "easeInOut", delay: 0.3 }}
                    className="w-0.5 bg-black rounded-full inline-block"
                  />
                </div>
              ) : (
                <Sparkles className="h-4 w-4 fill-black" />
              )}
            </button>
          </div>
        </form>

        {/* AI Output Feedback Banner */}
        <AnimatePresence>
          {activeCraftInfo && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-3 p-3 bg-black/40 border border-amber-400/30 rounded-xl text-xs text-stone-200 space-y-1 backdrop-blur-md"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-amber-300 flex items-center gap-1.5 text-xs">
                  <CheckCircle2 className="h-3.5 w-3.5 text-amber-400" />
                  {activeCraftInfo.title}
                </span>
                <span className="text-[10px] font-mono text-cyan-300 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-400/20">
                  Cross-faded 1.2s
                </span>
              </div>
              <p className="text-[11px] text-stone-300 italic leading-relaxed">
                "{activeCraftInfo.advice}"
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* DYNAMIC CUSTOM AI CRAFT 3D GLASS PILL CARDS (IF UNIQUE) */}
      <AnimatePresence>
        {customCraftCards.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-2"
          >
            <span className="text-[11px] font-bold text-amber-300 uppercase tracking-widest flex items-center gap-1.5 font-sans">
              <Sparkles className="h-3.5 w-3.5 text-amber-300 animate-spin" /> Custom AI Generated Crafts
            </span>

            <div className="grid grid-cols-1 gap-3">
              {customCraftCards.map((craft) => {
                const isActive = activeCustomCraftId === craft.id;
                return (
                  <motion.button
                    key={craft.id}
                    onClick={() => handleSelectCustomCraft(craft)}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className={`relative p-4 rounded-2xl text-left transition-all duration-300 cursor-pointer overflow-hidden backdrop-blur-2xl ${
                      isActive
                        ? "border-2 border-amber-400 shadow-[0_0_25px_rgba(245,158,11,0.55)] bg-amber-500/15 ring-2 ring-amber-400/60"
                        : "bg-gradient-to-r from-amber-500/10 via-purple-500/10 to-cyan-500/10 border border-white/10 hover:border-amber-400/40"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-xs text-white tracking-wide flex items-center gap-2 font-sans">
                        <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                        ✨ Custom AI Craft: {craft.title}
                      </span>
                      {isActive && (
                        <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-amber-300 bg-amber-400/20 px-2 py-0.5 rounded-full border border-amber-400/40">
                          Active Aura
                        </span>
                      )}
                    </div>

                    {/* Acoustic Weight Pill Tags */}
                    <div className="flex items-center gap-1.5 flex-wrap text-[10px] font-mono text-stone-300">
                      <span className="bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded-md text-purple-300">
                        Lofi: {craft.mixer.beats}%
                      </span>
                      <span className="bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded-md text-cyan-300">
                        Rain: {craft.mixer.rain}%
                      </span>
                      <span className="bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-md text-amber-300">
                        Fire: {craft.mixer.fire}%
                      </span>
                      <span className="bg-orange-500/10 border border-orange-500/20 px-2 py-0.5 rounded-md text-orange-300">
                        Cafe: {craft.mixer.coffee}%
                      </span>
                      <span className="bg-pink-500/10 border border-pink-500/20 px-2 py-0.5 rounded-md text-pink-300">
                        Keys: {craft.mixer.typing}%
                      </span>
                      <span className="bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md text-emerald-300">
                        Wind: {craft.mixer.wind}%
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CLASSIC SANCTUARY MIXES SELECTION GRID WITH CHAMPAGNE AMBER AURA BOUNDARY */}
      <ClassicSanctuaryMixes
        currentMixer={currentMixer}
        onChangeMixer={onChangeMixer}
        onApplyPresetPattern={(pattern) => {
          if (onApplyPresetPattern) onApplyPresetPattern(pattern);
        }}
      />
    </div>
  );
}
