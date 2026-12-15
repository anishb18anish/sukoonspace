// SukoonSpace Activity Tracker & 24-Hour Evaluation Service
// Manages tiered resonance points, session logs, ritual history, and usage summaries.

export interface ActivitySession {
  id: string;
  spaceId: "library" | "lofi" | "ghibli";
  spaceName: string;
  subspaceId: string;
  subspaceName: string;
  startTime: number;
  endTime: number;
  durationSeconds: number;
  durationMinutes: number;
  pointsEarned: number;
  tierBreakdown: {
    basePoints: number;
    focusBonus: number;
    interactionBonus: number;
  };
  notes?: string;
  timestamp: string;
}

export interface RitualActivityEntry {
  id: string;
  spaceId: "library" | "lofi" | "ghibli";
  spaceName: string;
  subspaceId: string;
  subspaceName: string;
  actionLabel: string;
  durationSeconds: number;
  timestampMs: number;
}

export interface RecentActivityItem {
  id: string;
  spaceId: "library" | "lofi" | "ghibli";
  spaceName: string;
  subspaceId: string;
  subspaceName: string;
  actionLabel: string;
  durationSeconds: number;
  durationMinutes: number;
  durationLabel: string;
  timestampMs: number;
  timestampLabel: string;
  pointsEarned?: number;
}

export interface SpaceUsageBreakdownItem {
  spaceId: "library" | "lofi" | "ghibli";
  spaceName: string;
  totalSeconds: number;
  totalMinutes: number;
  formattedTime: string;
  percentOfTotal: number;
  sessionCount: number;
  accentColor: string;
}

export interface ProfileUsageSummary {
  totalCalmSeconds: number;
  totalCalmMinutes: number;
  formattedTotalTime: string;
  mostVisitedSanctuary: string;
  mostVisitedSpaceId: "library" | "lofi" | "ghibli" | null;
  totalSessions: number;
  spaceBreakdown: SpaceUsageBreakdownItem[];
  history: RecentActivityItem[];
}

export interface SpaceSummary24h {
  spaceId: "library" | "lofi" | "ghibli";
  spaceName: string;
  curatedRole: string;
  totalMinutes: number;
  pointsAccrued: number;
  strengths: string[];
  emotionalState: string;
  equilibriumScore: number;
  sessionCount: number;
  lastSessionTime: string;
  trend: "stepping_up" | "neutral";
  progressPercent: number;
}

export interface OverallPersonaProfile {
  operatorName: string;
  tierTitle: string;
  totalPoints: number;
  totalFocusMinutes24h: number;
  dailyGoalMinutes: number;
  moodSwingsIndex: string;
  moodEquilibriumPercent: number;
  patienceLevel: number;
  patienceStatus: string;
  momentumStatus: "stepping_up" | "neutral";
  momentumPercent: number;
  streakDays: number;
  hoursUntilRecalibration: number;
}

const STORAGE_KEY = "sukoon_activity_tracker_v1";
const POINTS_KEY = "sukoon_total_resonance_points_v1";
const RITUAL_LOG_KEY = "sukoon_ritual_activity_log_v1";
const CLEARED_FLAG_KEY = "sukoon_activity_cleared_v1";

const SPACE_META: Record<"library" | "lofi" | "ghibli", { name: string; color: string }> = {
  lofi: { name: "Study Space", color: "from-purple-400 to-cyan-400" },
  library: { name: "Reflecting", color: "from-amber-400 to-emerald-400" },
  ghibli: { name: "Chat", color: "from-pink-400 to-rose-400" },
};

const lastRitualLoggedAt = new Map<string, number>();

function normalizeSpaceId(space: string): "library" | "lofi" | "ghibli" {
  const lower = (space || "").toLowerCase();
  if (lower === "lofi" || lower.includes("study")) return "lofi";
  if (lower === "ghibli" || lower.includes("chat") || lower.includes("companion")) return "ghibli";
  return "library";
}

function normalizeSpaceDisplayName(spaceId: "library" | "lofi" | "ghibli", provided?: string): string {
  if (provided && ["Study Space", "Reflecting", "Chat"].includes(provided)) return provided;
  return SPACE_META[spaceId].name;
}

