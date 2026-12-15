import React, { useState, useEffect } from "react";
import { FocusSession } from "../types";
import {
  Clock,
  Flame,
  Sparkles,
  MessageSquare,
  Compass,
  Trees,
  Mountain,
  Snowflake,
  Filter,
  TrendingUp,
  Activity,
  Zap,
  Calendar,
  CheckCircle2,
  Award,
  ChevronRight,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

// Default seed session data for full visual richness if local history is fresh
const DEFAULT_SEED_SESSIONS = [
  {
    id: "seed-1",
    spaceId: "nature",
    spaceName: "The Whispering Greenhouse",
    durationMinutes: 45,
    date: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    completed: true,
    mood: "🌿 Alpha Waves",
    resonanceScore: "98%",
    tag: "Greenhouse",
  },
  {
    id: "seed-2",
    spaceId: "lofi",
    spaceName: "Alpine Cabin Sanctuary",
    durationMinutes: 60,
    date: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
    completed: true,
    mood: "✨ Deep Flow",
    resonanceScore: "95%",
    tag: "Alpine",
  },
  {
    id: "seed-3",
    spaceId: "chat",
    spaceName: "AI Circle Chat - Aero",
    durationMinutes: 25,
    date: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
    completed: true,
    mood: "💡 Cognitive Clarity",
    resonanceScore: "92%",
    tag: "AI Chat",
  },
  {
    id: "seed-4",
    spaceId: "blizzard",
    spaceName: "Blizzard Snow Refuge",
    durationMinutes: 30,
    date: new Date(Date.now() - 1000 * 60 * 60 * 52).toISOString(),
    completed: true,
    mood: "❄️ Zen Drift",
    resonanceScore: "99%",
    tag: "Blizzard",
  },
  {
    id: "seed-5",
    spaceId: "nature",
    spaceName: "The Whispering Greenhouse",
    durationMinutes: 50,
    date: new Date(Date.now() - 1000 * 60 * 60 * 70).toISOString(),
    completed: true,
    mood: "🌱 Bio-Harmonic Sync",
    resonanceScore: "96%",
    tag: "Greenhouse",
  },
  {
    id: "seed-6",
    spaceId: "lofi",
    spaceName: "Alpine Cabin Sanctuary",
    durationMinutes: 40,
    date: new Date(Date.now() - 1000 * 60 * 60 * 90).toISOString(),
    completed: true,
    mood: "🔥 High Focus",
    resonanceScore: "94%",
    tag: "Alpine",
  },
];

// Recharts data sets
const SUBSPACE_DISTRIBUTION = [
  { name: "Whispering Greenhouse", value: 60, color: "#10b981", tag: "Greenhouse" },
  { name: "Alpine Cabin", value: 22, color: "#f59e0b", tag: "Alpine" },
  { name: "AI Circle Chat", value: 12, color: "#a855f7", tag: "AI Chat" },
  { name: "Snow Sanctuary", value: 6, color: "#06b6d4", tag: "Blizzard" },
];

const WEEKLY_TREND_DATA = [
  { day: "Mon", minutes: 45, calmIndex: 78 },
  { day: "Tue", minutes: 60, calmIndex: 84 },
  { day: "Wed", minutes: 35, calmIndex: 82 },
  { day: "Thu", minutes: 85, calmIndex: 91 },
  { day: "Fri", minutes: 90, calmIndex: 95 },
  { day: "Sat", minutes: 50, calmIndex: 88 },
  { day: "Sun", minutes: 110, calmIndex: 98 },
];

const AURA_FREQUENCY_DATA = [
  { session: "S1", focusClarity: 72, emotionalCalm: 68, resonance: 75 },
  { session: "S2", focusClarity: 80, emotionalCalm: 78, resonance: 82 },
  { session: "S3", focusClarity: 85, emotionalCalm: 84, resonance: 88 },
  { session: "S4", focusClarity: 88, emotionalCalm: 90, resonance: 92 },
  { session: "S5", focusClarity: 92, emotionalCalm: 93, resonance: 96 },
  { session: "S6", focusClarity: 95, emotionalCalm: 96, resonance: 98 },
  { session: "S7", focusClarity: 98, emotionalCalm: 99, resonance: 99 },
];

export default function ActivityDashboard() {
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [sessions, setSessions] = useState<any[]>(DEFAULT_SEED_SESSIONS);
  const [totalHours, setTotalHours] = useState<string>("42.5");
  const [streakDays, setStreakDays] = useState<number>(7);

  useEffect(() => {
    const saved = localStorage.getItem("chill_zone_history_v1");
    if (saved) {
      try {
        const parsed: FocusSession[] = JSON.parse(saved);
        if (parsed && parsed.length > 0) {
          const formatted = parsed.map((item) => ({
            id: item.id,
            spaceId: item.spaceId,
            spaceName: item.spaceName,
            durationMinutes: item.durationMinutes,
            date: item.date,
            completed: item.completed,
            mood: (item.spaceId as string) === "nature" ? "🌿 Alpha Waves" : (item.spaceId as string) === "lofi" ? "✨ Deep Flow" : "💡 Cognitive Clarity",
            resonanceScore: `${Math.floor(Math.random() * 8 + 92)}%`,
            tag: item.spaceName.toLowerCase().includes("greenhouse") ? "Greenhouse" : item.spaceName.toLowerCase().includes("alpine") ? "Alpine" : "AI Chat",
          }));
          
          // Combine stored items with seed data for a full aesthetic feed
          setSessions([...formatted, ...DEFAULT_SEED_SESSIONS]);
          
          const totalMins = parsed.reduce((acc, curr) => acc + (curr.durationMinutes || 0), 0);
          const computedHrs = (42.5 + totalMins / 60).toFixed(1);
          setTotalHours(computedHrs);
        }
      } catch (e) {
        console.error("Error loading history:", e);
      }
    }
  }, []);

  // Filter history list items
  const filteredSessions = sessions.filter((s) => {
    if (activeFilter === "All") return true;
    if (activeFilter === "Greenhouse") return s.tag === "Greenhouse" || s.spaceName.includes("Greenhouse");
    if (activeFilter === "Alpine") return s.tag === "Alpine" || s.spaceName.includes("Alpine");
    if (activeFilter === "AI Chat") return s.tag === "AI Chat" || s.spaceName.includes("Chat");
    if (activeFilter === "Blizzard") return s.tag === "Blizzard" || s.spaceName.includes("Blizzard") || s.spaceName.includes("Snow");
    return true;
  });

  const getSubspaceIcon = (spaceName: string) => {
    const name = spaceName.toLowerCase();
    if (name.includes("greenhouse")) return <Trees className="h-5 w-5 text-emerald-400" />;
    if (name.includes("alpine")) return <Mountain className="h-5 w-5 text-amber-400" />;
    if (name.includes("blizzard") || name.includes("snow")) return <Snowflake className="h-5 w-5 text-cyan-400" />;
    return <MessageSquare className="h-5 w-5 text-purple-400" />;
  };

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return isoString;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-8 max-w-7xl mx-auto"
    >
      {/* HEADER TITLE BANNER */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-black/60 backdrop-blur-3xl border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-2 z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-[10px] font-mono text-amber-300 uppercase tracking-widest">
            <Activity className="h-3.5 w-3.5 animate-pulse" />
            TELEMETRY & AURA GRAPHICS
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white uppercase tracking-wider">
            Activity & Analytics
          </h2>
          <p className="text-xs sm:text-sm text-stone-300 font-light max-w-xl">
            Real-time biometric resonance tracking, subspace time distribution, and psychological aura frequency shifts.
          </p>
        </div>

        <div className="flex items-center gap-3 z-10 shrink-0">
          <div className="px-5 py-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl flex items-center gap-3">
            <Award className="h-5 w-5 text-amber-400" />
            <div>
              <span className="text-[9px] uppercase tracking-widest text-stone-400 font-mono block">Resonance Tier</span>
              <span className="text-xs font-bold text-white uppercase tracking-wider block">Aesthetic Alchemist</span>
            </div>
          </div>
        </div>
      </div>

      {/* ================================================================ */}
      {/* SECTION 1: TELEMETRY SUMMARY CARDS (TOP ROW) */}
      {/* ================================================================ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Total Sanctuary Time */}
        <div className="bg-black/60 backdrop-blur-3xl border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden group hover:border-amber-500/40 transition-all">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] uppercase tracking-widest font-mono text-amber-400">Total Sanctuary Time</span>
            <div className="p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-300">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl sm:text-4xl font-black text-white tracking-tight">{totalHours} <span className="text-sm font-normal text-stone-400">Hrs</span></div>
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-mono">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>+14% vs last week</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-white/5 text-[10px] text-stone-400 flex items-center justify-between font-mono">
            <span>Logged Sessions</span>
            <span className="text-white font-bold">{sessions.length + 18}</span>
          </div>
        </div>

        {/* Card 2: Current Calm Streak */}
        <div className="bg-black/60 backdrop-blur-3xl border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden group hover:border-emerald-500/40 transition-all">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] uppercase tracking-widest font-mono text-emerald-400">Current Calm Streak</span>
            <div className="p-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
              <Flame className="h-5 w-5 animate-pulse" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl sm:text-4xl font-black text-white tracking-tight">{streakDays} <span className="text-sm font-normal text-stone-400">Days Live</span></div>
            <div className="text-[11px] text-stone-300 font-mono">
              🔥 Best Streak: <span className="text-amber-400 font-bold">12 Days</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-white/5 text-[10px] text-stone-400 flex items-center justify-between font-mono">
            <span>Daily Goal</span>
            <span className="text-emerald-400 font-bold">2.4 / 3.0 Hrs</span>
          </div>
        </div>

        {/* Card 3: Primary Resonance Subspace */}
        <div className="bg-black/60 backdrop-blur-3xl border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden group hover:border-cyan-500/40 transition-all">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] uppercase tracking-widest font-mono text-cyan-400">Primary Resonance</span>
            <div className="p-2.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-300">
              <Trees className="h-5 w-5" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-lg font-bold text-white tracking-wide truncate">Greenhouse</div>
            <div className="text-[11px] text-cyan-300 font-mono">
              60% Total Time Consumed
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-white/5 text-[10px] text-stone-400 flex items-center justify-between font-mono">
            <span>Aura Preference</span>
            <span className="text-cyan-300 font-bold">Botanical Rain</span>
          </div>
        </div>

        {/* Card 4: Favorite Companion */}
        <div className="bg-black/60 backdrop-blur-3xl border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden group hover:border-purple-500/40 transition-all">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] uppercase tracking-widest font-mono text-purple-400">Favorite Companion</span>
            <div className="p-2.5 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-300">
              <MessageSquare className="h-5 w-5" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-xl font-black text-white tracking-tight">Aero <span className="text-xs text-purple-300 font-normal">(AI Circle)</span></div>
            <div className="text-[11px] text-purple-300 font-mono">
              12 Sessions Logged
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-white/5 text-[10px] text-stone-400 flex items-center justify-between font-mono">
            <span>Cognitive Rating</span>
            <span className="text-purple-300 font-bold">99.2% Sync</span>
          </div>
        </div>
      </div>

      {/* ================================================================ */}
      {/* SECTION 2: GRAPHICAL VISUALIZATIONS (RECHARTS) */}
      {/* ================================================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* CHART 1: Subspace Time Distribution (Donut Chart) - 5 Cols */}
        <div className="lg:col-span-5 bg-black/60 backdrop-blur-3xl border border-white/10 rounded-3xl p-6 shadow-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Compass className="h-4 w-4 text-amber-400" />
                Subspace Time Split
              </h3>
              <span className="text-[10px] font-mono text-stone-400 uppercase tracking-widest">Share %</span>
            </div>
            <p className="text-xs text-stone-400 mb-6">Distribution of focus hours across active environmental sanctuaries.</p>

            {/* Donut Chart Canvas */}
            <div className="h-56 relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={SUBSPACE_DISTRIBUTION}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={85}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {SUBSPACE_DISTRIBUTION.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-stone-900/95 border border-white/15 backdrop-blur-xl p-3 rounded-xl shadow-2xl text-xs space-y-1">
                            <p className="font-bold text-white">{data.name}</p>
                            <p className="text-amber-400 font-mono">{data.value}% of total sanctuary time</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              {/* Center Donut Label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                <span className="text-2xl font-black text-white tracking-tight">2,550m</span>
                <span className="text-[9px] uppercase tracking-widest text-emerald-400 font-mono">Total Time</span>
              </div>
            </div>
          </div>

          {/* Segment Legend Pills */}
          <div className="grid grid-cols-2 gap-2.5 pt-4 border-t border-white/5 mt-4">
            {SUBSPACE_DISTRIBUTION.map((item) => (
              <div key={item.name} className="flex items-center gap-2 p-2 rounded-xl bg-white/5 border border-white/5">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <div className="min-w-0">
                  <p className="text-[10px] text-stone-300 font-medium truncate">{item.name}</p>
                  <p className="text-[10px] text-white font-mono font-bold">{item.value}%</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CHART 2: Weekly Focus & Relaxation Trend (Area Chart) - 7 Cols */}
        <div className="lg:col-span-7 bg-black/60 backdrop-blur-3xl border border-white/10 rounded-3xl p-6 shadow-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-emerald-400" />
                Weekly Focus & Relaxation Trend
              </h3>
              <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                7 Days History
              </span>
            </div>
            <p className="text-xs text-stone-400 mb-6">Daily minutes logged in quiet contemplation over the past week.</p>

            {/* Area Chart Canvas */}
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={WEEKLY_TREND_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="amberEmeraldGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.6} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.06)" />
                  <XAxis dataKey="day" stroke="#a8a29e" fontSize={11} tickLine={false} />
                  <YAxis stroke="#a8a29e" fontSize={11} tickLine={false} />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-stone-900/95 border border-white/15 backdrop-blur-xl p-3 rounded-xl shadow-2xl text-xs space-y-1">
                            <p className="font-bold text-white">{label}</p>
                            <p className="text-amber-400 font-mono">⏱️ {payload[0].value} Minutes Focus</p>
                            <p className="text-emerald-400 font-mono">🌿 {payload[0].payload.calmIndex}% Calm Rating</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="minutes"
                    stroke="#f59e0b"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#amberEmeraldGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-stone-400 pt-4 border-t border-white/5">
            <span>Weekly Total: <strong className="text-white">470 Minutes</strong></span>
            <span>Avg Daily: <strong className="text-amber-400">67.1 Mins</strong></span>
          </div>
        </div>

      </div>

      {/* CHART 3: Aura Frequency Shift (Line Chart) */}
      <div className="bg-black/60 backdrop-blur-3xl border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-6">
          <div>
            <h3 className="text-lg font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Zap className="h-4 w-4 text-purple-400" />
              Aura Frequency & Calibration Shift
            </h3>
            <p className="text-xs text-stone-400">Tracking emotional balance and mental clarity across consecutive sessions.</p>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="flex items-center gap-1.5 text-amber-400">
              <span className="w-3 h-0.5 bg-amber-400 inline-block rounded-full" /> Focus Clarity
            </span>
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-3 h-0.5 bg-emerald-400 inline-block rounded-full" /> Emotional Calm
            </span>
            <span className="flex items-center gap-1.5 text-purple-400">
              <span className="w-3 h-0.5 bg-purple-400 inline-block rounded-full" /> Resonance Index
            </span>
          </div>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={AURA_FREQUENCY_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" />
              <XAxis dataKey="session" stroke="#a8a29e" fontSize={11} tickLine={false} />
              <YAxis stroke="#a8a29e" fontSize={11} tickLine={false} domain={[50, 100]} />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-stone-900/95 border border-white/15 backdrop-blur-xl p-3 rounded-xl shadow-2xl text-xs space-y-1">
                        <p className="font-bold text-white">Session {label}</p>
                        <p className="text-amber-400 font-mono">Focus: {payload[0]?.value}%</p>
                        <p className="text-emerald-400 font-mono">Calm: {payload[1]?.value}%</p>
                        <p className="text-purple-400 font-mono">Resonance: {payload[2]?.value}%</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Line type="monotone" dataKey="focusClarity" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 4, fill: "#f59e0b" }} />
              <Line type="monotone" dataKey="emotionalCalm" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4, fill: "#10b981" }} />
              <Line type="monotone" dataKey="resonance" stroke="#a855f7" strokeWidth={2.5} dot={{ r: 4, fill: "#a855f7" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ================================================================ */}
      {/* SECTION 3: DETAILED ACTIVITY HISTORY FEED (BOTTOM SECTION) */}
      {/* ================================================================ */}
      <div className="bg-black/60 backdrop-blur-3xl border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
        
        {/* Header & Filter Pills Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <h3 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Calendar className="h-5 w-5 text-amber-400" />
              Activity Log & History
            </h3>
            <p className="text-xs text-stone-400 mt-1">Detailed list of recent sanctuary sessions and calibrated moods.</p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-stone-400 font-mono mr-1 flex items-center gap-1">
              <Filter className="h-3.5 w-3.5" /> Filter:
            </span>
            {["All", "Greenhouse", "Alpine", "AI Chat", "Blizzard"].map((filterName) => {
              const isSelected = activeFilter === filterName;
              return (
                <button
                  key={filterName}
                  onClick={() => setActiveFilter(filterName)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                    isSelected
                      ? "bg-amber-500/20 text-amber-300 border border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.2)]"
                      : "bg-white/5 text-stone-400 hover:text-white border border-white/10 hover:border-white/20"
                  }`}
                >
                  {filterName}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable History List */}
        <div className="space-y-3 max-h-[420px] overflow-y-auto pr-2 custom-scrollbar">
          {filteredSessions.length === 0 ? (
            <div className="p-8 text-center text-stone-400 font-mono text-xs bg-white/5 rounded-2xl border border-white/5">
              No recent sessions found for filter: {activeFilter}
            </div>
          ) : (
            filteredSessions.map((session, idx) => (
              <motion.div
                key={session.id || idx}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="p-4 bg-white/5 border border-white/10 hover:border-amber-500/30 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 backdrop-blur-xl group transition-all"
              >
                {/* Left: Icon & Subspace Name */}
                <div className="flex items-center gap-3.5">
                  <div className="p-3 rounded-2xl bg-stone-900 border border-white/10 group-hover:border-amber-500/30 shrink-0">
                    {getSubspaceIcon(session.spaceName)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-white group-hover:text-amber-300 transition-colors">
                        {session.spaceName}
                      </h4>
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-mono uppercase bg-white/5 text-stone-300 border border-white/10">
                        {session.tag}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-400 font-mono mt-0.5">
                      {formatDate(session.date)}
                    </p>
                  </div>
                </div>

                {/* Right: Time Consumed, Mood Calibrated & Resonance Tag */}
                <div className="flex items-center gap-3.5 ml-auto sm:ml-0 flex-wrap">
                  <div className="px-3 py-1.5 rounded-xl bg-black/40 border border-white/5 text-right font-mono">
                    <span className="text-xs font-bold text-amber-400 block">{session.durationMinutes} Mins</span>
                    <span className="text-[9px] text-stone-400 uppercase tracking-widest block">Time Consumed</span>
                  </div>

                  <div className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-medium font-mono flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>{session.mood || "✨ Deep Flow"}</span>
                  </div>

                  <div className="px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-[10px] font-mono font-bold">
                    {session.resonanceScore || "96%"} Sync
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>

      </div>
    </motion.div>
  );
}
