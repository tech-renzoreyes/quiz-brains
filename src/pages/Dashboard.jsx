import React, { useState, useEffect, useMemo } from "react";
import { api } from "@/api/apiClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link, useNavigate } from "react-router-dom";
import {
  Plus,
  Play,
  Edit2,
  Trash2,
  FileText,
  Bot,
  User,
  Clock,
  Library,
  Download,
  Loader2,
  Search,
  BookOpen,
  Layers,
  Hash,
  ChevronDown,
  ChevronRight,
  LayoutGrid,
  ListTree,
  FolderPlus,
  Trophy,
  FolderInput,
  CheckSquare,
  Square,
  X,
  Check,
  GraduationCap
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { generateGameReport } from "@/lib/reports";
import AISettingsDialog from "@/components/settings/AISettingsDialog";
import ProfileDialog from "@/components/ProfileDialog";
import CategoryManagerDialog, { getTheme } from "@/components/quiz/CategoryManagerDialog";
import MoveQuizDialog from "@/components/quiz/MoveQuizDialog";
import GeneralExamDialog from "@/components/quiz/GeneralExamDialog";

function formatDate(ms) {
  if (!ms) return "Fecha desconocida";
  return new Date(ms).toLocaleString('es-PE', { timeZone: 'America/Lima', dateStyle: 'medium', timeStyle: 'short' });
}

function formatShortDate(ms) {
  if (!ms) return "";
  const d = new Date(ms);
  return d.toLocaleDateString('es-PE', { 
    timeZone: 'America/Lima', 
    day: 'numeric', 
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export default function Dashboard() {
  const [quizzes, setQuizzes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("library"); // 'library' | 'history'
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCourseFilter, setSelectedCourseFilter] = useState("all");
  const [viewMode, setViewMode] = useState("hierarchical"); // 'hierarchical' | 'grid'
  const [collapsedCourses, setCollapsedCourses] = useState({});
  const [collapsedModules, setCollapsedModules] = useState({});
  const [aiSettingsOpen, setAiSettingsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [categoryManagerOpen, setCategoryManagerOpen] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(null);
  
  // Multi-select & Move State
  const [selectedQuizIds, setSelectedQuizIds] = useState([]);
  const [moveDialogOpen, setMoveDialogOpen] = useState(false);
  const [movingQuizIds, setMovingQuizIds] = useState([]);

  // General Exam Dialog State
  const [generalExamOpen, setGeneralExamOpen] = useState(false);
  const [generalExamInitialIds, setGeneralExamInitialIds] = useState([]);

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  const toggleCourseCollapse = (courseKey) => {
    setCollapsedCourses((prev) => ({
      ...prev,
      [courseKey]: !prev[courseKey],
    }));
  };

  const toggleModuleCollapse = (moduleKey) => {
    setCollapsedModules((prev) => ({
      ...prev,
      [moduleKey]: !prev[moduleKey],
    }));
  };

  const toggleSelectQuiz = (id) => {
    setSelectedQuizIds((prev) => 
      prev.includes(id) ? prev.filter((qId) => qId !== id) : [...prev, id]
    );
  };

  const selectAllFiltered = () => {
    const allFilteredIds = filteredQuizzes.map(q => q.id);
    setSelectedQuizIds(allFilteredIds);
  };

  const clearSelection = () => {
    setSelectedQuizIds([]);
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [qList, catList] = await Promise.all([
        api.entities.Quiz.list().catch(() => []),
        api.entities.Category.list().catch(() => []),
      ]);
      setQuizzes(qList || []);
      setCategories(catList || []);

      if (user?.id) {
        const h = await fetch(`/api/session?teacher_id=${user.id}`).then(r => r.json()).catch(() => []);
        setHistory(h.sort((a, b) => (b.created_at || 0) - (a.created_at || 0)));
      }
    } catch (e) {
      console.error("Error loading dashboard data:", e);
    } finally {
      setLoading(false);
    }
  };

  const deleteQuiz = async (id) => {
    if (!window.confirm("¿Estás seguro de eliminar este quiz?")) return;
    try {
      await api.entities.Quiz.delete(id);
      setQuizzes((prev) => prev.filter((q) => q.id !== id));
      setSelectedQuizIds((prev) => prev.filter((qId) => qId !== id));
    } catch (e) {
      console.error(e);
      alert("Error al eliminar quiz");
    }
  };

  const deleteSelectedQuizzes = async () => {
    if (selectedQuizIds.length === 0) return;
    if (!window.confirm(`¿Estás seguro de eliminar los ${selectedQuizIds.length} quizzes seleccionados?`)) return;

    try {
      await Promise.all(selectedQuizIds.map(id => api.entities.Quiz.delete(id)));
      setQuizzes((prev) => prev.filter((q) => !selectedQuizIds.includes(q.id)));
      setSelectedQuizIds([]);
    } catch (e) {
      console.error(e);
      alert("Error al eliminar quizzes seleccionados");
    }
  };

  const openMoveForSingle = (quizId) => {
    setMovingQuizIds([quizId]);
    setMoveDialogOpen(true);
  };

  const openMoveForSelected = () => {
    if (selectedQuizIds.length === 0) return;
    setMovingQuizIds([...selectedQuizIds]);
    setMoveDialogOpen(true);
  };

  const handleQuizzesMoved = (updatedQuizzes) => {
    setQuizzes((prev) => {
      const updatedMap = new Map(updatedQuizzes.map(q => [q.id, q]));
      return prev.map(q => updatedMap.has(q.id) ? updatedMap.get(q.id) : q);
    });
    setSelectedQuizIds([]);
  };

  const startGame = async (quiz) => {
    navigate(`/create-quiz/${quiz.id}?launch=true`);
  };

  // Filter quizzes by search and course
  const filteredQuizzes = useMemo(() => {
    return quizzes.filter((q) => {
      const qTitle = (q.title || "").toLowerCase();
      const qDesc = (q.description || "").toLowerCase();
      const qCourse = (q.course_name || q.subject || "").toLowerCase();
      const qModule = (q.module_name || "").toLowerCase();
      const qTopic = (q.topic_name || "").toLowerCase();
      const query = searchQuery.toLowerCase().trim();

      const matchesSearch = !query || qTitle.includes(query) || qDesc.includes(query) || qCourse.includes(query) || qModule.includes(query) || qTopic.includes(query);

      const matchesCourse = selectedCourseFilter === "all" || (q.course_id && q.course_id === selectedCourseFilter) || (!q.course_id && (q.course_name === selectedCourseFilter || q.subject === selectedCourseFilter));

      return matchesSearch && matchesCourse;
    });
  }, [quizzes, searchQuery, selectedCourseFilter]);

  // Group filtered quizzes hierarchically: Course -> Module -> Quizzes
  const hierarchicalData = useMemo(() => {
    const courseMap = {};

    // 1. Initialize registered categories
    categories.forEach((cat) => {
      courseMap[cat.id] = {
        id: cat.id,
        name: cat.name,
        icon: cat.icon || "📚",
        color: cat.color || "purple",
        modules: {},
        unassignedQuizzes: [],
        totalQuizzes: 0,
      };
      if (Array.isArray(cat.modules)) {
        cat.modules.forEach((mod) => {
          courseMap[cat.id].modules[mod] = [];
        });
      }
    });

    // Fallback "General / Sin Clase" group for orphaned quizzes
    const generalKey = "__general__";
    courseMap[generalKey] = {
      id: generalKey,
      name: "General / Sin Curso",
      icon: "📁",
      color: "blue",
      modules: {},
      unassignedQuizzes: [],
      totalQuizzes: 0,
    };

    // 2. Distribute quizzes into courses and modules
    filteredQuizzes.forEach((quiz) => {
      let targetCourseKey = generalKey;

      if (quiz.course_id && courseMap[quiz.course_id]) {
        targetCourseKey = quiz.course_id;
      } else if (quiz.course_name || quiz.subject) {
        const found = categories.find((c) => c.name.toLowerCase() === (quiz.course_name || quiz.subject).toLowerCase());
        if (found) targetCourseKey = found.id;
      }

      const courseObj = courseMap[targetCourseKey];
      courseObj.totalQuizzes += 1;

      const modName = quiz.module_name && quiz.module_name !== "General" ? quiz.module_name.trim() : null;

      if (modName) {
        if (!courseObj.modules[modName]) {
          courseObj.modules[modName] = [];
        }
        courseObj.modules[modName].push(quiz);
      } else {
        courseObj.unassignedQuizzes.push(quiz);
      }
    });

    return Object.values(courseMap).filter((c) => {
      if (c.id === generalKey && c.totalQuizzes === 0) return false;
      if (selectedCourseFilter !== "all" && c.id !== selectedCourseFilter && c.name !== selectedCourseFilter) return false;
      return c.totalQuizzes > 0 || (searchQuery === "" && selectedCourseFilter === "all" && c.id !== generalKey);
    });
  }, [filteredQuizzes, categories, selectedCourseFilter, searchQuery]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 text-white pb-20">
      {/* Top Header */}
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

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        
        {/* KPI Strip */}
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

        {/* Navigation Tabs */}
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

        {/* Content Loading */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-10 h-10 border-4 border-white/20 border-t-purple-400 rounded-full animate-spin" />
            <p className="text-white/40 text-xs font-medium">Cargando tu librería...</p>
          </div>
        ) : activeTab === 'library' ? (
          /* ======================================================== */
          /* LIBRARY TAB CONTENT */
          /* ======================================================== */
          <div className="space-y-6">
            {/* Search and Course Pills Toolbar */}
            <div className="bg-white/5 border border-white/10 backdrop-blur-sm rounded-2xl p-4 space-y-3">
              <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
                {/* Search Box */}
                <div className="relative w-full sm:max-w-md">
                  <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar por título, tema o # de tema..."
                    className="bg-white/10 border-white/15 text-white pl-9 pr-8 h-10 rounded-xl text-xs placeholder:text-white/30 focus-visible:ring-purple-400"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white text-xs"
                    >
                      ✕
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  {filteredQuizzes.length > 0 && (
                    <Button
                      onClick={selectedQuizIds.length === filteredQuizzes.length ? clearSelection : selectAllFiltered}
                      variant="outline"
                      size="sm"
                      className="border-white/15 text-white/80 hover:bg-white/10 rounded-xl h-10 text-xs gap-1.5"
                    >
                      {selectedQuizIds.length === filteredQuizzes.length ? (
                        <>
                          <CheckSquare className="w-3.5 h-3.5 text-purple-400" />
                          <span>Deseleccionar Todos</span>
                        </>
                      ) : (
                        <>
                          <Square className="w-3.5 h-3.5 text-white/40" />
                          <span>Seleccionar Todos ({filteredQuizzes.length})</span>
                        </>
                      )}
                    </Button>
                  )}

                  <Button
                    onClick={() => setCategoryManagerOpen(true)}
                    variant="outline"
                    size="sm"
                    className="border-white/15 text-white hover:bg-white/10 rounded-xl h-10 text-xs font-bold gap-1.5"
                  >
                    <FolderPlus className="w-3.5 h-3.5 text-purple-400" />
                    <span>Administrar Clases</span>
                  </Button>
                </div>
              </div>

              {/* Course Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar pt-1">
                <span className="text-white/40 text-[11px] font-bold uppercase mr-1 shrink-0">Filtrar:</span>
                
                <button
                  onClick={() => setSelectedCourseFilter("all")}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all shrink-0 ${
                    selectedCourseFilter === "all"
                      ? "bg-white text-slate-900 shadow-md"
                      : "bg-white/10 text-white/70 hover:bg-white/15 hover:text-white"
                  }`}
                >
                  Todas ({quizzes.length})
                </button>

                {categories.map((cat) => {
                  const count = quizzes.filter(q => q.course_id === cat.id || (!q.course_id && q.subject === cat.name)).length;
                  const isSelected = selectedCourseFilter === cat.id;
                  const theme = getTheme(cat.color);

                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCourseFilter(isSelected ? "all" : cat.id)}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all shrink-0 border ${
                        isSelected
                          ? `${theme.badge} border-transparent shadow-md ring-2 ring-white/40`
                          : `${theme.bg} ${theme.border} ${theme.text} hover:opacity-90`
                      }`}
                    >
                      <span>{cat.icon || "📚"}</span>
                      <span>{cat.name}</span>
                      <span className="text-[10px] opacity-80 tabular-nums">({count})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Empty State */}
            {filteredQuizzes.length === 0 ? (
              <div className="text-center py-16 bg-white/[0.02] border border-dashed border-white/10 rounded-3xl p-8 space-y-4">
                <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto text-white/30">
                  <FileText className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    {searchQuery || selectedCourseFilter !== "all" 
                      ? "No se encontraron quizzes con esos filtros" 
                      : "Aún no tienes quizzes creados"}
                  </h3>
                  <p className="text-white/40 text-xs mt-1 max-w-sm mx-auto">
                    {searchQuery || selectedCourseFilter !== "all"
                      ? "Prueba cambiando el término de búsqueda o seleccionando otra clase."
                      : "Crea tu primer cuestionario manualmente o genéralo en segundos con Inteligencia Artificial."}
                  </p>
                </div>
                {searchQuery || selectedCourseFilter !== "all" ? (
                  <Button
                    onClick={() => { setSearchQuery(""); setSelectedCourseFilter("all"); }}
                    variant="outline"
                    size="sm"
                    className="border-white/20 text-white rounded-xl text-xs"
                  >
                    Restablecer Filtros
                  </Button>
                ) : (
                  <Link to="/create-quiz">
                    <Button className="bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl px-6 h-10 text-xs shadow-lg shadow-green-500/25">
                      <Plus className="w-4 h-4 mr-1.5" /> Crear mi primer Quiz
                    </Button>
                  </Link>
                )}
              </div>
            ) : viewMode === "hierarchical" ? (
              /* ======================================================== */
              /* HIERARCHICAL VIEW (COURSES -> MODULES -> QUIZZES) */
              /* ======================================================== */
              <div className="space-y-5">
                {hierarchicalData.map((course) => {
                  const theme = getTheme(course.color);
                  const isCollapsed = !!collapsedCourses[course.id];
                  const moduleKeys = Object.keys(course.modules);

                  return (
                    <div
                      key={course.id}
                      className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden backdrop-blur-sm"
                    >
                      {/* Course Header Bar */}
                      <button 
                        type="button"
                        onClick={() => toggleCourseCollapse(course.id)}
                        className={`w-full p-4 sm:p-5 flex items-center justify-between text-left border-b border-white/5 transition-colors ${theme.bg} hover:bg-white/10 focus:outline-none`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-2xl shrink-0">{course.icon}</span>
                          <div className="min-w-0">
                            <h3 className="text-base sm:text-lg font-bold text-white truncate flex items-center gap-2">
                              {course.name}
                              <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/10 text-white/90 font-bold tabular-nums">
                                {course.totalQuizzes} quiz{course.totalQuizzes === 1 ? "" : "zes"}
                              </span>
                            </h3>
                            <p className="text-white/40 text-xs mt-0.5">
                              {moduleKeys.length > 0 ? `${moduleKeys.length} módulos temáticos` : "Sin módulos específicos"}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="text-white/40 hover:text-white transition-transform">
                            {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                          </div>
                        </div>
                      </button>

                      {/* Smooth Natural Accordion Content without card scaling distortion */}
                      <AnimatePresence initial={false}>
                        {!isCollapsed && (
                          <motion.div
                            key="accordion-content"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ 
                              height: "auto", 
                              opacity: 1, 
                              transition: { 
                                height: { duration: 0.28, ease: [0.23, 1, 0.32, 1] }, 
                                opacity: { duration: 0.2, delay: 0.05 } 
                              } 
                            }}
                            exit={{ 
                              height: 0, 
                              opacity: 0, 
                              transition: { 
                                height: { duration: 0.22, ease: [0.23, 1, 0.32, 1] }, 
                                opacity: { duration: 0.12 } 
                              } 
                            }}
                            className="overflow-hidden"
                          >
                            <div className="p-4 sm:p-5 space-y-4">
                              {/* Modules List as Collapsible Sections */}
                              {moduleKeys.map((modName) => {
                                const modQuizzes = course.modules[modName] || [];
                                const modKey = `${course.id}_${modName}`;
                                const isModCollapsed = !!collapsedModules[modKey];

                                return (
                                  <div 
                                    key={modName} 
                                    className="rounded-2xl border border-white/10 bg-black/20 overflow-hidden"
                                  >
                                    {/* Module Header Bar (Collapsible Trigger) */}
                                    <button
                                      type="button"
                                      onClick={() => toggleModuleCollapse(modKey)}
                                      className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-white/5 transition-colors focus:outline-none"
                                    >
                                      <div className="flex items-center gap-2.5 min-w-0">
                                        <div className="w-7 h-7 rounded-lg bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300 shrink-0">
                                          <Layers className="w-3.5 h-3.5" />
                                        </div>
                                        <div className="min-w-0 flex items-center gap-2 flex-wrap">
                                          <h4 className="text-sm font-bold text-white truncate">{modName}</h4>
                                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/10 text-white/70 font-semibold tabular-nums">
                                            {modQuizzes.length} quiz{modQuizzes.length === 1 ? "" : "zes"}
                                          </span>
                                        </div>
                                      </div>

                                      <div className="text-white/40 hover:text-white transition-colors shrink-0 ml-2">
                                        {isModCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                      </div>
                                    </button>

                                    {/* Module Smooth Content */}
                                    <AnimatePresence initial={false}>
                                      {!isModCollapsed && (
                                        <motion.div
                                          key={`mod-content-${modKey}`}
                                          initial={{ height: 0, opacity: 0 }}
                                          animate={{ 
                                            height: "auto", 
                                            opacity: 1, 
                                            transition: { 
                                              height: { duration: 0.25, ease: [0.23, 1, 0.32, 1] }, 
                                              opacity: { duration: 0.18, delay: 0.04 } 
                                            } 
                                          }}
                                          exit={{ 
                                            height: 0, 
                                            opacity: 0, 
                                            transition: { 
                                              height: { duration: 0.2, ease: [0.23, 1, 0.32, 1] }, 
                                              opacity: { duration: 0.1 } 
                                            } 
                                          }}
                                          className="overflow-hidden border-t border-white/5"
                                        >
                                          <div className="p-3.5 sm:p-4">
                                            {modQuizzes.length === 0 ? (
                                              <div className="p-4 rounded-xl border border-dashed border-white/5 bg-white/[0.01] text-center">
                                                <p className="text-white/30 text-xs">No hay quizzes asignados a este módulo aún.</p>
                                                <Link to="/create-quiz" className="inline-block mt-2">
                                                  <span className="text-xs text-purple-400 hover:text-purple-300 font-bold underline">+ Crear Quiz aquí</span>
                                                </Link>
                                              </div>
                                            ) : (
                                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                                                {modQuizzes.map((quiz) => (
                                                  <QuizCard
                                                    key={quiz.id}
                                                    quiz={quiz}
                                                    onStart={startGame}
                                                    onDelete={deleteQuiz}
                                                    onMove={openMoveForSingle}
                                                    isSelected={selectedQuizIds.includes(quiz.id)}
                                                    onToggleSelect={() => toggleSelectQuiz(quiz.id)}
                                                    theme={theme}
                                                  />
                                                ))}
                                              </div>
                                            )}
                                          </div>
                                        </motion.div>
                                      )}
                                    </AnimatePresence>
                                  </div>
                                );
                              })}

                              {/* Quizzes without specific module */}
                              {course.unassignedQuizzes.length > 0 && (
                                <div className="rounded-2xl border border-white/10 bg-black/20 overflow-hidden">
                                  {moduleKeys.length > 0 ? (
                                    <button
                                      type="button"
                                      onClick={() => toggleModuleCollapse(`${course.id}___unassigned__`)}
                                      className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-white/5 transition-colors focus:outline-none"
                                    >
                                      <div className="flex items-center gap-2.5 min-w-0">
                                        <div className="w-7 h-7 rounded-lg bg-white/10 border border-white/10 flex items-center justify-center text-white/60 shrink-0">
                                          <FileText className="w-3.5 h-3.5" />
                                        </div>
                                        <div className="min-w-0 flex items-center gap-2 flex-wrap">
                                          <h4 className="text-sm font-bold text-white/80 truncate">Quizzes sin módulo específico</h4>
                                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/10 text-white/60 font-semibold tabular-nums">
                                            {course.unassignedQuizzes.length}
                                          </span>
                                        </div>
                                      </div>

                                      <div className="text-white/40 hover:text-white transition-colors shrink-0 ml-2">
                                        {collapsedModules[`${course.id}___unassigned__`] ? (
                                          <ChevronRight className="w-4 h-4" />
                                        ) : (
                                          <ChevronDown className="w-4 h-4" />
                                        )}
                                      </div>
                                    </button>
                                  ) : null}

                                  <AnimatePresence initial={false}>
                                    {(!moduleKeys.length || !collapsedModules[`${course.id}___unassigned__`]) && (
                                      <motion.div
                                        key={`unassigned-${course.id}`}
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ 
                                          height: "auto", 
                                          opacity: 1, 
                                          transition: { 
                                            height: { duration: 0.25, ease: [0.23, 1, 0.32, 1] }, 
                                            opacity: { duration: 0.18, delay: 0.04 } 
                                          } 
                                        }}
                                        exit={{ 
                                          height: 0, 
                                          opacity: 0, 
                                          transition: { 
                                            height: { duration: 0.2, ease: [0.23, 1, 0.32, 1] }, 
                                            opacity: { duration: 0.1 } 
                                          } 
                                        }}
                                        className={`overflow-hidden ${moduleKeys.length > 0 ? "border-t border-white/5" : ""}`}
                                      >
                                        <div className="p-3.5 sm:p-4">
                                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                                            {course.unassignedQuizzes.map((quiz) => (
                                              <QuizCard
                                                key={quiz.id}
                                                quiz={quiz}
                                                onStart={startGame}
                                                onDelete={deleteQuiz}
                                                onMove={openMoveForSingle}
                                                isSelected={selectedQuizIds.includes(quiz.id)}
                                                onToggleSelect={() => toggleSelectQuiz(quiz.id)}
                                                theme={theme}
                                              />
                                            ))}
                                          </div>
                                        </div>
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* ======================================================== */
              /* FULL GRID VIEW */
              /* ======================================================== */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredQuizzes.map((quiz) => {
                  const cat = categories.find((c) => c.id === quiz.course_id || c.name === quiz.subject || c.name === quiz.course_name);
                  const theme = getTheme(cat?.color || "purple");
                  return (
                    <QuizCard
                      key={quiz.id}
                      quiz={quiz}
                      onStart={startGame}
                      onDelete={deleteQuiz}
                      onMove={openMoveForSingle}
                      isSelected={selectedQuizIds.includes(quiz.id)}
                      onToggleSelect={() => toggleSelectQuiz(quiz.id)}
                      theme={theme}
                    />
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          /* ======================================================== */
          /* HISTORY TAB CONTENT */
          /* ======================================================== */
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4 backdrop-blur-sm">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h2 className="text-xl font-bold text-white">Historial de Partidas en Vivo</h2>
                <p className="text-white/40 text-xs mt-0.5">Consulta estadísticas de tus sesiones y descarga reportes PDF profesionales</p>
              </div>
            </div>

            {history.length === 0 ? (
              <div className="text-center py-16">
                <Clock className="w-10 h-10 text-white/20 mx-auto mb-2" />
                <p className="text-white/50 text-sm font-medium">No hay partidas registradas aún.</p>
                <p className="text-white/30 text-xs mt-1">Inicia una partida en vivo desde tu librería para ver el historial aquí.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {history.map((session) => {
                  const isFinished = session.status === 'finished';
                  const topPlayers = [...(session.players || [])].sort((a, b) => (b.score || 0) - (a.score || 0));

                  return (
                    <div key={session.id} className="bg-black/20 rounded-xl p-4 border border-white/5 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 font-mono font-bold">
                              PIN: {session.game_pin}
                            </span>
                            <h4 className="text-white font-bold text-base">{session.quiz_snapshot_title || "Quiz"}</h4>
                          </div>
                          <p className="text-white/40 text-xs mt-1">{formatDate(session.created_at)}</p>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <span className="text-xs px-2.5 py-1 rounded-full bg-white/10 text-white/80 font-bold tabular-nums">
                            👥 {session.players?.length || 0} Jugadores
                          </span>
                          <span className={`text-xs px-2.5 py-1 rounded-full font-bold uppercase ${
                            isFinished ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"
                          }`}>
                            {isFinished ? "Finalizado" : session.status}
                          </span>
                        </div>
                      </div>

                      {isFinished && (
                        <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          {topPlayers.length > 0 ? (
                            <div className="flex items-center gap-2 overflow-x-auto text-xs">
                              <span className="text-white/40 text-[11px] font-bold">Podio:</span>
                              {topPlayers.slice(0, 3).map((p, i) => (
                                <span key={p.id} className="bg-white/5 border border-white/10 px-2 py-0.5 rounded-lg text-white/90 font-medium whitespace-nowrap">
                                  {i === 0 ? "🥇" : i === 1 ? "🥈" : "🥉"} {p.name} ({p.score || 0} pts)
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-white/40 text-xs italic">Sin jugadores registrados</span>
                          )}

                          <Button
                            disabled={downloadingPdf === `general-${session.game_pin}`}
                            onClick={async () => {
                              setDownloadingPdf(`general-${session.game_pin}`);
                              try {
                                await generateGameReport(session);
                              } catch (err) {
                                alert("Error generando reporte PDF");
                              } finally {
                                setDownloadingPdf(null);
                              }
                            }}
                            size="sm"
                            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold shrink-0 self-end sm:self-auto"
                          >
                            {downloadingPdf === `general-${session.game_pin}` ? (
                              <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                            ) : (
                              <Download className="w-3.5 h-3.5 mr-1.5" />
                            )}
                            Descargar Reporte PDF
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Floating Bulk Action Bar */}
      <AnimatePresence>
        {selectedQuizIds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 inset-x-0 mx-auto max-w-xl px-4 z-50 pointer-events-auto"
          >
            <div className="bg-slate-900/95 backdrop-blur-xl border border-purple-500/40 rounded-2xl p-3 shadow-2xl shadow-purple-950/60 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 pl-2">
                <div className="w-7 h-7 rounded-lg bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300">
                  <Check className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white leading-tight">
                    <span className="text-purple-300 tabular-nums font-black">{selectedQuizIds.length}</span> {selectedQuizIds.length === 1 ? "quiz seleccionado" : "quizzes seleccionados"}
                  </p>
                  <p className="text-[10px] text-white/50">Acciones por lote</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  onClick={() => {
                    setGeneralExamInitialIds([...selectedQuizIds]);
                    setGeneralExamOpen(true);
                  }}
                  size="sm"
                  className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold rounded-xl text-xs h-9 px-3.5 shadow-md shadow-emerald-900/30"
                >
                  <GraduationCap className="w-3.5 h-3.5 mr-1.5" />
                  Examen General ({selectedQuizIds.length})
                </Button>

                <Button
                  onClick={openMoveForSelected}
                  size="sm"
                  className="bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white font-bold rounded-xl text-xs h-9 px-3.5 shadow-md shadow-purple-900/30"
                >
                  <FolderInput className="w-3.5 h-3.5 mr-1.5" />
                  Mover a Clase...
                </Button>

                <Button
                  onClick={deleteSelectedQuizzes}
                  variant="ghost"
                  size="icon"
                  className="text-white/60 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl h-9 w-9"
                  title="Eliminar seleccionados"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>

                <button
                  onClick={clearSelection}
                  className="text-white/40 hover:text-white p-1 rounded-lg transition-colors ml-1"
                  title="Cancelar selección"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Move Quiz Dialog */}
      <MoveQuizDialog
        open={moveDialogOpen}
        onClose={() => { setMoveDialogOpen(false); setMovingQuizIds([]); }}
        quizIds={movingQuizIds}
        quizzes={quizzes}
        categories={categories}
        onSuccess={handleQuizzesMoved}
      />

      {/* Category Manager Modal */}
      <CategoryManagerDialog
        open={categoryManagerOpen}
        onClose={() => setCategoryManagerOpen(false)}
        categories={categories}
        onCategoriesChange={(newCats) => setCategories(newCats)}
        quizzes={quizzes}
      />

      {/* General Exam Dialog */}
      <GeneralExamDialog
        open={generalExamOpen}
        onClose={() => {
          setGeneralExamOpen(false);
          setGeneralExamInitialIds([]);
        }}
        quizzes={quizzes}
        categories={categories}
        history={history}
        initialSelectedQuizIds={generalExamInitialIds}
        onSuccess={() => {
          loadData();
          setSelectedQuizIds([]);
        }}
      />

      {/* Profile & AI Dialogs */}
      <ProfileDialog open={profileOpen} onClose={() => setProfileOpen(false)} />
      <AISettingsDialog open={aiSettingsOpen} onClose={() => setAiSettingsOpen(false)} />
    </div>
  );
}

// Sub-component: Polished Quiz Card
function QuizCard({ quiz, onStart, onDelete, onMove, isSelected, onToggleSelect, theme }) {
  const questionCount = quiz.questions?.length || 0;
  const isPublished = quiz.status === "published";
  const courseBadgeName = quiz.course_name || quiz.subject || "General";
  const hasModule = quiz.module_name && quiz.module_name !== "General" && quiz.module_name.trim() !== "";
  const hasTopic = quiz.topic_name && quiz.topic_name.trim() !== "";

  return (
    <div
      className={`bg-white/10 backdrop-blur-sm rounded-2xl border transition-all shadow-md group flex flex-col justify-between overflow-hidden relative ${
        isSelected ? "border-purple-400 bg-purple-500/10 ring-2 ring-purple-400/40" : "border-white/10 hover:border-white/25 hover:-translate-y-0.5 duration-150"
      }`}
    >
      <div className={`h-1.5 w-full ${theme ? theme.badge.split(" ")[0] : "bg-purple-500"}`} />
      
      <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
        <div className="space-y-2">
          {/* Tags bar & Selection Checkbox */}
          <div className="flex items-center justify-between gap-1 text-[11px]">
            <div className="flex items-center gap-1.5 truncate flex-wrap">
              {/* Checkbox button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSelect();
                }}
                className="text-white/40 hover:text-white transition-colors mr-0.5 focus:outline-none"
                title={isSelected ? "Deseleccionar" : "Seleccionar para mover"}
              >
                {isSelected ? (
                  <CheckSquare className="w-4 h-4 text-purple-400" />
                ) : (
                  <Square className="w-4 h-4 text-white/30 group-hover:text-white/60" />
                )}
              </button>

              <span className={`px-2 py-0.5 rounded-md font-bold truncate max-w-[120px] ${theme ? `${theme.bg} ${theme.text}` : "bg-white/10 text-white"}`}>
                {courseBadgeName}
              </span>

              {hasModule && (
                <span className="bg-black/30 text-white/70 px-1.5 py-0.5 rounded-md truncate max-w-[110px] border border-white/5 inline-flex items-center gap-1">
                  <Layers className="w-2.5 h-2.5 text-purple-400 shrink-0" />
                  {quiz.module_name}
                </span>
              )}

              {hasTopic && (
                <span className="bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 px-1.5 py-0.5 rounded-md truncate max-w-[130px] inline-flex items-center gap-1 font-medium">
                  <Hash className="w-2.5 h-2.5 shrink-0" />
                  {quiz.topic_name}
                </span>
              )}
            </div>

            <span className={`px-2 py-0.5 rounded-full font-bold uppercase shrink-0 text-[10px] ${
              isPublished ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"
            }`}>
              {isPublished ? "Listo" : "Borrador"}
            </span>
          </div>

          {/* Title */}
          <h4 className="text-white font-bold text-base leading-snug line-clamp-2 group-hover:text-purple-200 transition-colors">
            {quiz.title || "Quiz sin título"}
          </h4>

          {quiz.description && (
            <p className="text-white/50 text-xs line-clamp-2">{quiz.description}</p>
          )}
        </div>

        {/* Card Footer & Actions */}
        <div className="pt-3 border-t border-white/10 space-y-2">
          <div className="flex items-center justify-between text-xs text-white/50">
            <span className="font-bold text-white/80 tabular-nums">
              {questionCount} pregunta{questionCount === 1 ? "" : "s"}
            </span>
            {quiz.settings?.ai_difficulty && (
              <span className="capitalize text-[11px] text-purple-300 bg-purple-500/15 px-2 py-0.5 rounded-md">
                {quiz.settings.ai_difficulty}
              </span>
            )}
          </div>

          {/* Timestamps */}
          <div className="flex items-center justify-between text-[10px] text-white/40 border-t border-white/5 pt-1.5 font-medium">
            <span title={`Fecha de creación: ${formatDate(quiz.created_at || Number(quiz.id))}`}>
              Creado: {formatShortDate(quiz.created_at || Number(quiz.id))}
            </span>
            {quiz.updated_at && quiz.created_at && (quiz.updated_at - quiz.created_at > 60000) && (
              <span className="text-purple-300/80" title={`Última modificación: ${formatDate(quiz.updated_at)}`}>
                Editado: {formatShortDate(quiz.updated_at)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 pt-1">
            <Button
              className="flex-1 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-bold rounded-xl text-xs h-9 shadow-md shadow-emerald-900/30"
              onClick={() => onStart(quiz)}
              disabled={questionCount === 0}
            >
              <Play className="w-3.5 h-3.5 mr-1" /> Jugar
            </Button>

            <Link to={`/create-quiz/${quiz.id}`} className="flex-1">
              <Button variant="outline" className="w-full border-white/15 text-white/90 hover:bg-white/10 rounded-xl text-xs h-9 font-medium">
                <Edit2 className="w-3.5 h-3.5 mr-1" /> Editar
              </Button>
            </Link>

            <Button
              variant="outline"
              size="icon"
              className="border-white/15 text-purple-300 hover:bg-purple-500/15 hover:text-white rounded-xl w-9 h-9 shrink-0"
              onClick={() => onMove(quiz.id)}
              title="Mover a otra clase, módulo o tema"
            >
              <FolderInput className="w-3.5 h-3.5" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="text-white/40 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl w-9 h-9 shrink-0"
              onClick={() => onDelete(quiz.id)}
              title="Eliminar quiz"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}