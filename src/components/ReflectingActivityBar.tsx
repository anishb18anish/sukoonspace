import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  History,
  RotateCcw,
  Sparkles,
  Clock,
  TrendingUp,
  Award,
  Zap,
  ChevronUp,
  ChevronDown,
  X,
  Flame,
  CheckCircle2,
  TreePine,
  Leaf,
  Snowflake,
  Layers,
  ArrowRight,
  Moon,
  Fish,
} from "lucide-react";
import {
  ActivitySession,
  getActivitySessions,
  getLastReflectingSession,
  getTotalPoints,
  calculateTieredPoints,
} from "../lib/activityTracker";
import { soundEngine } from "../lib/soundEngine";
import {
  getCachedStreamSession,
  CachedStreamSession,
} from "../lib/streamSessionCache";

interface ReflectingActivityBarProps {
  onResumeSubspace: (subspaceId: "relax" | "greenhouse" | "snow" | "lantern" | "aquarium", resumeCachedStream?: boolean) => void;
  currentSubspace?: string;
  isDeepFocus?: boolean;
}

export default function ReflectingActivityBar({
  onResumeSubspace,
  currentSubspace = "hud",
  isDeepFocus = false,
}: ReflectingActivityBarProps) {
  const [sessions, setSessions] = useState<ActivitySession[]>([]);
  const [lastSession, setLastSession] = useState<ActivitySession | null>(null);
  const [cachedStream, setCachedStream] = useState<CachedStreamSession | null>(null);
  const [totalPoints, setTotalPoints] = useState<number>(1450);
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);
  const [livePointsAccrued, setLivePointsAccrued] = useState(0);
  const [liveDurationSeconds, setLiveDurationSeconds] = useState(0);

  // Sync sessions on mount and on storage events
  const refreshData = () => {
    const list = getActivitySessions();
    const reflecting = list.filter((s) => s.spaceId === "library");
    setSessions(reflecting);
    setLastSession(reflecting[0] || null);
    setTotalPoints(getTotalPoints());
    setCachedStream(getCachedStreamSession());
  };

  useEffect(() => {
    refreshData();

    const handleUpdate = () => refreshData();
    window.addEventListener("sukoon_activity_updated", handleUpdate);
    window.addEventListener("sukoon_stream_session_cached", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      window.removeEventListener("sukoon_activity_updated", handleUpdate);
      window.removeEventListener("sukoon_stream_session_cached", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  // Live timer & point ticker for reflecting space presence
  useEffect(() => {
    const timer = setInterval(() => {
      setLiveDurationSeconds((prev) => {
        const next = prev + 1;
        const tiered = calculateTieredPoints(next, isDeepFocus, 0);
        setLivePointsAccrued(tiered.totalPoints);
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isDeepFocus]);

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s < 10 ? "0" : ""}${s}s`;
  };

  // Determine icon & clean name for last session
  const getSubspaceIcon = (subspaceId: string) => {
    switch (subspaceId) {
      case "relax":
        return <TreePine className="w-4 h-4 text-emerald-400" />;
      case "greenhouse":
        return <Leaf className="w-4 h-4 text-teal-400" />;
      case "snow":
        return <Snowflake className="w-4 h-4 text-cyan-400" />;
      case "lantern":
        return <Moon className="w-4 h-4 text-amber-300" />;
      case "aquarium":
        return <Fish className="w-4 h-4 text-emerald-300" />;
      case "lapdesk":
        return <Layers className="w-4 h-4 text-amber-400" />;
      default:
        return <TreePine className="w-4 h-4 text-emerald-400" />;
    }
  };

  const hasCachedStream = !!cachedStream;
  const activeSubspaceId: "relax" | "greenhouse" | "snow" | "lantern" | "aquarium" = hasCachedStream
    ? "relax"
    : (lastSession?.subspaceId === "greenhouse" || lastSession?.subspaceId === "snow" || lastSession?.subspaceId === "lantern" || lastSession?.subspaceId === "aquarium"
      ? lastSession.subspaceId
      : "relax");

  const activeSubspaceName = hasCachedStream
    ? cachedStream.videoTitle
    : (lastSession?.subspaceName || "Nature Sanctuary & Stream");

  const handleResumeClick = () => {
    soundEngine.playMechanicalClick("crisp");
    if (hasCachedStream) {
      onResumeSubspace("relax", true);
    } else {
      onResumeSubspace(activeSubspaceId, false);
    }
  };

  const handleToggleHistory = () => {
    soundEngine.playMechanicalClick("soft");
    setHistoryDrawerOpen((prev) => !prev);
  };

  return (
    <div className="w-full relative z-30 pt-2 pb-1">
      {/* ========================================================================= */}
      {/* DOCKED GLASS ACTIVITY BAR                                                */}
      {/* ========================================================================= */}
      <div className="w-full rounded-2xl bg-[#080a10]/85 border border-white/10 hover:border-amber-400/30 backdrop-blur-2xl px-4 py-3 sm:px-6 sm:py-3.5 shadow-[0_12px_40px_rgba(0,0,0,0.7),0_0_20px_rgba(245,158,11,0.06)] flex flex-wrap items-center justify-between gap-4 transition-all duration-300">
        
        {/* Left: Last Activity & Session Resumption Indicator */}
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <div className="relative shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-emerald-500/10 border border-amber-400/30 flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.2)]">
              {hasCachedStream ? (
                <TreePine className="w-4 h-4 text-cyan-400" />
              ) : (
                getSubspaceIcon(activeSubspaceId)
              )}
            </div>
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-cyan-400 border-2 border-[#080a10] animate-pulse" />
          </div>

          <div className="flex flex-col min-w-0 text-left">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono tracking-widest uppercase text-amber-300/80 font-bold flex items-center gap-1.5">
                <Clock className="w-3 h-3 text-amber-400" />
                {hasCachedStream ? "Cached Live Stream" : "Recent Activity"}
              </span>
              <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-stone-400">
                {hasCachedStream ? `Paused at ${cachedStream.formattedTime}` : (lastSession ? lastSession.timestamp : "Saved Session")}
              </span>
            </div>

            <div className="flex items-center gap-2 mt-0.5 truncate">
              <span className="text-xs sm:text-sm font-semibold text-white truncate">
                {activeSubspaceName}
              </span>
              <span className="text-[11px] font-mono text-stone-400 shrink-0">
                {hasCachedStream
                  ? `• 📍 ${cachedStream.location}`
                  : `• ${lastSession ? `${lastSession.durationMinutes} min` : "20 min"} logged`}
              </span>
            </div>
          </div>
        </div>

        {/* Center: Live Accrual & Tier Status Ticker */}
        <div className="hidden md:flex items-center gap-4 px-4 py-1.5 rounded-xl bg-white/[0.03] border border-white/5">
          <div className="flex items-center gap-2">
            <Zap className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <div className="flex flex-col">
              <span className="text-[9px] font-mono uppercase tracking-wider text-stone-400">
                Session Accrual
              </span>
              <span className="text-xs font-mono font-bold text-amber-300">
                +{livePointsAccrued} Pts • {formatDuration(liveDurationSeconds)}
              </span>
            </div>
          </div>

          <div className="h-6 w-px bg-white/10" />

          <div className="flex items-center gap-2">
            <Award className="w-3.5 h-3.5 text-emerald-400" />
            <div className="flex flex-col">
              <span className="text-[9px] font-mono uppercase tracking-wider text-stone-400">
                Resonance Tier
              </span>
              <span className="text-xs font-mono font-bold text-emerald-300">
                Tier 2 • {totalPoints} Pts Total
              </span>
            </div>
          </div>
        </div>

        {/* Right: Functional Action CTA Buttons */}
        <div className="flex items-center gap-2.5 sm:gap-3 ml-auto">
          {/* History Drawer Toggle Button */}
          <button
            onClick={handleToggleHistory}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 hover:border-white/20 text-xs font-mono text-stone-300 hover:text-white transition-all cursor-pointer active:scale-95"
            title="View Session History & Business Logs"
            aria-label="View Session History"
          >
            <History className="w-3.5 h-3.5 text-stone-400" />
            <span className="hidden sm:inline">History</span>
            {historyDrawerOpen ? (
              <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
            ) : (
              <ChevronUp className="w-3.5 h-3.5 text-stone-400" />
            )}
          </button>

          {/* Primary Function: Resume Session Button */}
          <button
            onClick={handleResumeClick}
            className="flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-bold text-xs uppercase tracking-wider transition-all duration-300 shadow-[0_0_20px_rgba(245,158,11,0.35)] hover:shadow-[0_0_30px_rgba(245,158,11,0.5)] active:scale-95 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>
              {hasCachedStream
                ? `Resume Stream (${cachedStream.formattedTime})`
                : "Resume Activity"}
            </span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* EXPANDABLE SESSION HISTORY & BUSINESS LOGS DRAWER                        */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {historyDrawerOpen && (
          <motion.div
            initial={{ opacity: 0, y: 15, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: 15, height: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="overflow-hidden mt-3"
          >
            <div className="w-full rounded-2xl bg-[#090b10]/95 border border-white/10 backdrop-blur-3xl p-5 sm:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.85)] space-y-5">
              
              {/* Header with KPI Cards */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300">
                    <History className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                      Reflecting Activity Log &amp; Tiered Accrual
                    </h3>
                    <p className="text-[10px] font-mono text-stone-400">
                      Standard business tracking for mindful presence &amp; deep flow
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setHistoryDrawerOpen(false)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-stone-400 hover:text-white transition-colors cursor-pointer"
                  aria-label="Close History"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Business Structured Performance Metrics Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5">
                  <div className="flex items-center justify-between text-stone-400 text-[10px] font-mono uppercase tracking-wider mb-1">
                    <span>Total Stillness</span>
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <div className="text-lg font-bold font-mono text-white">
                    {sessions.reduce((acc, s) => acc + s.durationMinutes, 0)} <span className="text-xs text-stone-400">min</span>
                  </div>
                  <div className="text-[9px] font-mono text-emerald-400 flex items-center gap-1 mt-1">
                    <TrendingUp className="w-3 h-3" /> +18% vs baseline
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5">
                  <div className="flex items-center justify-between text-stone-400 text-[10px] font-mono uppercase tracking-wider mb-1">
                    <span>Points Balance</span>
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <div className="text-lg font-bold font-mono text-amber-300">
                    {totalPoints} <span className="text-xs text-stone-400">pts</span>
                  </div>
                  <div className="text-[9px] font-mono text-stone-400 mt-1">
                    Tiered 10-15 pts/min
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5">
                  <div className="flex items-center justify-between text-stone-400 text-[10px] font-mono uppercase tracking-wider mb-1">
                    <span>Accrual Rate</span>
                    <Zap className="w-3.5 h-3.5 text-cyan-400" />
                  </div>
                  <div className="text-lg font-bold font-mono text-cyan-300">
                    1.25x <span className="text-xs text-stone-400">mult</span>
                  </div>
                  <div className="text-[9px] font-mono text-cyan-400 mt-1">
                    Deep Focus Synchronized
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5">
                  <div className="flex items-center justify-between text-stone-400 text-[10px] font-mono uppercase tracking-wider mb-1">
                    <span>Daily Streak</span>
                    <Flame className="w-3.5 h-3.5 text-rose-400" />
                  </div>
                  <div className="text-lg font-bold font-mono text-rose-300">
                    7 <span className="text-xs text-stone-400">days</span>
                  </div>
                  <div className="text-[9px] font-mono text-emerald-400 mt-1">
                    Stepping Up Consistent
                  </div>
                </div>
              </div>

              {/* Chronological Activity Session List */}
              <div className="space-y-2.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-stone-400 flex items-center justify-between px-1">
                  <span>Recent Recorded Sessions</span>
                  <span>{sessions.length} Sessions Logged</span>
                </div>

                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {sessions.length === 0 ? (
                    <div className="text-center py-6 text-stone-500 font-mono text-xs">
                      No reflecting sessions recorded yet. Launch a subspace to start tracking!
                    </div>
                  ) : (
                    sessions.map((sess) => (
                      <div
                        key={sess.id}
                        className="p-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-amber-400/20 transition-all flex items-center justify-between gap-3 group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="p-2 rounded-lg bg-black/40 border border-white/10 shrink-0">
                            {getSubspaceIcon(sess.subspaceId)}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-white truncate">
                              {sess.subspaceName}
                            </div>
                            <div className="text-[10px] font-mono text-stone-400 flex items-center gap-2 mt-0.5">
                              <span>{sess.timestamp}</span>
                              <span>•</span>
                              <span>{sess.durationMinutes} min</span>
                              {sess.notes && (
                                <>
                                  <span>•</span>
                                  <span className="italic text-stone-300 truncate max-w-[180px]">
                                    {sess.notes}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="flex flex-col items-end">
                            <span className="text-xs font-mono font-bold text-amber-300">
                              +{sess.pointsEarned} Pts
                            </span>
                            <span className="text-[9px] font-mono text-stone-400">
                              Base: {sess.tierBreakdown?.basePoints || 100} • Bonus: +
                              {(sess.tierBreakdown?.focusBonus || 0) +
                                (sess.tierBreakdown?.interactionBonus || 0)}
                            </span>
                          </div>

                          <button
                            onClick={() => {
                              soundEngine.playMechanicalClick("crisp");
                              const subId: "relax" | "greenhouse" | "snow" | "lantern" | "aquarium" =
                                sess.subspaceId === "greenhouse" ||
                                sess.subspaceId === "snow" ||
                                sess.subspaceId === "lantern" ||
                                sess.subspaceId === "aquarium"
                                  ? sess.subspaceId
                                  : "relax";
                              onResumeSubspace(subId);
                            }}
                            className="p-2 rounded-lg bg-white/5 hover:bg-amber-400/20 text-stone-300 hover:text-amber-300 border border-white/10 hover:border-amber-400/40 transition-colors cursor-pointer"
                            title="Re-enter this subspace"
                            aria-label={`Re-enter ${sess.subspaceName}`}
                          >
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Bottom Rule Explanation / Business Accord */}
              <div className="p-3 rounded-xl bg-amber-500/[0.04] border border-amber-500/10 flex items-center justify-between text-[10px] font-mono text-stone-300">
                <span className="flex items-center gap-1.5 text-amber-300">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Tiered Point System: 10 pts/min base + 5 pts/min deep focus + 15 pts/interaction
                </span>
                <span className="text-stone-400">Updates saved to persistent storage</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
