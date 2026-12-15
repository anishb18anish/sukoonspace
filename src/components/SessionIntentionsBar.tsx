import React from "react";
import { CheckSquare, Plus, Trash2, Check } from "lucide-react";
import { soundEngine } from "../lib/soundEngine";

export interface ToDoItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface SessionIntentionsBarProps {
  todos: ToDoItem[];
  onAddTodo: (e: React.FormEvent) => void;
  onToggleTodo: (id: string) => void;
  onDeleteTodo: (id: string) => void;
  newTodo: string;
  setNewTodo: (val: string) => void;
  className?: string;
}

export default function SessionIntentionsBar({
  todos,
  onAddTodo,
  onToggleTodo,
  onDeleteTodo,
  newTodo,
  setNewTodo,
  className = "",
}: SessionIntentionsBarProps) {
  const completedCount = todos.filter((t) => t.completed).length;

  return (
    <div
      className={`w-full max-w-6xl mx-auto rounded-2xl bg-[#0a0c13]/80 border border-white/10 backdrop-blur-2xl p-3.5 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-3 ${className}`}
    >
      {/* Title & Badge */}
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-300">
          <CheckSquare className="w-4 h-4" />
        </div>
        <div>
          <span className="font-sans font-bold text-xs uppercase tracking-wider text-white block">
            Session Intentions
          </span>
          <span className="text-[9px] font-mono text-stone-400">
            {completedCount}/{todos.length} Goals Synthesized
          </span>
        </div>
      </div>

      {/* Inline Intention Input */}
      <form
        onSubmit={(e) => {
          soundEngine.playMechanicalClick("crisp");
          onAddTodo(e);
        }}
        className="flex items-center gap-2 w-full md:w-80 shrink-0"
      >
        <input
          type="text"
          placeholder="Declare intention..."
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          className="flex-1 bg-black/50 border border-white/10 focus:border-cyan-400/60 rounded-full px-4 py-2 text-xs text-white placeholder-stone-500 font-mono outline-none transition-colors"
        />
        <button
          type="submit"
          className="p-2 rounded-full bg-cyan-400 hover:bg-cyan-300 text-black transition-colors cursor-pointer shrink-0"
          aria-label="Add intention"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </form>

      {/* Horizontal Pills for Intentions */}
      <div className="flex items-center gap-2 overflow-x-auto max-w-full w-full py-1 pr-1 scrollbar-none">
        {todos.length === 0 ? (
          <span className="text-[10px] font-mono text-stone-500 italic pl-2">
            No intentions declared for this session.
          </span>
        ) : (
          todos.map((t) => (
            <div
              key={t.id}
              className={`shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs transition-all ${
                t.completed
                  ? "bg-white/[0.02] border-white/5 text-stone-500 line-through"
                  : "bg-white/[0.04] border-white/10 text-stone-200 hover:border-cyan-400/40"
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  soundEngine.playMechanicalClick("soft");
                  onToggleTodo(t.id);
                }}
                className={`w-3.5 h-3.5 rounded flex items-center justify-center border cursor-pointer ${
                  t.completed
                    ? "bg-cyan-400 border-cyan-400 text-black"
                    : "border-white/20 bg-black/40"
                }`}
              >
                {t.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
              </button>

              <span className="max-w-[140px] truncate select-none text-[11px]">
                {t.text}
              </span>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playMechanicalClick("soft");
                  onDeleteTodo(t.id);
                }}
                className="text-stone-500 hover:text-red-400 transition-colors p-0.5 cursor-pointer ml-1"
                aria-label="Delete intention"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
