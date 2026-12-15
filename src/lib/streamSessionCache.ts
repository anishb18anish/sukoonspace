// SukoonSpace Stream Session Cache
// Uses browser sessionStorage (cleared when browser tab closes)
// Saves exact nature video stream, playback timestamp, and location.

export interface CachedStreamSession {
  videoId: string;
  videoTitle: string;
  location: string;
  country: string;
  category: string;
  timestampSeconds: number;
  formattedTime: string;
  savedAt: number;
}

const CACHE_KEY = "sukoon_cached_stream_session_v1";

/**
 * Format seconds to mm:ss
 */
export function formatSecondsToTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = Math.floor(totalSeconds % 60);
  return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
}

/**
 * Save active stream state to sessionStorage
 */
export function saveStreamSession(session: Omit<CachedStreamSession, "savedAt" | "formattedTime">): CachedStreamSession {
  const data: CachedStreamSession = {
    ...session,
    formattedTime: formatSecondsToTime(session.timestampSeconds),
    savedAt: Date.now(),
  };

  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(data));
    window.dispatchEvent(new CustomEvent("sukoon_stream_session_cached", { detail: data }));
  } catch (err) {
    console.warn("Failed to cache stream session to sessionStorage:", err);
  }

  return data;
}

/**
 * Retrieve cached stream state from sessionStorage
 */
export function getCachedStreamSession(): CachedStreamSession | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (err) {
    console.warn("Error reading cached stream session:", err);
    return null;
  }
}

/**
 * Clear cached stream session
 */
export function clearCachedStreamSession(): void {
  try {
    sessionStorage.removeItem(CACHE_KEY);
    window.dispatchEvent(new CustomEvent("sukoon_stream_session_cached", { detail: null }));
  } catch (err) {
    console.warn("Failed to clear stream session cache:", err);
  }
}
