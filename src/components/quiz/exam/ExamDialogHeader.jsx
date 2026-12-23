import React from "react";
import { DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { GraduationCap, Sparkles, X } from "lucide-react";

export default function ExamDialogHeader({ onClose }) {
  return (
    <DialogHeader className="px-6 py-5 border-b border-white/10 bg-slate-950/60 flex flex-row items-center justify-between shrink-0">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-400 p-0.5 shadow-xl shadow-purple-600/30 flex items-center justify-center">
          <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-purple-300" />
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2.5">
            <DialogTitle className="text-xl font-black text-white tracking-tight">
              Generador de Examen General
            </DialogTitle>
            <span className="text-[11px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Sin IA (0 Tokens)
            </span>
          </div>
          <DialogDescription className="text-xs text-white/50 mt-0.5">
            Compila exámenes a partir de quizzes previos con cuota garantizada por tema y priorización de errores.
          </DialogDescription>
        </div>
      </div>

      <button
        onClick={onClose}
        className="text-white/40 hover:text-white rounded-xl p-2 hover:bg-white/10 transition-colors focus:outline-none"
      >
        <X className="w-5 h-5" />
      </button>
    </DialogHeader>
  );
}
