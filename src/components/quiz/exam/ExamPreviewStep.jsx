import React from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";

export default function ExamPreviewStep({ examTitle, generatedResult, timeLimitMode, setCurrentStep }) {
  return (
    <div className="space-y-5">
      {/* Summary Banner */}
      <div className="bg-gradient-to-r from-purple-900/50 via-indigo-900/40 to-slate-900/50 border border-purple-500/30 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h4 className="text-base font-black text-white">{examTitle || "Examen General"}</h4>
            <span className="text-xs px-3 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold tabular-nums">
              {generatedResult.questions.length} preguntas seleccionadas
            </span>
          </div>
          <p className="text-xs text-white/50">
            Compilado de {generatedResult.breakdown.length} quizzes seleccionados con cuota mínima garantizada por tema.
          </p>
        </div>

        <Button
          size="sm"
          variant="outline"
          onClick={() => setCurrentStep("config")}
          className="border-white/15 text-white/80 hover:bg-white/10 text-xs h-9 rounded-xl self-start sm:self-auto"
        >
          Modificar Parámetros
        </Button>
      </div>

      {/* Quota Breakdown Badges */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2.5">
        <span className="text-white/40 text-[11px] font-bold uppercase tracking-wider">Desglose de Cuota por Quiz:</span>
        <div className="flex items-center gap-2 flex-wrap">
          {generatedResult.breakdown.map((item) => (
            <span
              key={item.quizId}
              className="bg-black/40 border border-white/10 px-3 py-1.5 rounded-xl text-xs flex items-center gap-2"
            >
              <span className="text-white/80 font-medium truncate max-w-[180px]">{item.quizTitle}</span>
              <span className="text-purple-300 font-bold tabular-nums bg-purple-500/15 px-2 py-0.5 rounded-md">
                {item.selectedCount} / {item.totalAvailable}
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* Questions List Preview */}
      <div className="space-y-3.5 max-h-[460px] overflow-y-auto pr-1.5 custom-scrollbar">
        {generatedResult.questions.map((q, idx) => {
          const hasErr = q.hasHistory && q.errorRate > 0;
          const errPct = Math.round((q.errorRate || 0) * 100);
          const delaySec = q.avgTimeTaken ? q.avgTimeTaken.toFixed(1) : null;

          return (
            <div
              key={q.id || idx}
              className="bg-black/35 border border-white/10 rounded-2xl p-4 space-y-3 hover:border-purple-500/40 transition-colors shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span className="text-purple-400 font-black text-sm shrink-0 mt-0.5">
                    #{idx + 1}
                  </span>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-white leading-snug">{q.question}</p>
                    <div className="flex items-center gap-2 text-[11px] text-white/50 flex-wrap pt-0.5">
                      <span className="bg-white/10 px-2 py-0.5 rounded-md text-white/80 font-medium">
                        {q.originalQuizTitle}
                      </span>
                      {q.moduleName && (
                        <span className="text-purple-300 font-medium">📦 {q.moduleName}</span>
                      )}
                      {q.topicName && (
                        <span className="text-emerald-300 font-medium">#{q.topicName}</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Badges */}
                <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                  {hasErr && errPct >= 20 && (
                    <span className="text-[11px] bg-rose-500/20 text-rose-300 border border-rose-500/30 px-2 py-0.5 rounded-lg font-bold flex items-center gap-1">
                      ⚠️ {errPct}% fallos
                    </span>
                  )}

                  {delaySec && Number(delaySec) > 8 && (
                    <span className="text-[11px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-lg font-bold flex items-center gap-1">
                      ⏱️ {delaySec}s demora
                    </span>
                  )}

                  <span className="text-[11px] bg-white/10 text-white/70 px-2 py-0.5 rounded-lg font-semibold">
                    {timeLimitMode === "original" ? `${q.time_limit || 20}s` : `${timeLimitMode}s`}
                  </span>
                </div>
              </div>

              {/* Options Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-white/5">
                {q.options?.map((opt, oIdx) => (
                  <div
                    key={oIdx}
                    className={`text-xs px-3 py-2 rounded-xl flex items-center justify-between ${
                      opt.is_correct
                        ? "bg-emerald-500/20 text-emerald-200 border border-emerald-500/30 font-semibold"
                        : "bg-white/[0.02] text-white/60 border border-white/5"
                    }`}
                  >
                    <span className="truncate">{opt.text}</span>
                    {opt.is_correct && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 ml-1.5" />}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
