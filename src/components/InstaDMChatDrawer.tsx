import React from "react";
import { MessageSquare, Clock, Sparkles, ChevronRight } from "lucide-react";
import { motion } from "motion/react";
import { CompanionAvatar, ALL_COMPANION_AVATARS } from "../data/companionAvatars";

export interface ChatHistorySession {
  botId: string;
  botName: string;
  moodTag: string;
  lastMessageSnippet: string;
  lastMessageTimestamp: number;
}

interface InstaDMChatDrawerProps {
  recentSessions: ChatHistorySession[];
  activeBotId?: string;
  onSelectSession: (botId: string) => void;
}

export default function InstaDMChatDrawer({
  recentSessions,
  activeBotId,
  onSelectSession,
}: InstaDMChatDrawerProps) {
  // Sort by lastMessageTimestamp descending
  const sortedSessions = [...recentSessions].sort(
    (a, b) => b.lastMessageTimestamp - a.lastMessageTimestamp
  );

  const formatTimestamp = (ts: number) => {
    const diff = Math.floor((Date.now() - ts) / 1000);
    if (diff < 60) return "Just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  if (sortedSessions.length === 0) return null;

  return (
    <div className="bg-black/50 backdrop-blur-3xl border border-white/10 rounded-3xl p-4 shadow-2xl mb-6">
      <div className="flex items-center justify-between mb-3 px-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <MessageSquare className="h-4 w-4" />
          </div>
          <span className="text-xs font-bold text-white uppercase tracking-wider">
            Recent Companion DM Threads
          </span>
        </div>
        <span className="text-[10px] font-mono text-stone-400 bg-white/5 px-2.5 py-0.5 rounded-full border border-white/10">
          {sortedSessions.length} Active
        </span>
      </div>

      {/* Horizontal Tray Scroll */}
      <div className="flex items-center gap-3 overflow-x-auto pb-2 custom-scrollbar">
        {sortedSessions.map((session) => {
          const isSelected = activeBotId === session.botId;
          const botData = ALL_COMPANION_AVATARS[session.botId.toLowerCase()] || ALL_COMPANION_AVATARS["aero"];

          return (
            <motion.button
              key={session.botId}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelectSession(session.botId)}
              className={`flex items-center gap-3 p-3 rounded-2xl border backdrop-blur-xl shrink-0 transition-all text-left min-w-[240px] max-w-[280px] ${
                isSelected
                  ? "bg-amber-500/15 border-amber-500/50 shadow-[0_0_20px_rgba(245,158,11,0.2)]"
                  : "bg-white/5 border-white/10 hover:border-white/25 hover:bg-white/10"
              }`}
            >
              {/* Companion Avatar with 3D Aura Halo */}
              <CompanionAvatar name={session.botName} size="sm" />

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <h5 className="text-xs font-bold text-white truncate">
                    {session.botName}
                  </h5>
                  <span className="text-[9px] font-mono text-stone-400 shrink-0">
                    {formatTimestamp(session.lastMessageTimestamp)}
                  </span>
                </div>

                <div className="text-[10px] font-mono text-amber-400 uppercase tracking-wider mb-1">
                  {session.moodTag || botData?.mood || "Companion"}
                </div>

                <p className="text-[11px] text-stone-300 truncate font-light">
                  {session.lastMessageSnippet || "No recent message."}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
