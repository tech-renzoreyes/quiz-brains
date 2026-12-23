import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckSquare, FolderPlus, Search, Square } from "lucide-react";
import { getTheme } from "@/components/quiz/categoryThemes";

export default function LibraryToolbar({
  quizzes,
  categories,
  filteredQuizzes,
  searchQuery,
  setSearchQuery,
  selectedCourseFilter,
  setSelectedCourseFilter,
  selectedQuizIds,
  selectAllFiltered,
  clearSelection,
  setCategoryManagerOpen,
}) {
  return (
    <div className="bg-white/5 border border-white/10 backdrop-blur-sm rounded-2xl p-4 space-y-3">
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        {/* Search Box */}
        <div className="relative w-full sm:max-w-md">
          <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por título, tema o # de tema..."
            className="bg-white/10 border-white/15 text-white pl-9 pr-8 h-10 rounded-xl text-xs placeholder:text-white/30 focus-visible:ring-purple-400"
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

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          {filteredQuizzes.length > 0 && (
            <Button
              onClick={selectedQuizIds.length === filteredQuizzes.length ? clearSelection : selectAllFiltered}
              variant="outline"
              size="sm"
              className="border-white/15 text-white/80 hover:bg-white/10 rounded-xl h-10 text-xs gap-1.5"
            >
              {selectedQuizIds.length === filteredQuizzes.length ? (
                <>
                  <CheckSquare className="w-3.5 h-3.5 text-purple-400" />
                  <span>Deseleccionar Todos</span>
                </>
              ) : (
                <>
                  <Square className="w-3.5 h-3.5 text-white/40" />
                  <span>Seleccionar Todos ({filteredQuizzes.length})</span>
                </>
              )}
            </Button>
          )}

          <Button
            onClick={() => setCategoryManagerOpen(true)}
            variant="outline"
            size="sm"
            className="border-white/15 text-white hover:bg-white/10 rounded-xl h-10 text-xs font-bold gap-1.5"
          >
            <FolderPlus className="w-3.5 h-3.5 text-purple-400" />
            <span>Administrar Clases</span>
          </Button>
        </div>
      </div>

      {/* Course Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar pt-1">
        <span className="text-white/40 text-[11px] font-bold uppercase mr-1 shrink-0">Filtrar:</span>

        <button
          onClick={() => setSelectedCourseFilter("all")}
          className={`px-3 py-1 rounded-lg text-xs font-bold transition-all shrink-0 ${
            selectedCourseFilter === "all"
              ? "bg-white text-slate-900 shadow-md"
              : "bg-white/10 text-white/70 hover:bg-white/15 hover:text-white"
          }`}
        >
          Todas ({quizzes.length})
        </button>

        {categories.map((cat) => {
          const count = quizzes.filter(q => q.course_id === cat.id || (!q.course_id && q.subject === cat.name)).length;
          const isSelected = selectedCourseFilter === cat.id;
          const theme = getTheme(cat.color);

          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCourseFilter(isSelected ? "all" : cat.id)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all shrink-0 border ${
                isSelected
                  ? `${theme.badge} border-transparent shadow-md ring-2 ring-white/40`
                  : `${theme.bg} ${theme.border} ${theme.text} hover:opacity-90`
              }`}
            >
              <span>{cat.icon || "📚"}</span>
              <span>{cat.name}</span>
              <span className="text-[10px] opacity-80 tabular-nums">({count})</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
