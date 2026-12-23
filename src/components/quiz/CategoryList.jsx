import React from "react";
import { Button } from "@/components/ui/button";
import { BookOpen, Edit2, Plus, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { getTheme } from "@/components/quiz/categoryThemes";

export default function CategoryList({
  categories,
  isCreating,
  onStartCreate,
  onStartEdit,
  onDelete,
  getQuizCount,
}) {
  return (
    <div className="space-y-3">
      <h4 className="text-xs font-bold uppercase tracking-wider text-white/40">
        Clases y Cursos Registrados ({categories.length})
      </h4>

      {categories.length === 0 ? (
        <div className="text-center py-10 border border-dashed border-white/10 rounded-2xl bg-white/[0.02]">
          <BookOpen className="w-8 h-8 text-white/20 mx-auto mb-2" />
          <p className="text-white/60 text-sm font-medium">No has creado clases personalizadas aún</p>
          <p className="text-white/40 text-xs mt-1">Crea tu primera clase para organizar tus quizzes por cursos y temas.</p>
          {!isCreating && (
            <Button
              onClick={onStartCreate}
              size="sm"
              className="mt-4 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs"
            >
              <Plus className="w-3.5 h-3.5 mr-1" /> Crear Primera Clase
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {categories.map((cat) => {
            const theme = getTheme(cat.color);
            const quizCount = getQuizCount(cat);
            const modList = Array.isArray(cat.modules) ? cat.modules : [];

            return (
              <motion.div
                key={cat.id}
                layout
                className={`p-4 rounded-xl border transition-all ${theme.bg} ${theme.border} flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{cat.icon || "📚"}</span>
                    <h5 className="font-bold text-white text-base truncate">{cat.name}</h5>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-white/80 font-bold tabular-nums">
                      {quizCount} quiz{quizCount === 1 ? "" : "zes"}
                    </span>
                  </div>

                  {modList.length > 0 ? (
                    <div className="flex flex-wrap gap-1 items-center pt-1">
                      <span className="text-white/40 text-[11px] mr-1">Módulos:</span>
                      {modList.map((mod, i) => (
                        <span
                          key={i}
                          className="inline-block bg-black/20 text-white/80 text-[11px] px-2 py-0.5 rounded-md border border-white/5 truncate max-w-[150px]"
                        >
                          {mod}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-white/40 text-xs italic">Sin módulos definidos (los quizzes se agruparán en General)</p>
                  )}
                </div>

                <div className="flex items-center gap-1 self-end sm:self-center shrink-0">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => onStartEdit(cat)}
                    className="w-8 h-8 rounded-lg text-white/60 hover:text-white hover:bg-white/10"
                    title="Editar clase"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => onDelete(cat.id)}
                    className="w-8 h-8 rounded-lg text-white/40 hover:text-rose-400 hover:bg-rose-500/10"
                    title="Eliminar clase"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
