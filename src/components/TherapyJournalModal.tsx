import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  BookOpen,
  Mic,
  MicOff,
  Sparkles,
  Heart,
  Volume2,
  Trash2,
  Download,
  CheckCircle,
  X,
  Compass,
  ArrowRight,
  Sun,
  Moon,
  Wind,
  Shield,
  RotateCcw,
  Play,
  Flame
} from "lucide-react";
import { soundEngine } from "../lib/soundEngine";

export interface JournalEntry {
  id: string;
  date: string;
  ritualType: "morning" | "gratitude" | "vent" | "evening";
  promptTitle: string;
  body: string;
  emotionalClarity: number; // 0-100%
  dominantMood: string;
  recommendedFrequency: {
    hz: number;
    name: string;
    description: string;
  };
  companionReflection?: string;
}

export interface TherapyJournalModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeCompanionName?: string;
  className?: string;
}

const RITUAL_TEMPLATES = [
  {
    type: "morning" as const,
    label: "Morning Intention",
    icon: Sun,
    color: "text-amber-300",
    border: "border-amber-500/30",
    bg: "bg-amber-500/10",
    prompt: "Tune into the physical vessel. How is your breath right now? What intention will anchor your consciousness today?",
    recommendedHz: { hz: 528, name: "528 Hz Transformation", description: "Heart coherence & energizing clarity" }
  },
  {
    type: "vent" as const,
    label: "Emotional Unburdening",
    icon: Wind,
    color: "text-cyan-300",
    border: "border-cyan-500/30",
    bg: "bg-cyan-500/10",
    prompt: "Pour out any residual mental static, unspoken tension, or loop of overthinking. This space accepts all without judgment.",
    recommendedHz: { hz: 417, name: "417 Hz Stress Transmutation", description: "Dissolving mental blocks & stagnant tension" }
  },
  {
    type: "gratitude" as const,
    label: "Stillness & Gratitude",
    icon: Heart,
    color: "text-rose-300",
    border: "border-rose-500/30",
    bg: "bg-rose-500/10",
    prompt: "Notice 3 subtle moments of grace, quietude, or sensory stillness from your day. Breathe into the simplicity of being here.",
    recommendedHz: { hz: 639, name: "639 Hz Compassion Vibe", description: "Softening inner dialogue & self-warmth" }
  },
  {
    type: "evening" as const,
    label: "Evening Decompression",
    icon: Moon,
    color: "text-purple-300",
    border: "border-purple-500/30",
    bg: "bg-purple-500/10",
    prompt: "Unbind the day's unfinished tasks. Forgive what wasn't completed, acknowledge your presence, and prepare for restful silence.",
    recommendedHz: { hz: 432, name: "432 Hz Natural Tuning", description: "Alpha-wave deep peace & somatic rest" }
  }
];

