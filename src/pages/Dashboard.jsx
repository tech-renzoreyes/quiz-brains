import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Play, Edit2, Trash2, FileText, Zap, LayoutGrid, Bot, User, Clock, Library, Download, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { generateGameReport, generatePlayerIndividualReport } from "@/lib/reports";
import AISettingsDialog from "@/components/settings/AISettingsDialog";
import ProfileDialog from "@/components/ProfileDialog";

export default function Dashboard() {
  const [quizzes, setQuizzes] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("library"); // 'library' or 'history'
  const [aiSettingsOpen, setAiSettingsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(null);
  const [expandedPlayers, setExpandedPlayers] = useState({});
  const navigate = useNavigate();
  
  const user = JSON.parse(localStorage.getItem('user'));

  const togglePlayerDetails = (sessionId, playerId) => {
    const key = `${sessionId}-${playerId}`;
    setExpandedPlayers((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const q = await base44.entities.Quiz.list();
      setQuizzes(q);
      
      if (user?.id) {
        const h = await fetch(`/api/session?teacher_id=${user.id}`).then(r => r.json());
        // Sort history newest first
        setHistory(h.sort((a,b) => (b.created_at || 0) - (a.created_at || 0)));
      }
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
  
  // Group quizzes by subject/theme
  const quizzesBySubject = quizzes.reduce((acc, quiz) => {
    const subject = quiz.subject || "General";
    if (!acc[subject]) acc[subject] = [];
    acc[subject].push(quiz);
    return acc;
  }, {});

  const formatDate = (ms) => {
    if (!ms) return "Fecha desconocida";
    // UTC-5 Lima, Peru format
    return new Date(ms).toLocaleString('es-PE', { timeZone: 'America/Lima', dateStyle: 'medium', timeStyle: 'short' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900">
      {/* Header */}
      <header className="border-b border-white/10 backdrop-blur-sm bg-white/5">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center text-2xl">
              {user?.avatar || "👨‍🏫"}
            </div>
            <div>
              <h1 className="text-xl font-black text-white tracking-tight">Quiz Brains</h1>
              <p className="text-white/50 text-xs">¡Hola, {user?.name || 'Profe'}!</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="border-blue-500/50 text-blue-400 hover:bg-blue-500/10 rounded-xl"
              onClick={() => setProfileOpen(true)}
              title="Mi Perfil"
            >
              <User className="w-5 h-5" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="border-white/20 text-white hover:bg-white/10 rounded-xl"
              onClick={() => setAiSettingsOpen(true)}
              title="Configuración de IA"
            >
              <Bot className="w-5 h-5" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="border-red-500/50 text-red-400 hover:bg-red-500/10 rounded-xl mr-2"
              onClick={() => base44.auth.logout()}
              title="Cerrar sesión"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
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
        
        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-white/10 pb-4">
          <button 
            onClick={() => setActiveTab('library')}
            className={`flex items-center gap-2 px-4 py-2 font-bold rounded-xl transition-all ${activeTab === 'library' ? 'bg-white/10 text-white' : 'text-white/50 hover:text-white/80'}`}
          >
            <Library className="w-5 h-5" /> Mi Librería de Quizzes
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-4 py-2 font-bold rounded-xl transition-all ${activeTab === 'history' ? 'bg-white/10 text-white' : 'text-white/50 hover:text-white/80'}`}
          >
            <Clock className="w-5 h-5" /> Historial de Juegos
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-white/20 border-t-white rounded-full animate-spin" />
          </div>
        ) : activeTab === 'library' ? (
          /* LIBRARY TAB */
          quizzes.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-20 h-20 bg-white/10 rounded-3xl flex items-center justify-center mx-auto mb-4">
                <FileText className="w-10 h-10 text-white/40" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">No tienes quizzes aún</h2>
              <p className="text-white/50 mb-6">Crea tu primer quiz para empezar</p>
              <Link to="/create-quiz">
                <Button className="bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl px-8 py-3">
                  <Plus className="w-5 h-5 mr-2" /> Crear mi primer Quiz
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-8">
              {Object.keys(quizzesBySubject).map(subject => (
                <div key={subject} className="bg-white/5 border border-white/10 rounded-2xl p-6">
                  <h2 className="text-xl font-black text-white mb-4 flex items-center gap-2">
                    <Library className="text-blue-400 w-5 h-5" /> {subject}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {quizzesBySubject[subject].map((quiz, i) => (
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
                </div>
              ))}
            </div>
          )
        ) : (
          /* HISTORY TAB */
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <h2 className="text-xl font-black text-white mb-6">Partidas Finalizadas</h2>
            {history.length === 0 ? (
              <p className="text-white/50 text-center py-10">No hay partidas registradas aún.</p>
            ) : (
              <div className="space-y-4">
                {history.map(session => (
                  <div key={session.id} className="bg-black/20 rounded-xl p-4 flex flex-col border border-white/5">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="text-white font-bold">PIN: {session.game_pin} - {session.quiz_snapshot_title || "Quiz"}</p>
                        <p className="text-white/50 text-sm">{formatDate(session.created_at)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-white/80">{session.players?.length || 0} Jugadores</p>
                        <span className="text-xs text-blue-400 bg-blue-500/10 px-2 py-1 rounded-full">{session.status}</span>
                      </div>
                    </div>
                    {session.status === 'finished' && (
                      <div className="pt-4 border-t border-white/10 flex flex-col gap-4">
                        <Button
                          disabled={downloadingPdf === `general-${session.game_pin}`}
                          onClick={async () => {
                            setDownloadingPdf(`general-${session.game_pin}`);
                            try { await generateGameReport(session); } finally { setDownloadingPdf(null); }
                          }}
                          className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-bold rounded-xl w-full sm:w-auto"
                        >
                          {downloadingPdf === `general-${session.game_pin}` ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
                          {downloadingPdf === `general-${session.game_pin}` ? 'Generando...' : 'Reporte General de la Clase'}
                        </Button>

                        {session.players?.length > 0 && (
                          <div className="mt-2 space-y-3">
                            <p className="text-white/60 text-xs font-bold uppercase tracking-wider">Resultados de Jugadores:</p>
                            <div className="space-y-2">
                              {session.players.map((p) => {
                                const totalQ = session.quiz_snapshot_questions?.length || 0;
                                const answers = p.answers || [];
                                const correct = answers.filter((a) => a.is_correct).length;
                                const pct = totalQ > 0 ? Math.round((correct / totalQ) * 100) : 0;
                                const validTimes = answers.map(a => a.time_taken).filter(t => typeof t === 'number');
                                const avgTime = validTimes.length > 0 ? (validTimes.reduce((sum, t) => sum + t, 0) / validTimes.length).toFixed(1) + "s" : '-';
                                const isExpanded = !!expandedPlayers[`${session.id}-${p.id}`];

                                return (
                                  <div key={p.id} className="bg-white/5 border border-white/10 rounded-xl p-3 space-y-3">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                      <div className="flex items-center gap-2">
                                        <span className="text-xl">{p.avatar || '👤'}</span>
                                        <div>
                                          <span className="text-white font-bold text-sm block">{p.name}</span>
                                          <span className="text-white/40 text-xs">{p.score || 0} pts</span>
                                        </div>
                                      </div>

                                      <div className="flex items-center gap-4 text-xs">
                                        <div>
                                          <span className="text-white/40 block">Acierto</span>
                                          <span className="text-white font-semibold">{pct}% ({correct}/{totalQ})</span>
                                        </div>
                                        <div>
                                          <span className="text-white/40 block">Tiempo Prom.</span>
                                          <span className="text-white font-semibold">{avgTime}</span>
                                        </div>
                                      </div>

                                      <div className="flex gap-2">
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          className="text-blue-400 hover:bg-blue-500/10 hover:text-blue-300 rounded-lg text-xs h-8"
                                          onClick={() => togglePlayerDetails(session.id, p.id)}
                                        >
                                          {isExpanded ? "Ocultar preguntas" : "Ver preguntas"}
                                        </Button>
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          disabled={downloadingPdf === `ind-${p.name}`}
                                          className="border-white/20 text-white hover:bg-white/10 rounded-lg text-xs h-8"
                                          onClick={async () => {
                                            setDownloadingPdf(`ind-${p.name}`);
                                            try { await generatePlayerIndividualReport(session, p.name); } finally { setDownloadingPdf(null); }
                                          }}
                                        >
                                          {downloadingPdf === `ind-${p.name}` ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Download className="w-3 h-3 mr-1" />}
                                          Reporte
                                        </Button>
                                      </div>
                                    </div>

                                    {/* Collapsible Questions Detail */}
                                    {isExpanded && (
                                      <div className="pt-3 border-t border-white/5 space-y-2">
                                        {session.quiz_snapshot_questions?.map((q, qi) => {
                                          const playerAnswer = answers.find((a) => a.question_index === qi);
                                          const correctOptIdx = q.options.findIndex(o => o.is_correct);
                                          const correctText = q.options[correctOptIdx]?.text || "-";

                                          let resultText = "";
                                          let resultClass = "";
                                          if (playerAnswer) {
                                            const ansText = q.options[playerAnswer.answer_index]?.text || "(opción eliminada)";
                                            if (playerAnswer.is_correct) {
                                              resultText = `✓ Correcto: ${ansText} (${playerAnswer.time_taken?.toFixed(1) || 0}s)`;
                                              resultClass = "text-green-400 bg-green-500/10 border border-green-500/20";
                                            } else {
                                              resultText = `✗ Incorrecto: Elegiste "${ansText}" (Correcta: "${correctText}") (${playerAnswer.time_taken?.toFixed(1) || 0}s)`;
                                              resultClass = "text-red-400 bg-red-500/10 border border-red-500/20";
                                            }
                                          } else {
                                            resultText = `- Sin responder (Correcta: "${correctText}")`;
                                            resultClass = "text-white/40 bg-white/5 border border-white/5";
                                          }

                                          return (
                                            <div key={qi} className={`rounded-lg p-2.5 text-xs space-y-1 ${resultClass}`}>
                                              <p className="font-semibold text-white">Pregunta {qi + 1}: {q.question}</p>
                                              <p className="font-medium opacity-90">{resultText}</p>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <AISettingsDialog open={aiSettingsOpen} onClose={() => setAiSettingsOpen(false)} />
      <ProfileDialog open={profileOpen} onClose={() => setProfileOpen(false)} />
    </div>
  );
}