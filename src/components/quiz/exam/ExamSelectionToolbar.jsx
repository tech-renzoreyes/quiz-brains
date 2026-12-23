import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckSquare, Search, Square } from "lucide-react";
import { getTheme } from "@/components/quiz/categoryThemes";

export default function ExamSelectionToolbar({
  quizzes,
  categories,
  searchQuery,
  setSearchQuery,
  courseFilter,
  setCourseFilter,
  selectedQuizIds,
  selectAll,
  clearSelection,
}) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3.5 backdrop-blur-sm">
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por tema, clase o título..."
            className="bg-black/30 border-white/15 text-white pl-10 pr-9 h-10 rounded-xl text-xs placeholder:text-white/30 focus-visible:ring-purple-400"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white text-xs"
            >
              ✕
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={selectedQuizIds.length === quizzes.length ? clearSelection : selectAll}
            className="border-white/15 text-white/80 hover:bg-white/10 rounded-xl text-xs h-10 px-3.5 gap-2"
          >
            {selectedQuizIds.length === quizzes.length ? (
              <>
                <CheckSquare className="w-4 h-4 text-purple-400" />
                <span>Deseleccionar Todos</span>
              </>
            ) : (
              <>
                <Square className="w-4 h-4 text-white/40" />
                <span>Seleccionar Todos ({quizzes.length})</span>
              </>
            )}
          </Button>

          {selectedQuizIds.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearSelection}
              className="text-rose-400 hover:bg-rose-500/10 rounded-xl text-xs h-10 px-3"
            >
              Limpiar ({selectedQuizIds.length})
            </Button>
          )}
        </div>
      </div>

      {/* Course Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar pt-1 border-t border-white/5">
        <span className="text-white/40 text-[11px] font-bold uppercase mr-1 shrink-0">Filtrar por Clase:</span>
        <button
          onClick={() => setCourseFilter("all")}
          className={`px-3 py-1 rounded-lg text-xs font-bold transition-all shrink-0 ${
            courseFilter === "all"
              ? "bg-purple-600 text-white shadow-md"
              : "bg-white/10 text-white/70 hover:bg-white/15 hover:text-white"
          }`}
        >
          Todas ({quizzes.length})
        </button>

        {categories.map((cat) => {
          const catQuizzes = quizzes.filter(
            (q) => q.course_id === cat.id || (!q.course_id && q.subject === cat.name)
          );
          const isSelected = courseFilter === cat.id;
          const theme = getTheme(cat.color);

          return (
            <button
              key={cat.id}
              onClick={() => setCourseFilter(isSelected ? "all" : cat.id)}
              className={`flex items-center gap-2 px-3 py-1 rounded-lg text-xs font-bold transition-all shrink-0 border ${
                isSelected
                  ? `${theme.badge} border-transparent shadow-md ring-2 ring-white/30`
                  : `${theme.bg} ${theme.border} ${theme.text} hover:opacity-90`
              }`}
            >
              <span>{cat.icon || "📚"}</span>
              <span>{cat.name}</span>
              <span className="text-[10px] opacity-80 tabular-nums">({catQuizzes.length})</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
