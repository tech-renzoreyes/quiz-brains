import React, { useState, useEffect, useCallback, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Users, SkipForward, Home, Volume2, VolumeX, Copy, Check, Download, Zap, Loader2 } from "lucide-react";
import QRDisplay from "@/components/game/QRDisplay";
import AnswerBlock from "@/components/game/AnswerBlock";
import CountdownTimer from "@/components/game/CountdownTimer";
import Leaderboard from "@/components/game/Leaderboard";
import Podium from "@/components/game/Podium";
import StartCountdown from "@/components/game/StartCountdown";
import { playSound, ANSWER_COLORS, MUSIC_TRACKS } from "@/lib/gameUtils";
import { generateGameReport } from "@/lib/reports";

export default function HostGame() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [copied, setCopied] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const timerRef = useRef(null);
  const pollRef = useRef(null);
  const autoRef = useRef(null);
  const audioRef = useRef(null);

  const loadSession = useCallback(async () => {
    try {
      const data = await base44.entities.GameSession.get(sessionId);
      setSession(data);
      return data;
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    loadSession();
    pollRef.current = setInterval(loadSession, 2000);
    return () => {
      clearInterval(pollRef.current);
      clearInterval(timerRef.current);
      clearTimeout(autoRef.current);
    };
  }, [loadSession]);

  const bgMusicId = session?.quiz_snapshot_settings?.background_music;
  const track = MUSIC_TRACKS.find(t => t.id === bgMusicId);

  useEffect(() => {
    if (audioRef.current) {
      const vol = (session?.quiz_snapshot_settings?.music_volume || 70) / 100;
      audioRef.current.volume = soundEnabled ? vol : 0;
      if (soundEnabled && track?.url) {
        audioRef.current.play().catch(e => console.log("Audio play blocked", e));
      }
    }
  }, [soundEnabled, session?.quiz_snapshot_settings?.music_volume, track?.url]);

  const updateSession = async (updates) => {
    const updated = await base44.entities.GameSession.update(sessionId, updates);
    setSession(updated);
    return updated;
  };

  const startGame = async () => {
    if (soundEnabled) playSound("join");
    await updateSession({
      status: "countdown",
      current_question_index: 0,
      question_start_time: new Date().toISOString(),
    });
  };

  const beginFirstQuestion = async () => {
    const q = (session?.quiz_snapshot_questions || [])[0];
    await updateSession({
      status: "question",
      current_question_index: 0,
      question_start_time: new Date().toISOString(),
    });
    startTimer(q?.time_limit || 20);
  };

  const startTimer = (duration) => {
    setTimeLeft(duration);
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          showResults();
          return 0;
        }
        if (prev <= 6 && soundEnabled) playSound("tick");
        return prev - 1;
      });
    }, 1000);
  };

  const showResults = async () => {
    clearInterval(timerRef.current);
    if (soundEnabled) playSound("correct");
    const updated = await updateSession({ status: "results" });
    if (updated.auto_advance) scheduleAutoTransition(updated, "results");
  };

  const showLeaderboard = async () => {
    const updated = await updateSession({ status: "leaderboard" });
    if (updated.auto_advance) scheduleAutoTransition(updated, "leaderboard");
  };

  const scheduleAutoTransition = (currentSession, phase) => {
    clearTimeout(autoRef.current);
    if (phase === "results") {
      autoRef.current = setTimeout(async () => {
        const showLb = currentSession.quiz_snapshot_settings?.show_leaderboard !== false;
        if (showLb) {
          const s = await updateSession({ status: "leaderboard" });
          scheduleAutoTransition(s, "leaderboard");
        } else {
          autoAdvanceNext(currentSession);
        }
      }, 5000);
    } else if (phase === "leaderboard") {
      autoRef.current = setTimeout(() => {
        autoAdvanceNext(currentSession);
      }, 5000);
    }
  };

  const autoAdvanceNext = async (currentSession) => {
    const nextIndex = (currentSession.current_question_index || 0) + 1;
    const totalQuestions = (currentSession.quiz_snapshot_questions || []).length;
    if (nextIndex >= totalQuestions) {
      if (soundEnabled) playSound("finish");
      await updateSession({ status: "finished" });
    } else {
      await updateSession({
        status: "next_countdown",
        question_start_time: new Date().toISOString(),
      });
    }
  };

  const beginNextQuestion = async () => {
    const nextIndex = (session?.current_question_index || 0) + 1;
    const q = (session?.quiz_snapshot_questions || [])[nextIndex];
    await updateSession({
      status: "question",
      current_question_index: nextIndex,
      question_start_time: new Date().toISOString(),
    });
    startTimer(q?.time_limit || 20);
  };

  const nextQuestion = async () => {
    const nextIndex = (session?.current_question_index || 0) + 1;
    const totalQuestions = (session?.quiz_snapshot_questions || []).length;

    if (nextIndex >= totalQuestions) {
      if (soundEnabled) playSound("finish");
      await updateSession({ status: "finished" });
    } else {
      await updateSession({
        status: "question",
        current_question_index: nextIndex,
        question_start_time: new Date().toISOString(),
      });
      const q = (session.quiz_snapshot_questions || [])[nextIndex];
      startTimer(q?.time_limit || 20);
    }
  };

  const toggleAutoAdvance = async () => {
    const newVal = !session.auto_advance;
    if (!newVal) clearTimeout(autoRef.current);
    await updateSession({ auto_advance: newVal });
  };

  const copyPin = () => {
    const textToCopy = `${window.location.origin}/play?pin=${session.game_pin}`;
    
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(textToCopy)
        .then(() => showCopied())
        .catch(err => {
          fallbackCopyTextToClipboard(textToCopy);
        });
    } else {
      fallbackCopyTextToClipboard(textToCopy);
    }
  };

  const fallbackCopyTextToClipboard = (text) => {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-999999px";
    textArea.style.top = "-999999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
      showCopied();
    } catch (err) {
      console.error('Fallback: Oops, unable to copy', err);
    }
    document.body.removeChild(textArea);
  };

  const showCopied = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading || !session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  const quiz = {
    title: session.quiz_snapshot_title,
    questions: session.quiz_snapshot_questions || [],
    settings: session.quiz_snapshot_settings || {},
  };
  const players = session.players || [];
  const currentIndex = session.current_question_index || 0;
  const currentQuestion = quiz?.questions?.[currentIndex];
  const totalQuestions = quiz?.questions?.length || 0;
  const joinUrl = `${window.location.origin}/play?pin=${session.game_pin}`;
  const answeredCount = players.filter((p) => p.answers?.some((a) => a.question_index === currentIndex)).length;

  const shouldPlayMusic = track && track.url && session.status !== "finished";

  const renderContent = () => {
    // COUNTDOWN (initial start)
    if (session.status === "countdown") {
      return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col items-center justify-center">
          <StartCountdown startTime={session.question_start_time} soundEnabled={soundEnabled} onComplete={beginFirstQuestion} />
        </div>
      );
    }

    // NEXT_COUNTDOWN (auto mode between questions)
    if (session.status === "next_countdown") {
      return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col items-center justify-center">
          <StartCountdown startTime={session.question_start_time} soundEnabled={soundEnabled} onComplete={beginNextQuestion} />
          <p className="text-white/50 text-sm mt-4">Siguiente pregunta en...</p>
        </div>
      );
    }

    // LOBBY
    if (session.status === "lobby") {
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

    // QUESTION
    if (session.status === "question" && currentQuestion) {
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

    // RESULTS
    if (session.status === "results" && currentQuestion) {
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

    // LEADERBOARD
    if (session.status === "leaderboard") {
      return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col">
          <header className="p-4 text-center">
          <h2 className="text-white/60 text-sm font-bold">Clasificación</h2>
          {session.auto_advance && <span className="text-white/40 text-xs animate-pulse block mt-1">Avanzando en 5s...</span>}
        </header>
        <div className="flex-1 flex flex-col items-center justify-center px-4 gap-8">
          <motion.h1 initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-3xl font-black text-white">
            🏆 Clasificación
          </motion.h1>
          <Leaderboard players={players} maxShow={8} />
          {!session.auto_advance && (
            <Button
              size="lg"
              className="bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-2xl px-8"
              onClick={nextQuestion}
            >
              {currentIndex + 1 >= totalQuestions ? "Ver Podio Final" : "Siguiente Pregunta"} →
            </Button>
          )}
        </div>
      </div>
    );
  }

    // FINISHED
    if (session.status === "finished") {
      return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col">
          <div className="flex-1 flex flex-col items-center justify-center px-4 gap-6">
            <motion.h1 initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-4xl md:text-5xl font-black text-white text-center">
              🎉 ¡Juego Terminado!
            </motion.h1>
            <Podium players={players} />
            <div className="flex flex-col sm:flex-row flex-wrap gap-3 mt-8 justify-center w-full">
              <Button className="bg-white/10 text-white hover:bg-white/20 rounded-xl px-6" onClick={() => navigate("/")}>
                <Home className="w-4 h-4 mr-2" /> Inicio
              </Button>
              <Button 
                disabled={downloadingPdf}
                className="bg-white/10 text-white hover:bg-white/20 rounded-xl px-6" 
                onClick={async () => {
                  setDownloadingPdf(true);
                  try { await generateGameReport(session); } finally { setDownloadingPdf(false); }
                }}
              >
                {downloadingPdf ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
                {downloadingPdf ? 'Generando...' : 'Descargar Reporte PDF'}
              </Button>
              <Button className="bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl px-6" onClick={() => navigate(`/host/${sessionId}`)}>
                <Play className="w-4 h-4 mr-2" /> Jugar de nuevo
              </Button>
            </div>
          </div>
        </div>
      );
    }
    
    return null;
  };

  return (
    <>
      {shouldPlayMusic && <audio ref={audioRef} src={track.url} autoPlay loop />}
      {renderContent()}
    </>
  );
}