import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Loader2, LogIn } from "lucide-react";
import { AVATARS, generatePlayerId, calculatePoints, playSound, MUSIC_TRACKS } from "@/lib/gameUtils";
import AnswerBlock from "@/components/game/AnswerBlock";
import PlayerTimer from "@/components/game/PlayerTimer";
import Podium from "@/components/game/Podium";
import StartCountdown from "@/components/game/StartCountdown";

import { generatePlayerIndividualReport } from "@/lib/reports";

export default function PlayerJoin() {
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState("pin"); // pin, avatar, waiting, playing, answered, result, finished
  const [pin, setPin] = useState(searchParams.get("pin") || "");
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [session, setSession] = useState(null);
  const [playerId] = useState(generatePlayerId);
  const [error, setError] = useState("");
  const [joining, setJoining] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [lastResult, setLastResult] = useState(null);
  const [myScore, setMyScore] = useState(0);
  const [myStreak, setMyStreak] = useState(0);
  const [answerTime, setAnswerTime] = useState(0);
  const pollRef = useRef(null);
  const prevStatusRef = useRef(null);

  useEffect(() => {
    if (session?.id) {
      pollRef.current = setInterval(async () => {
        try {
          const updated = await base44.entities.GameSession.get(session.id);
          setSession(updated);

          // Track status transitions
          const prevStatus = prevStatusRef.current;
          const newStatus = updated.status;

          if (prevStatus !== newStatus) {
            if (newStatus === "countdown" || newStatus === "next_countdown") {
              setStep("countdown");
            } else if (newStatus === "question") {
              setSelectedAnswer(null);
              setLastResult(null);
              setStep("playing");
              setAnswerTime(Date.now());
            } else if (newStatus === "results") {
              if (step === "playing") setStep("result");
              else setStep("result");
              const me = updated.players?.find((p) => p.id === playerId);
              if (me) {
                setMyScore(me.score || 0);
                setMyStreak(me.streak || 0);
              }
            } else if (newStatus === "leaderboard") {
              setStep("result");
              const me = updated.players?.find((p) => p.id === playerId);
              if (me) setMyScore(me.score || 0);
            } else if (newStatus === "finished") {
              setStep("finished");
              const me = updated.players?.find((p) => p.id === playerId);
              if (me) setMyScore(me.score || 0);
            }
          }
          prevStatusRef.current = newStatus;
        } catch (e) {
          console.error(e);
        }
      }, 1500);
    }
    return () => clearInterval(pollRef.current);
  }, [session?.id, playerId, step]);

  const findSession = async (pinToSearch = pin) => {
    setError("");
    setJoining(true);
    try {
      const sessions = await base44.entities.GameSession.filter({ game_pin: pinToSearch });
      const active = sessions.find((s) => s.status !== "finished");
      if (!active) {
        setError("No se encontró un juego con ese PIN");
        setStep("pin");
        return;
      }
      setSession(active);
      prevStatusRef.current = active.status;
      setStep("avatar");
    } catch (e) {
      setError("Error al buscar el juego");
      setStep("pin");
    } finally {
      setJoining(false);
    }
  };

  useEffect(() => {
    const urlPin = searchParams.get("pin");
    if (urlPin) {
      setPin(urlPin);
      if (urlPin.length === 6 && step === "pin") {
        findSession(urlPin);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const joinGame = async () => {
    if (!name.trim()) return;
    setJoining(true);
    try {
      const currentSession = await base44.entities.GameSession.get(session.id);
      const existingPlayers = currentSession.players || [];
      
      const trimmedName = name.trim();
      if (existingPlayers.some((p) => p.name.toLowerCase() === trimmedName.toLowerCase())) {
        setError("Este nombre ya está en uso. Elige otro.");
        setJoining(false);
        return;
      }
      
      const newPlayer = { id: playerId, name: trimmedName, avatar, score: 0, streak: 0, answers: [] };
      await base44.entities.GameSession.update(session.id, {
        players: [...existingPlayers, newPlayer],
      });
      playSound("join");
      setStep("waiting");
    } catch (e) {
      setError("Error al unirte al juego");
    } finally {
      setJoining(false);
    }
  };

  const submitAnswer = async (answerIndex) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(answerIndex);

    const timeTaken = (Date.now() - answerTime) / 1000;
    const currentQ = session.quiz_snapshot_questions?.[session.current_question_index];
    const isCorrect = currentQ?.options?.[answerIndex]?.is_correct || false;
    const newStreak = isCorrect ? myStreak + 1 : 0;
    const points = calculatePoints(isCorrect, timeTaken, currentQ?.time_limit || 20, newStreak);

    setLastResult({ isCorrect, points });
    setMyStreak(newStreak);
    setMyScore((prev) => prev + points);

    if (isCorrect) playSound("correct");
    else playSound("wrong");

    setStep("answered");

    try {
      const currentSession = await base44.entities.GameSession.get(session.id);
      const updatedPlayers = (currentSession.players || []).map((p) => {
        if (p.id === playerId) {
          return {
            ...p,
            score: (p.score || 0) + points,
            streak: newStreak,
            answers: [
              ...(p.answers || []),
              {
                question_index: session.current_question_index,
                answer_index: answerIndex,
                is_correct: isCorrect,
                time_taken: timeTaken,
                points_earned: points,
              },
            ],
          };
        }
        return p;
      });
      await base44.entities.GameSession.update(session.id, { players: updatedPlayers });
    } catch (e) {
      console.error(e);
    }
  };

  const bgMusicId = session?.quiz_snapshot_settings?.background_music;
  const track = MUSIC_TRACKS.find((t) => t.id === bgMusicId);
  const shouldPlayMusic = track && track.url && session?.status !== "finished" && step !== "pin" && step !== "avatar";
  const musicVol = (session?.quiz_snapshot_settings?.music_volume || 70) / 100;
  const audioRef = useRef(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = musicVol;
      if (shouldPlayMusic) {
        audioRef.current.play().catch(e => console.log("Audio autoplay blocked", e));
      }
    }
  }, [musicVol, shouldPlayMusic, track?.url]);

  const renderContent = () => {
    // PIN Entry
    if (step === "pin") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col items-center justify-center px-4">
        <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Zap className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-black text-white">Quiz Brains</h1>
        </motion.div>

        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="w-full max-w-sm space-y-4">
          <Input
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="PIN del juego"
            className="text-center text-3xl font-black tracking-[0.3em] h-16 rounded-2xl bg-white border-0 text-gray-900 placeholder:text-gray-300 placeholder:tracking-normal placeholder:text-lg"
            maxLength={6}
            inputMode="numeric"
            onKeyDown={(e) => e.key === "Enter" && pin.length === 6 && findSession()}
          />
          {error && <p className="text-red-400 text-center text-sm">{error}</p>}
          <Button
            className="w-full h-14 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-black text-lg rounded-2xl shadow-lg shadow-green-500/30"
            onClick={findSession}
            disabled={pin.length !== 6 || joining}
          >
            {joining ? <Loader2 className="w-5 h-5 animate-spin" /> : <><LogIn className="w-5 h-5 mr-2" /> Entrar</>}
          </Button>
        </motion.div>
      </div>
    );
  }

  // Avatar Selection
  if (step === "avatar") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col items-center justify-center px-4">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-center mb-6">
          <div className="text-6xl mb-3">{avatar}</div>
          <h2 className="text-2xl font-black text-white">Elige tu avatar</h2>
        </motion.div>

        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 sm:gap-3 mb-6 max-w-sm w-full">
          {AVATARS.map((a) => (
            <button
              key={a}
              onClick={() => setAvatar(a)}
              className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl transition-all ${avatar === a ? "bg-white/30 scale-110 ring-2 ring-white" : "bg-white/10 hover:bg-white/20"}`}
            >
              {a}
            </button>
          ))}
        </div>

        <div className="w-full max-w-sm space-y-4">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tu nombre"
            className="text-center text-xl font-bold h-14 rounded-2xl bg-white border-0 text-gray-900 placeholder:text-gray-300"
            maxLength={20}
            onKeyDown={(e) => e.key === "Enter" && name.trim() && joinGame()}
          />
          {error && <p className="text-red-400 text-center text-sm">{error}</p>}
          <Button
            className="w-full h-14 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-black text-lg rounded-2xl"
            onClick={joinGame}
            disabled={!name.trim() || joining}
          >
            {joining ? <Loader2 className="w-5 h-5 animate-spin" /> : "¡Unirme!"}
          </Button>
        </div>
      </div>
    );
  }

  // Waiting in lobby
  if (step === "waiting") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col items-center justify-center px-4">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-center">
          <div className="text-8xl mb-4">{avatar}</div>
          <h2 className="text-2xl font-black text-white mb-2">{name}</h2>
          <p className="text-white/50 text-lg mb-8">Esperando a que empiece el juego...</p>
          <div className="flex items-center justify-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
            <span className="text-green-400 font-bold text-sm">Conectado</span>
          </div>
        </motion.div>
      </div>
    );
  }

  // Countdown - initial start or between questions (auto mode)
  if (step === "countdown") {
    return (
      <StartCountdown startTime={session?.question_start_time} soundEnabled />
    );
  }

  // Playing - show answer buttons
  if (step === "playing") {
    const currentQ = session?.quiz_snapshot_questions?.[session?.current_question_index];
    if (!currentQ) return null;

    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col">
        <header className="p-4 flex justify-between items-center w-full max-w-4xl mx-auto">
            <span className="text-white/60 text-sm font-bold uppercase tracking-wider">Pregunta {(session.current_question_index || 0) + 1}</span>
            <div className="inline-block bg-black/20 rounded-full px-4 py-1.5">
               <span className="text-white/70 font-bold text-sm">Score: <span className="text-white">{myScore}</span></span>
            </div>
        </header>

        <div className="flex-1 flex flex-col items-center justify-center px-4 gap-6 max-w-4xl mx-auto w-full pb-8">
          <PlayerTimer startTime={session.question_start_time} timeLimit={currentQ.time_limit || 20} />

          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white/10 backdrop-blur-sm rounded-2xl px-4 sm:px-6 md:px-8 py-4 sm:py-6 border border-white/10 w-full text-center">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-white break-words">{currentQ.question}</h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 w-full">
            {currentQ.options.map((opt, i) => (
              <AnswerBlock key={i} index={i} text={opt.text} onClick={() => submitAnswer(i)} disabled={selectedAnswer !== null} selected={selectedAnswer === i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Answered - waiting for results
  if (step === "answered") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col items-center justify-center px-4">
        <AnimatePresence mode="wait">
          {lastResult?.isCorrect ? (
            <motion.div key="correct" initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-center">
              <div className="text-8xl mb-4">🎉</div>
              <h2 className="text-3xl font-black text-green-400 mb-2">¡Correcto!</h2>
              <p className="text-white text-xl font-bold">+{lastResult.points} pts</p>
              {myStreak > 1 && <p className="text-yellow-400 text-sm mt-2">🔥 Racha de {myStreak}!</p>}
            </motion.div>
          ) : (
            <motion.div key="wrong" initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-center">
              <div className="text-8xl mb-4">😢</div>
              <h2 className="text-3xl font-black text-red-400 mb-2">Incorrecto</h2>
              <p className="text-white/50">Sigue intentando</p>
            </motion.div>
          )}
        </AnimatePresence>
        <p className="text-white/30 text-sm mt-8">Puntuación total: {myScore}</p>
      </div>
    );
  }

  // Result
  if (step === "result") {
    const sortedPlayers = [...(session?.players || [])].sort((a, b) => (b.score || 0) - (a.score || 0));
    const myRank = sortedPlayers.findIndex((p) => p.id === playerId) + 1;

    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col items-center justify-center px-4">
        <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-center">
          <div className="text-6xl mb-4">{avatar}</div>
          <h2 className="text-2xl font-black text-white mb-1">Posición #{myRank}</h2>
          <p className="text-4xl font-black text-white mb-1">{myScore}</p>
          <p className="text-white/40">puntos</p>
        </motion.div>
      </div>
    );
  }

  // Finished
  if (step === "finished") {
    const sortedPlayers = [...(session?.players || [])].sort((a, b) => (b.score || 0) - (a.score || 0));
    const myRank = sortedPlayers.findIndex((p) => p.id === playerId) + 1;
    const me = sortedPlayers.find((p) => p.id === playerId);
    const myAnswers = me?.answers || [];
    const totalQuestions = session?.quiz_snapshot_questions?.length || 0;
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
                try { await generatePlayerIndividualReport(session, name); } finally { setDownloadingPdf(false); }
              }}
            >
              {downloadingPdf ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : "📥 "}
              {downloadingPdf ? 'Generando...' : 'Mi Reporte'}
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

    return null;
  };

  return (
    <>
      {shouldPlayMusic && <audio ref={audioRef} src={track.url} autoPlay loop />}
      {renderContent()}
    </>
  );
}