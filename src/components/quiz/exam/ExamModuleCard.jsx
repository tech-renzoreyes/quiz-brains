import React from "react";
import { Button } from "@/components/ui/button";
import { CheckSquare, ChevronDown, ChevronRight, Hash, Layers, Square } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ExamModuleCard({
  modName,
  modQuizzes,
  isCollapsed,
  onToggleCollapse,
  selectedQuizIds,
  toggleQuiz,
  toggleModule,
}) {
  const isModAllSelected =
    modQuizzes.length > 0 &&
    modQuizzes.every((q) => selectedQuizIds.includes(q.id));
  const isModPartial =
    modQuizzes.some((q) => selectedQuizIds.includes(q.id)) && !isModAllSelected;

  return (
    <div
      className="bg-black/30 rounded-2xl border border-white/10 overflow-hidden space-y-0"
    >
      {/* Module Header Bar */}
      <div className="px-4 py-3 flex items-center justify-between border-b border-white/5 bg-white/[0.02]">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => toggleModule(modQuizzes)}
            className="text-white/60 hover:text-white transition-colors focus:outline-none"
          >
            {isModAllSelected ? (
              <CheckSquare className="w-4 h-4 text-purple-400" />
            ) : isModPartial ? (
              <div className="w-4 h-4 rounded bg-purple-500/40 flex items-center justify-center text-white text-[10px] font-black">
                -
              </div>
            ) : (
              <Square className="w-4 h-4 text-white/40" />
            )}
          </button>

          <div className="w-7 h-7 rounded-lg bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300 shrink-0">
            <Layers className="w-3.5 h-3.5" />
          </div>

          <span className="text-sm font-bold text-white truncate">{modName}</span>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/10 text-white/70 font-semibold tabular-nums">
            {modQuizzes.length} quiz{modQuizzes.length === 1 ? "" : "zes"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => toggleModule(modQuizzes)}
            className="text-xs text-purple-300 hover:text-purple-200 hover:bg-purple-500/10 h-7 px-2.5 font-bold rounded-lg"
          >
            {isModAllSelected ? "Deseleccionar módulo" : "⚡ Seleccionar módulo"}
          </Button>

          <button
            type="button"
              onClick={onToggleCollapse}
            className="text-white/40 hover:text-white p-1 rounded-md"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Quizzes Grid in Module */}
      <AnimatePresence initial={false}>
        {!isCollapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{
              height: "auto",
              opacity: 1,
              transition: { height: { duration: 0.22, ease: [0.23, 1, 0.32, 1] } },
            }}
            exit={{
              height: 0,
              opacity: 0,
              transition: { height: { duration: 0.18 } },
            }}
            className="overflow-hidden p-3.5"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {modQuizzes.map((q) => {
                const isQSelected = selectedQuizIds.includes(q.id);
                const qCount = q.questions?.length || 0;

                return (
                  <div
                    key={q.id}
                    onClick={() => toggleQuiz(q.id)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2.5 select-none ${
                      isQSelected
                        ? "bg-purple-600/20 border-purple-500/60 ring-2 ring-purple-400/40 shadow-md"
                        : "bg-white/[0.03] border-white/10 hover:bg-white/[0.07] hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className="mt-0.5 shrink-0">
                        {isQSelected ? (
                          <CheckSquare className="w-4 h-4 text-purple-400" />
                        ) : (
                          <Square className="w-4 h-4 text-white/30" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-white leading-snug line-clamp-2">
                          {q.title || "Quiz sin título"}
                        </p>
                        {q.topic_name && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300 font-medium bg-emerald-500/10 px-1.5 py-0.2 rounded mt-1">
                            <Hash className="w-2.5 h-2.5" /> {q.topic_name}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-white/50 border-t border-white/5 pt-2">
                      <span className="font-semibold text-white/80 tabular-nums">{qCount} preguntas</span>
                      <span className="capitalize text-[10px] bg-white/10 px-2 py-0.5 rounded text-white/70">
                        {q.settings?.ai_difficulty || "Medio"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
