import React from "react";
import { Button } from "@/components/ui/button";
import { Check, Copy, Home, Play, SkipForward, Users, Volume2, VolumeX, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ANSWER_COLORS } from "@/lib/gameUtils";
import QRDisplay from "@/components/game/QRDisplay";
import AnswerBlock from "@/components/game/AnswerBlock";
import CountdownTimer from "@/components/game/CountdownTimer";

// Render functions, not components: the page returns them in the same tree position, so React keeps
// reusing the same elements between phases instead of remounting them (which would replay animations).

export function renderHostLobby({
  session,
  players,
  copied,
  soundEnabled,
  setSoundEnabled,
  navigate,
  copyPin,
  toggleAutoAdvance,
  startGame,
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col">
      <header className="p-4 flex justify-between items-center">
      <Button variant="ghost" className="text-white/70 hover:text-white" onClick={() => navigate("/")}>
        <Home className="w-5 h-5" />
      </Button>
      <Button variant="ghost" className="text-white/70 hover:text-white" onClick={() => setSoundEnabled(!soundEnabled)}>
        {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
      </Button>
    </header>

    <div className="flex-1 flex flex-col items-center justify-center px-4 gap-8">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-center">
        <p className="text-white/60 text-lg mb-2">PIN del juego</p>
        <div className="flex items-center gap-3">
          <h1 className="text-5xl sm:text-6xl md:text-8xl font-black text-white tracking-[0.1em] sm:tracking-[0.2em]">{session.game_pin}</h1>
          <Button variant="ghost" size="icon" className="text-white/60 hover:text-white" onClick={copyPin}>
            {copied ? <Check className="w-6 h-6 text-green-400" /> : <Copy className="w-6 h-6" />}
          </Button>
        </div>
      </motion.div>

      <QRDisplay url={`${window.location.origin}/play?pin=${session.game_pin}`} size={200} />

      <p className="text-white/40 text-sm text-center max-w-md">
        Los jugadores pueden escanear el QR o ir a <span className="text-white/70 font-mono">{window.location.origin}/play</span>
      </p>

      <div className="flex items-center gap-3 bg-white/10 px-6 py-3 rounded-2xl">
        <Users className="w-5 h-5 text-white/70" />
        <span className="text-white font-bold text-xl">{players.length}</span>
        <span className="text-white/50">jugadores conectados</span>
      </div>

      <div className="flex flex-wrap justify-center gap-3 max-w-xl">
        <AnimatePresence>
          {players.map((p) => (
            <motion.div
              key={p.id}
              initial={{ scale: 0, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white/10 px-4 py-2 rounded-xl flex items-center gap-2 border border-white/10"
            >
              <span className="text-2xl">{p.avatar}</span>
              <span className="text-white font-bold text-sm">{p.name}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Auto-advance toggle */}
      <button
        onClick={toggleAutoAdvance}
        className={`flex items-center gap-3 px-5 py-3 rounded-2xl border transition-all ${session.auto_advance ? "bg-green-500/20 border-green-500/50" : "bg-white/10 border-white/20"
          }`}
      >
        <Zap className={`w-5 h-5 ${session.auto_advance ? "text-green-400" : "text-white/50"}`} />
        <span className="text-white font-bold text-sm">
          {session.auto_advance ? "Modo automático activado" : "Modo manual (tú controlas)"}
        </span>
        <div className={`w-10 h-6 rounded-full transition-colors ${session.auto_advance ? "bg-green-500" : "bg-white/20"} relative`}>
          <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all ${session.auto_advance ? "left-[18px]" : "left-0.5"}`} />
        </div>
      </button>

      {players.length > 0 && (
        <Button
          size="lg"
          className="bg-gradient-to-r from-green-500 to-emerald-600 text-white font-black text-xl px-8 sm:px-12 py-4 sm:py-6 rounded-2xl shadow-2xl shadow-green-500/30 hover:scale-105 transition-transform"
          onClick={startGame}
        >
          <Play className="w-6 h-6 mr-2" /> ¡Comenzar!
        </Button>
      )}
    </div>
  </div>
  );
}

export function renderHostQuestion({
  session,
  players,
  currentQuestion,
  currentIndex,
  totalQuestions,
  answeredCount,
  timeLeft,
  soundEnabled,
  setSoundEnabled,
  toggleAutoAdvance,
  showResults,
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col">
      <header className="p-4 flex justify-between items-center">
      <div className="flex items-center gap-4">
        <span className="text-white/60 text-sm font-bold">{currentIndex + 1}/{totalQuestions}</span>
        <div className="flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full">
          <Users className="w-4 h-4 text-white/60" />
          <span className="text-white text-sm font-bold">{answeredCount}/{players.length}</span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={toggleAutoAdvance}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all text-xs ${session.auto_advance ? "bg-green-500/20 border-green-500/50 text-green-400" : "bg-white/10 border-white/20 text-white/50"
            }`}
        >
          <Zap className="w-3.5 h-3.5" />
          {session.auto_advance ? "Auto" : "Manual"}
        </button>
        <Button variant="ghost" size="sm" className="text-white/50 hover:text-white" onClick={showResults}>
          <SkipForward className="w-4 h-4 mr-1" /> Saltar
        </Button>
        <Button variant="ghost" size="sm" className="text-white/50 hover:text-white" onClick={() => setSoundEnabled(!soundEnabled)}>
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </Button>
      </div>
    </header>

    <div className="flex-1 flex flex-col items-center justify-center px-4 gap-6 max-w-4xl mx-auto w-full">
      <CountdownTimer timeLeft={timeLeft} totalTime={currentQuestion.time_limit || 20} />

      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white/10 backdrop-blur-sm rounded-2xl px-8 py-6 border border-white/10 w-full text-center">
        <h2 className="text-2xl md:text-3xl font-black text-white">{currentQuestion.question}</h2>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
        {currentQuestion.options.map((opt, i) => (
          <AnswerBlock key={i} index={i} text={opt.text} disabled />
        ))}
      </div>
    </div>
  </div>
  );
}

export function renderHostResults({
  session,
  quiz,
  players,
  currentQuestion,
  currentIndex,
  showLeaderboard,
  nextQuestion,
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col">
      <header className="p-4 flex justify-between items-center">
      <span className="text-white/60 text-sm font-bold">Resultados - Pregunta {currentIndex + 1}</span>
      {session.auto_advance && <span className="text-white/40 text-xs animate-pulse">Auto: avanzando en 5s...</span>}
      <div />
    </header>

    <div className="flex-1 flex flex-col items-center justify-center px-4 gap-6 max-w-4xl mx-auto w-full">
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white/10 backdrop-blur-sm rounded-2xl px-8 py-6 border border-white/10 w-full text-center">
        <h2 className="text-xl md:text-2xl font-black text-white mb-2">{currentQuestion.question}</h2>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
        {currentQuestion.options.map((opt, i) => (
          <AnswerBlock key={i} index={i} text={opt.text} disabled showResult isCorrect={opt.is_correct} />
        ))}
      </div>

      <div className="flex items-end gap-2 sm:gap-3 h-40 sm:h-48 w-full max-w-lg">
        {currentQuestion.options.map((opt, i) => {
          const count = players.filter((p) => p.answers?.find((a) => a.question_index === currentIndex && a.answer_index === i)).length;
          const maxCount = Math.max(1, ...currentQuestion.options.map((_, oi) =>
            players.filter((p) => p.answers?.find((a) => a.question_index === currentIndex && a.answer_index === oi)).length
          ));
          const height = (count / maxCount) * 100;
          return (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <span className="text-white font-bold text-sm">{count}</span>
              <div className={`w-full rounded-t-lg ${ANSWER_COLORS[i].bg} transition-all duration-700`} style={{ height: `${Math.max(height, 5)}%` }} />
            </div>
          );
        })}
      </div>

      {!session.auto_advance && (
        <Button
          size="lg"
          className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-bold rounded-2xl px-8"
          onClick={quiz?.settings?.show_leaderboard !== false ? showLeaderboard : nextQuestion}
        >
          {quiz?.settings?.show_leaderboard !== false ? "Ver Clasificación" : "Siguiente"} →
        </Button>
      )}
    </div>
  </div>
  );
}
