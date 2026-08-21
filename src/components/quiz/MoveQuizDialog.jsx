import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FolderInput, BookOpen, Layers, Hash, Plus, Loader2, Check } from "lucide-react";
import { api } from "@/api/apiClient";

export default function MoveQuizDialog({
  open,
  onClose,
  quizIds = [],
  quizzes = [],
  categories = [],
  onSuccess,
}) {
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [selectedModuleName, setSelectedModuleName] = useState("");
  const [topicName, setTopicName] = useState("");
  const [quickNewModule, setQuickNewModule] = useState(false);
  const [newModuleName, setNewModuleName] = useState("");
  const [moving, setMoving] = useState(false);
  const [error, setError] = useState("");

  const targetQuizzes = quizzes.filter(q => quizIds.includes(q.id));
  const isMultiple = quizIds.length > 1;

  useEffect(() => {
    if (open) {
      setError("");
      setQuickNewModule(false);
      setNewModuleName("");
      
      if (targetQuizzes.length === 1) {
        const q = targetQuizzes[0];
        const matchCat = categories.find(c => c.id === q.course_id || c.name === q.course_name || c.name === q.subject);
        if (matchCat) {
          setSelectedCourseId(matchCat.id);
          setSelectedModuleName(q.module_name || "none");
        } else if (categories.length > 0) {
          setSelectedCourseId(categories[0].id);
          setSelectedModuleName("none");
        }
        setTopicName(q.topic_name || "");
      } else if (categories.length > 0) {
        setSelectedCourseId(categories[0].id);
        setSelectedModuleName("none");
        setTopicName("");
      }
    }
  }, [open, quizIds]);

  const activeCategory = categories.find(c => c.id === selectedCourseId);
  const availableModules = activeCategory && Array.isArray(activeCategory.modules) ? activeCategory.modules : [];

  const handleSelectCourse = (courseId) => {
    setSelectedCourseId(courseId);
    setSelectedModuleName("none");
  };

  const handleQuickAddModule = async () => {
    const trimmed = newModuleName.trim();
    if (!trimmed || !selectedCourseId || !activeCategory) return;

    const existingModules = Array.isArray(activeCategory.modules) ? activeCategory.modules : [];
    if (!existingModules.includes(trimmed)) {
      try {
        const updatedCat = await api.entities.Category.update(selectedCourseId, {
          ...activeCategory,
          modules: [...existingModules, trimmed],
        });
        activeCategory.modules = updatedCat.modules;
        setSelectedModuleName(trimmed);
      } catch (err) {
        console.error("Error creating module:", err);
      }
    } else {
      setSelectedModuleName(trimmed);
    }
    setNewModuleName("");
    setQuickNewModule(false);
  };

  const handleConfirmMove = async () => {
    if (!selectedCourseId) {
      setError("Por favor selecciona una clase de destino");
      return;
    }

    setMoving(true);
    setError("");

    try {
      const courseName = activeCategory ? activeCategory.name : "General";
      const moduleName = selectedModuleName === "none" || !selectedModuleName ? "" : selectedModuleName.trim();
      const topic = topicName.trim();

      const updatePromises = targetQuizzes.map(q => {
        return api.entities.Quiz.update(q.id, {
          ...q,
          course_id: selectedCourseId,
          course_name: courseName,
          subject: courseName,
          module_name: moduleName,
          topic_name: isMultiple ? (topic || q.topic_name || "") : topic,
        });
      });

      const updatedQuizzes = await Promise.all(updatePromises);
      if (onSuccess) {
        onSuccess(updatedQuizzes);
      }
      onClose();
    } catch (err) {
      console.error("Error moving quizzes:", err);
      setError("Ocurrió un error al mover los quizzes. Intenta nuevamente.");
    } finally {
      setMoving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(val) => { if (!val) onClose(); }}>
      <DialogContent 
        className="bg-slate-900 border-white/10 text-white sm:max-w-md p-6"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <DialogHeader className="space-y-1">
          <div className="flex items-center gap-2.5 text-purple-400">
            <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center">
              <FolderInput className="w-5 h-5" />
            </div>
            <DialogTitle className="text-lg font-bold text-white">
              {isMultiple ? `Mover ${targetQuizzes.length} Quizzes` : "Mover Quiz a otra Clase"}
            </DialogTitle>
          </div>
          <DialogDescription className="text-white/50 text-xs">
            {isMultiple 
              ? "Reasigna los quizzes seleccionados a una nueva clase, módulo y tema."
              : `Selecciona la clase, módulo y tema de destino para "${targetQuizzes[0]?.title || 'este quiz'}".`}
          </DialogDescription>
        </DialogHeader>

        {error && (
          <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 px-3 py-2 rounded-lg mt-2">
            {error}
          </p>
        )}

        <div className="space-y-4 py-3">
          {/* Target Course */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-white/70 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-blue-400" /> Clase / Curso de Destino
            </label>
            
            {categories.length === 0 ? (
              <p className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-xl">
                No tienes clases creadas aún. Primero crea una clase desde "Clases y Módulos".
              </p>
            ) : (
              <Select value={selectedCourseId} onValueChange={handleSelectCourse}>
                <SelectTrigger className="bg-white/10 border-white/15 text-white h-10 rounded-xl text-xs">
                  <SelectValue placeholder="Selecciona una clase..." />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-white/10 text-white">
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id} className="text-xs">
                      <span className="mr-2">{cat.icon || "📚"}</span>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {/* Target Module (Optional) */}
          {selectedCourseId && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-white/70 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-purple-400" /> Módulo / Unidad (Opcional)
                </span>
                {!quickNewModule && (
                  <button
                    type="button"
                    onClick={() => setQuickNewModule(true)}
                    className="text-purple-400 hover:text-purple-300 text-[11px] font-normal underline"
                  >
                    + Nuevo módulo
                  </button>
                )}
              </label>

              {quickNewModule ? (
                <div className="flex gap-1.5">
                  <Input
                    value={newModuleName}
                    onChange={(e) => setNewModuleName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleQuickAddModule();
                      }
                    }}
                    placeholder="Nombre del nuevo módulo..."
                    className="bg-white/10 border-white/15 text-white h-10 rounded-xl text-xs placeholder:text-white/30"
                    autoFocus
                  />
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleQuickAddModule}
                    className="bg-purple-600 hover:bg-purple-500 text-white rounded-xl h-10 px-3 text-xs shrink-0"
                  >
                    Añadir
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setQuickNewModule(false)}
                    className="text-white/50 hover:text-white rounded-xl h-10 px-2 text-xs shrink-0"
                  >
                    ✕
                  </Button>
                </div>
              ) : (
                <Select value={selectedModuleName} onValueChange={(v) => {
                  if (v === "__new_mod__") setQuickNewModule(true);
                  else setSelectedModuleName(v);
                }}>
                  <SelectTrigger className="bg-white/10 border-white/15 text-white h-10 rounded-xl text-xs">
                    <SelectValue placeholder="Selecciona módulo o sin módulo..." />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-white/10 text-white">
                    <SelectItem value="none" className="text-xs text-white/70 italic">
                      Sin Módulo (Asignación directa a la Clase)
                    </SelectItem>
                    {availableModules.map((mod, i) => (
                      <SelectItem key={i} value={mod} className="text-xs">
                        {mod}
                      </SelectItem>
                    ))}
                    <SelectItem value="__new_mod__" className="text-xs text-purple-400 font-bold border-t border-white/10 mt-1">
                      <Plus className="w-3 h-3 inline mr-1" /> + Agregar Nuevo Módulo...
                    </SelectItem>
                  </SelectContent>
                </Select>
              )}
            </div>
          )}

          {/* Topic / # of Topic (Separated Field) */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-white/70 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5 text-emerald-400" /> Tema o # de Tema (Opcional)
              </span>
              <span className="text-[11px] text-white/40 font-normal">Ej: Tema 1: La Célula</span>
            </label>
            <Input
              value={topicName}
              onChange={(e) => setTopicName(e.target.value)}
              placeholder="Ej: Tema 1: Conceptos Básicos..."
              className="bg-white/10 border-white/15 text-white h-10 rounded-xl text-xs placeholder:text-white/30"
            />
          </div>
        </div>

        <DialogFooter className="flex gap-2 pt-2">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            className="text-white/60 hover:text-white rounded-xl text-xs h-10"
          >
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={handleConfirmMove}
            disabled={moving || !selectedCourseId || categories.length === 0}
            className="bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white font-bold rounded-xl text-xs h-10 px-5 shadow-lg shadow-purple-500/25"
          >
            {moving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                Moviendo...
              </>
            ) : (
              <>
                <Check className="w-3.5 h-3.5 mr-1.5" />
                {isMultiple ? `Mover ${targetQuizzes.length} Quizzes` : "Mover Quiz"}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
