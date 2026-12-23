import React from "react";
import { Button } from "@/components/ui/button";
import { ChevronRight, Eye, Loader2, Play, Save } from "lucide-react";

export default function ExamDialogFooter({
  currentStep,
  setCurrentStep,
  selectedQuizIds,
  generatedResult,
  saving,
  handleSaveExam,
  onClose,
}) {
  return (
    <div className="px-6 py-4 border-t border-white/10 bg-slate-950/95 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
      <div className="text-xs text-white/50">
        {selectedQuizIds.length === 0 ? (
          <span className="text-rose-400 font-medium">Selecciona al menos 1 quiz para continuar</span>
        ) : (
          <span>
            <strong className="text-white">{selectedQuizIds.length}</strong> quizzes seleccionados (
            <strong className="text-purple-300 font-bold">{generatedResult.questions.length}</strong> preguntas compiladas)
          </span>
        )}
      </div>

      <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
        {currentStep === "selection" ? (
          <>
            <Button variant="ghost" size="sm" onClick={onClose} className="text-white/60 hover:text-white text-xs h-10 px-4 rounded-xl">
              Cancelar
            </Button>
            <Button
              disabled={selectedQuizIds.length === 0}
              onClick={() => setCurrentStep("config")}
              className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold rounded-xl text-xs h-10 px-5 shadow-lg shadow-purple-600/30"
            >
              Siguiente: Configurar Reglas <ChevronRight className="w-4 h-4 ml-1.5" />
            </Button>
          </>
        ) : currentStep === "config" ? (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentStep("selection")}
              className="border-white/15 text-white text-xs h-10 px-4 rounded-xl"
            >
              Atrás
            </Button>
            <Button
              onClick={() => setCurrentStep("preview")}
              className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold rounded-xl text-xs h-10 px-5 shadow-lg shadow-purple-600/30"
            >
              <Eye className="w-4 h-4 mr-1.5" /> Previsualizar Preguntas <ChevronRight className="w-4 h-4 ml-1.5" />
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentStep("config")}
              className="border-white/15 text-white text-xs h-10 px-4 rounded-xl"
            >
              Atrás
            </Button>

            <Button
              disabled={saving || generatedResult.questions.length === 0}
              onClick={() => handleSaveExam(false)}
              variant="outline"
              className="border-purple-500/40 text-purple-200 hover:bg-purple-500/15 font-bold rounded-xl text-xs h-10 px-4"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : <Save className="w-4 h-4 mr-1.5" />}
              Guardar en Librería
            </Button>

            <Button
              disabled={saving || generatedResult.questions.length === 0}
              onClick={() => handleSaveExam(true)}
              className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-bold rounded-xl text-xs h-10 px-5 shadow-lg shadow-emerald-900/30"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : <Play className="w-4 h-4 mr-1.5" />}
              Guardar y Jugar en Vivo
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
