import React from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Minus, TrendingDown, TrendingUp, Trophy } from "lucide-react";
import { motion } from "framer-motion";
import { generatePlayerIndividualReport } from "@/lib/reports";
import Leaderboard from "@/components/game/Leaderboard";
import Podium from "@/components/game/Podium";

// Render functions, not components: the page returns them in the same tree position, so React keeps
// reusing the same elements between phases instead of remounting them (which would replay animations).

export function renderAnsweredScreen({ renderGameHeader, lastResult, answeredCount, playersList }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col">
      {renderGameHeader()}

      <div className="flex-1 flex flex-col items-center justify-center px-4 max-w-md mx-auto w-full">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white/10 backdrop-blur-md rounded-3xl p-6 sm:p-8 border border-white/15 text-center shadow-2xl w-full"
        >
          <div className="text-7xl sm:text-8xl mb-4">
            {lastResult?.isCorrect ? "🎉" : "🤞"}
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-white mb-2">
            ¡Respuesta Registrada!
          </h2>

          {lastResult?.isCorrect ? (
            <div className="bg-emerald-500/20 border border-emerald-500/40 rounded-2xl py-2 px-4 inline-block mb-4">
              <span className="text-emerald-300 font-black text-lg sm:text-xl">
                +{lastResult.points} pts en juego
              </span>
            </div>
          ) : (
            <p className="text-white/60 text-sm mb-4">Analizando respuesta...</p>
          )}

          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-center gap-2 text-white/70 text-sm">
              <Loader2 className="w-4 h-4 animate-spin text-yellow-400" />
              <span>Esperando a los demás jugadores...</span>
            </div>

            <div className="bg-black/20 rounded-xl py-2 px-3 text-xs text-white/50 font-bold">
              {answeredCount} de {playersList.length} jugadores han respondido
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export function renderResultScreen({
  renderGameHeader,
  playersList,
  playerId,
  prevRank,
  currentIndex,
  totalQuestions,
}) {
  const sortedPlayers = [...playersList].sort((a, b) => (b.score || 0) - (a.score || 0));
  const currentRank = sortedPlayers.findIndex((p) => p.id === playerId) + 1;
  const rankDelta = prevRank ? prevRank - currentRank : 0; // positivo = subió

  // Obtener puntos de la ronda actual
  const myPlayerObj = sortedPlayers.find((p) => p.id === playerId);
  const myCurrentRoundAnswer = (myPlayerObj?.answers || []).find(
    (a) => a.question_index === currentIndex
  );
  const roundEarned = myCurrentRoundAnswer?.points_earned || 0;
  const isCorrectRound = myCurrentRoundAnswer?.is_correct || false;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col pb-8">
      {renderGameHeader()}

      <div className="flex-1 flex flex-col items-center px-4 max-w-lg mx-auto w-full gap-4 pt-2">
        {/* 1. Tarjeta de resultado inmediato de la pregunta */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className={`w-full rounded-2xl p-4 text-center border shadow-xl ${
            isCorrectRound
              ? "bg-gradient-to-r from-emerald-500/30 to-green-600/30 border-emerald-400/50"
              : myCurrentRoundAnswer
              ? "bg-gradient-to-r from-red-500/30 to-rose-600/30 border-red-400/50"
              : "bg-white/10 border-white/20"
          }`}
        >
          <div className="flex items-center justify-center gap-3">
            <span className="text-3xl">
              {isCorrectRound ? "🎉" : myCurrentRoundAnswer ? "❌" : "⏰"}
            </span>
            <div className="text-left">
              <h3 className="text-white font-black text-lg sm:text-xl">
                {isCorrectRound ? "¡Respuesta Correcta!" : myCurrentRoundAnswer ? "Respuesta Incorrecta" : "Tiempo Agotado"}
              </h3>
              <p className="text-white/80 text-xs sm:text-sm font-bold">
                {isCorrectRound ? `+${roundEarned} pts ganados` : "+0 pts en esta ronda"}
              </p>
            </div>
          </div>
        </motion.div>

        {/* 2. Banner dinámico de cambio de posición (Kahoot style) */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className={`w-full rounded-2xl py-3 px-4 flex items-center justify-between border ${
            rankDelta > 0
              ? "bg-emerald-500/20 border-emerald-400/40 text-emerald-300"
              : rankDelta < 0
              ? "bg-orange-500/20 border-orange-400/40 text-orange-300"
              : "bg-blue-500/20 border-blue-400/40 text-blue-200"
          }`}
        >
          <div className="flex items-center gap-2 font-black text-sm sm:text-base">
            {rankDelta > 0 ? (
              <>
                <TrendingUp className="w-5 h-5 text-emerald-400" />
                <span>¡Subiste {rankDelta} {rankDelta === 1 ? "puesto" : "puestos"}!</span>
              </>
            ) : rankDelta < 0 ? (
              <>
                <TrendingDown className="w-5 h-5 text-orange-400" />
                <span>Bajaste {Math.abs(rankDelta)} {Math.abs(rankDelta) === 1 ? "puesto" : "puestos"}</span>
              </>
            ) : (
              <>
                <Minus className="w-5 h-5 text-blue-400" />
                <span>Mantienes tu posición</span>
              </>
            )}
          </div>

          <span className="font-black text-lg sm:text-xl bg-black/30 px-3 py-0.5 rounded-xl text-white">
            Puesto #{currentRank}
          </span>
        </motion.div>

        {/* 3. Tabla de Clasificación en Vivo (Live Leaderboard) */}
        <div className="w-full space-y-2">
          <div className="flex items-center justify-between px-1">
            <h4 className="text-white/80 font-bold text-xs sm:text-sm uppercase tracking-wider flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-yellow-400" /> Clasificación en Vivo
            </h4>
            <span className="text-white/40 text-xs">
              {currentIndex + 1 < totalQuestions ? "Siguiente pregunta en breve..." : "Finalizando..."}
            </span>
          </div>

          <Leaderboard
            players={playersList}
            maxShow={5}
            highlightPlayerId={playerId}
            currentQuestionIndex={currentIndex}
          />
        </div>
      </div>
    </div>
  );
}

export function renderFinishedScreen({
  session,
  playersList,
  playerId,
  totalQuestions,
  name,
  myScore,
  downloadingPdf,
  setDownloadingPdf,
  setStep,
  setPin,
  setSession,
  setMyScore,
  setMyStreak,
  setSelectedAnswer,
  setLastResult,
}) {
  const sortedPlayers = [...playersList].sort((a, b) => (b.score || 0) - (a.score || 0));
  const myRank = sortedPlayers.findIndex((p) => p.id === playerId) + 1;
  const me = sortedPlayers.find((p) => p.id === playerId);
  const myAnswers = me?.answers || [];
  const correctCount = myAnswers.filter((a) => a.is_correct).length;
  const incorrectCount = myAnswers.length - correctCount;
  const unanswered = totalQuestions - myAnswers.length;
  const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col items-center justify-center px-4 py-8 overflow-y-auto">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-center w-full max-w-lg">
        <div className="text-8xl mb-4">{myRank === 1 ? "🥇" : myRank === 2 ? "🥈" : myRank === 3 ? "🥉" : "🎮"}</div>
        <h2 className="text-3xl font-black text-white mb-2">¡Juego terminado!</h2>
        <p className="text-white/60 text-xl mb-1">Posición final: #{myRank}</p>
        <p className="text-4xl font-black text-yellow-400 mb-6">{myScore} pts</p>

        <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-6 w-full">
          <div className="bg-green-500/20 border border-green-500/30 rounded-2xl p-2 sm:p-4">
            <div className="text-2xl sm:text-3xl font-black text-green-400">{correctCount}</div>
            <div className="text-white/60 text-[10px] sm:text-xs font-bold mt-1">Correctas</div>
          </div>
          <div className="bg-red-500/20 border border-red-500/30 rounded-2xl p-2 sm:p-4">
            <div className="text-2xl sm:text-3xl font-black text-red-400">{incorrectCount}</div>
            <div className="text-white/60 text-[10px] sm:text-xs font-bold mt-1">Incorrectas</div>
          </div>
          <div className="bg-white/10 border border-white/20 rounded-2xl p-2 sm:p-4">
            <div className="text-2xl sm:text-3xl font-black text-white">{accuracy}%</div>
            <div className="text-white/60 text-[10px] sm:text-xs font-bold mt-1">Acierto</div>
          </div>
        </div>

        {unanswered > 0 && (
          <p className="text-white/40 text-sm mb-4">{unanswered} sin responder</p>
        )}

        <div className="mb-8">
          <Podium players={sortedPlayers} />
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-3 w-full">
          <Button
            disabled={downloadingPdf}
            className="bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold rounded-2xl px-6"
            onClick={async () => {
              setDownloadingPdf(true);
              try {
                await generatePlayerIndividualReport(session, name);
              } finally {
                setDownloadingPdf(false);
              }
            }}
          >
            {downloadingPdf ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : "📥 "}
            {downloadingPdf ? "Generando..." : "Mi Reporte"}
          </Button>
          <Button
            className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-bold rounded-2xl px-8"
            onClick={() => {
              setStep("pin");
              setPin("");
              setSession(null);
              setMyScore(0);
              setMyStreak(0);
              setSelectedAnswer(null);
              setLastResult(null);
            }}
          >
            Jugar otro
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
