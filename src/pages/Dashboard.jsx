import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Play, Edit2, Trash2, FileText, Zap, LayoutGrid, Bot } from "lucide-react";
import { motion } from "framer-motion";
import AISettingsDialog from "@/components/settings/AISettingsDialog";

export default function Dashboard() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [aiSettingsOpen, setAiSettingsOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadQuizzes();
  }, []);

  const loadQuizzes = async () => {
    try {
      const data = await base44.entities.Quiz.list("-created_date");
      setQuizzes(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const deleteQuiz = async (id) => {
    await base44.entities.Quiz.delete(id);
    setQuizzes((prev) => prev.filter((q) => q.id !== id));
  };

  const startGame = async (quiz) => {
    navigate(`/create-quiz/${quiz.id}?launch=true`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900">
      {/* Header */}
      <header className="border-b border-white/10 backdrop-blur-sm bg-white/5">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">QuizBlitz</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="border-white/20 text-white hover:bg-white/10 rounded-xl"
              onClick={() => setAiSettingsOpen(true)}
              title="Configuracion de IA"
            >
              <Bot className="w-5 h-5" />
            </Button>
            <Link to="/create-quiz">
              <Button className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold rounded-xl px-6 shadow-lg shadow-green-500/25">
                <Plus className="w-5 h-5 mr-2" /> Crear Quiz
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Mis Quizzes", value: quizzes.length, icon: LayoutGrid, color: "from-purple-500 to-purple-600" },
            { label: "Publicados", value: quizzes.filter(q => q.status === "published").length, icon: Play, color: "from-green-500 to-green-600" },
            { label: "Borradores", value: quizzes.filter(q => q.status !== "published").length, icon: Edit2, color: "from-yellow-500 to-yellow-600" },
            { label: "Total Preguntas", value: quizzes.reduce((a, q) => a + (q.questions?.length || 0), 0), icon: FileText, color: "from-blue-500 to-blue-600" },
          ].map((stat, i) => (
            <div key={i} className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-3`}>
                <stat.icon className="w-5 h-5 text-white" />
              </div>
              <p className="text-2xl font-black text-white">{stat.value}</p>
              <p className="text-white/50 text-sm">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Quiz List */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-white/20 border-t-white rounded-full animate-spin" />
          </div>
        ) : quizzes.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-white/10 rounded-3xl flex items-center justify-center mx-auto mb-4">
              <FileText className="w-10 h-10 text-white/40" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">No tienes quizzes aún</h2>
            <p className="text-white/50 mb-6">Crea tu primer quiz importando tus apuntes o de forma manual</p>
            <Link to="/create-quiz">
              <Button className="bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl px-8 py-3">
                <Plus className="w-5 h-5 mr-2" /> Crear mi primer Quiz
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quizzes.map((quiz, i) => (
              <motion.div
                key={quiz.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white/10 backdrop-blur-sm rounded-2xl border border-white/10 overflow-hidden group hover:bg-white/15 transition-all"
              >
                <div className="h-2 bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500" />
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-white font-bold text-lg leading-tight">{quiz.title}</h3>
                      <p className="text-white/40 text-sm mt-1">{quiz.questions?.length || 0} preguntas</p>
                    </div>
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${quiz.status === "published" ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"}`}>
                      {quiz.status === "published" ? "Publicado" : "Borrador"}
                    </span>
                  </div>
                  {quiz.description && (
                    <p className="text-white/50 text-sm mb-4 line-clamp-2">{quiz.description}</p>
                  )}
                  <div className="flex gap-2">
                    <Button
                      className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl text-sm"
                      onClick={() => startGame(quiz)}
                      disabled={!quiz.questions?.length}
                    >
                      <Play className="w-4 h-4 mr-1" /> Jugar
                    </Button>
                    <Link to={`/create-quiz/${quiz.id}`} className="flex-1">
                      <Button variant="outline" className="w-full border-white/20 text-white hover:bg-white/10 rounded-xl text-sm">
                        <Edit2 className="w-4 h-4 mr-1" /> Editar
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-white/40 hover:text-red-400 hover:bg-red-500/10 rounded-xl"
                      onClick={() => deleteQuiz(quiz.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
      <AISettingsDialog open={aiSettingsOpen} onClose={() => setAiSettingsOpen(false)} />
    </div>
  );
}