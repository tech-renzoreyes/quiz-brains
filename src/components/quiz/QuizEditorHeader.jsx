import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Bot, Loader2, Play, Save, Settings, Zap } from "lucide-react";

export default function QuizEditorHeader({
  navigate,
  saving,
  questions,
  showSettings,
  setShowSettings,
  setAiSettingsOpen,
  handleSave,
  handleLaunchGame,
}) {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 backdrop-blur-xl bg-purple-900/80">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="text-white/70 hover:text-white hover:bg-white/10 rounded-xl" onClick={() => navigate("/docente")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-400" />
            <span className="text-white font-bold hidden sm:block">Quiz Brains</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" className="text-white/70 hover:text-white hover:bg-white/10 rounded-xl" onClick={() => setAiSettingsOpen(true)}>
            <Bot className="w-4 h-4 mr-1" /> IA
          </Button>
          <Button variant="ghost" size="sm" className="text-white/70 hover:text-white hover:bg-white/10 rounded-xl" onClick={() => setShowSettings(!showSettings)}>
            <Settings className="w-4 h-4 mr-1" /> Config
          </Button>
          <Button variant="outline" size="sm" className="border-white/20 text-white hover:bg-white/10 rounded-xl" onClick={() => handleSave()} disabled={saving}>
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Save className="w-4 h-4 mr-1" />}
            Guardar
          </Button>
          <Button size="sm" className="bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl" onClick={handleLaunchGame} disabled={questions.filter(q => q.question.trim()).length === 0}>
            <Play className="w-4 h-4 mr-1" /> Iniciar
          </Button>
        </div>
      </div>
    </header>
  );
}
