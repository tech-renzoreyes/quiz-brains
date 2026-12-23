import React from "react";
import { Button } from "@/components/ui/button";
import { Check, FolderInput, GraduationCap, Trash2, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function BulkActionBar({
  selectedQuizIds,
  setGeneralExamInitialIds,
  setGeneralExamOpen,
  openMoveForSelected,
  deleteSelectedQuizzes,
  clearSelection,
}) {
  return (
    <AnimatePresence>
      {selectedQuizIds.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className="fixed bottom-6 inset-x-0 mx-auto max-w-xl px-4 z-50 pointer-events-auto"
        >
          <div className="bg-slate-900/95 backdrop-blur-xl border border-purple-500/40 rounded-2xl p-3 shadow-2xl shadow-purple-950/60 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 pl-2">
              <div className="w-7 h-7 rounded-lg bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300">
                <Check className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-white leading-tight">
                  <span className="text-purple-300 tabular-nums font-black">{selectedQuizIds.length}</span> {selectedQuizIds.length === 1 ? "quiz seleccionado" : "quizzes seleccionados"}
                </p>
                <p className="text-[10px] text-white/50">Acciones por lote</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                onClick={() => {
                  setGeneralExamInitialIds([...selectedQuizIds]);
                  setGeneralExamOpen(true);
                }}
                size="sm"
                className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold rounded-xl text-xs h-9 px-3.5 shadow-md shadow-emerald-900/30"
              >
                <GraduationCap className="w-3.5 h-3.5 mr-1.5" />
                Examen General ({selectedQuizIds.length})
              </Button>

              <Button
                onClick={openMoveForSelected}
                size="sm"
                className="bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white font-bold rounded-xl text-xs h-9 px-3.5 shadow-md shadow-purple-900/30"
              >
                <FolderInput className="w-3.5 h-3.5 mr-1.5" />
                Mover a Clase...
              </Button>

              <Button
                onClick={deleteSelectedQuizzes}
                variant="ghost"
                size="icon"
                className="text-white/60 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl h-9 w-9"
                title="Eliminar seleccionados"
              >
                <Trash2 className="w-4 h-4" />
              </Button>

              <button
                onClick={clearSelection}
                className="text-white/40 hover:text-white p-1 rounded-lg transition-colors ml-1"
                title="Cancelar selección"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
