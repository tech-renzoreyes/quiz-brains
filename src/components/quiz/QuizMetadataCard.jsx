import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BookOpen, Hash, Layers, Plus } from "lucide-react";

const formatDate = (ms) => {
  if (!ms) return "";
  return new Date(ms).toLocaleString('es-PE', { 
    timeZone: 'America/Lima', 
    dateStyle: 'medium', 
    timeStyle: 'short' 
  });
};

export default function QuizMetadataCard({
  title,
  setTitle,
  categories,
  courseId,
  courseName,
  handleSelectCourse,
  setCategoryManagerOpen,
  availableModules,
  moduleName,
  setModuleName,
  quickNewModule,
  setQuickNewModule,
  newModuleInput,
  setNewModuleInput,
  handleQuickAddModule,
  topicName,
  setTopicName,
  description,
  setDescription,
  createdAt,
  updatedAt,
}) {
  return (
    <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-5 mb-6 space-y-4">
      <Textarea
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Título del Quiz..."
        className="text-2xl font-black bg-transparent border-0 text-white placeholder:text-white/30 focus-visible:ring-0 p-0 resize-none overflow-hidden"
        rows={1}
        onInput={(e) => {
          e.target.style.height = "auto";
          e.target.style.height = e.target.scrollHeight + "px";
        }}
      />

      {/* Categorization Pickers (Course, Module, Topic, Description) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-white/10">
        {/* Course Selector */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-white/70 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-blue-400" /> Clase / Curso
            </span>
            <button
              type="button"
              onClick={() => setCategoryManagerOpen(true)}
              className="text-purple-400 hover:text-purple-300 text-[11px] font-normal underline"
            >
              Gestionar
            </button>
          </label>
          <Select 
            value={courseId || (categories.some(c => c.name.toLowerCase() === courseName.toLowerCase()) ? categories.find(c => c.name.toLowerCase() === courseName.toLowerCase())?.id : (courseName && courseName !== "General" ? "__custom__" : "__general__"))} 
            onValueChange={handleSelectCourse}
          >
            <SelectTrigger className="bg-white/10 border-white/15 text-white h-10 rounded-xl text-xs">
              <SelectValue placeholder="Seleccionar Clase / Curso..." />
            </SelectTrigger>
            <SelectContent className="bg-slate-900 border-white/10 text-white">
              <SelectItem value="__general__" className="text-xs text-white/70">
                📁 General (Sin Clase)
              </SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id} className="text-xs">
                  <span className="mr-2">{cat.icon || "📚"}</span>
                  {cat.name}
                </SelectItem>
              ))}
              {courseName && !categories.some(c => c.name.toLowerCase() === courseName.toLowerCase()) && courseName !== "General" && (
                <SelectItem value="__custom__" className="text-xs text-blue-300">
                  📖 {courseName} (Personalizado)
                </SelectItem>
              )}
              <SelectItem value="__new__" className="text-xs text-purple-400 font-bold border-t border-white/10 mt-1">
                <Plus className="w-3 h-3 inline mr-1" /> + Crear Nueva Clase...
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Module / Unit Selector (Optional) */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-white/70 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-purple-400" /> Módulo (Opcional)
            </span>
            {courseId && !quickNewModule && (
              <button
                type="button"
                onClick={() => setQuickNewModule(true)}
                className="text-purple-400 hover:text-purple-300 text-[11px] font-normal underline"
              >
                + Nuevo
              </button>
            )}
          </label>

          {quickNewModule ? (
            <div className="flex gap-1.5">
              <Input
                value={newModuleInput}
                onChange={(e) => setNewModuleInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleQuickAddModule();
                  }
                }}
                placeholder="Nuevo módulo..."
                className="bg-white/10 border-white/15 text-white h-10 rounded-xl text-xs placeholder:text-white/30"
                autoFocus
              />
              <Button
                type="button"
                size="sm"
                onClick={handleQuickAddModule}
                className="bg-purple-600 hover:bg-purple-500 text-white rounded-xl h-10 px-2.5 text-xs shrink-0"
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
            <Select 
              value={moduleName || "none"} 
              onValueChange={(val) => {
                if (val === "__new_mod__") {
                  setQuickNewModule(true);
                } else if (val === "none") {
                  setModuleName("");
                } else {
                  setModuleName(val);
                }
              }}
              disabled={!courseId && availableModules.length === 0}
            >
              <SelectTrigger className="bg-white/10 border-white/15 text-white h-10 rounded-xl text-xs disabled:opacity-40">
                <SelectValue placeholder={courseId ? "Sin Módulo" : "Elige clase"} />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-white/10 text-white">
                <SelectItem value="none" className="text-xs text-white/70 italic">
                  Sin Módulo (Directo a Clase)
                </SelectItem>
                {availableModules.map((mod, i) => (
                  <SelectItem key={i} value={mod} className="text-xs">
                    {mod}
                  </SelectItem>
                ))}
                {courseId && (
                  <SelectItem value="__new_mod__" className="text-xs text-purple-400 font-bold border-t border-white/10 mt-1">
                    <Plus className="w-3 h-3 inline mr-1" /> + Agregar Nuevo Módulo...
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          )}
        </div>

        {/* Topic / Topic Number Input */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-white/70 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Hash className="w-3.5 h-3.5 text-emerald-400" /> Tema o # de Tema
            </span>
            <span className="text-[10px] text-white/40 font-normal">Opcional</span>
          </label>
          <Input
            value={topicName}
            onChange={(e) => setTopicName(e.target.value)}
            placeholder="Ej: Tema 1: La Célula"
            className="bg-white/10 border-white/15 text-white h-10 rounded-xl text-xs placeholder:text-white/30"
          />
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-white/70 block">Descripción opcional</label>
          <Input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ej: Repaso quincenal..."
            className="bg-white/10 border-white/15 text-white h-10 rounded-xl text-xs placeholder:text-white/30"
          />
        </div>
      </div>

      {/* Creation & Edit Timestamps */}
      {createdAt && (
        <div className="flex items-center justify-between text-[11px] text-white/40 pt-2 border-t border-white/5 font-medium">
          <span>🕒 Creado: {formatDate(createdAt)}</span>
          {updatedAt && (updatedAt - createdAt > 60000) && (
            <span className="text-purple-300/80">✏️ Última modificación: {formatDate(updatedAt)}</span>
          )}
        </div>
      )}
    </div>
  );
}
