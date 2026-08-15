import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { Zap, Loader2, LogIn, Flame, Trophy, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { AVATARS, generatePlayerId, calculatePoints, playSound, MUSIC_TRACKS } from "@/lib/gameUtils";
import AnswerBlock from "@/components/game/AnswerBlock";
import PlayerTimer from "@/components/game/PlayerTimer";
import Podium from "@/components/game/Podium";
import StartCountdown from "@/components/game/StartCountdown";
import Leaderboard from "@/components/game/Leaderboard";
import { generatePlayerIndividualReport } from "@/lib/reports";

export default function PlayerJoin() {
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState("pin"); // pin, avatar, waiting, countdown, playing, answered, result, finished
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
  const prevIndexRef = useRef(null);
  const previousRankRef = useRef(null);

  useEffect(() => {
    if (session?.id) {
      pollRef.current = setInterval(async () => {
        try {
          const updated = await base44.entities.GameSession.get(session.id);
          setSession(updated);

          // Track status transitions
          const prevStatus = prevStatusRef.current;
          const prevIndex = prevIndexRef.current;
          const newStatus = updated.status;
          const newIndex = updated.current_question_index;

          if (prevStatus !== newStatus || prevIndex !== newIndex) {
            if (newStatus === "countdown" || newStatus === "next_countdown") {
              setStep("countdown");
            } else if (newStatus === "question") {
              // Guardar el puesto anterior antes de responder la nueva pregunta
              const sorted = [...(updated.players || [])].sort((a, b) => (b.score || 0) - (a.score || 0));
              const currentRank = sorted.findIndex((p) => p.id === playerId) + 1;
              if (currentRank > 0) {
                previousRankRef.current = currentRank;
              }
              setSelectedAnswer(null);
              setLastResult(null);
              setStep("playing");
              setAnswerTime(Date.now());
            } else if (newStatus === "results" || newStatus === "leaderboard") {
              setStep("result");
              const me = updated.players?.find((p) => p.id === playerId);
              if (me) {
                setMyScore(me.score || 0);
                setMyStreak(me.streak || 0);
              }
            } else if (newStatus === "finished") {
              setStep("finished");
              const me = updated.players?.find((p) => p.id === playerId);
              if (me) setMyScore(me.score || 0);
            }
          }
          prevStatusRef.current = newStatus;
          prevIndexRef.current = newIndex;
        } catch (e) {
          console.error(e);
        }
      }, 1000);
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
    } catch {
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
    } catch {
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
        audioRef.current.play().catch((e) => console.log("Audio autoplay blocked", e));
      }
    }
  }, [musicVol, shouldPlayMusic, track?.url]);

  // Variables de conveniencia para la partida
  const currentIndex = session?.current_question_index || 0;
  const totalQuestions = (session?.quiz_snapshot_questions || []).length;
  const currentQ = session?.quiz_snapshot_questions?.[currentIndex];
  const progressPercent = totalQuestions > 0 ? Math.round(((currentIndex + 1) / totalQuestions) * 100) : 0;
  const playersList = session?.players || [];
  const answeredCount = playersList.filter((p) =>
    (p.answers || []).some((a) => a.question_index === currentIndex)
  ).length;

  // Header unificado para el alumno durante el juego
  const renderGameHeader = () => (
    <div className="w-full max-w-4xl mx-auto px-4 pt-3 pb-2">
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center gap-2">
          <span className="bg-white/10 text-white font-black text-xs sm:text-sm px-3 py-1 rounded-full border border-white/15">
            Pregunta {currentIndex + 1} de {totalQuestions}
          </span>
          {myStreak > 1 && (
            <span className="bg-amber-500/20 text-yellow-400 border border-amber-500/40 text-xs sm:text-sm font-black px-2.5 py-1 rounded-full flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-orange-400 animate-pulse" />
              {myStreak} racha
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 bg-black/30 backdrop-blur-sm px-3 py-1 rounded-full border border-white/10">
          <span className="text-xl">{avatar}</span>
          <span className="text-white font-black text-sm tabular-nums">{myScore}</span>
          <span className="text-white/40 text-[10px] uppercase font-bold">pts</span>
        </div>
      </div>

      {/* Barra de progreso de preguntas */}
      <div className="w-full h-1.5 bg-white/15 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-yellow-400 via-amber-400 to-emerald-400 rounded-full transition-all duration-500"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  );

  const renderContent = () => {
    // PIN Entry
    if (step === "pin") {
      return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col items-center justify-center px-4">
          <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-orange-500/30">
              <Zap className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-black text-white">Quiz Brains</h1>
          </motion.div>

          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="w-full max-w-sm space-y-4">
            <Input
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="PIN del juego"
              className="text-center text-3xl font-black tracking-[0.3em] h-16 rounded-2xl bg-white border-0 text-gray-900 placeholder:text-gray-300 placeholder:tracking-normal placeholder:text-lg shadow-xl"
              maxLength={6}
              inputMode="numeric"
              onKeyDown={(e) => e.key === "Enter" && pin.length === 6 && findSession()}
            />
            {error && <p className="text-red-400 text-center text-sm font-semibold">{error}</p>}
            <Button
              className="w-full h-14 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-black text-lg rounded-2xl shadow-lg shadow-green-500/30 hover:scale-[1.02] transition-transform"
              onClick={() => findSession()}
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
                className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl transition-all ${avatar === a ? "bg-white/30 scale-110 ring-2 ring-white shadow-lg" : "bg-white/10 hover:bg-white/20"}`}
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
              className="text-center text-xl font-bold h-14 rounded-2xl bg-white border-0 text-gray-900 placeholder:text-gray-300 shadow-xl"
              maxLength={20}
              onKeyDown={(e) => e.key === "Enter" && name.trim() && joinGame()}
            />
            {error && <p className="text-red-400 text-center text-sm font-semibold">{error}</p>}
            <Button
              className="w-full h-14 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-black text-lg rounded-2xl shadow-lg shadow-green-500/30"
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
            <div className="text-8xl mb-4 animate-bounce">{avatar}</div>
            <h2 className="text-3xl font-black text-white mb-2">{name}</h2>
            <p className="text-white/60 text-lg mb-8">Esperando a que el profesor inicie el juego...</p>
            <div className="inline-flex items-center gap-2 bg-green-500/20 border border-green-500/40 px-4 py-2 rounded-full">
              <div className="w-3 h-3 bg-green-400 rounded-full animate-ping" />
              <span className="text-green-300 font-bold text-sm">Conectado a la partida</span>
            </div>
          </motion.div>
        </div>
      );
    }

    // Countdown - initial start or between questions
    if (step === "countdown") {
      const subtitleText = totalQuestions > 0 ? `Pregunta ${currentIndex + 1} de ${totalQuestions}` : null;
      return (
        <StartCountdown
          startTime={session?.question_start_time}
          subtitle={subtitleText}
          soundEnabled
        />
      );
    }

    // Playing - Question and answer buttons
    if (step === "playing") {
      if (!currentQ) return null;

      return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex flex-col">
          {renderGameHeader()}

          <div className="flex-1 flex flex-col items-center justify-center px-4 gap-4 sm:gap-6 max-w-4xl mx-auto w-full pb-6">
            <PlayerTimer startTime={session.question_start_time} timeLimit={currentQ.time_limit || 20} />

            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white/10 backdrop-blur-sm rounded-2xl px-4 sm:px-6 md:px-8 py-4 sm:py-6 border border-white/10 w-full text-center shadow-xl">
              <h2 className="text-lg sm:text-2xl md:text-3xl font-black text-white break-words">{currentQ.question}</h2>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 w-full">
              {currentQ.options.map((opt, i) => (
                <AnswerBlock
                  key={i}
                  index={i}
                  text={opt.text}
                  onClick={() => submitAnswer(i)}
                  disabled={selectedAnswer !== null}
                  selected={selectedAnswer === i}
                />
              ))}
            </div>
          </div>
        </div>
      );
    }

    // Answered - waiting for timer or results
    if (step === "answered") {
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

    // Result - Dynamic Leaderboard and Position Change (Kahoot Style)
    if (step === "result") {
      const sortedPlayers = [...playersList].sort((a, b) => (b.score || 0) - (a.score || 0));
      const currentRank = sortedPlayers.findIndex((p) => p.id === playerId) + 1;
      const prevRank = previousRankRef.current;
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

    // Finished
    if (step === "finished") {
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

    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 text-white">
      <audio ref={audioRef} src={track?.url} loop />
      {renderContent()}
    </div>
  );
}