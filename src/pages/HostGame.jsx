import React, { useState, useEffect, useCallback, useRef } from "react";
import { api } from "@/api/apiClient";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Play, Home, Download, Loader2 } from "lucide-react";
import Leaderboard from "@/components/game/Leaderboard";
import Podium from "@/components/game/Podium";
import StartCountdown from "@/components/game/StartCountdown";
import { renderHostLobby, renderHostQuestion, renderHostResults } from "@/components/game/hostScreens";
import { playSound, MUSIC_TRACKS } from "@/lib/gameUtils";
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
  const prevStatusRef = useRef(null);
  const lastTickRef = useRef(null);
  const pollRef = useRef(null);
  const audioRef = useRef(null);

  const loadSession = useCallback(async () => {
    try {
      const data = await api.entities.GameSession.get(sessionId);
      setSession(data);
      
      // Reproducir sonidos al cambiar de fase
      if (prevStatusRef.current !== data.status) {
        if (data.status === "results" && soundEnabled) {
          playSound("correct");
        } else if (data.status === "finished" && soundEnabled) {
          playSound("finish");
        }
        prevStatusRef.current = data.status;
      }
      return data;
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [sessionId, soundEnabled]);

  useEffect(() => {
    loadSession();
    pollRef.current = setInterval(loadSession, 1000);
    return () => {
      clearInterval(pollRef.current);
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
    const updated = await api.entities.GameSession.update(sessionId, updates);
    setSession(updated);
    return updated;
  };

  const startGame = async () => {
    if (soundEnabled) playSound("join");
    await updateSession({
      status: "countdown",
      current_question_index: 0,
      question_start_time: new Date().toISOString(),
      phase_start_time: Date.now(),
    });
  };

  const beginFirstQuestion = async () => {
    await updateSession({
      status: "question",
      current_question_index: 0,
      question_start_time: new Date().toISOString(),
      phase_start_time: Date.now(),
    });
  };

  const beginNextQuestion = async () => {
    const nextIndex = (session?.current_question_index || 0) + 1;
    await updateSession({
      status: "question",
      current_question_index: nextIndex,
      question_start_time: new Date().toISOString(),
      phase_start_time: Date.now(),
    });
  };

  // Cálculo de tiempo continuo basado en timestamps (inmune a minimizado)
  useEffect(() => {
    if (session?.status !== "question" || !session?.question_start_time) return;

    const currIdx = session?.current_question_index || 0;
    const currQ = session?.quiz_snapshot_questions?.[currIdx];
    const timeLimit = currQ?.time_limit || 20;
    const startTime = new Date(session.question_start_time).getTime();

    const updateTime = () => {
      const elapsed = (Date.now() - startTime) / 1000;
      const remaining = Math.max(0, Math.ceil(timeLimit - elapsed));
      setTimeLeft(remaining);

      const secFloor = Math.floor(elapsed);
      if (remaining <= 6 && remaining > 0 && soundEnabled && secFloor !== lastTickRef.current) {
        lastTickRef.current = secFloor;
        playSound("tick");
      }

      // En modo manual, si expira el tiempo, pasar a resultados
      if (remaining <= 0 && !session.auto_advance && session.status === "question") {
        showResults();
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 250);
    return () => clearInterval(interval);
  }, [session?.status, session?.question_start_time, session?.current_question_index, session?.quiz_snapshot_questions, soundEnabled, session?.auto_advance]);

  const showResults = async () => {
    if (soundEnabled) playSound("correct");
    await updateSession({
      status: "results",
      phase_start_time: Date.now(),
    });
  };

  const showLeaderboard = async () => {
    await updateSession({
      status: "leaderboard",
      phase_start_time: Date.now(),
    });
  };

  const nextQuestion = async () => {
    const nextIndex = (session?.current_question_index || 0) + 1;
    const totalQuestions = (session?.quiz_snapshot_questions || []).length;

    if (nextIndex >= totalQuestions) {
      if (soundEnabled) playSound("finish");
      await updateSession({
        status: "finished",
        phase_start_time: Date.now(),
      });
    } else {
      await updateSession({
        status: "question",
        current_question_index: nextIndex,
        question_start_time: new Date().toISOString(),
        phase_start_time: Date.now(),
      });
    }
  };

  const toggleAutoAdvance = async () => {
    const newVal = !session.auto_advance;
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
      return renderHostLobby({
        session,
        players,
        copied,
        soundEnabled,
        setSoundEnabled,
        navigate,
        copyPin,
        toggleAutoAdvance,
        startGame,
      });
  }

    // QUESTION
    if (session.status === "question" && currentQuestion) {
      return renderHostQuestion({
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
      });
  }

    // RESULTS
    if (session.status === "results" && currentQuestion) {
      return renderHostResults({
        session,
        quiz,
        players,
        currentQuestion,
        currentIndex,
        showLeaderboard,
        nextQuestion,
      });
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
