import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CheckSquare, Edit2, FolderInput, Hash, Layers, Play, Square, Trash2 } from "lucide-react";
import { formatDate, formatShortDate } from "@/components/dashboard/dateFormat";

// Sub-component: Polished Quiz Card
export default function QuizCard({ quiz, onStart, onDelete, onMove, isSelected, onToggleSelect, theme }) {
  const questionCount = quiz.questions?.length || 0;
  const isPublished = quiz.status === "published";
  const courseBadgeName = quiz.course_name || quiz.subject || "General";
  const hasModule = quiz.module_name && quiz.module_name !== "General" && quiz.module_name.trim() !== "";
  const hasTopic = quiz.topic_name && quiz.topic_name.trim() !== "";

  return (
    <div
      className={`bg-white/10 backdrop-blur-sm rounded-2xl border transition-all shadow-md group flex flex-col justify-between overflow-hidden relative ${
        isSelected ? "border-purple-400 bg-purple-500/10 ring-2 ring-purple-400/40" : "border-white/10 hover:border-white/25 hover:-translate-y-0.5 duration-150"
      }`}
    >
      <div className={`h-1.5 w-full ${theme ? theme.badge.split(" ")[0] : "bg-purple-500"}`} />
      
      <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
        <div className="space-y-2">
          {/* Tags bar & Selection Checkbox */}
          <div className="flex items-center justify-between gap-1 text-[11px]">
            <div className="flex items-center gap-1.5 truncate flex-wrap">
              {/* Checkbox button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSelect();
                }}
                className="text-white/40 hover:text-white transition-colors mr-0.5 focus:outline-none"
                title={isSelected ? "Deseleccionar" : "Seleccionar para mover"}
              >
                {isSelected ? (
                  <CheckSquare className="w-4 h-4 text-purple-400" />
                ) : (
                  <Square className="w-4 h-4 text-white/30 group-hover:text-white/60" />
                )}
              </button>

              <span className={`px-2 py-0.5 rounded-md font-bold truncate max-w-[120px] ${theme ? `${theme.bg} ${theme.text}` : "bg-white/10 text-white"}`}>
                {courseBadgeName}
              </span>

              {hasModule && (
                <span className="bg-black/30 text-white/70 px-1.5 py-0.5 rounded-md truncate max-w-[110px] border border-white/5 inline-flex items-center gap-1">
                  <Layers className="w-2.5 h-2.5 text-purple-400 shrink-0" />
                  {quiz.module_name}
                </span>
              )}

              {hasTopic && (
                <span className="bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 px-1.5 py-0.5 rounded-md truncate max-w-[130px] inline-flex items-center gap-1 font-medium">
                  <Hash className="w-2.5 h-2.5 shrink-0" />
                  {quiz.topic_name}
                </span>
              )}
            </div>

            <span className={`px-2 py-0.5 rounded-full font-bold uppercase shrink-0 text-[10px] ${
              isPublished ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"
            }`}>
              {isPublished ? "Listo" : "Borrador"}
            </span>
          </div>

          {/* Title */}
          <h4 className="text-white font-bold text-base leading-snug line-clamp-2 group-hover:text-purple-200 transition-colors">
            {quiz.title || "Quiz sin título"}
          </h4>

          {quiz.description && (
            <p className="text-white/50 text-xs line-clamp-2">{quiz.description}</p>
          )}
        </div>

        {/* Card Footer & Actions */}
        <div className="pt-3 border-t border-white/10 space-y-2">
          <div className="flex items-center justify-between text-xs text-white/50">
            <span className="font-bold text-white/80 tabular-nums">
              {questionCount} pregunta{questionCount === 1 ? "" : "s"}
            </span>
            {quiz.settings?.ai_difficulty && (
              <span className="capitalize text-[11px] text-purple-300 bg-purple-500/15 px-2 py-0.5 rounded-md">
                {quiz.settings.ai_difficulty}
              </span>
            )}
          </div>

          {/* Timestamps */}
          <div className="flex items-center justify-between text-[10px] text-white/40 border-t border-white/5 pt-1.5 font-medium">
            <span title={`Fecha de creación: ${formatDate(quiz.created_at || Number(quiz.id))}`}>
              Creado: {formatShortDate(quiz.created_at || Number(quiz.id))}
            </span>
            {quiz.updated_at && quiz.created_at && (quiz.updated_at - quiz.created_at > 60000) && (
              <span className="text-purple-300/80" title={`Última modificación: ${formatDate(quiz.updated_at)}`}>
                Editado: {formatShortDate(quiz.updated_at)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 pt-1">
            <Button
              className="flex-1 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-bold rounded-xl text-xs h-9 shadow-md shadow-emerald-900/30"
              onClick={() => onStart(quiz)}
              disabled={questionCount === 0}
            >
              <Play className="w-3.5 h-3.5 mr-1" /> Jugar
            </Button>

            <Link to={`/create-quiz/${quiz.id}`} className="flex-1">
              <Button variant="outline" className="w-full border-white/15 text-white/90 hover:bg-white/10 rounded-xl text-xs h-9 font-medium">
                <Edit2 className="w-3.5 h-3.5 mr-1" /> Editar
              </Button>
            </Link>

            <Button
              variant="outline"
              size="icon"
              className="border-white/15 text-purple-300 hover:bg-purple-500/15 hover:text-white rounded-xl w-9 h-9 shrink-0"
              onClick={() => onMove(quiz.id)}
              title="Mover a otra clase, módulo o tema"
            >
              <FolderInput className="w-3.5 h-3.5" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="text-white/40 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl w-9 h-9 shrink-0"
              onClick={() => onDelete(quiz.id)}
              title="Eliminar quiz"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