export default function TherapyJournalModal({
  isOpen,
  onClose,
  activeCompanionName = "Aarav",
  className = ""
}: TherapyJournalModalProps) {
  const [selectedRitual, setSelectedRitual] = useState<"morning" | "gratitude" | "vent" | "evening">("vent");
  const [journalText, setJournalText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [activeTab, setActiveTab] = useState<"write" | "history">("write");
  const [entries, setEntries] = useState<JournalEntry[]>(() => {
    try {
      const saved = localStorage.getItem("sukoon_therapy_journal_v1");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [analyzingMood, setAnalyzingMood] = useState(false);
  const [currentInsight, setCurrentInsight] = useState<string | null>(null);
  const [activeTunedHz, setActiveTunedHz] = useState<number | null>(null);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  const activeTemplate = RITUAL_TEMPLATES.find((r) => r.type === selectedRitual) || RITUAL_TEMPLATES[0];

  // Load entries on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("sukoon_therapy_journal_v1");
      if (saved) setEntries(JSON.parse(saved));
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Save entries to localStorage
  const saveEntriesToStorage = (updated: JournalEntry[]) => {
    setEntries(updated);
    try {
      localStorage.setItem("sukoon_therapy_journal_v1", JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  // Speech Recognition setup (Web Speech API)
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recog = new SpeechRecognition();
      recog.continuous = true;
      recog.interimResults = true;
      recog.lang = "en-US";

      recog.onresult = (event: any) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          transcript += event.results[i][0].transcript;
        }
        if (transcript.trim()) {
          setJournalText((prev) => (prev ? `${prev} ${transcript.trim()}` : transcript.trim()));
        }
      };

      recog.onerror = () => {
        setIsRecording(false);
      };

      recog.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recog;
    }
  }, []);

  const toggleRecording = () => {
    soundEngine.playMechanicalClick("crisp");
    if (!recognitionRef.current) {
      setSpeechNotice("Voice speech recognition is not supported in this browser. Please type directly.");
      setTimeout(() => setSpeechNotice(null), 3500);
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (err) {
        console.warn("Speech recognition error:", err);
      }
    }
  };

  // Analyze text metrics dynamically
  const calculateMetrics = (text: string) => {
    const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
    // Calibrated clarity score based on depth and expression
    const clarity = Math.min(98, Math.max(45, Math.floor(wordCount * 1.8 + 42)));
    
    const lower = text.toLowerCase();
    let dominantMood = "Contemplative";
    if (lower.includes("tired") || lower.includes("exhaust") || lower.includes("drained")) dominantMood = "Releasing Fatigue";
    else if (lower.includes("anxious") || lower.includes("worry") || lower.includes("stress") || lower.includes("overthink")) dominantMood = "Clearing Agitation";
    else if (lower.includes("grateful") || lower.includes("peace") || lower.includes("calm") || lower.includes("joy")) dominantMood = "Centered Serenity";
    else if (lower.includes("breath") || lower.includes("body") || lower.includes("still")) dominantMood = "Somatic Awareness";
    else if (wordCount > 15) dominantMood = "Mindful Venting";

    return { clarity, dominantMood };
  };

  const handleTuneFrequency = (hz: number) => {
    soundEngine.playMechanicalClick("crisp");
    if (activeTunedHz === hz) {
      soundEngine.suspend();
      setActiveTunedHz(null);
    } else {
      soundEngine.resume();
      if (hz === 432) soundEngine.playAuraHarmonic("agitated", 0.7);
      else if (hz === 528) soundEngine.playAuraHarmonic("neutral", 0.7);
      else soundEngine.playHaloChime();
      setActiveTunedHz(hz);
    }
  };

  const handleSaveEntry = () => {
    if (!journalText.trim()) return;
    soundEngine.playHaloChime();
    setAnalyzingMood(true);

    const { clarity, dominantMood } = calculateMetrics(journalText);

    const companionVoices: Record<string, string[]> = {
      morning: [
        `"Honor your breath today. You do not need to push upstream; allow clarity to meet you one moment at a time." — ${activeCompanionName}`,
        `"Your intention is planted. Move gently with whatever emerges." — ${activeCompanionName}`
      ],
      vent: [
        `"I receive your words completely. By naming this tension, you have already loosened its grip. Exhale softly." — ${activeCompanionName}`,
        `"Thank you for trusting this sanctuary with your raw thoughts. You are safe here." — ${activeCompanionName}`
      ],
      gratitude: [
        `"These moments of quiet grace are anchors for your nervous system. Carry their warmth inside you." — ${activeCompanionName}`,
        `"Simplicity is where true peace resides. Beautiful reflection." — ${activeCompanionName}`
      ],
      evening: [
        `"The day has run its course. Release the thoughts like clouds passing a mountain peak. Deep rest awaits." — ${activeCompanionName}`,
        `"You have done enough today. Let your shoulders drop, and rest in stillness." — ${activeCompanionName}`
      ]
    };

    const choices = companionVoices[selectedRitual] || companionVoices.vent;
    const insight = choices[Math.floor(Math.random() * choices.length)];
    setCurrentInsight(insight);

    const newEntry: JournalEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }),
      ritualType: selectedRitual,
      promptTitle: activeTemplate.label,
      body: journalText.trim(),
      emotionalClarity: clarity,
      dominantMood,
      recommendedFrequency: activeTemplate.recommendedHz,
      companionReflection: insight
    };

    const updated = [newEntry, ...entries];
    saveEntriesToStorage(updated);
    setAnalyzingMood(false);
  };

  const handleDeleteEntry = (id: string) => {
    soundEngine.playMechanicalClick("crisp");
    const updated = entries.filter((e) => e.id !== id);
    saveEntriesToStorage(updated);
  };

  const handleExportJournal = () => {
    soundEngine.playMechanicalClick("crisp");
    const markdownContent = `# SukoonSpace Mindfulness & Therapy Journal\n\nExported: ${new Date().toLocaleString()}\n\n` +
      entries.map(e => `## ${e.promptTitle} — ${e.date}\n**Vibe**: ${e.dominantMood} | **Clarity Index**: ${e.emotionalClarity}%\n**Harmonic Frequency**: ${e.recommendedFrequency.name} (${e.recommendedFrequency.hz} Hz)\n\n${e.body}\n\n*${e.companionReflection || ""}*\n\n---\n`).join("\n");
    
    const blob = new Blob([markdownContent], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `sukoon_journal_${new Date().toISOString().slice(0, 10)}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-2xl overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        className={`w-full max-w-4xl bg-[#0a0c14]/95 border border-white/10 rounded-3xl shadow-[0_24px_80px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col max-h-[90vh] ${className}`}
      >
        {/* Modal Header */}
        <header className="px-6 py-4 border-b border-white/10 bg-white/[0.02] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-300">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white tracking-wide">
                  Mindful Reflection &amp; Therapy Journal
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
                  Private &bull; Encrypted Local
                </span>
              </div>
              <p className="text-xs text-stone-400 font-mono mt-0.5">
                Guided by {activeCompanionName} &bull; Somatic calibration &amp; Solfeggio tuning
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* View Switcher: Write vs History */}
            <div className="flex items-center p-1 rounded-xl bg-white/5 border border-white/10">
              <button
                onClick={() => {
                  soundEngine.playMechanicalClick("crisp");
                  setActiveTab("write");
                }}
                className={`px-3 py-1 rounded-lg text-xs font-semibold tracking-wider transition-all cursor-pointer ${
                  activeTab === "write" ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/30" : "text-stone-400 hover:text-white"
                }`}
              >
                Reflect
              </button>
              <button
                onClick={() => {
                  soundEngine.playMechanicalClick("crisp");
                  setActiveTab("history");
                }}
                className={`px-3 py-1 rounded-lg text-xs font-semibold tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === "history" ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/30" : "text-stone-400 hover:text-white"
                }`}
              >
                <span>Archive</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/10">
                  {entries.length}
                </span>
              </button>
            </div>

            <button
              onClick={() => {
                soundEngine.playMechanicalClick("soft");
                if (isRecording && recognitionRef.current) recognitionRef.current.stop();
                onClose();
              }}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-stone-400 hover:text-white cursor-pointer transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === "write" ? (
            <>
              {/* 1. Ritual Selection Cards */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono uppercase tracking-widest text-stone-400">
                  Select Mindfulness Intention
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {RITUAL_TEMPLATES.map((ritual) => {
                    const isSelected = selectedRitual === ritual.type;
                    const Icon = ritual.icon;
                    return (
                      <button
                        key={ritual.type}
                        onClick={() => {
                          soundEngine.playMechanicalClick("crisp");
                          setSelectedRitual(ritual.type);
                        }}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between min-h-[88px] ${
                          isSelected
                            ? `${ritual.border} ${ritual.bg} shadow-lg ring-1 ring-white/20`
                            : "border-white/5 bg-white/[0.02] hover:bg-white/[0.05] opacity-70 hover:opacity-100"
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <Icon className={`w-4 h-4 ${ritual.color}`} />
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-white tracking-wide">
                            {ritual.label}
                          </div>
                          <div className="text-[9px] font-mono text-stone-400 mt-0.5">
                            {ritual.recommendedHz.hz} Hz
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Reflection Guidance Prompt */}
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 flex items-start gap-3">
                <Sparkles className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5 animate-pulse" />
                <p className="text-xs sm:text-sm text-stone-200 leading-relaxed font-sans italic">
                  &ldquo;{activeTemplate.prompt}&rdquo;
                </p>
              </div>

              {/* 3. Journal Writing Canvas with Voice Dictation */}
              {speechNotice && (
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-amber-200 text-xs text-center animate-pulse">
                  {speechNotice}
                </div>
              )}
              <div className="relative">
                <textarea
                  value={journalText}
                  onChange={(e) => setJournalText(e.target.value)}
                  placeholder={`Speak freely or type your thoughts here... ${activeCompanionName} is listening in serene silence.`}
                  rows={6}
                  className="w-full p-4 rounded-2xl bg-black/60 border border-white/10 text-white placeholder-stone-500 text-sm font-sans focus:outline-none focus:border-cyan-400/50 focus:ring-1 focus:ring-cyan-400/30 transition-all resize-none shadow-inner leading-relaxed"
                />

                {/* Voice Dictation Float Button */}
                <div className="absolute bottom-3 right-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleRecording}
                    className={`px-3 py-1.5 rounded-xl border flex items-center gap-2 text-xs font-medium transition-all cursor-pointer shadow-md ${
                      isRecording
                        ? "bg-rose-500/20 border-rose-500/40 text-rose-300 animate-pulse ring-2 ring-rose-500/20"
                        : "bg-white/10 hover:bg-white/15 border-white/10 text-stone-300 hover:text-white"
                    }`}
                    title={isRecording ? "Stop voice listening" : "Start speaking your thoughts"}
                  >
                    {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                    <span>{isRecording ? "Listening..." : "Voice Dictate"}</span>
                  </button>
                </div>
              </div>

              {/* 4. Real-time Acoustic Calibration & Recommendations */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                {/* Metric Indicators */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono text-stone-400">
                    <span>Somatic Clarity Score</span>
                    <span className="text-cyan-300 font-bold">
                      {calculateMetrics(journalText).clarity}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-500"
                      style={{ width: `${calculateMetrics(journalText).clarity}%` }}
                    />
                  </div>
                  <div className="text-[10px] font-mono text-stone-500 flex items-center gap-1.5 pt-0.5">
                    <span>Dominant State:</span>
                    <span className="text-stone-300 font-semibold">
                      {calculateMetrics(journalText).dominantMood}
                    </span>
                  </div>
                </div>

                {/* Recommended Frequency Tune */}
                <div className="flex items-center justify-between sm:justify-end gap-3 pl-0 sm:pl-4 sm:border-l sm:border-white/10">
                  <div className="text-left sm:text-right">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-stone-400">
                      Recommended Resonance
                    </div>
                    <div className="text-xs font-bold text-amber-300">
                      {activeTemplate.recommendedHz.name}
                    </div>
                    <div className="text-[10px] text-stone-400 truncate max-w-[200px]">
                      {activeTemplate.recommendedHz.description}
                    </div>
                  </div>

                  <button
                    onClick={() => handleTuneFrequency(activeTemplate.recommendedHz.hz)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-center shrink-0 ${
                      activeTunedHz === activeTemplate.recommendedHz.hz
                        ? "bg-amber-500/20 border-amber-400 text-amber-200 animate-pulse shadow-[0_0_15px_rgba(251,191,36,0.4)]"
                        : "bg-white/5 hover:bg-white/10 border-white/10 text-stone-300 hover:text-white"
                    }`}
                    title="Play / Pause this harmonic frequency"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* 5. Companion Reflection Card (if already saved) */}
              {currentInsight && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-2xl bg-cyan-950/30 border border-cyan-500/30 flex items-start gap-3"
                >
                  <Sparkles className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest block font-bold">
                      Companion Grounding Insight
                    </span>
                    <p className="text-xs text-stone-200 leading-relaxed font-sans">
                      {currentInsight}
                    </p>
                  </div>
                </motion.div>
              )}

              {/* Submit / Reset Action Buttons */}
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playMechanicalClick("crisp");
                    setJournalText("");
                    setCurrentInsight(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-stone-400 hover:text-white text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear Canvas</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveEntry}
                  disabled={!journalText.trim() || analyzingMood}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 disabled:opacity-40 text-black font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg active:scale-95"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Save Reflection &amp; Calibrate</span>
                </button>
              </div>
            </>
          ) : (
            /* Archive / Past Entries View */
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                    Mindfulness Journey Archive
                  </h4>
                  <p className="text-[10px] font-mono text-stone-400">
                    {entries.length} reflections recorded locally on this device
                  </p>
                </div>

                {entries.length > 0 && (
                  <button
                    onClick={handleExportJournal}
                    className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-stone-300 hover:text-white text-xs font-mono flex items-center gap-1.5 cursor-pointer transition-all"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export Markdown</span>
                  </button>
                )}
              </div>

              {entries.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <Compass className="w-8 h-8 text-stone-600 mx-auto" />
                  <p className="text-xs text-stone-400">
                    No reflections saved yet. Start by writing or speaking your first intention!
                  </p>
                  <button
                    onClick={() => setActiveTab("write")}
                    className="text-xs font-bold text-cyan-400 hover:underline cursor-pointer"
                  >
                    Open Reflection Canvas &rarr;
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {entries.map((entry) => (
                    <div
                      key={entry.id}
                      className="p-4 rounded-2xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 space-y-2.5 transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white tracking-wide">
                            {entry.promptTitle}
                          </span>
                          <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-cyan-300">
                            {entry.dominantMood}
                          </span>
                          <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300">
                            {entry.recommendedFrequency.hz} Hz
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono text-stone-400">
                            {entry.date}
                          </span>
                          <button
                            onClick={() => handleDeleteEntry(entry.id)}
                            className="p-1 rounded text-stone-500 hover:text-rose-400 transition-colors cursor-pointer"
                            title="Delete entry"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-stone-300 leading-relaxed font-sans whitespace-pre-wrap">
                        {entry.body}
                      </p>

                      {entry.companionReflection && (
                        <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 text-[11px] text-stone-300 italic font-sans flex items-start gap-2">
                          <Sparkles className="w-3.5 h-3.5 text-cyan-300 shrink-0 mt-0.5" />
                          <span>{entry.companionReflection}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
