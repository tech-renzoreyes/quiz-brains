import React, { useState, useEffect, useRef } from "react";
import { api } from "@/api/apiClient";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Flame } from "lucide-react";
import { AVATARS, generatePlayerId, calculatePoints, playSound, MUSIC_TRACKS } from "@/lib/gameUtils";
import AnswerBlock from "@/components/game/AnswerBlock";
import PlayerTimer from "@/components/game/PlayerTimer";
import StartCountdown from "@/components/game/StartCountdown";
import { renderPinScreen, renderAvatarScreen } from "@/components/game/playerEntryScreens";
import { renderAnsweredScreen, renderResultScreen, renderFinishedScreen } from "@/components/game/playerRoundScreens";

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
          const updated = await api.entities.GameSession.get(session.id);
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
      const sessions = await api.entities.GameSession.filter({ game_pin: pinToSearch });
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
      const currentSession = await api.entities.GameSession.get(session.id);
      const existingPlayers = currentSession.players || [];
      
      const trimmedName = name.trim();
      if (existingPlayers.some((p) => p.name.toLowerCase() === trimmedName.toLowerCase())) {
        setError("Este nombre ya está en uso. Elige otro.");
        setJoining(false);
        return;
      }
      
      const newPlayer = { id: playerId, name: trimmedName, avatar, score: 0, streak: 0, answers: [] };
      await api.entities.GameSession.update(session.id, {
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
      const currentSession = await api.entities.GameSession.get(session.id);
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
      await api.entities.GameSession.update(session.id, { players: updatedPlayers });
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
      return renderPinScreen({ pin, setPin, error, joining, findSession });
    }

    // Avatar Selection
    if (step === "avatar") {
      return renderAvatarScreen({ avatar, setAvatar, name, setName, error, joining, joinGame });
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
      return renderAnsweredScreen({ renderGameHeader, lastResult, answeredCount, playersList });
    }

    // Result - Dynamic Leaderboard and Position Change (Kahoot Style)
    if (step === "result") {
      return renderResultScreen({
        renderGameHeader,
        playersList,
        playerId,
        prevRank: previousRankRef.current,
        currentIndex,
        totalQuestions,
      });
    }

    // Finished
    if (step === "finished") {
      return renderFinishedScreen({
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
      });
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
