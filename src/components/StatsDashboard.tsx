import React, { useState, useEffect } from "react";
import { FocusSession } from "../types";
import { Award, Calendar, Flame, Hourglass, Trophy, RefreshCcw, TrendingUp, BarChart2, FileText, Edit2, Check, Compass, Clock } from "lucide-react";
import { motion } from "motion/react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { getProfileSummary, clearActivityHistory, ProfileUsageSummary } from "../lib/activityTracker";

export default function StatsDashboard() {
  const [history, setHistory] = useState<FocusSession[]>([]);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState<string>("");
  const [usageSummary, setUsageSummary] = useState<ProfileUsageSummary>(() => getProfileSummary());
  const [confirmClear, setConfirmClear] = useState(false);
  const [stats, setStats] = useState({
    totalMinutes: 0,
    completedSessionsCount: 0,
    streakDays: 0,
  });

  useEffect(() => {
    loadStats();
    const onUpdated = () => {
      setUsageSummary(getProfileSummary());
      loadStats();
    };
    window.addEventListener("sukoon_activity_updated", onUpdated);
    return () => window.removeEventListener("sukoon_activity_updated", onUpdated);
  }, []);

  const handleSaveNote = (sessionId: string) => {
    const updated = history.map((item) => {
      if (item.id === sessionId) {
        return { ...item, notes: noteDraft.trim() || undefined };
      }
      return item;
    });
    setHistory(updated);
    localStorage.setItem("chill_zone_history_v1", JSON.stringify(updated));
    setEditingNoteId(null);
    setNoteDraft("");
  };

  const loadStats = () => {
    const savedHistory = localStorage.getItem("chill_zone_history_v1");
    let list: FocusSession[] = [];
    if (savedHistory) {
      try {
        list = JSON.parse(savedHistory);
        setHistory(list);
      } catch (e) {
        console.error(e);
      }
    }

    const totalMinutes = list.reduce((sum, item) => sum + (item.completed ? item.durationMinutes : 0), 0);
    const completedSessionsCount = list.filter((item) => item.completed).length;

    let streakDays = 0;
    if (list.length > 0) {
      const uniqueDays = Array.from(
        new Set(
          list
            .filter((item) => item.completed)
            .map((item) => item.date.split("T")[0] || item.date)
        )
      ).sort();

      if (uniqueDays.length > 0) {
        const todayStr = new Date().toISOString().split("T")[0];
        const hasToday = uniqueDays.includes(todayStr);
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split("T")[0];

        if (hasToday || uniqueDays.includes(yesterdayStr)) {
          let count = 0;
          let tempDate = hasToday ? new Date(todayStr) : yesterday;

          while (true) {
            const dateStr = tempDate.toISOString().split("T")[0];
            if (uniqueDays.includes(dateStr)) {
              count++;
              tempDate.setDate(tempDate.getDate() - 1);
            } else {
              break;
            }
          }
          streakDays = count;
        }
      }
    }

    setStats({
      totalMinutes,
      completedSessionsCount,
      streakDays,
    });
  };

  const handleResetHistory = () => {
    clearActivityHistory();
    setHistory([]);
    setUsageSummary(getProfileSummary());
    setConfirmClear(false);
    setStats({
      totalMinutes: 0,
      completedSessionsCount: 0,
      streakDays: 0,
    });
  };

  const getLevelInfo = (mins: number) => {
    const level = Math.floor(mins / 30) + 1;
    const currentMinsInLevel = mins % 30;
    const progressPercent = (currentMinsInLevel / 30) * 100;
    return { level, currentMinsInLevel, progressPercent };
  };

  const levelInfo = getLevelInfo(stats.totalMinutes);

  // Generate Recharts daily data for the past 7 days
  const getChartData = () => {
    const datesMap: Record<string, number> = {};
    const days: { label: string; dateKey: string; minutes: number }[] = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateKey = d.toISOString().split("T")[0];
      const label = d.toLocaleDateString("en-US", { weekday: "short", month: "numeric", day: "numeric" });
      datesMap[dateKey] = 0;
      days.push({ label, dateKey, minutes: 0 });
    }

    history.forEach((session) => {
      if (!session.completed) return;
      const sessionDateKey = session.date.split("T")[0];
      if (datesMap[sessionDateKey] !== undefined) {
        datesMap[sessionDateKey] += session.durationMinutes;
      }
    });

    return days.map((day) => ({
      name: day.label,
      minutes: datesMap[day.dateKey] || 0,
    }));
  };

  const chartData = getChartData();

  // Custom Recharts Dark Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#0b1016]/90 border border-emerald-500/30 backdrop-blur-xl p-3 rounded-xl shadow-2xl space-y-1 text-xs">
          <p className="font-mono text-emerald-300 font-bold uppercase">{label}</p>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400" />
            <span className="text-gray-200 font-semibold">{payload[0].value} Focus Minutes</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div id="stats-dashboard-view" className="space-y-6">
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <h2 className="text-sm font-semibold text-white uppercase tracking-wider flex items-center gap-2">
            <BarChart2 className="h-4 w-4 text-emerald-400" /> Sanctuary Log Book & Analytics
          </h2>
          <p className="text-xs text-gray-400">Track your deep mindfulness focus journeys over the grid.</p>
        </div>
        {confirmClear ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetHistory}
              className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-rose-200 hover:text-white px-3 py-1.5 rounded-full border border-rose-400/40 bg-rose-500/20 transition-colors cursor-pointer"
            >
              Confirm Clear
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="text-[10px] uppercase font-bold text-gray-400 hover:text-white px-2.5 py-1.5 rounded-full border border-white/10 bg-white/5 transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-gray-400 hover:text-red-400 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 transition-colors cursor-pointer"
          >
            <RefreshCcw className="h-3 w-3" /> Clear History
          </button>
        )}
      </div>

      {/* Sanctuary Usage Summary (Live Local Tracker) */}
      <div className="vision-pro-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-cyan-400" />
            <span className="font-semibold text-xs text-white uppercase tracking-wider">
              Sanctuary Usage Summary
            </span>
          </div>
          <span className="text-[10px] font-mono text-cyan-300 bg-cyan-500/10 px-2.5 py-1 rounded-full border border-cyan-500/20">
            Most Visited: {usageSummary.mostVisitedSanctuary}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-black/35 border border-white/5 space-y-1">
            <span className="text-[10px] font-mono uppercase text-gray-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-cyan-400" /> Total Calm Time
            </span>
            <div className="text-2xl font-bold font-mono text-white">
              {usageSummary.formattedTotalTime}
            </div>
            <p className="text-[11px] text-gray-400">
              Across {usageSummary.totalSessions} sessions &amp; rituals
            </p>
          </div>

          <div className="p-4 rounded-xl bg-black/35 border border-white/5 space-y-2.5">
            <span className="text-[10px] font-mono uppercase text-gray-400 block">
              Space Time Distribution
            </span>
            {usageSummary.spaceBreakdown.map((item) => (
              <div key={item.spaceId} className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-gray-200 font-medium">{item.spaceName}</span>
                  <span className="font-mono text-gray-300 tabular-nums">
                    {item.formattedTime} ({item.percentOfTotal}%)
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${item.accentColor}`}
                    style={{ width: `${Math.max(item.percentOfTotal, item.sessionCount > 0 ? 4 : 0)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-[10px] font-mono uppercase text-gray-400 block">
            Recent Sanctuary Rituals &amp; Sessions
          </span>
          <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
            {usageSummary.history.length === 0 ? (
              <div className="text-center py-6 text-gray-500 text-xs">
                History cleared. Enter any Sanctuary room to start recording calm time.
              </div>
            ) : (
              usageSummary.history.map((entry) => (
                <div
                  key={entry.id}
                  className="p-2.5 rounded-xl bg-black/30 border border-white/5 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-white truncate">{entry.actionLabel}</div>
                    <div className="text-[10px] text-gray-400 truncate">
                      {entry.spaceName} • {entry.subspaceName} • {entry.timestampLabel}
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-cyan-200 shrink-0 tabular-nums">
                    {entry.durationLabel}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Key Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="vision-pro-card rounded-2xl p-5 flex items-center gap-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/10 rounded-full blur-xl" />
          <div className="p-3.5 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Flame className="h-6 w-6 animate-pulse" />
          </div>
          <div>
            <span className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold">Active Streak</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-2xl font-bold font-mono text-white">{stats.streakDays}</span>
              <span className="text-xs text-gray-400">days</span>
            </div>
            <p className="text-[10px] text-gray-500 mt-1">Concurring daily visits</p>
          </div>
        </div>

        <div className="vision-pro-card rounded-2xl p-5 flex items-center gap-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-cyan-500/10 rounded-full blur-xl" />
          <div className="p-3.5 rounded-2xl bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
            <Hourglass className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold">Focused Energy</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-2xl font-bold font-mono text-white">{stats.totalMinutes}</span>
              <span className="text-xs text-gray-400">mins</span>
            </div>
            <p className="text-[10px] text-gray-500 mt-1">Total synthesized focus time</p>
          </div>
        </div>

        <div className="vision-pro-card rounded-2xl p-5 flex items-center gap-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-purple-500/10 rounded-full blur-xl" />
          <div className="p-3.5 rounded-2xl bg-purple-500/10 text-purple-300 border border-purple-500/20">
            <Trophy className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold">Mindfulness Tier</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-2xl font-bold font-mono text-white">Lvl {levelInfo.level}</span>
            </div>
            <p className="text-[10px] text-gray-500 mt-1">
              {30 - levelInfo.currentMinsInLevel} mins to next tier
            </p>
          </div>
        </div>
      </div>

      {/* SLEEK DARK-THEMED RECHARTS LINE/AREA CHART */}
      <div className="vision-pro-card rounded-2xl p-6 relative overflow-hidden space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-cyan-400" />
            <span className="font-semibold text-xs text-white uppercase tracking-wider">7-Day Focus Session Velocity</span>
          </div>
          <span className="text-[10px] font-mono text-emerald-300 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
            Live Recharts Analytics
          </span>
        </div>

        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="focusGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.6} />
                  <stop offset="50%" stopColor="#06b6d4" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#a855f7" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" vertical={false} />
              <XAxis dataKey="name" stroke="#6b7280" tick={{ fill: "#9ca3af", fontSize: 11 }} axisLine={{ stroke: "rgba(255,255,255,0.1)" }} />
              <YAxis stroke="#6b7280" tick={{ fill: "#9ca3af", fontSize: 11 }} axisLine={{ stroke: "rgba(255,255,255,0.1)" }} />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="minutes"
                stroke="#10b981"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#focusGradient)"
                dot={{ fill: "#06b6d4", r: 4, strokeWidth: 2, stroke: "#ffffff" }}
                activeDot={{ r: 7, fill: "#a855f7", stroke: "#ffffff", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Level progression bar */}
      <div className="vision-pro-card rounded-2xl p-5">
        <div className="flex justify-between items-center text-xs text-gray-300 mb-2.5">
          <span className="font-semibold text-white">Tier Progress ({levelInfo.currentMinsInLevel}/30 mins)</span>
          <span className="text-purple-300 font-mono font-bold">Tier {levelInfo.level}</span>
        </div>
        <div className="w-full h-2.5 bg-black/40 rounded-full border border-white/5 overflow-hidden">
          <div
            style={{ width: `${levelInfo.progressPercent}%` }}
            className="h-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-amber-400 rounded-full shadow-[0_0_12px_rgba(16,185,129,0.5)]"
          />
        </div>
      </div>

      {/* Historical Sessions List */}
      <div className="vision-pro-card rounded-2xl p-5">
        <div className="flex items-center gap-2 border-b border-white/10 pb-3 mb-4">
          <Calendar className="h-4 w-4 text-cyan-400" />
          <span className="font-semibold text-xs text-white uppercase tracking-wider">Historical Sessions</span>
        </div>

        <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
          {history.length === 0 ? (
            <div className="text-center py-12 text-gray-500 text-xs">
              No sessions completed yet. Initiate a timer session inside any atmosphere to log focus stats!
            </div>
          ) : (
            history
              .slice()
              .reverse()
              .map((session) => (
                <div
                  key={session.id}
                  className="p-3.5 bg-black/30 border border-white/5 rounded-xl text-xs hover:border-emerald-500/20 transition-all space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                      <div>
                        <span className="font-semibold text-white block">{session.spaceName} Session</span>
                        <span className="text-[10px] text-gray-400 mt-0.5 block">
                          {new Date(session.date).toLocaleDateString()} at{" "}
                          {new Date(session.date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono">
                        +{session.durationMinutes} mins
                      </span>
                      <button
                        onClick={() => {
                          if (editingNoteId === session.id) {
                            setEditingNoteId(null);
                          } else {
                            setEditingNoteId(session.id);
                            setNoteDraft(session.notes || "");
                          }
                        }}
                        className="p-1 rounded bg-white/5 hover:bg-white/10 text-gray-400 hover:text-cyan-300 transition-colors cursor-pointer"
                        title="Edit reflection note"
                      >
                        <Edit2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  {editingNoteId === session.id ? (
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="text"
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        placeholder="Add reflection note..."
                        className="flex-1 bg-black/50 border border-cyan-500/30 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-cyan-400"
                        autoFocus
                      />
                      <button
                        onClick={() => handleSaveNote(session.id)}
                        className="px-2.5 py-1 bg-cyan-400 text-black font-bold rounded-lg text-[10px] hover:bg-cyan-300 transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="h-3 w-3" /> Save
                      </button>
                    </div>
                  ) : session.notes ? (
                    <div className="text-[11px] text-gray-300 italic bg-white/5 p-2 rounded-lg border border-white/5 flex items-start gap-1.5">
                      <FileText className="h-3.5 w-3.5 text-cyan-400 shrink-0 mt-0.5" />
                      <span>"{session.notes}"</span>
                    </div>
                  ) : null}
                </div>
              ))
          )}
        </div>
      </div>
    </div>
  );
}
