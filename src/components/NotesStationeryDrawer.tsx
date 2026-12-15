import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Plus, Trash2, Edit3, Bookmark, StickyNote, PenTool, CheckCircle2 } from "lucide-react";

interface NoteItem {
  id: string;
  title: string;
  content: string;
  color: string;
  updatedAt: string;
}

interface NotesStationeryDrawerProps {
  isOpen: boolean;
  activeTab: "notes" | "stationery";
  onClose: () => void;
  onTabChange: (tab: "notes" | "stationery") => void;
}

const NOTE_COLORS = [
  { name: "Amber Gold", bg: "bg-amber-500/10", border: "border-amber-500/30", text: "text-amber-300", dot: "bg-amber-400" },
  { name: "Cyan Ice", bg: "bg-cyan-500/10", border: "border-cyan-500/30", text: "text-cyan-300", dot: "bg-cyan-400" },
  { name: "Rose Quartz", bg: "bg-pink-500/10", border: "border-pink-500/30", text: "text-pink-300", dot: "bg-pink-400" },
  { name: "Emerald Sage", bg: "bg-emerald-500/10", border: "border-emerald-500/30", text: "text-emerald-300", dot: "bg-emerald-400" },
];

export const NotesStationeryDrawer: React.FC<NotesStationeryDrawerProps> = ({
  isOpen,
  activeTab,
  onClose,
  onTabChange,
}) => {
  const [notes, setNotes] = useState<NoteItem[]>(() => {
    try {
      const saved = localStorage.getItem("sukoon_desk_notes");
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      {
        id: "1",
        title: "Study Protocol",
        content: "Deep focus sprint: 45m acoustic lofi + 10m Solfeggio 528Hz recharge.",
        color: "Amber Gold",
        updatedAt: "Just now",
      },
      {
        id: "2",
        title: "Zen Reflection",
        content: "Breathing into the lower belly. Stillness precedes clarity.",
        color: "Cyan Ice",
        updatedAt: "Today",
      },
    ];
  });

  const [scratchpad, setScratchpad] = useState<string>(() => {
    return localStorage.getItem("sukoon_desk_scratchpad") || "Desk Scratchpad\n- Goal 1: Math problem set\n- Goal 2: Research outline\n- Mindful breath every 30 mins";
  });

  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [selectedColor, setSelectedColor] = useState("Amber Gold");
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    localStorage.setItem("sukoon_desk_notes", JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem("sukoon_desk_scratchpad", scratchpad);
  }, [scratchpad]);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() && !newContent.trim()) return;
    const item: NoteItem = {
      id: Date.now().toString(),
      title: newTitle.trim() || "Untitled Thought",
      content: newContent.trim(),
      color: selectedColor,
      updatedAt: "Just now",
    };
    setNotes([item, ...notes]);
    setNewTitle("");
    setNewContent("");
    setIsAdding(false);
  };

  const handleDeleteNote = (id: string) => {
    setNotes(notes.filter((n) => n.id !== id));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[45]"
          />

          {/* Drawer Slide-out */}
          <motion.aside
            initial={{ x: "100%", opacity: 0.5 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ type: "spring", damping: 28, stiffness: 260 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-[#0e0e14]/95 border-l border-white/10 shadow-2xl z-[48] flex flex-col backdrop-blur-2xl"
          >
            {/* Header */}
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  {activeTab === "notes" ? <PenTool className="w-4 h-4" /> : <StickyNote className="w-4 h-4" />}
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm tracking-wide uppercase font-mono">
                    {activeTab === "notes" ? "Right Drawer: Notes & Protocols" : "Left Drawer: Stationery & Scratchpad"}
                  </h3>
                  <p className="text-[11px] text-stone-400 font-light">
                    {activeTab === "notes" ? "Focus Protocols, Reflections & Study Logs" : "Stationery Scratchpad & Active Idea Slips"}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-stone-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tab Selector */}
            <div className="flex p-3 gap-2 border-b border-white/5 bg-black/20">
              <button
                onClick={() => onTabChange("notes")}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  activeTab === "notes"
                    ? "bg-amber-400 text-black font-semibold shadow-lg shadow-amber-400/20"
                    : "bg-white/5 text-stone-300 hover:bg-white/10"
                }`}
              >
                <PenTool className="w-3.5 h-3.5" />
                <span>Pencils & Notes</span>
              </button>
              <button
                onClick={() => onTabChange("stationery")}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  activeTab === "stationery"
                    ? "bg-cyan-400 text-black font-semibold shadow-lg shadow-cyan-400/20"
                    : "bg-white/5 text-stone-300 hover:bg-white/10"
                }`}
              >
                <StickyNote className="w-3.5 h-3.5" />
                <span>Sticky Pads</span>
              </button>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {activeTab === "notes" ? (
                <>
                  {/* Action Bar */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-stone-400 uppercase tracking-wider">
                      Saved Notes ({notes.length})
                    </span>
                    <button
                      onClick={() => setIsAdding(!isAdding)}
                      className="text-xs font-mono px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Plus className="w-3 h-3 text-amber-400" />
                      <span>{isAdding ? "Cancel" : "New Note"}</span>
                    </button>
                  </div>

                  {/* Add Note Card */}
                  <AnimatePresence>
                    {isAdding && (
                      <motion.form
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        onSubmit={handleAddNote}
                        className="bg-black/40 border border-white/10 rounded-2xl p-4 space-y-3"
                      >
                        <input
                          type="text"
                          placeholder="Note title..."
                          value={newTitle}
                          onChange={(e) => setNewTitle(e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                        />
                        <textarea
                          placeholder="Write your thought, equation, or study insight..."
                          rows={3}
                          value={newContent}
                          onChange={(e) => setNewContent(e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-stone-200 focus:outline-none focus:border-amber-400 resize-none"
                        />
                        <div className="flex items-center justify-between pt-1">
                          <div className="flex items-center gap-1.5">
                            {NOTE_COLORS.map((c) => (
                              <button
                                key={c.name}
                                type="button"
                                onClick={() => setSelectedColor(c.name)}
                                className={`w-5 h-5 rounded-full ${c.dot} transition-transform ${
                                  selectedColor === c.name ? "ring-2 ring-white scale-110" : "opacity-60 hover:opacity-100"
                                }`}
                              />
                            ))}
                          </div>
                          <button
                            type="submit"
                            className="py-1.5 px-4 rounded-lg bg-amber-400 hover:bg-amber-300 text-black font-mono font-semibold text-xs transition-colors cursor-pointer"
                          >
                            Save Note
                          </button>
                        </div>
                      </motion.form>
                    )}
                  </AnimatePresence>

                  {/* Notes Grid */}
                  <div className="space-y-3">
                    {notes.map((item) => {
                      const colorDef = NOTE_COLORS.find((c) => c.name === item.color) || NOTE_COLORS[0];
                      return (
                        <div
                          key={item.id}
                          className={`p-4 rounded-2xl border ${colorDef.border} ${colorDef.bg} backdrop-blur-xl relative group transition-all`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <h4 className={`font-mono text-xs font-bold ${colorDef.text}`}>
                              {item.title}
                            </h4>
                            <button
                              onClick={() => handleDeleteNote(item.id)}
                              className="opacity-0 group-hover:opacity-100 text-stone-500 hover:text-red-400 p-1 transition-opacity cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-xs text-stone-300 leading-relaxed font-light whitespace-pre-wrap">
                            {item.content}
                          </p>
                          <span className="text-[10px] text-stone-500 font-mono mt-2 block">
                            {item.updatedAt}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <>
                  {/* Right Drawer: Stationery & Sticky Scratchpad */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-stone-400 uppercase tracking-wider">
                        Live Lap Desk Scratchpad
                      </span>
                      <button
                        onClick={() => setScratchpad("")}
                        className="text-[10px] font-mono text-stone-400 hover:text-rose-400 transition-colors cursor-pointer"
                      >
                        Clear Scratchpad
                      </button>
                    </div>

                    <div className="bg-black/50 border border-cyan-500/20 rounded-2xl p-4 shadow-inner">
                      <textarea
                        value={scratchpad}
                        onChange={(e) => setScratchpad(e.target.value)}
                        rows={12}
                        placeholder="Type scratch notes, quick formulas, or thoughts here..."
                        className="w-full bg-transparent text-xs text-cyan-200 font-mono leading-relaxed focus:outline-none resize-none placeholder:text-stone-600"
                      />
                    </div>

                    <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 text-stone-400 text-[11px] leading-relaxed flex items-center gap-2.5 font-mono">
                      <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                      <span>Autosaved locally to your desk memory. Accessible anytime from the 3D right drawer.</span>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-white/10 bg-black/40 flex items-center justify-between text-[11px] text-stone-500 font-mono">
              <span>SukoonSpace Lap Desk v2.4</span>
              <span>Press ESC to close</span>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
