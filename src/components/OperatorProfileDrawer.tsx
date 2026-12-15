import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Award,
  Sparkles,
  Clock,
  Heart,
  Brain,
  ShieldCheck,
  Zap,
  ArrowRight,
  Compass,
  TreePine,
  Headphones,
  MessageSquare,
  CheckCircle2,
  Calendar,
  Flame,
  Activity,
  Smile,
  RefreshCw,
  Trash2,
} from "lucide-react";
import {
  OverallPersonaProfile,
  SpaceSummary24h,
  ProfileUsageSummary,
  getOverallPersonaProfile,
  get24HourSpaceProfiles,
  getActivitySessions,
  getProfileSummary,
  clearActivityHistory,
  ActivitySession,
} from "../lib/activityTracker";
import { soundEngine } from "../lib/soundEngine";

interface OperatorProfileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToSpace?: (spaceId: "library" | "lofi" | "ghibli") => void;
}

export default function OperatorProfileDrawer({
  isOpen,
  onClose,
  onNavigateToSpace,
}: OperatorProfileDrawerProps) {
  // Navigation level: "overview" | "library" | "lofi" | "ghibli"
  const [selectedSpaceId, setSelectedSpaceId] = useState<"library" | "lofi" | "ghibli" | null>(null);
  const [overallProfile, setOverallProfile] = useState<OverallPersonaProfile | null>(null);
  const [spaceSummaries, setSpaceSummaries] = useState<SpaceSummary24h[]>([]);
  const [sessions, setSessions] = useState<ActivitySession[]>([]);
  const [usageSummary, setUsageSummary] = useState<ProfileUsageSummary | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const loadProfileData = () => {
    setOverallProfile(getOverallPersonaProfile());
    setSpaceSummaries(get24HourSpaceProfiles());
    setSessions(getActivitySessions());
    setUsageSummary(getProfileSummary());
  };

  // Load fresh data when opened or when activity updates
  useEffect(() => {
    if (isOpen) {
      loadProfileData();
      setConfirmClear(false);
    } else {
      setSelectedSpaceId(null);
      setConfirmClear(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onUpdated = () => loadProfileData();
    window.addEventListener("sukoon_activity_updated", onUpdated);
    return () => window.removeEventListener("sukoon_activity_updated", onUpdated);
  }, [isOpen]);

  if (!isOpen || !overallProfile) return null;

  const selectedSpaceSummary = spaceSummaries.find((s) => s.spaceId === selectedSpaceId);
  const spaceSpecificSessions = selectedSpaceId
    ? sessions.filter((s) => s.spaceId === selectedSpaceId).slice(0, 10)
    : [];

  const handleSelectSpace = (spaceId: "library" | "lofi" | "ghibli") => {
    soundEngine.playMechanicalClick("crisp");
    setSelectedSpaceId(spaceId);
  };

  const handleBackToOverview = () => {
    soundEngine.playMechanicalClick("soft");
    setSelectedSpaceId(null);
  };

  const handleLaunchSpace = (spaceId: "library" | "lofi" | "ghibli") => {
    soundEngine.playMechanicalClick("crisp");
    onClose();
    onNavigateToSpace?.(spaceId);
  };

  const getSpaceIcon = (spaceId: string) => {
    switch (spaceId) {
      case "library":
        return <TreePine className="w-5 h-5 text-amber-400" />;
      case "lofi":
        return <Headphones className="w-5 h-5 text-purple-400" />;
      case "ghibli":
        return <MessageSquare className="w-5 h-5 text-rose-400" />;
      default:
        return <Compass className="w-5 h-5 text-cyan-400" />;
    }
  };

  const getSpaceThemeStyles = (spaceId: string) => {
    switch (spaceId) {
      case "library":
        return {
          border: "border-amber-400/30 hover:border-amber-400/60",
          glow: "from-amber-500/15 via-stone-900/60 to-black/90",
          badge: "bg-amber-400/10 text-amber-300 border-amber-400/20",
          accentText: "text-amber-400",
        };
      case "lofi":
        return {
          border: "border-purple-400/30 hover:border-purple-400/60",
          glow: "from-purple-500/15 via-stone-900/60 to-black/90",
          badge: "bg-purple-400/10 text-purple-300 border-purple-400/20",
          accentText: "text-purple-400",
        };
      case "ghibli":
        return {
          border: "border-rose-400/30 hover:border-rose-400/60",
          glow: "from-rose-500/15 via-stone-900/60 to-black/90",
          badge: "bg-rose-400/10 text-rose-300 border-rose-400/20",
          accentText: "text-rose-400",
        };
      default:
        return {
          border: "border-cyan-400/30 hover:border-cyan-400/60",
          glow: "from-cyan-500/15 via-stone-900/60 to-black/90",
          badge: "bg-cyan-400/10 text-cyan-300 border-cyan-400/20",
          accentText: "text-cyan-400",
        };
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-md transition-opacity">
      {/* Background click dismiss */}
      <div className="flex-1" onClick={onClose} />

      {/* Main Glass Drawer Container */}
      <motion.div
        initial={{ x: "100%", opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: "100%", opacity: 0 }}
        transition={{ type: "spring", damping: 28, stiffness: 220 }}
        className="w-full max-w-2xl h-full bg-[#07090e]/95 border-l border-white/10 backdrop-blur-3xl shadow-[0_0_80px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden"
      >
        {/* ========================================================================= */}
        {/* TOP DRAWER HEADER WITH BREADCRUMB                                        */}
        {/* ========================================================================= */}
        <div className="p-5 sm:p-6 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            {selectedSpaceId ? (
              <button
                onClick={handleBackToOverview}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-xs font-mono text-stone-300 hover:text-white border border-white/10 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Overview</span>
              </button>
            ) : null}

            <div className="flex items-center gap-2 truncate text-left">
              <span className="text-xs font-mono uppercase tracking-widest text-amber-300 font-bold">
                Operator Profile
              </span>
              {selectedSpaceId && (
                <>
                  <span className="text-stone-500 font-mono">/</span>
                  <span className="text-xs font-semibold text-white truncate">
                    {selectedSpaceSummary?.spaceName} Analysis
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[9px] font-mono px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              24H Cycle Active
            </span>

            <button
              onClick={() => {
                soundEngine.playMechanicalClick("drawer");
                onClose();
              }}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-stone-400 hover:text-white transition-colors cursor-pointer"
              aria-label="Close Profile Drawer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* BODY CONTENT: FLUID SLIDE BETWEEN OVERVIEW & 1-LEVEL DEEP ANALYSIS        */}
        {/* ========================================================================= */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 relative">
          <AnimatePresence mode="wait">
            {!selectedSpaceId ? (
              /* =================================================================== */
              /* LEVEL 1: TOP PERSONA PROFILE & 3 CURATED SPACES OVERVIEW           */
              /* =================================================================== */
              <motion.div
                key="profile-overview"
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                transition={{ duration: 0.22 }}
                className="space-y-6"
              >
                {/* 1. TOP SPACE-OCCUPYING SCREEN: PERSONA PROFILE & KPI DASHBOARD */}
                <div className="rounded-3xl bg-gradient-to-br from-white/[0.04] to-black/60 border border-white/10 p-5 sm:p-6 shadow-2xl relative overflow-hidden space-y-5">
                  {/* Subtle Volumetric Accent Ambient Glow */}
                  <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />
                  <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-48 h-48 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

                  {/* Operator Header Pill & Tier */}
                  <div className="flex flex-wrap items-center justify-between gap-3 relative z-10">
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 via-pink-500 to-cyan-500 p-[2px] shadow-[0_0_20px_rgba(245,158,11,0.35)] shrink-0">
                        <div className="w-full h-full rounded-[14px] bg-[#07090e] flex items-center justify-center font-mono font-bold text-base text-amber-300">
                          {overallProfile.operatorName
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-base font-bold text-white tracking-wide">
                            {overallProfile.operatorName}
                          </h2>
                          <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300">
                            LEVEL 07
                          </span>
                        </div>
                        <p className="text-[11px] font-mono text-stone-400 mt-0.5">
                          {overallProfile.tierTitle}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end">
                      <span className="text-xs font-mono font-bold text-amber-300">
                        {overallProfile.totalPoints} Pts Accrued
                      </span>
                      <span className="text-[9px] font-mono text-emerald-400 flex items-center gap-1">
                        <Flame className="w-3 h-3 text-rose-400" />
                        {overallProfile.streakDays}-Day Consistent Streak
                      </span>
                    </div>
                  </div>

                  {/* 4 CORE EXECUTIVE METRICS REQUIRED BY SPEC: MOOD SWINGS, PATIENCE, FOCUS TIME, PROGRESS STEP-UP */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 relative z-10">
                    
                    {/* Metric 1: Mood Swings & Equilibrium Index */}
                    <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                      <div className="flex items-center justify-between text-stone-400">
                        <span className="text-[10px] font-mono uppercase tracking-wider flex items-center gap-1.5">
                          <Activity className="w-3.5 h-3.5 text-cyan-400" />
                          Mood Swings &amp; Equilibrium
                        </span>
                        <span className="text-xs font-mono font-bold text-cyan-300">
                          {overallProfile.moodEquilibriumPercent}%
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-white">
                        {overallProfile.moodSwingsIndex}
                      </div>
                      {/* Mini Stability Wave Bar */}
                      <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full transition-all duration-500"
                          style={{ width: `${overallProfile.moodEquilibriumPercent}%` }}
                        />
                      </div>
                      <p className="text-[9px] font-mono text-stone-400">
                        Low drift across transitions; harmonic resonance calm.
                      </p>
                    </div>

                    {/* Metric 2: Patience Level */}
                    <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                      <div className="flex items-center justify-between text-stone-400">
                        <span className="text-[10px] font-mono uppercase tracking-wider flex items-center gap-1.5">
                          <Brain className="w-3.5 h-3.5 text-amber-400" />
                          Patience Level
                        </span>
                        <span className="text-xs font-mono font-bold text-amber-300">
                          {overallProfile.patienceLevel} / 10
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-white">
                        {overallProfile.patienceStatus}
                      </div>
                      {/* Coherence progress indicator */}
                      <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-amber-400 to-orange-400 rounded-full transition-all duration-500"
                          style={{ width: `${overallProfile.patienceLevel * 10}%` }}
                        />
                      </div>
                      <p className="text-[9px] font-mono text-stone-400">
                        Sustained 4-4-4 rhythm without premature task exits.
                      </p>
                    </div>

                    {/* Metric 3: 24-Hour Focus Time Summary */}
                    <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                      <div className="flex items-center justify-between text-stone-400">
                        <span className="text-[10px] font-mono uppercase tracking-wider flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-purple-400" />
                          Focus Time (Last 24H)
                        </span>
                        <span className="text-xs font-mono font-bold text-purple-300">
                          {Math.floor(overallProfile.totalFocusMinutes24h / 60)}h{" "}
                          {overallProfile.totalFocusMinutes24h % 60}m
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-white">
                        {overallProfile.totalFocusMinutes24h} of {overallProfile.dailyGoalMinutes} min goal
                      </div>
                      <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-purple-400 to-pink-400 rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.min(
                              100,
                              (overallProfile.totalFocusMinutes24h /
                                overallProfile.dailyGoalMinutes) *
                                100
                            )}%`,
                          }}
                        />
                      </div>
                      <p className="text-[9px] font-mono text-stone-400">
                        Aggregated across Study, Reflecting, and Chat Cabins.
                      </p>
                    </div>

                    {/* Metric 4: 24-Hour Recalibration & Stepping Up Momentum */}
                    <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                      <div className="flex items-center justify-between text-stone-400">
                        <span className="text-[10px] font-mono uppercase tracking-wider flex items-center gap-1.5">
                          <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                          24H Stepping-Up Trend
                        </span>
                        <span className="text-xs font-mono font-bold text-emerald-300">
                          +{overallProfile.momentumPercent}% Momentum
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-emerald-200 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>Consistent Upward Step</span>
                      </div>
                      <div className="flex items-center justify-between text-[9px] font-mono text-stone-400 pt-1 border-t border-white/5">
                        <span className="flex items-center gap-1 text-stone-300">
                          <RefreshCw className="w-3 h-3 text-cyan-400" />
                          Recalibrates in {overallProfile.hoursUntilRecalibration}h
                        </span>
                        <span className="text-emerald-400 font-bold">Never steps down</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 1B. SANCTUARY USAGE SUMMARY & CHRONOLOGICAL LOGBOOK */}
                {usageSummary && (
                  <div className="rounded-3xl bg-white/[0.03] border border-white/10 p-5 space-y-4 shadow-xl">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                      <div>
                        <h3 className="text-xs font-mono uppercase tracking-widest text-cyan-300 font-bold">
                          Sanctuary Usage Summary
                        </h3>
                        <p className="text-[11px] text-stone-400 mt-0.5">
                          Cumulative calm presence &amp; chronological ritual history
                        </p>
                      </div>

                      {confirmClear ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playMechanicalClick("crisp");
                              clearActivityHistory();
                              setConfirmClear(false);
                              loadProfileData();
                            }}
                            className="px-3 py-1.5 rounded-full bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200 text-[10px] font-semibold cursor-pointer transition-colors"
                          >
                            Confirm Clear
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmClear(false)}
                            className="px-2.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-stone-300 text-[10px] cursor-pointer transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmClear(true)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-rose-500/15 border border-white/10 hover:border-rose-400/30 text-[10px] font-mono text-stone-300 hover:text-rose-200 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Clear History</span>
                        </button>
                      )}
                    </div>

                    {/* Total Calm Time & Most-Visited Sanctuary */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5">
                        <span className="text-[10px] font-mono uppercase text-stone-400 block">
                          Total Calm Time
                        </span>
                        <div className="text-lg font-bold font-mono text-white mt-0.5">
                          {usageSummary.formattedTotalTime}
                        </div>
                        <span className="text-[10px] text-stone-400">
                          {usageSummary.totalSessions} logged activities
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5">
                        <span className="text-[10px] font-mono uppercase text-stone-400 block">
                          Most-Visited Sanctuary
                        </span>
                        <div className="text-sm font-bold text-amber-200 mt-1 truncate">
                          {usageSummary.mostVisitedSanctuary}
                        </div>
                        <span className="text-[10px] text-stone-400">
                          Primary emotional anchor
                        </span>
                      </div>
                    </div>

                    {/* Visual Space-by-Space Time Distribution */}
                    <div className="space-y-2.5">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400 block">
                        Space-by-Space Time Distribution
                      </span>
                      {usageSummary.spaceBreakdown.map((item) => (
                        <div key={item.spaceId} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-stone-200">{item.spaceName}</span>
                            <span className="font-mono text-[11px] text-stone-300 tabular-nums">
                              {item.formattedTime} ({item.percentOfTotal}%)
                            </span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className={`h-full rounded-full bg-gradient-to-r ${item.accentColor} transition-all duration-500`}
                              style={{ width: `${Math.max(item.percentOfTotal, item.sessionCount > 0 ? 4 : 0)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Chronological Activity & Ritual History */}
                    <div className="space-y-2 pt-1">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400 block">
                        Chronological Activity &amp; Rituals
                      </span>
                      <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                        {usageSummary.history.length === 0 ? (
                          <div className="p-3.5 rounded-xl bg-black/30 border border-white/5 text-center text-xs text-stone-400">
                            History cleared. Enter any sanctuary room to begin logging calm sessions.
                          </div>
                        ) : (
                          usageSummary.history.map((entry) => (
                            <div
                              key={entry.id}
                              className="p-2.5 rounded-xl bg-black/35 border border-white/5 flex items-center justify-between gap-2 text-xs"
                            >
                              <div className="min-w-0">
                                <div className="font-medium text-white truncate">
                                  {entry.actionLabel}
                                </div>
                                <div className="text-[10px] text-stone-400 truncate">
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
                )}

                {/* 2. THREE CURATED SPACES PROFILES (NAVIGABLE 1-LEVEL DEEP) */}
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between px-1">
                    <div>
                      <h3 className="text-xs font-mono uppercase tracking-widest text-stone-300 font-bold">
                        Curated Spaces Profiles (24H Breakdown)
                      </h3>
                      <p className="text-[10px] font-mono text-stone-500">
                        Click any space to analyze cognitive strengths &amp; session logs
                      </p>
                    </div>
                    <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-stone-400">
                      3 Spaces Calibrated
                    </span>
                  </div>

                  <div className="space-y-3">
                    {spaceSummaries.map((summary) => {
                      const styles = getSpaceThemeStyles(summary.spaceId);

                      return (
                        <div
                          key={summary.spaceId}
                          onClick={() => handleSelectSpace(summary.spaceId)}
                          className={`w-full p-4 sm:p-5 rounded-2xl bg-gradient-to-r ${styles.glow} border ${styles.border} transition-all duration-300 cursor-pointer group hover:scale-[1.01] shadow-lg`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className="p-2.5 rounded-xl bg-black/50 border border-white/10 shrink-0 group-hover:scale-105 transition-transform">
                                {getSpaceIcon(summary.spaceId)}
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <h4 className="text-sm font-bold text-white group-hover:text-amber-200 transition-colors">
                                    {summary.spaceName}
                                  </h4>
                                  <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full border ${styles.badge}`}>
                                    {summary.totalMinutes} min logged
                                  </span>
                                </div>
                                <p className="text-[10px] font-mono text-stone-400 mt-0.5">
                                  {summary.curatedRole}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-xs font-mono font-bold text-white">
                                +{summary.pointsAccrued} Pts
                              </span>
                              <ChevronRight className="w-4 h-4 text-stone-400 group-hover:text-white group-hover:translate-x-1 transition-all" />
                            </div>
                          </div>

                          {/* Strengths & Emotional State Summary */}
                          <div className="mt-3 pt-3 border-t border-white/5 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] font-mono">
                            <div className="flex items-center gap-1.5 text-stone-300">
                              <Smile className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                              <span className="text-stone-400">State:</span>
                              <span className="font-semibold text-white">{summary.emotionalState}</span>
                            </div>

                            <div className="flex items-center gap-1.5 text-stone-300">
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              <span className="text-stone-400">Top Strength:</span>
                              <span className="font-semibold text-emerald-300 truncate">
                                {summary.strengths[0]}
                              </span>
                            </div>
                          </div>

                          {/* Stepping up visual bar */}
                          <div className="mt-2.5 flex items-center justify-between text-[9px] font-mono text-stone-400">
                            <div className="w-2/3 bg-white/10 h-1 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-emerald-400 rounded-full"
                                style={{ width: `${summary.progressPercent}%` }}
                              />
                            </div>
                            <span className="text-emerald-400 flex items-center gap-0.5">
                              <TrendingUp className="w-2.5 h-2.5" /> Stepping Up
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            ) : (
              /* =================================================================== */
              /* LEVEL 2: DEEP DIVE SPACE PROFILE (SLIDE IN WITH BREADCRUMB)         */
              /* =================================================================== */
              <motion.div
                key={`profile-deep-${selectedSpaceId}`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.22 }}
                className="space-y-6"
              >
                {selectedSpaceSummary && (
                  <>
                    {/* Deep Space Hero Card */}
                    <div className="rounded-3xl bg-gradient-to-br from-white/[0.05] to-black/70 border border-white/10 p-5 sm:p-6 shadow-2xl space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-3 rounded-2xl bg-black/60 border border-white/15">
                            {getSpaceIcon(selectedSpaceSummary.spaceId)}
                          </div>
                          <div>
                            <span className="text-[10px] font-mono uppercase tracking-widest text-amber-300 font-bold">
                              Deep 24-Hour Space Analysis
                            </span>
                            <h3 className="text-lg font-bold text-white">
                              {selectedSpaceSummary.spaceName}
                            </h3>
                          </div>
                        </div>

                        <button
                          onClick={() => handleLaunchSpace(selectedSpaceSummary.spaceId)}
                          className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)] active:scale-95 cursor-pointer"
                        >
                          <span>Launch Space</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <p className="text-xs text-stone-300 leading-relaxed font-sans">
                        {selectedSpaceSummary.curatedRole}. Monitored continuously to safeguard your
                        baseline against sensory fatigue and overstimulation.
                      </p>

                      {/* 3 Metric Pills */}
                      <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-white/10">
                        <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 text-center">
                          <span className="text-[9px] font-mono text-stone-400 uppercase block">
                            24h Stillness
                          </span>
                          <span className="text-base font-bold font-mono text-white">
                            {selectedSpaceSummary.totalMinutes}m
                          </span>
                        </div>
                        <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 text-center">
                          <span className="text-[9px] font-mono text-stone-400 uppercase block">
                            Resonance Pts
                          </span>
                          <span className="text-base font-bold font-mono text-amber-300">
                            +{selectedSpaceSummary.pointsAccrued}
                          </span>
                        </div>
                        <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 text-center">
                          <span className="text-[9px] font-mono text-stone-400 uppercase block">
                            Equilibrium
                          </span>
                          <span className="text-base font-bold font-mono text-emerald-300">
                            {selectedSpaceSummary.equilibriumScore}%
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Section 1: Strengths Acquired in Last 24 Hours */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        <h4 className="text-xs font-mono uppercase tracking-wider text-white font-bold">
                          Cognitive &amp; Somatic Strengths (Last 24 Hours)
                        </h4>
                      </div>

                      <div className="space-y-2">
                        {selectedSpaceSummary.strengths.map((str, idx) => (
                          <div
                            key={idx}
                            className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 flex items-start gap-3"
                          >
                            <div className="w-6 h-6 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0 mt-0.5">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </div>
                            <div>
                              <div className="text-xs font-semibold text-white">{str}</div>
                              <p className="text-[10px] font-mono text-stone-400 mt-0.5">
                                Calibrated and reinforced during your recent session blocks.
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Section 2: Emotional State Analysis */}
                    <div className="p-4 rounded-2xl bg-cyan-500/[0.03] border border-cyan-500/20 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-300 font-bold flex items-center gap-1.5">
                          <Smile className="w-3.5 h-3.5 text-cyan-400" />
                          Emotional State Diagnostic
                        </span>
                        <span className="text-[10px] font-mono text-stone-400">
                          Updated every 24 hours
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-white">
                        {selectedSpaceSummary.emotionalState}
                      </div>
                      <p className="text-[10px] font-mono text-stone-300 leading-relaxed">
                        Evaluated via session coherence, breathing depth alignment, and continuous
                        listening duration without abrupt tab switching.
                      </p>
                    </div>

                    {/* Section 3: Space Activity Summary in Last 24 Hours */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-amber-400" />
                          <h4 className="text-xs font-mono uppercase tracking-wider text-white font-bold">
                            Recent 24H Session Timeline
                          </h4>
                        </div>
                        <span className="text-[9px] font-mono text-stone-400">
                          {spaceSpecificSessions.length} Recorded
                        </span>
                      </div>

                      <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                        {spaceSpecificSessions.length === 0 ? (
                          <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 text-center text-stone-400 font-mono text-xs">
                            No dedicated sessions recorded in this space within 24h.
                          </div>
                        ) : (
                          spaceSpecificSessions.map((s) => (
                            <div
                              key={s.id}
                              className="p-3 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between text-xs"
                            >
                              <div>
                                <div className="font-semibold text-white">{s.subspaceName}</div>
                                <div className="text-[10px] font-mono text-stone-400 mt-0.5">
                                  {s.timestamp} • {s.durationMinutes} min
                                </div>
                              </div>
                              <span className="text-xs font-mono font-bold text-amber-300">
                                +{s.pointsEarned} Pts
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Bottom Step-up Guarantee Accord */}
                    <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between text-[10px] font-mono text-stone-300">
                      <span className="flex items-center gap-1.5 text-emerald-400">
                        <TrendingUp className="w-3.5 h-3.5" />
                        24-Hour Evaluation Status: Stepping Up (+{selectedSpaceSummary.progressPercent}%)
                      </span>
                      <button
                        onClick={handleBackToOverview}
                        className="text-stone-400 hover:text-white underline cursor-pointer"
                      >
                        Return to All Profiles
                      </button>
                    </div>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
