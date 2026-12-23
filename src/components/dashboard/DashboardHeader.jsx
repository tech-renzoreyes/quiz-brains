import React from "react";
import { api } from "@/api/apiClient";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { BookOpen, Bot, GraduationCap, Plus, User } from "lucide-react";

export default function DashboardHeader({
  user,
  setGeneralExamInitialIds,
  setGeneralExamOpen,
  setCategoryManagerOpen,
  setProfileOpen,
  setAiSettingsOpen,
}) {
  return (
    <header className="border-b border-white/10 backdrop-blur-md bg-purple-950/40 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center text-2xl shadow-lg shadow-orange-500/20">
            {user?.avatar || "👨‍🏫"}
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight flex items-center gap-2">
              Quiz Brains <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-yellow-400/20 text-yellow-300 border border-yellow-400/30">Profe</span>
            </h1>
            <p className="text-white/50 text-xs">¡Hola, {user?.name || 'Docente'}!</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="border-purple-500/40 bg-purple-500/15 text-purple-200 hover:bg-purple-500/25 hover:text-white rounded-xl h-9 flex items-center gap-1.5 text-xs font-bold shadow-sm px-2.5 sm:px-3"
            onClick={() => {
              setGeneralExamInitialIds([]);
              setGeneralExamOpen(true);
            }}
            title="Generar Examen General de Quizzes Anteriores (Sin IA)"
          >
            <GraduationCap className="w-4 h-4 text-purple-300" />
            <span className="hidden md:inline">Examen General</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="border-white/15 text-white/90 hover:bg-white/10 rounded-xl h-9 flex items-center gap-1.5 text-xs font-bold px-2.5 sm:px-3"
            onClick={() => setCategoryManagerOpen(true)}
            title="Organizar Clases y Módulos"
          >
            <BookOpen className="w-3.5 h-3.5 text-purple-400" />
            <span className="hidden md:inline">Clases y Módulos</span>
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="border-white/15 text-white/80 hover:bg-white/10 rounded-xl h-9 w-9"
            onClick={() => setProfileOpen(true)}
            title="Mi Perfil"
          >
            <User className="w-4 h-4" />
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="border-white/15 text-white/80 hover:bg-white/10 rounded-xl h-9 w-9"
            onClick={() => setAiSettingsOpen(true)}
            title="Configuración de IA"
          >
            <Bot className="w-4 h-4" />
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="border-rose-500/40 text-rose-400 hover:bg-rose-500/10 rounded-xl h-9 w-9"
            onClick={() => api.auth.logout()}
            title="Cerrar sesión"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
          </Button>

          <Link to="/create-quiz">
            <Button className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold rounded-xl h-9 px-4 text-xs shadow-lg shadow-green-500/25 ml-1">
              <Plus className="w-4 h-4 mr-1.5" /> Crear Quiz
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
