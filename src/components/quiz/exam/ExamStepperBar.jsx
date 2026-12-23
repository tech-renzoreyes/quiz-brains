import React from "react";
import { ChevronRight } from "lucide-react";

export default function ExamStepperBar({
  currentStep,
  setCurrentStep,
  selectedQuizIds,
  questionCount,
  totalQuestionsInSelected,
}) {
  return (
    <div className="px-6 py-3 bg-slate-950/40 border-b border-white/5 flex items-center justify-between gap-4 shrink-0 flex-wrap">
      <div className="flex items-center gap-2">
        {/* Step 1 Tab */}
        <button
          onClick={() => setCurrentStep("selection")}
          className={`flex items-center gap-2.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            currentStep === "selection"
              ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/30 ring-1 ring-purple-400/40"
              : "text-white/60 hover:text-white hover:bg-white/5"
          }`}
        >
          <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
            currentStep === "selection" ? "bg-white text-purple-900" : "bg-white/15 text-white"
          }`}>
            1
          </span>
          <span>Selección de Quizzes</span>
          {selectedQuizIds.length > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-extrabold tabular-nums">
              {selectedQuizIds.length}
            </span>
          )}
        </button>

        <ChevronRight className="w-4 h-4 text-white/20" />

        {/* Step 2 Tab */}
        <button
          disabled={selectedQuizIds.length === 0}
          onClick={() => setCurrentStep("config")}
          className={`flex items-center gap-2.5 px-4 py-2 rounded-xl text-xs font-bold transition-all disabled:opacity-30 disabled:pointer-events-none ${
            currentStep === "config"
              ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/30 ring-1 ring-purple-400/40"
              : "text-white/60 hover:text-white hover:bg-white/5"
          }`}
        >
          <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
            currentStep === "config" ? "bg-white text-purple-900" : "bg-white/15 text-white"
          }`}>
            2
          </span>
          <span>Reglas y Priorización</span>
        </button>

        <ChevronRight className="w-4 h-4 text-white/20" />

        {/* Step 3 Tab */}
        <button
          disabled={selectedQuizIds.length === 0}
          onClick={() => setCurrentStep("preview")}
          className={`flex items-center gap-2.5 px-4 py-2 rounded-xl text-xs font-bold transition-all disabled:opacity-30 disabled:pointer-events-none ${
            currentStep === "preview"
              ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/30 ring-1 ring-purple-400/40"
              : "text-white/60 hover:text-white hover:bg-white/5"
          }`}
        >
          <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
            currentStep === "preview" ? "bg-white text-purple-900" : "bg-white/15 text-white"
          }`}>
            3
          </span>
          <span>Previsualización</span>
          {questionCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 text-[10px] font-extrabold tabular-nums border border-emerald-400/30">
              {questionCount} preg.
            </span>
          )}
        </button>
      </div>

      <div className="flex items-center gap-3 text-xs">
        <div className="bg-white/5 border border-white/10 px-3 py-1 rounded-xl text-white/60 flex items-center gap-2">
          <span>Pool total disponible:</span>
          <span className="text-purple-300 font-extrabold tabular-nums">{totalQuestionsInSelected} preguntas</span>
        </div>
      </div>
    </div>
  );
}
