import React from "react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Flame, ListOrdered, Play, Shuffle, Sliders, Volume2 } from "lucide-react";
import { MUSIC_TRACKS } from "@/lib/gameUtils";

const PRESET_COUNTS = [10, 15, 20, 25, 30, 40, 50];

export default function ExamConfigStep({
  categories,
  examTitle,
  setExamTitle,
  targetClassId,
  setTargetClassId,
  targetCount,
  setTargetCount,
  useAllAvailable,
  setUseAllAvailable,
  totalQuestionsInSelected,
  selectedQuizIds,
  strategy,
  setStrategy,
  shuffleQuestions,
  setShuffleQuestions,
  shuffleOptions,
  setShuffleOptions,
  timeLimitMode,
  setTimeLimitMode,
  showLeaderboard,
  setShowLeaderboard,
  backgroundMusic,
  setBackgroundMusic,
  musicVolume,
  previewingAudio,
  playMusicPreview,
}) {
  return (
    <div className="space-y-6">
      {/* Exam Identification */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4 backdrop-blur-sm">
        <h4 className="text-xs font-bold text-white/60 uppercase tracking-wider flex items-center gap-2">
          <Sliders className="w-4 h-4 text-purple-400" /> Datos Principales del Examen
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-white/80">Título del Examen:</label>
            <Input
              value={examTitle}
              onChange={(e) => setExamTitle(e.target.value)}
              placeholder="Ej: Examen Parcial / Repaso General"
              className="bg-black/30 border-white/15 text-white h-11 rounded-xl text-sm placeholder:text-white/30 focus-visible:ring-purple-400"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-white/80">Asignar a Clase / Curso:</label>
            <Select value={targetClassId || "__general__"} onValueChange={setTargetClassId}>
              <SelectTrigger className="bg-black/30 border-white/15 text-white h-11 text-sm rounded-xl">
                <SelectValue placeholder="Selecciona una clase" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-white/15 text-white">
                <SelectItem value="__general__">📁 General / Sin Curso</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.icon || "📚"} {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Target Question Count */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-white/60 uppercase tracking-wider flex items-center gap-2">
            <ListOrdered className="w-4 h-4 text-purple-400" /> Cantidad de Preguntas a Compilar
          </h4>
          <span className="text-xs text-purple-300 font-bold tabular-nums">
            Pool total: {totalQuestionsInSelected} preguntas en {selectedQuizIds.length} quizzes
          </span>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {PRESET_COUNTS.map((cnt) => (
            <button
              key={cnt}
              type="button"
              disabled={cnt > totalQuestionsInSelected && totalQuestionsInSelected > 0}
              onClick={() => {
                setTargetCount(cnt);
                setUseAllAvailable(false);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all disabled:opacity-30 ${
                !useAllAvailable && targetCount === cnt
                  ? "bg-purple-600 text-white shadow-lg shadow-purple-600/30 ring-2 ring-purple-400/50 scale-105"
                  : "bg-white/10 text-white/70 hover:bg-white/15 hover:text-white"
              }`}
            >
              {cnt} preguntas
            </button>
          ))}

          <button
            type="button"
            onClick={() => {
              setUseAllAvailable(true);
              setTargetCount(totalQuestionsInSelected);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              useAllAvailable
                ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 ring-2 ring-emerald-400/50 scale-105"
                : "bg-white/10 text-white/70 hover:bg-white/15 hover:text-white"
            }`}
          >
            ⚡ Todas ({totalQuestionsInSelected})
          </button>
        </div>

        {!useAllAvailable && (
          <div className="flex items-center gap-3 pt-2">
            <span className="text-xs text-white/60">Cantidad personalizada:</span>
            <Input
              type="number"
              min={1}
              max={totalQuestionsInSelected || 100}
              value={targetCount}
              onChange={(e) => setTargetCount(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-28 bg-black/30 border-white/15 text-white h-9 text-xs rounded-xl"
            />
          </div>
        )}
      </div>

      {/* Strategy Selection Cards */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4 backdrop-blur-sm">
        <h4 className="text-xs font-bold text-white/60 uppercase tracking-wider flex items-center gap-2">
          <Flame className="w-4 h-4 text-amber-400" /> Criterio de Priorización
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Strategy 1: Smart Mistakes */}
          <div
            onClick={() => setStrategy("smart_mistakes_hesitation")}
            className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 select-none ${
              strategy === "smart_mistakes_hesitation"
                ? "bg-gradient-to-br from-amber-500/20 to-purple-500/20 border-amber-400/70 ring-2 ring-amber-400/30 shadow-lg"
                : "bg-white/[0.02] border-white/10 hover:bg-white/[0.06]"
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-2xl">🎯</span>
                {strategy === "smart_mistakes_hesitation" && (
                  <span className="text-[10px] bg-amber-400/20 text-amber-300 font-bold px-2 py-0.5 rounded-full border border-amber-400/30">
                    Recomendado
                  </span>
                )}
              </div>
              <h5 className="text-sm font-bold text-white">Repaso Inteligente</h5>
              <p className="text-xs text-white/60 leading-relaxed">
                Prioriza las preguntas que los alumnos fallaron más y demoraron más en contestar en partidas previas.
              </p>
            </div>
          </div>

          {/* Strategy 2: Balanced */}
          <div
            onClick={() => setStrategy("balanced")}
            className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 select-none ${
              strategy === "balanced"
                ? "bg-purple-600/20 border-purple-400/70 ring-2 ring-purple-400/30 shadow-lg"
                : "bg-white/[0.02] border-white/10 hover:bg-white/[0.06]"
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-2xl">⚖️</span>
              </div>
              <h5 className="text-sm font-bold text-white">Equitativo & Balanceado</h5>
              <p className="text-xs text-white/60 leading-relaxed">
                Distribuye el mismo número de preguntas por cada tema y módulo seleccionado de manera homogénea.
              </p>
            </div>
          </div>

          {/* Strategy 3: Random */}
          <div
            onClick={() => setStrategy("random")}
            className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 select-none ${
              strategy === "random"
                ? "bg-purple-600/20 border-purple-400/70 ring-2 ring-purple-400/30 shadow-lg"
                : "bg-white/[0.02] border-white/10 hover:bg-white/[0.06]"
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-2xl">🎲</span>
              </div>
              <h5 className="text-sm font-bold text-white">Aleatorio Puro</h5>
              <p className="text-xs text-white/60 leading-relaxed">
                Baraja preguntas aleatoriamente preservando la cuota mínima de representación de cada quiz.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Game Settings */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4 backdrop-blur-sm">
        <h4 className="text-xs font-bold text-white/60 uppercase tracking-wider flex items-center gap-2">
          <Shuffle className="w-4 h-4 text-purple-400" /> Dinámica de Partida y Tiempo
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Shuffle Questions */}
          <div className="flex items-center justify-between p-3.5 bg-black/25 rounded-xl border border-white/5">
            <div>
              <p className="text-xs font-bold text-white">Barajar Preguntas</p>
              <p className="text-[11px] text-white/50">Orden aleatorio para los jugadores</p>
            </div>
            <Switch checked={shuffleQuestions} onCheckedChange={setShuffleQuestions} />
          </div>

          {/* Shuffle Options */}
          <div className="flex items-center justify-between p-3.5 bg-black/25 rounded-xl border border-white/5">
            <div>
              <p className="text-xs font-bold text-white">Barajar Opciones</p>
              <p className="text-[11px] text-white/50">Cambia de orden las respuestas</p>
            </div>
            <Switch checked={shuffleOptions} onCheckedChange={setShuffleOptions} />
          </div>

          {/* Time limit per question */}
          <div className="p-3.5 bg-black/25 rounded-xl border border-white/5 space-y-2 md:col-span-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-white">Tiempo Límite por Pregunta</p>
              <span className="text-xs text-purple-300 font-bold">
                {timeLimitMode === "original" ? "Conservar original de cada pregunta" : `${timeLimitMode} segundos`}
              </span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {["original", "15", "20", "30", "45", "60"].map((tMode) => (
                <button
                  key={tMode}
                  type="button"
                  onClick={() => setTimeLimitMode(tMode)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    timeLimitMode === tMode
                      ? "bg-purple-600 text-white shadow-md"
                      : "bg-white/10 text-white/70 hover:bg-white/15"
                  }`}
                >
                  {tMode === "original" ? "Original" : `${tMode}s`}
                </button>
              ))}
            </div>
          </div>

          {/* Show Leaderboard */}
          <div className="flex items-center justify-between p-3.5 bg-black/25 rounded-xl border border-white/5">
            <div>
              <p className="text-xs font-bold text-white">Tabla de Posiciones</p>
              <p className="text-[11px] text-white/50">Mostrar podio entre preguntas</p>
            </div>
            <Switch checked={showLeaderboard} onCheckedChange={setShowLeaderboard} />
          </div>

          {/* Music Track */}
          <div className="p-3.5 bg-black/25 rounded-xl border border-white/5 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-white">Música de Fondo</p>
              <button
                type="button"
                onClick={() => playMusicPreview(backgroundMusic, musicVolume)}
                className="text-[11px] text-purple-300 hover:text-purple-200 flex items-center gap-1 font-bold"
              >
                {previewingAudio ? <Volume2 className="w-3.5 h-3.5 text-emerald-400 animate-pulse" /> : <Play className="w-3.5 h-3.5" />}
                {previewingAudio ? "Reproduciendo..." : "Probar pista"}
              </button>
            </div>

            <Select
              value={backgroundMusic}
              onValueChange={(val) => {
                setBackgroundMusic(val);
                playMusicPreview(val, musicVolume);
              }}
            >
              <SelectTrigger className="bg-black/30 border-white/15 text-white h-9 text-xs rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-white/15 text-white">
                {MUSIC_TRACKS.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  );
}
