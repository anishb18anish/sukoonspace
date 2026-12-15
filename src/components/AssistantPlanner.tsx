import React, { useState } from "react";
import { Sparkles, Calendar, BookOpen, BrainCircuit, Target, ArrowRight, CheckCircle2, ChevronRight, VolumeX } from "lucide-react";
import { SoundMixer } from "../types";
import { soundEngine } from "../lib/soundEngine";
import { motion, AnimatePresence } from "motion/react";
import { useResonance } from "../context/ResonanceContext";

interface AssistantPlannerProps {
  onEnterSpaceWithMixer: (spaceId: "lofi" | "library" | "ghibli", initialMixer: SoundMixer) => void;
}

interface FocusPlan {
  task: string;
  duration: number;
  environment: "lofi" | "library" | "ghibli";
  soundscape: string;
  steps: string[];
  scientificTip: string;
}

export default function AssistantPlanner({ onEnterSpaceWithMixer }: AssistantPlannerProps) {
  const { triggerSanctuaryPulse } = useResonance();
  const [task, setTask] = useState("");
  const [duration, setDuration] = useState(30);
  const [environment, setEnvironment] = useState<"lofi" | "library" | "ghibli">("lofi");
  const [isPlanning, setIsPlanning] = useState(false);
  const [activePlan, setActivePlan] = useState<FocusPlan | null>(null);

  const handleGeneratePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task.trim()) return;

    setIsPlanning(true);
    triggerSanctuaryPulse("rgba(6, 182, 212, 0.4)");
    try {
      // Simulate/Generate high quality custom plan suggestions based on user inputs
      // Let's formulate standard cognitive learning block splits (spacing effect, Pomodoro structure)
      const workMinutes = duration > 45 ? 45 : duration;
      const breakMinutes = duration > 45 ? 10 : 5;

      const plan: FocusPlan = {
        task: task.trim(),
        duration,
        environment,
        soundscape: environment === "lofi" ? "Lofi Chords & Thunderstorm" : environment === "library" ? "Fire Hearth & Typewriter Keys" : "Whispering Leaves & Gentle Showers",
        steps: [
          `Session Initialization: De-clutter physical desk space (2 minutes)`,
          `Core Deep Focus block: Eliminate other browser tabs & active social media notifications (${workMinutes} minutes)`,
          `Active recall & brain write-down: Summarize major breakthroughs or concepts on a scratchpad (5 minutes)`,
          `Autonomic rest: Stand up, stretch, and engage in ${environment === "lofi" ? "Box Breathing" : "Deep Calm Breathing"} (${breakMinutes} minutes)`,
        ],
        scientificTip: duration >= 45 
          ? "Ultradian Rhythms: The human mind naturally operates in 90-minute stress/relaxation cycles. Since your session is over 45 minutes, a scheduled 10-minute breaks will prevent focus saturation."
          : "Active Recall Tip: Reading alone results in very low retention. Before starting, write down 3 fast questions you want to answer during this focus block.",
      };

      setActivePlan(plan);
    } catch (e) {
      console.error(e);
    } finally {
      setIsPlanning(false);
    }
  };

  const handleLaunchPlan = () => {
    if (!activePlan) return;
    triggerSanctuaryPulse("rgba(168, 85, 247, 0.5)");

    // Build specific mixer based on chosen environment
    let customMixer: SoundMixer = {
      beats: 10,
      rain: 0,
      fire: 0,
      coffee: 0,
      typing: 0,
      wind: 0,
    };

    if (activePlan.environment === "lofi") {
      customMixer = { beats: 80, rain: 50, fire: 0, coffee: 10, typing: 20, wind: 10 };
    } else if (activePlan.environment === "library") {
      customMixer = { beats: 20, rain: 0, fire: 75, coffee: 0, typing: 60, wind: 10 };
    } else {
      customMixer = { beats: 30, rain: 40, fire: 0, coffee: 10, typing: 0, wind: 75 };
    }

    onEnterSpaceWithMixer(activePlan.environment, customMixer);
  };

  return (
    <div id="assistant-planner-tab" className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
      
      <div className="flex items-center gap-2 border-b border-white/10 pb-4 mb-5">
        <BrainCircuit className="h-4 w-4 text-[#ecb1ff]" />
        <div>
          <h2 className="text-sm font-semibold text-white uppercase tracking-wider">Focus-Block Assistant</h2>
          <p className="text-[10px] text-gray-400">Zen schedules professional study structures based on your goals.</p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!activePlan ? (
          <motion.form
            key="planner-form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={handleGeneratePlan}
            className="space-y-4"
          >
            {/* Task Input */}
            <div className="space-y-1.5">
              <label className="text-xs text-gray-300 font-semibold uppercase tracking-wider">What is your primary focus intention?</label>
              <input
                type="text"
                required
                placeholder="e.g., Draft college essay / solve chemistry mock exam..."
                value={task}
                onChange={(e) => setTask(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            {/* Duration select */}
            <div className="space-y-1.5">
              <label className="text-xs text-gray-300 font-semibold uppercase tracking-wider">Session length</label>
              <div className="grid grid-cols-3 gap-2">
                {[15, 30, 60].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setDuration(mins)}
                    className={`py-2 px-3 border rounded-xl text-xs font-semibold tracking-wider transition-all ${
                      duration === mins
                        ? "bg-cyan-500/15 border-cyan-400 text-cyan-300"
                        : "bg-black/30 border-white/5 text-gray-400 hover:text-white"
                    }`}
                  >
                    {mins} mins
                  </button>
                ))}
              </div>
            </div>

            {/* Atmosphere selection */}
            <div className="space-y-1.5">
              <label className="text-xs text-gray-300 font-semibold uppercase tracking-wider">Preferred Focus Room</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "lofi", name: "Lofi Room" },
                  { id: "library", name: "Reflecting" },
                  { id: "ghibli", name: "Ghibli Bedroom" },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setEnvironment(item.id as any)}
                    className={`py-2 px-3 border rounded-xl text-[11px] font-semibold tracking-wide transition-all ${
                      environment === item.id
                        ? "bg-purple-500/15 border-purple-400 text-[#ecb1ff]"
                        : "bg-black/30 border-white/5 text-gray-400 hover:text-white"
                    }`}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={isPlanning || !task.trim()}
              className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-[#ecb1ff] to-[#bf00ff] text-black font-semibold text-xs rounded-xl hover:opacity-95 shadow-lg active:scale-95 disabled:opacity-40 transition-all mt-6"
            >
              <Sparkles className="h-4 w-4" />
              {isPlanning ? "Formulating optimal plan..." : "Construct Focus Structure"}
            </button>
          </motion.form>
        ) : (
          <motion.div
            key="plan-details"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-5"
          >
            {/* Generated Plan header */}
            <div className="p-4 bg-black/40 border border-cyan-500/20 rounded-2xl">
              <span className="text-[9px] uppercase font-bold text-cyan-400 tracking-widest">Active Focus Proposal</span>
              <h3 className="text-sm font-bold text-white mt-1">"{activePlan.task}"</h3>
              <div className="flex items-center gap-4 mt-2.5 text-[10px] text-gray-400">
                <span>Duration: <strong className="text-white font-semibold">{activePlan.duration} mins</strong></span>
                <span>Room: <strong className="text-[#ecb1ff] uppercase font-semibold">{activePlan.environment}</strong></span>
              </div>
            </div>

            {/* Scheduled Steps */}
            <div className="space-y-2.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider block">Recommended Milestones</span>
              <div className="space-y-2">
                {activePlan.steps.map((step, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 p-2.5 bg-white/5 border border-white/5 rounded-xl text-xs text-gray-300">
                    <ChevronRight className="h-3.5 w-3.5 text-cyan-400 shrink-0 mt-0.5" />
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Scientific Advice Card */}
            <div className="p-3.5 bg-purple-500/5 border border-purple-500/10 rounded-xl text-xs leading-relaxed text-gray-300 italic">
              <Sparkles className="h-4 w-4 text-[#ecb1ff] mb-1.5 inline-block mr-1.5" />
              {activePlan.scientificTip}
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setActivePlan(null)}
                className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 text-xs font-semibold text-gray-300 border border-white/5 rounded-xl transition-all"
              >
                Refine Intention
              </button>
              <button
                onClick={handleLaunchPlan}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-cyan-400 hover:bg-cyan-300 text-black font-semibold text-xs rounded-xl shadow-lg active:scale-95 transition-all"
              >
                Launch Sanctuary <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
