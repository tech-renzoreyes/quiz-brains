import React, { useState } from "react";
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
import { Plus, Trash2, Edit2, Layers, BookOpen, Check, X, FolderPlus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/api/apiClient";

export const PRESET_EMOJIS = ["🧬", "📐", "📚", "💻", "🔬", "🎨", "🌍", "⚡", "🏛️", "🧪", "🚀", "💡", "📖", "🎯", "🤖", "🌿"];

export const COLOR_THEMES = [
  { id: "purple", label: "Púrpura", bg: "bg-purple-500/20", border: "border-purple-500/40", text: "text-purple-300", badge: "bg-purple-500 text-white" },
  { id: "blue", label: "Azul", bg: "bg-blue-500/20", border: "border-blue-500/40", text: "text-blue-300", badge: "bg-blue-500 text-white" },
  { id: "emerald", label: "Esmeralda", bg: "bg-emerald-500/20", border: "border-emerald-500/40", text: "text-emerald-300", badge: "bg-emerald-500 text-white" },
  { id: "amber", label: "Ámbar", bg: "bg-amber-500/20", border: "border-amber-500/40", text: "text-amber-300", badge: "bg-amber-500 text-white" },
  { id: "rose", label: "Rosa", bg: "bg-rose-500/20", border: "border-rose-500/40", text: "text-rose-300", badge: "bg-rose-500 text-white" },
  { id: "cyan", label: "Cian", bg: "bg-cyan-500/20", border: "border-cyan-500/40", text: "text-cyan-300", badge: "bg-cyan-500 text-white" },
];

export function getTheme(themeId) {
  return COLOR_THEMES.find(t => t.id === themeId) || COLOR_THEMES[0];
}

export default function CategoryManagerDialog({ open, onClose, categories = [], onCategoriesChange, quizzes = [] }) {
  const [editingId, setEditingId] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("📚");
  const [color, setColor] = useState("purple");
  const [modules, setModules] = useState([]);
  const [newModuleInput, setNewModuleInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const resetForm = () => {
    setEditingId(null);
    setIsCreating(false);
    setName("");
    setIcon("📚");
    setColor("purple");
    setModules([]);
    setNewModuleInput("");
    setError("");
  };

  const handleStartCreate = () => {
    resetForm();
    setIsCreating(true);
  };

  const handleStartEdit = (cat) => {
    setEditingId(cat.id);
    setIsCreating(false);
    setName(cat.name || "");
    setIcon(cat.icon || "📚");
    setColor(cat.color || "purple");
    setModules(Array.isArray(cat.modules) ? [...cat.modules] : []);
    setNewModuleInput("");
    setError("");
  };

  const handleAddModule = () => {
    const trimmed = newModuleInput.trim();
    if (!trimmed) return;
    if (modules.some(m => m.toLowerCase() === trimmed.toLowerCase())) {
      setError("Este módulo ya existe en esta clase");
      return;
    }
    setModules(prev => [...prev, trimmed]);
    setNewModuleInput("");
    setError("");
  };

  const handleRemoveModule = (indexToRemove) => {
    setModules(prev => prev.filter((_, i) => i !== indexToRemove));
  };

  const handleSave = async () => {
    if (!name.trim()) {
      setError("El nombre de la clase o curso es obligatorio");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload = {
        name: name.trim(),
        icon,
        color,
        modules: modules.filter(Boolean),
      };

      if (editingId) {
        const updated = await api.entities.Category.update(editingId, payload);
        onCategoriesChange(categories.map(c => c.id === editingId ? updated : c));
      } else {
        const created = await api.entities.Category.create(payload);
        onCategoriesChange([...categories, created]);
      }
      resetForm();
    } catch (err) {
      console.error("Error guardando categoría:", err);
      setError("No se pudo guardar la clase. Intenta de nuevo.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (catId) => {
    const count = quizzes.filter(q => q.course_id === catId || q.subject === categories.find(c => c.id === catId)?.name).length;
    const confirmMsg = count > 0 
      ? `Esta clase contiene ${count} quiz(zes). ¿Deseas eliminar la clase? Los quizzes se mantendrán disponibles como generales.`
      : "¿Estás seguro de eliminar esta clase?";

    if (!window.confirm(confirmMsg)) return;

    try {
      await api.entities.Category.delete(catId);
      onCategoriesChange(categories.filter(c => c.id !== catId));
      if (editingId === catId) resetForm();
    } catch (err) {
      console.error("Error eliminando categoría:", err);
      alert("Error al eliminar la clase");
    }
  };

  const getQuizCountForCategory = (cat) => {
    return quizzes.filter(q => (q.course_id && q.course_id === cat.id) || (!q.course_id && q.subject === cat.name)).length;
  };

  return (
    <Dialog open={open} onOpenChange={(val) => { if (!val) resetForm(); onClose(val); }}>
      <DialogContent 
        className="bg-slate-900 border-white/10 text-white sm:max-w-2xl max-h-[85vh] flex flex-col overflow-hidden p-0"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <DialogHeader className="p-6 pb-4 border-b border-white/10 shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-xl">
                📚
              </div>
              <div>
                <DialogTitle className="text-xl font-bold">Gestión de Clases y Módulos</DialogTitle>
                <DialogDescription className="text-white/50 text-xs mt-0.5">
                  Organiza tus cursos, materias y unidades temáticas para tu librería
                </DialogDescription>
              </div>
            </div>
            {!isCreating && !editingId && (
              <Button
                onClick={handleStartCreate}
                size="sm"
                className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-bold rounded-xl h-9"
              >
                <Plus className="w-4 h-4 mr-1" /> Nueva Clase
              </Button>
            )}
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Form when creating or editing */}
          <AnimatePresence mode="wait">
            {(isCreating || editingId) && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4 shadow-xl"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h4 className="font-bold text-white text-sm flex items-center gap-2">
                    <FolderPlus className="w-4 h-4 text-purple-400" />
                    {editingId ? "Editar Clase / Curso" : "Crear Nueva Clase / Curso"}
                  </h4>
                  <button onClick={resetForm} className="text-white/40 hover:text-white transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {error && (
                  <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 px-3 py-2 rounded-lg">
                    {error}
                  </p>
                )}

                {/* Name & Emoji selection */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div className="sm:col-span-3 space-y-1.5">
                    <label className="text-xs font-bold text-white/70 block">Nombre de la Clase / Curso</label>
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ej: 3ro de Secundaria - Biología"
                      className="bg-white/10 border-white/15 text-white h-10 rounded-xl placeholder:text-white/30"
                      autoFocus
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-white/70 block">Emoji / Icono</label>
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-xl shrink-0">
                        {icon}
                      </div>
                      <select
                        value={icon}
                        onChange={(e) => setIcon(e.target.value)}
                        className="bg-white/10 border border-white/15 text-white text-xs h-10 rounded-xl px-2 flex-1 focus:outline-none"
                      >
                        {PRESET_EMOJIS.map((emoji) => (
                          <option key={emoji} value={emoji} className="bg-slate-900 text-white">
                            {emoji}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Color theme selection */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-white/70 block">Color de Identificación</label>
                  <div className="flex flex-wrap gap-2">
                    {COLOR_THEMES.map((theme) => (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => setColor(theme.id)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                          color === theme.id 
                            ? `${theme.badge} ring-2 ring-white/50 border-transparent` 
                            : `${theme.bg} ${theme.border} ${theme.text} hover:opacity-80`
                        }`}
                      >
                        {color === theme.id && <Check className="w-3 h-3" />}
                        {theme.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Modules list and input */}
                <div className="space-y-2 pt-2 border-t border-white/10">
                  <label className="text-xs font-bold text-white/70 block flex items-center justify-between">
                    <span>Módulos o Unidades Temáticas</span>
                    <span className="text-white/40 font-normal">Opcional pero recomendado</span>
                  </label>
                  
                  <div className="flex gap-2">
                    <Input
                      value={newModuleInput}
                      onChange={(e) => setNewModuleInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddModule();
                        }
                      }}
                      placeholder="Ej: Unidad 1: Células y Genética"
                      className="bg-white/10 border-white/15 text-white h-9 rounded-xl text-xs placeholder:text-white/30"
                    />
                    <Button
                      type="button"
                      onClick={handleAddModule}
                      size="sm"
                      variant="outline"
                      className="border-white/20 text-white hover:bg-white/10 rounded-xl h-9 text-xs shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5 mr-1" /> Agregar Módulo
                    </Button>
                  </div>

                  {modules.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2 max-h-32 overflow-y-auto p-1">
                      {modules.map((mod, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 bg-white/10 text-white/90 border border-white/10 px-2.5 py-1 rounded-lg text-xs font-medium"
                        >
                          <Layers className="w-3 h-3 text-purple-400" />
                          {mod}
                          <button
                            type="button"
                            onClick={() => handleRemoveModule(idx)}
                            className="text-white/40 hover:text-rose-400 transition-colors ml-0.5"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Form Actions */}
                <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={resetForm}
                    className="text-white/60 hover:text-white rounded-xl h-9"
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-bold rounded-xl h-9"
                  >
                    {saving ? "Guardando..." : editingId ? "Actualizar Clase" : "Guardar Clase"}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* List of existing classes */}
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
                    onClick={handleStartCreate}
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
                  const quizCount = getQuizCountForCategory(cat);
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
                          onClick={() => handleStartEdit(cat)}
                          className="w-8 h-8 rounded-lg text-white/60 hover:text-white hover:bg-white/10"
                          title="Editar clase"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleDelete(cat.id)}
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
        </div>

        <DialogFooter className="p-4 border-t border-white/10 bg-slate-900/50 shrink-0">
          <Button
            onClick={() => onClose(false)}
            variant="outline"
            className="border-white/20 text-white hover:bg-white/10 rounded-xl"
          >
            Cerrar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
