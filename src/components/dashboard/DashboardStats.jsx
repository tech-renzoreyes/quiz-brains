import React from "react";
import { BookOpen, FileText, Trophy } from "lucide-react";

export default function DashboardStats({ quizzes, categories, history }) {
  return (
    <div className="grid grid-cols-3 gap-3 sm:gap-4">
      <div className="bg-white/5 border border-white/10 backdrop-blur-sm rounded-2xl p-4 flex items-center justify-between">
        <div className="space-y-0.5">
          <p className="text-white/40 text-xs font-bold uppercase tracking-wider">Total Quizzes</p>
          <p className="text-2xl sm:text-3xl font-black text-white tabular-nums">{quizzes.length}</p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300">
          <FileText className="w-5 h-5" />
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 backdrop-blur-sm rounded-2xl p-4 flex items-center justify-between">
        <div className="space-y-0.5">
          <p className="text-white/40 text-xs font-bold uppercase tracking-wider">Clases Activas</p>
          <p className="text-2xl sm:text-3xl font-black text-blue-300 tabular-nums">{categories.length}</p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-300">
          <BookOpen className="w-5 h-5" />
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 backdrop-blur-sm rounded-2xl p-4 flex items-center justify-between">
        <div className="space-y-0.5">
          <p className="text-white/40 text-xs font-bold uppercase tracking-wider">Partidas Jugadas</p>
          <p className="text-2xl sm:text-3xl font-black text-emerald-300 tabular-nums">{history.length}</p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-300">
          <Trophy className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}
