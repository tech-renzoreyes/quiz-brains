import React from "react";
import { Button } from "@/components/ui/button";
import { Clock, Download, Loader2 } from "lucide-react";
import { generateGameReport } from "@/lib/reports";
import { formatDate } from "@/components/dashboard/dateFormat";

export default function HistoryTab({ history, downloadingPdf, setDownloadingPdf }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4 backdrop-blur-sm">
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white">Historial de Partidas en Vivo</h2>
          <p className="text-white/40 text-xs mt-0.5">Consulta estadísticas de tus sesiones y descarga reportes PDF profesionales</p>
        </div>
      </div>

      {history.length === 0 ? (
        <div className="text-center py-16">
          <Clock className="w-10 h-10 text-white/20 mx-auto mb-2" />
          <p className="text-white/50 text-sm font-medium">No hay partidas registradas aún.</p>
          <p className="text-white/30 text-xs mt-1">Inicia una partida en vivo desde tu librería para ver el historial aquí.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((session) => {
            const isFinished = session.status === 'finished';
            const topPlayers = [...(session.players || [])].sort((a, b) => (b.score || 0) - (a.score || 0));

            return (
              <div key={session.id} className="bg-black/20 rounded-xl p-4 border border-white/5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 font-mono font-bold">
                        PIN: {session.game_pin}
                      </span>
                      <h4 className="text-white font-bold text-base">{session.quiz_snapshot_title || "Quiz"}</h4>
                    </div>
                    <p className="text-white/40 text-xs mt-1">{formatDate(session.created_at)}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs px-2.5 py-1 rounded-full bg-white/10 text-white/80 font-bold tabular-nums">
                      👥 {session.players?.length || 0} Jugadores
                    </span>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-bold uppercase ${
                      isFinished ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"
                    }`}>
                      {isFinished ? "Finalizado" : session.status}
                    </span>
                  </div>
                </div>

                {isFinished && (
                  <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    {topPlayers.length > 0 ? (
                      <div className="flex items-center gap-2 overflow-x-auto text-xs">
                        <span className="text-white/40 text-[11px] font-bold">Podio:</span>
                        {topPlayers.slice(0, 3).map((p, i) => (
                          <span key={p.id} className="bg-white/5 border border-white/10 px-2 py-0.5 rounded-lg text-white/90 font-medium whitespace-nowrap">
                            {i === 0 ? "🥇" : i === 1 ? "🥈" : "🥉"} {p.name} ({p.score || 0} pts)
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-white/40 text-xs italic">Sin jugadores registrados</span>
                    )}

                    <Button
                      disabled={downloadingPdf === `general-${session.game_pin}`}
                      onClick={async () => {
                        setDownloadingPdf(`general-${session.game_pin}`);
                        try {
                          await generateGameReport(session);
                        } catch (err) {
                          alert("Error generando reporte PDF");
                        } finally {
                          setDownloadingPdf(null);
                        }
                      }}
                      size="sm"
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold shrink-0 self-end sm:self-auto"
                    >
                      {downloadingPdf === `general-${session.game_pin}` ? (
                        <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                      ) : (
                        <Download className="w-3.5 h-3.5 mr-1.5" />
                      )}
                      Descargar Reporte PDF
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
