import React, { useState, useEffect } from "react";
import { Coffee, Settings, Power, Thermometer, Clock, Sparkles, Sliders, CheckSquare, ListTodo, Plus, Trash2, Heart } from "lucide-react";
import AtmosphereSwitcher from "./AtmosphereSwitcher";
import BlizzardAudioEngine from "./BlizzardAudioEngine";
import UnifiedVideoPlayer from "./UnifiedVideoPlayer";

interface AlpineCabinContainerProps {
  onExitSubspace?: () => void;
}

interface SolitudeTask {
  id: string;
  text: string;
  completed: boolean;
}

export default function AlpineCabinContainer({ onExitSubspace }: AlpineCabinContainerProps) {
  const [isNightMode, setIsNightMode] = useState<boolean>(true);
  const [windowFog, setWindowFog] = useState<number>(15);
  const [smartFocusVeil, setSmartFocusVeil] = useState<boolean>(false);
  const [cabinTemp, setCabinTemp] = useState<number>(22);
  const [istTime, setIstTime] = useState<string>("");
  
  // Tasks specifically for this solitude session
  const [solitudeTasks, setSolitudeTasks] = useState<SolitudeTask[]>([
    { id: "1", text: "Reflect on this winter morning's calmness", completed: false },
    { id: "2", text: "Warm up hands with a hot tea or brew", completed: true },
    { id: "3", text: "Scribble down three micro-intentions", completed: false }
  ]);
  const [newTaskText, setNewTaskText] = useState<string>("");

  // Update IST Time in Real Time (UTC + 5:30)
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      // Calculate IST time (UTC + 5.5 hours)
      const utc = now.getTime() + now.getTimezoneOffset() * 60000;
      const istDate = new Date(utc + 3600000 * 5.5);
      
      const timeStr = istDate.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
      setIstTime(timeStr);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Add Task
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    setSolitudeTasks(prev => [
      ...prev,
      {
        id: Date.now().toString(),
        text: newTaskText.trim(),
        completed: false
      }
    ]);
    setNewTaskText("");
  };

  // Toggle Task
  const handleToggleTask = (id: string) => {
    setSolitudeTasks(prev =>
      prev.map(t => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  // Delete Task
  const handleDeleteTask = (id: string) => {
    setSolitudeTasks(prev => prev.filter(t => t.id !== id));
  };

  // Theme color variables based on Night or Day mode
  const accentText = isNightMode ? "text-amber-400" : "text-emerald-400";
  const accentBorder = isNightMode ? "border-amber-500/20" : "border-emerald-500/20";
  const accentBg = isNightMode ? "bg-amber-500/10" : "bg-emerald-500/10";
  const hoverBorder = isNightMode ? "hover:border-amber-400/40" : "hover:border-emerald-400/40";

  return (
    <div className={`relative w-full rounded-none border-none overflow-hidden p-0 min-h-[calc(100dvh-116px)] transition-all duration-1000 ${
      isNightMode ? "bg-[#060a12]" : "bg-[#f1f5f9]"
    }`}>
      
      {/* Dynamic Background Loop Renderer */}
      <div 
        className="absolute inset-0 z-0 transition-all duration-700 overflow-hidden rounded-none"
        style={{
          filter: `blur(${(windowFog / 10) + (smartFocusVeil ? 14 : 0)}px)`
        }}
      >
        <AtmosphereSwitcher isNightMode={isNightMode} focusVeil={smartFocusVeil ? 40 : 0} />
      </div>

      {/* FOREGROUND: Cozy Cabin window glass look & steam particles */}
      <div className="absolute inset-0 z-10 pointer-events-none mix-blend-screen overflow-hidden">
        {/* Steam rising overlay near the bottom center/left */}
        <div className="absolute bottom-16 left-12 w-28 h-40 opacity-30 flex flex-col items-center justify-end">
          <div className="w-1.5 h-16 bg-white/20 blur-md rounded-full animate-pulse transform -translate-y-2"></div>
          <div className="w-1.5 h-20 bg-white/10 blur-lg rounded-full animate-ping transform -translate-y-8"></div>
        </div>
      </div>

      {/* CORE WRAPPER GRID */}
      <div className="relative z-20 w-full min-h-[80vh] flex flex-col justify-between pt-12 px-4 pb-24 md:p-6 space-y-6">
        
        {/* TOP COMMAND BAR */}
        <div className={`w-full flex flex-col md:flex-row justify-between items-center backdrop-blur-xl bg-black/40 border ${accentBorder} p-4 rounded-2xl gap-4 transition-all duration-500`}>
          <div className="flex items-center gap-3">
            <span className={`h-2.5 w-2.5 rounded-full animate-ping ${isNightMode ? "bg-amber-500" : "bg-emerald-500"}`}></span>
            <div>
              <h2 className="text-[11px] font-bold tracking-widest text-white uppercase">
                The Solitude Snow <span className={`ml-2 text-[9px] px-2 py-0.5 rounded-full ${accentBg} ${accentText}`}>Alpine Christmas</span>
              </h2>
              <p className="text-[9px] text-gray-400">Isolated 3200m peak — virtual therapeutic cocoon</p>
            </div>
          </div>

          {/* Dual Toggle for Sunrise / Midnight */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsNightMode(false)}
              className={`px-3 py-1.5 rounded-xl text-[9px] font-bold tracking-wider uppercase transition-all active:scale-95 border ${
                !isNightMode
                  ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                  : "bg-white/5 border-white/5 text-gray-400 hover:text-white"
              }`}
            >
              ☀️ Sunrise Mode
            </button>
            <button
              onClick={() => setIsNightMode(true)}
              className={`px-3 py-1.5 rounded-xl text-[9px] font-bold tracking-wider uppercase transition-all active:scale-95 border ${
                isNightMode
                  ? "bg-amber-500/20 border-amber-500/40 text-amber-300"
                  : "bg-white/5 border-white/5 text-gray-400 hover:text-white"
              }`}
            >
              🌌 Midnight Fuse
            </button>
          </div>
        </div>

        {/* CENTER INTERACTION PANEL: SPLIT GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* LEFT 5 COLS: FOCUS VEIL & GLASS CONTROLLER HUD */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
            
            {/* Unified Video Player Component */}
            <UnifiedVideoPlayer
              videoId={isNightMode ? "geygTzDFpfE" : "W0tUZLT0PSo"}
              title="Coffee Streaming Loop"
              subtitle={`Streaming visual workspace: A warm roasting coffee fire cozy cabin loop in ${isNightMode ? "Midnight" : "Sunrise"} mode.`}
              isNightMode={isNightMode}
              compact={true}
            />

            {/* Adjusters panel */}
            <div className="bg-black/40 border border-white/10 rounded-2xl p-5 backdrop-blur-xl space-y-4">
              <span className="text-[10px] font-bold text-white uppercase tracking-wider flex items-center gap-1.5 border-b border-white/5 pb-2">
                <Sliders className="h-3.5 w-3.5 text-pink-400" /> Atmospheric Adjustments
              </span>

              {/* Fog Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[10px] text-gray-300 font-mono">
                  <span>Window Fog & Steam</span>
                  <span className={`${accentText} font-bold`}>{windowFog}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={windowFog}
                  onChange={(e) => setWindowFog(Number(e.target.value))}
                  className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-pink-400"
                />
              </div>

              {/* Focus Veil Switcher */}
              <div className="flex items-center justify-between p-2.5 bg-white/5 rounded-xl border border-white/5 mt-1.5">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-white font-bold block">Smart Focus Veil</span>
                  <span className="text-[8px] text-gray-400 block">Apply cinematic backdrop blur to block village movement</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSmartFocusVeil(!smartFocusVeil)}
                  className={`w-10 h-5 rounded-full p-0.5 transition-all duration-300 flex items-center ${
                    smartFocusVeil ? "bg-pink-500 justify-end" : "bg-white/10 justify-start"
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-white shadow-md"></span>
                </button>
              </div>
            </div>

          </div>

          {/* RIGHT 7 COLS: THE PRIMARY TASK TRACKER / INTENTIONS */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
            
            {/* Task Checklist Panel */}
            <div className="bg-black/40 border border-white/10 rounded-2xl p-5 backdrop-blur-xl flex-1 flex flex-col justify-between min-h-[300px]">
              <div>
                <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-3">
                  <div className="flex items-center gap-2">
                    <ListTodo className="h-4 w-4 text-cyan-400" />
                    <span className="font-bold text-xs text-white uppercase tracking-wider">Snow Intention Tracker</span>
                  </div>
                  <span className="text-[9px] bg-cyan-500/10 text-cyan-300 px-2 py-0.5 rounded-full font-mono">
                    {solitudeTasks.filter(t => t.completed).length} / {solitudeTasks.length} Completed
                  </span>
                </div>

                {/* Task List */}
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {solitudeTasks.length === 0 ? (
                    <div className="text-center py-6 text-[10px] text-gray-500 italic">
                      The wooden fireplace sparkles. Write down a tiny intent to begin.
                    </div>
                  ) : (
                    solitudeTasks.map((task) => (
                      <div
                        key={task.id}
                        onClick={() => handleToggleTask(task.id)}
                        className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                          task.completed
                            ? "bg-white/2 border-white/5 opacity-55 line-through text-gray-400"
                            : "bg-white/5 border-white/10 text-white hover:bg-white/10"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className={`w-3.5 h-3.5 rounded border flex items-center justify-center text-[8px] transition-colors ${
                            task.completed
                              ? "bg-cyan-500 border-cyan-500 text-black"
                              : "border-white/20"
                          }`}>
                            {task.completed && "✓"}
                          </span>
                          <span className="text-[11px] font-sans font-medium">{task.text}</span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteTask(task.id);
                          }}
                          className="text-gray-500 hover:text-red-400 p-1 rounded-lg transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Task Form */}
              <form onSubmit={handleAddTask} className="flex gap-2 mt-4 pt-4 border-t border-white/5">
                <input
                  type="text"
                  placeholder="Formulate a simple task, take a deep breath..."
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="submit"
                  disabled={!newTaskText.trim()}
                  className="px-3 bg-cyan-400 hover:bg-cyan-300 text-black rounded-xl text-xs font-bold transition-all disabled:opacity-40 active:scale-95 flex items-center justify-center gap-1"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </form>
            </div>

            {/* Matrix & diagnostics widget */}
            <div className="bg-black/40 border border-white/10 rounded-2xl p-4 backdrop-blur-xl">
              <div className="grid grid-cols-3 gap-4 text-center">
                {/* Environment Ticker */}
                <div className="p-2 bg-white/2 rounded-xl border border-white/5">
                  <span className="text-[8px] text-gray-400 block uppercase font-bold mb-1">Telemetry</span>
                  <span className="text-[10px] font-mono text-emerald-400 font-bold">Stable Resonance</span>
                </div>

                {/* Editable Temperature (Cabin Temp) */}
                <div className="p-2 bg-white/2 rounded-xl border border-white/5">
                  <span className="text-[8px] text-gray-400 block uppercase font-bold mb-1 flex items-center justify-center gap-0.5">
                    <Thermometer className="h-2 w-2" /> Room Temp
                  </span>
                  <div className="flex items-center justify-center gap-1">
                    <button 
                      type="button" 
                      onClick={() => setCabinTemp(prev => Math.max(10, prev - 1))}
                      className="text-[9px] font-mono text-gray-500 hover:text-white px-1 active:scale-90"
                    >
                      -
                    </button>
                    <span className="text-[11px] font-mono font-bold text-orange-400">{cabinTemp}°C</span>
                    <button 
                      type="button" 
                      onClick={() => setCabinTemp(prev => Math.min(35, prev + 1))}
                      className="text-[9px] font-mono text-gray-500 hover:text-white px-1 active:scale-90"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Clock (Local Time IST) */}
                <div className="p-2 bg-white/2 rounded-xl border border-white/5">
                  <span className="text-[8px] text-gray-400 block uppercase font-bold mb-1 flex items-center justify-center gap-0.5">
                    <Clock className="h-2 w-2" /> Local Time
                  </span>
                  <span className="text-[10px] font-mono text-pink-300 font-bold">{istTime || "12:00:00"} <span className="text-[7px] text-gray-500">IST</span></span>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* BOTTOM PANEL: HIGH FIDELITY SYNTH MIXER */}
        <div className="w-full">
          <BlizzardAudioEngine isNightMode={isNightMode} />
        </div>

      </div>
    </div>
  );
}