export function formatDurationCompact(totalSeconds: number): string {
  const secs = Math.max(0, Math.round(totalSeconds));
  if (secs === 0) return "0m";
  if (secs < 60) return `${secs}s`;
  const mins = Math.round(secs / 60);
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return remMins > 0 ? `${hrs}h ${remMins}m` : `${hrs}h`;
}

export function formatRelativeTimestamp(tsMs: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - tsMs) / 1000));
  if (diffSec < 45) return "Just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
}

// Default realistic sample sessions if initial storage is empty
const INITIAL_SAMPLE_SESSIONS: ActivitySession[] = [
  {
    id: "session-init-1",
    spaceId: "library",
    spaceName: "Reflecting",
    subspaceId: "relax",
    subspaceName: "Nature Sanctuary & Stream",
    startTime: Date.now() - 3600000 * 3,
    endTime: Date.now() - 3600000 * 3 + 1200000,
    durationSeconds: 1200,
    durationMinutes: 20,
    pointsEarned: 245,
    tierBreakdown: {
      basePoints: 200,
      focusBonus: 30,
      interactionBonus: 15,
    },
    notes: "Deep scenic contemplation along Alpine Stream",
    timestamp: "3 hours ago",
  },
  {
    id: "session-init-2",
    spaceId: "library",
    spaceName: "Reflecting",
    subspaceId: "greenhouse",
    subspaceName: "Botanical Greenhouse Portal",
    startTime: Date.now() - 3600000 * 7,
    endTime: Date.now() - 3600000 * 7 + 900000,
    durationSeconds: 900,
    durationMinutes: 15,
    pointsEarned: 180,
    tierBreakdown: {
      basePoints: 150,
      focusBonus: 15,
      interactionBonus: 15,
    },
    notes: "Gentle plant care & binaural flora hums",
    timestamp: "7 hours ago",
  },
  {
    id: "session-init-3",
    spaceId: "lofi",
    spaceName: "Study Space",
    subspaceId: "hud",
    subspaceName: "432Hz Monolith Flow Sprint",
    startTime: Date.now() - 3600000 * 14,
    endTime: Date.now() - 3600000 * 14 + 1800000,
    durationSeconds: 1800,
    durationMinutes: 30,
    pointsEarned: 390,
    tierBreakdown: {
      basePoints: 300,
      focusBonus: 60,
      interactionBonus: 30,
    },
    notes: "Monolith rhythm block without distraction",
    timestamp: "14 hours ago",
  },
  {
    id: "session-init-4",
    spaceId: "ghibli",
    spaceName: "Chat",
    subspaceId: "aichat",
    subspaceName: "Stella AI Companion Cabin",
    startTime: Date.now() - 3600000 * 19,
    endTime: Date.now() - 3600000 * 19 + 720000,
    durationSeconds: 720,
    durationMinutes: 12,
    pointsEarned: 160,
    tierBreakdown: {
      basePoints: 120,
      focusBonus: 25,
      interactionBonus: 15,
    },
    notes: "Emotional decompression and intention alignment",
    timestamp: "19 hours ago",
  },
];

function wasExplicitlyCleared(): boolean {
  try {
    return localStorage.getItem(CLEARED_FLAG_KEY) === "true";
  } catch {
    return false;
  }
}

/**
 * Retrieve all logged activity sessions
 */
export function getActivitySessions(): ActivitySession[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      if (wasExplicitlyCleared()) return [];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SAMPLE_SESSIONS));
      return INITIAL_SAMPLE_SESSIONS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Error reading activity sessions:", err);
    return wasExplicitlyCleared() ? [] : INITIAL_SAMPLE_SESSIONS;
  }
}

