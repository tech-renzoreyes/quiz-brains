import React from "react";
import { Button } from "@/components/ui/button";
import { Clock, LayoutGrid, Library, ListTree } from "lucide-react";

export default function DashboardTabs({ activeTab, setActiveTab, viewMode, setViewMode, quizzes, history }) {
  return (
    <div className="flex items-center justify-between border-b border-white/10 pb-3">
      <div className="flex gap-2">
        <button 
          onClick={() => setActiveTab('library')}
          className={`flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-xl transition-all ${
            activeTab === 'library' 
              ? 'bg-white/15 text-white shadow-sm' 
              : 'text-white/50 hover:text-white/80 hover:bg-white/5'
          }`}
        >
          <Library className="w-4 h-4" /> Librería de Quizzes
          <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-white/80 tabular-nums">
            {quizzes.length}
          </span>
        </button>
        <button 
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-xl transition-all ${
            activeTab === 'history' 
              ? 'bg-white/15 text-white shadow-sm' 
              : 'text-white/50 hover:text-white/80 hover:bg-white/5'
          }`}
        >
          <Clock className="w-4 h-4" /> Historial de Partidas
          <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-white/80 tabular-nums">
            {history.length}
          </span>
        </button>
      </div>

      {activeTab === 'library' && (
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setViewMode(viewMode === "hierarchical" ? "grid" : "hierarchical")}
            className="text-white/70 hover:text-white hover:bg-white/10 rounded-xl text-xs h-9 px-3 gap-1.5"
            title={viewMode === "hierarchical" ? "Cambiar a Vista de Cuadrícula" : "Cambiar a Vista por Módulos"}
          >
            {viewMode === "hierarchical" ? (
              <>
                <LayoutGrid className="w-3.5 h-3.5 text-cyan-400" />
                <span className="hidden sm:inline">Vista Grid</span>
              </>
            ) : (
              <>
                <ListTree className="w-3.5 h-3.5 text-purple-400" />
                <span className="hidden sm:inline">Vista Módulos</span>
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