export function getRitualActivityLogs(): RitualActivityEntry[] {
  try {
    const raw = localStorage.getItem(RITUAL_LOG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Total lifetime resonance points balance
 */
export function getTotalPoints(): number {
  try {
    const saved = localStorage.getItem(POINTS_KEY);
    if (saved !== null) return parseInt(saved, 10) || 0;
    if (wasExplicitlyCleared()) return 0;
    const sessions = getActivitySessions();
    const sum = sessions.reduce((acc, s) => acc + (s.pointsEarned || 0), 1250);
    localStorage.setItem(POINTS_KEY, sum.toString());
    return sum;
  } catch {
    return wasExplicitlyCleared() ? 0 : 1450;
  }
}

/**
 * Add points to global wallet
 */
export function addPoints(amount: number): number {
  const current = getTotalPoints();
  const next = current + Math.max(0, amount);
  try {
    localStorage.setItem(POINTS_KEY, next.toString());
    window.dispatchEvent(new CustomEvent("sukoon_activity_updated"));
  } catch (err) {
    console.error("Error updating points:", err);
  }
  return next;
}

/**
 * Calculate tiered points based on presence, focus, and intentional interactions
 */
export function calculateTieredPoints(
  durationSeconds: number,
  isDeepFocus: boolean = false,
  interactionCount: number = 0
): { totalPoints: number; basePoints: number; focusBonus: number; interactionBonus: number } {
  const minutes = durationSeconds / 60;
  const basePoints = Math.round(minutes * 10);
  const focusBonus = isDeepFocus ? Math.round(minutes * 5) : Math.round(minutes * 2);
  const interactionBonus = interactionCount * 15;
  const totalPoints = basePoints + focusBonus + interactionBonus;

  return {
    totalPoints: Math.max(1, totalPoints),
    basePoints,
    focusBonus,
    interactionBonus,
  };
}

/**
 * Log a lightweight user ritual / action (e.g., Released a Lantern, Wiped Rainy Window, Watched Vista)
 */
export function logActivity(
  space: "library" | "lofi" | "ghibli" | string,
  subspace: string,
  actionLabel: string,
  extra?: {
    spaceName?: string;
    subspaceId?: string;
    durationSeconds?: number;
  }
): void {
  try {
    const spaceId = normalizeSpaceId(space);
    const spaceName = normalizeSpaceDisplayName(spaceId, extra?.spaceName);
    const subspaceName = subspace || "Sanctuary";
    const subspaceId = extra?.subspaceId || inferSubspaceId(spaceId, subspaceName);
    const dedupeKey = `${spaceId}|${subspaceId}|${actionLabel}`;
    const now = Date.now();
    const lastTs = lastRitualLoggedAt.get(dedupeKey) || 0;
    if (now - lastTs < 3000) return;
    lastRitualLoggedAt.set(dedupeKey, now);

    localStorage.removeItem(CLEARED_FLAG_KEY);
    const existing = getRitualActivityLogs();
    const entry: RitualActivityEntry = {
      id: `ritual-${now}-${Math.random().toString(36).substring(2, 6)}`,
      spaceId,
      spaceName,
      subspaceId,
      subspaceName,
      actionLabel,
      durationSeconds: Math.max(0, extra?.durationSeconds ?? 0),
      timestampMs: now,
    };

    const updated = [entry, ...existing].slice(0, 80);
    localStorage.setItem(RITUAL_LOG_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent("sukoon_activity_updated"));
  } catch (err) {
    console.error("Failed to log ritual activity:", err);
  }
}

function inferSubspaceId(spaceId: "library" | "lofi" | "ghibli", subspaceName: string): string {
  const lower = subspaceName.toLowerCase();
  if (lower.includes("nature") || lower.includes("relax") || lower.includes("stream")) return "relax";
  if (lower.includes("greenhouse") || lower.includes("botanical")) return "greenhouse";
  if (lower.includes("snow") || lower.includes("alpine")) return "snow";
  if (lower.includes("lantern")) return "lantern";
  if (lower.includes("aquarium") || lower.includes("aquascape")) return "aquarium";
  if (lower.includes("window") || lower.includes("rain") || lower.includes("garden")) return "window";
  if (lower.includes("stella") || lower.includes("ai") || lower.includes("companion")) return "aichat";
  if (lower.includes("yap") || lower.includes("lounge")) return "yapping";
  if (lower.includes("sand")) return "sandart";
  if (lower.includes("sketch")) return "sketch";
  if (lower.includes("orbit")) return "orbit";
  if (lower.includes("study") && spaceId === "lofi") return "hud";
  return "hud";
}

/**
 * Log a completed or paused session to persistent storage
 */
export function logActivitySession(sessionData: {
  spaceId: "library" | "lofi" | "ghibli";
  spaceName: string;
  subspaceId: string;
  subspaceName: string;
  durationSeconds: number;
  isDeepFocus?: boolean;
  interactionCount?: number;
  notes?: string;
}): ActivitySession {
  const sessions = getActivitySessions();
  const now = Date.now();
  const durationSeconds = Math.max(5, sessionData.durationSeconds);
  const durationMinutes = Math.max(1, Math.round(durationSeconds / 60));

  const tier = calculateTieredPoints(
    durationSeconds,
    sessionData.isDeepFocus ?? false,
    sessionData.interactionCount ?? 0
  );

  const normalizedId = normalizeSpaceId(sessionData.spaceId);
  const normalizedName = normalizeSpaceDisplayName(normalizedId, sessionData.spaceName);

  const newSession: ActivitySession = {
    id: `session-${now}-${Math.random().toString(36).substring(2, 6)}`,
    spaceId: normalizedId,
    spaceName: normalizedName,
    subspaceId: sessionData.subspaceId,
    subspaceName: sessionData.subspaceName,
    startTime: now - durationSeconds * 1000,
    endTime: now,
    durationSeconds,
    durationMinutes,
    pointsEarned: tier.totalPoints,
    tierBreakdown: {
      basePoints: tier.basePoints,
      focusBonus: tier.focusBonus,
      interactionBonus: tier.interactionBonus,
    },
    notes: sessionData.notes,
    timestamp: "Just now",
  };

  try {
    localStorage.removeItem(CLEARED_FLAG_KEY);
    const updated = [newSession, ...sessions.slice(0, 49)];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    addPoints(tier.totalPoints);
    window.dispatchEvent(new CustomEvent("sukoon_activity_updated"));
  } catch (e) {
    console.error("Failed to save session:", e);
  }

  return newSession;
}

/**
 * Retrieve combined chronological activity history (rituals + sessions)
 */
export function getRecentHistory(limit: number = 6): RecentActivityItem[] {
  const sessions = getActivitySessions();
  const rituals = getRitualActivityLogs();

  const sessionItems: RecentActivityItem[] = sessions.map((s) => {
    const spaceId = normalizeSpaceId(s.spaceId);
    const spaceName = normalizeSpaceDisplayName(spaceId, s.spaceName);
    const tsMs = s.endTime || s.startTime || Date.now();
    return {
      id: s.id,
      spaceId,
      spaceName,
      subspaceId: s.subspaceId === "monolith" ? "hud" : s.subspaceId,
      subspaceName: s.subspaceName,
      actionLabel: s.notes || `Spent time in ${s.subspaceName}`,
      durationSeconds: s.durationSeconds,
      durationMinutes: s.durationMinutes,
      durationLabel: formatDurationCompact(s.durationSeconds),
      timestampMs: tsMs,
      timestampLabel: formatRelativeTimestamp(tsMs),
      pointsEarned: s.pointsEarned,
    };
  });

  const ritualItems: RecentActivityItem[] = rituals.map((r) => ({
    id: r.id,
    spaceId: r.spaceId,
    spaceName: r.spaceName,
    subspaceId: r.subspaceId,
    subspaceName: r.subspaceName,
    actionLabel: r.actionLabel,
    durationSeconds: r.durationSeconds,
    durationMinutes: r.durationSeconds > 0 ? Math.max(1, Math.round(r.durationSeconds / 60)) : 0,
    durationLabel: r.durationSeconds > 0 ? formatDurationCompact(r.durationSeconds) : "Ritual",
    timestampMs: r.timestampMs,
    timestampLabel: formatRelativeTimestamp(r.timestampMs),
  }));

  return [...ritualItems, ...sessionItems]
    .sort((a, b) => b.timestampMs - a.timestampMs)
    .slice(0, limit);
}

/**
 * Build Sanctuary Usage Summary for Profile views
 */
export function getProfileSummary(): ProfileUsageSummary {
  const sessions = getActivitySessions();
  const rituals = getRitualActivityLogs();
  const allHistory = getRecentHistory(50);

  const buckets: Record<"library" | "lofi" | "ghibli", { seconds: number; count: number }> = {
    lofi: { seconds: 0, count: 0 },
    library: { seconds: 0, count: 0 },
    ghibli: { seconds: 0, count: 0 },
  };

  for (const s of sessions) {
    const id = normalizeSpaceId(s.spaceId);
    buckets[id].seconds += Math.max(0, s.durationSeconds || s.durationMinutes * 60 || 0);
    buckets[id].count += 1;
  }

  for (const r of rituals) {
    const id = normalizeSpaceId(r.spaceId);
    buckets[id].seconds += Math.max(0, r.durationSeconds || 0);
    buckets[id].count += 1;
  }

  const totalCalmSeconds = buckets.lofi.seconds + buckets.library.seconds + buckets.ghibli.seconds;
  const totalCalmMinutes = Math.round(totalCalmSeconds / 60);
  const totalSessions = sessions.length + rituals.length;

  const order: ("lofi" | "library" | "ghibli")[] = ["lofi", "library", "ghibli"];
  const spaceBreakdown: SpaceUsageBreakdownItem[] = order
    .map((id) => {
      const secs = buckets[id].seconds;
      const mins = Math.round(secs / 60);
      const pct =
        totalCalmSeconds > 0
          ? Math.round((secs / totalCalmSeconds) * 100)
          : totalSessions > 0 && buckets[id].count > 0
          ? Math.round((buckets[id].count / totalSessions) * 100)
          : 0;

      return {
        spaceId: id,
        spaceName: SPACE_META[id].name,
        totalSeconds: secs,
        totalMinutes: mins,
        formattedTime: formatDurationCompact(secs),
        percentOfTotal: pct,
        sessionCount: buckets[id].count,
        accentColor: SPACE_META[id].color,
      };
    })
    .sort((a, b) => b.totalSeconds - a.totalSeconds || b.sessionCount - a.sessionCount);

  const topSpace = spaceBreakdown.find((b) => b.totalSeconds > 0 || b.sessionCount > 0) || null;

  return {
    totalCalmSeconds,
    totalCalmMinutes,
    formattedTotalTime: formatDurationCompact(totalCalmSeconds),
    mostVisitedSanctuary: topSpace ? topSpace.spaceName : "No visits yet",
    mostVisitedSpaceId: topSpace ? topSpace.spaceId : null,
    totalSessions,
    spaceBreakdown,
    history: allHistory,
  };
}

/**
 * Clear all local Sanctuary activity & session history cleanly
 */
export function clearActivityHistory(): void {
  try {
    localStorage.setItem(CLEARED_FLAG_KEY, "true");
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(RITUAL_LOG_KEY);
    localStorage.removeItem("chill_zone_history_v1");
    localStorage.setItem(POINTS_KEY, "0");
    lastRitualLoggedAt.clear();
    window.dispatchEvent(new CustomEvent("sukoon_activity_updated"));
  } catch (err) {
    console.error("Failed to clear activity history:", err);
  }
}

/**
 * Get the latest reflecting subspace activity for quick resume
 */
export function getLastReflectingSession(): ActivitySession | null {
  const sessions = getActivitySessions();
  const reflecting = sessions.filter((s) => s.spaceId === "library");
  return reflecting.length > 0 ? reflecting[0] : null;
}

/**
 * Calculate 24-hour evaluation metrics for each of the 3 curated spaces
 */
export function get24HourSpaceProfiles(): SpaceSummary24h[] {
  const sessions = getActivitySessions();
  const cleared = wasExplicitlyCleared();
  const oneDayAgo = Date.now() - 24 * 3600 * 1000;
  const last24hSessions = sessions.filter((s) => s.endTime >= oneDayAgo);

  const spacesConfig: {
    id: "library" | "lofi" | "ghibli";
    name: string;
    role: string;
    defaultStrengths: string[];
    defaultState: string;
    defaultMinutes: number;
    defaultPoints: number;
  }[] = [
    {
      id: "library",
      name: "Reflecting",
      role: "Sensory Stillness & Cognitive Grounding",
      defaultStrengths: [
        "Somatic Tension Release",
        "Visual Rhythm Synchrony",
        "Nature-Linked Heart Coherence",
      ],
      defaultState: "Restful & Receptive",
      defaultMinutes: cleared ? 0 : 35,
      defaultPoints: cleared ? 0 : 425,
    },
    {
      id: "lofi",
      name: "Study Space",
      role: "Acoustic Flow & Frictionless Execution",
      defaultStrengths: [
        "Monolithic Task Endurance",
        "432Hz Auditory Attunement",
        "Zero-Context-Switch Sprinting",
      ],
      defaultState: "Sharpened Clarity",
      defaultMinutes: cleared ? 0 : 45,
      defaultPoints: cleared ? 0 : 550,
    },
    {
      id: "ghibli",
      name: "Chat",
      role: "Empathetic Dialogue & Mindful Vulnerability",
      defaultStrengths: [
        "Cognitive Reframing with Stella",
        "Intention Articulation",
        "Quiet Emotional Regulation",
      ],
      defaultState: "Calibrated & Open",
      defaultMinutes: cleared ? 0 : 24,
      defaultPoints: cleared ? 0 : 290,
    },
  ];

  return spacesConfig.map((cfg) => {
    const spaceSessions = last24hSessions.filter((s) => s.spaceId === cfg.id);
    const totalMinutes =
      spaceSessions.reduce((acc, s) => acc + s.durationMinutes, 0) || cfg.defaultMinutes;
    const pointsAccrued =
      spaceSessions.reduce((acc, s) => acc + s.pointsEarned, 0) || cfg.defaultPoints;
    const sessionCount = spaceSessions.length || (cleared ? 0 : 2);
    const lastSession = spaceSessions[0];

    const trend: "stepping_up" | "neutral" = totalMinutes >= 20 ? "stepping_up" : "neutral";
    const equilibriumScore = cleared && spaceSessions.length === 0 ? 0 : Math.min(98, 85 + Math.min(13, Math.floor(totalMinutes / 5)));
    const progressPercent = Math.min(100, Math.round((totalMinutes / 60) * 100));

    return {
      spaceId: cfg.id,
      spaceName: cfg.name,
      curatedRole: cfg.role,
      totalMinutes,
      pointsAccrued,
      strengths: cfg.defaultStrengths,
      emotionalState: cfg.defaultState,
      equilibriumScore,
      sessionCount,
      lastSessionTime: lastSession ? lastSession.timestamp : cleared ? "No sessions" : "Recently",
      trend,
      progressPercent,
    };
  });
}

/**
 * Get Overall Persona Profile for the top area of the profile section
 */
export function getOverallPersonaProfile(): OverallPersonaProfile {
  const spaceProfiles = get24HourSpaceProfiles();
  const totalFocusMinutes24h = spaceProfiles.reduce((acc, sp) => acc + sp.totalMinutes, 0);
  const totalPoints = getTotalPoints();

  const now = new Date();
  const hoursUntilRecalibration = 24 - (now.getHours() % 24);
  const momentumPercent = totalFocusMinutes24h >= 60 ? 14 : totalFocusMinutes24h >= 30 ? 8 : totalFocusMinutes24h > 0 ? 3 : 0;

  const reflectingMinutes = spaceProfiles.find((s) => s.spaceId === "library")?.totalMinutes || 0;
  const patienceLevel =
    totalFocusMinutes24h === 0
      ? 0
      : Math.min(9.8, parseFloat((7.8 + (reflectingMinutes / 40) * 1.5).toFixed(1)));

  const avgEquilibrium = Math.round(
    spaceProfiles.reduce((acc, s) => acc + s.equilibriumScore, 0) / spaceProfiles.length
  );

  return {
    operatorName: "Anish B",
    tierTitle: "Tier 2 Alchemist • Deep Flow Architect",
    totalPoints,
    totalFocusMinutes24h,
    dailyGoalMinutes: 90,
    moodSwingsIndex: totalFocusMinutes24h === 0 ? "Awaiting Session" : `${avgEquilibrium}% Stable Centered`,
    moodEquilibriumPercent: avgEquilibrium,
    patienceLevel,
    patienceStatus:
      totalFocusMinutes24h === 0
        ? "Ready for Calibration"
        : patienceLevel >= 8.5
        ? "High Coherence • Grounded"
        : "Active Flow • Rebalancing",
    momentumStatus: totalFocusMinutes24h > 0 ? "stepping_up" : "neutral",
    momentumPercent,
    streakDays: totalFocusMinutes24h === 0 ? 0 : 7,
    hoursUntilRecalibration,
  };
}
