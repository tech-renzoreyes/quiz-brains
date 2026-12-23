import React, { useState, useEffect, useMemo, useRef } from "react";
import { api } from "@/api/apiClient";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  GraduationCap,
  Sparkles,
  Layers,
  CheckSquare,
  Square,
  Search,
  Volume2,
  Play,
  Save,
  Loader2,
  ChevronRight,
  ChevronDown,
  Flame,
  Shuffle,
  CheckCircle2,
  X,
  Sliders,
  ListOrdered,
  Eye,
  Hash,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getTheme } from "@/components/quiz/CategoryManagerDialog";
import { MUSIC_TRACKS } from "@/lib/gameUtils";
import {
  analyzeQuestionHistory,
  generateExamQuestions,
  buildGeneralExamPayload,
} from "@/lib/examGenerator";

const PRESET_COUNTS = [10, 15, 20, 25, 30, 40, 50];

export default function GeneralExamDialog({
  open,
  onClose,
  quizzes = [],
  categories = [],
  history = [],
  initialSelectedQuizIds = [],
  onSuccess,
}) {
  const navigate = useNavigate();

  // Dialog Steps: 'selection' | 'config' | 'preview'
  const [currentStep, setCurrentStep] = useState("selection");

  // Selection State
  const [selectedQuizIds, setSelectedQuizIds] = useState([]);
  const [courseFilter, setCourseFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [collapsedCourses, setCollapsedCourses] = useState({});
  const [collapsedModules, setCollapsedModules] = useState({});

  // Exam Configuration State
  const [examTitle, setExamTitle] = useState("");
  const [targetClassId, setTargetClassId] = useState("");
  const [targetModuleName, setTargetModuleName] = useState("");
  const [targetCount, setTargetCount] = useState(20);
  const [useAllAvailable, setUseAllAvailable] = useState(false);
  const [strategy, setStrategy] = useState("smart_mistakes_hesitation");

  // Game Settings (aligned with standard quiz configuration)
  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [shuffleOptions, setShuffleOptions] = useState(true);
  const [timeLimitMode, setTimeLimitMode] = useState("original"); // 'original' | '15' | '20' | '30' | '60'
  const [showLeaderboard, setShowLeaderboard] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [backgroundMusic, setBackgroundMusic] = useState("none");
  const [musicVolume, setMusicVolume] = useState(70);

  // Submitting states
  const [saving, setSaving] = useState(false);
  const [previewingAudio, setPreviewingAudio] = useState(false);

  const previewAudioRef = useRef(null);
  const previewTimeoutRef = useRef(null);

  // Initialize selected quizzes when dialog opens
  useEffect(() => {
    if (open) {
      if (initialSelectedQuizIds && initialSelectedQuizIds.length > 0) {
        setSelectedQuizIds([...initialSelectedQuizIds]);
      } else {
        setSelectedQuizIds([]);
      }
      setCurrentStep("selection");
      setSearchQuery("");
      setCourseFilter("all");
      setStrategy("smart_mistakes_hesitation");
      setShuffleQuestions(true);
      setShuffleOptions(true);
    }
  }, [open, initialSelectedQuizIds]);

  // Audio lifecycle cleanup
  useEffect(() => {
    return () => {
      if (previewTimeoutRef.current) {
        clearTimeout(previewTimeoutRef.current);
      }
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
      }
    };
  }, []);

  const playMusicPreview = (musicId, vol) => {
    if (previewTimeoutRef.current) {
      clearTimeout(previewTimeoutRef.current);
    }
    if (!previewAudioRef.current) {
      previewAudioRef.current = new Audio();
    }
    if (musicId === "none" || !musicId) {
      previewAudioRef.current.pause();
      setPreviewingAudio(false);
      return;
    }
    const track = MUSIC_TRACKS.find((t) => t.id === musicId);
    if (!track || !track.url) return;

    previewAudioRef.current.src = track.url;
    previewAudioRef.current.volume = (vol || musicVolume) / 100;
    previewAudioRef.current
      .play()
      .then(() => {
        setPreviewingAudio(true);
        previewTimeoutRef.current = setTimeout(() => {
          if (previewAudioRef.current) {
            previewAudioRef.current.pause();
            setPreviewingAudio(false);
          }
        }, 5000);
      })
      .catch((e) => {
        console.log("Audio preview failed or blocked", e);
        setPreviewingAudio(false);
      });
  };

  // 1. Analyze historical game statistics
  const historyStatsMap = useMemo(() => {
    return analyzeQuestionHistory(history);
  }, [history]);

  // 2. Selected Quiz Objects
  const selectedQuizzes = useMemo(() => {
    return quizzes.filter((q) => selectedQuizIds.includes(q.id));
  }, [quizzes, selectedQuizIds]);

  // 3. Count total available questions across selected quizzes
  const totalQuestionsInSelected = useMemo(() => {
    return selectedQuizzes.reduce((sum, q) => sum + (q.questions?.length || 0), 0);
  }, [selectedQuizzes]);

  // Auto-suggest title and course when selections change
  useEffect(() => {
    if (selectedQuizzes.length > 0) {
      const firstQuiz = selectedQuizzes[0];
      const courseName = firstQuiz.course_name || firstQuiz.subject || "General";
      const courseId = firstQuiz.course_id || "";

      if (!targetClassId && courseId) {
        setTargetClassId(courseId);
      }

      const modules = Array.from(new Set(selectedQuizzes.map((q) => q.module_name).filter(Boolean)));
      let defaultTitle = `Examen General: ${courseName}`;
      if (modules.length === 1) {
        defaultTitle = `Examen General: ${courseName} - ${modules[0]}`;
        setTargetModuleName(modules[0]);
      } else if (modules.length > 1) {
        defaultTitle = `Examen General: ${courseName} (${modules.length} Módulos)`;
      }

      if (!examTitle || examTitle.startsWith("Examen General:")) {
        setExamTitle(defaultTitle);
      }
    }
  }, [selectedQuizzes]);

  // Hierarchical groupings for the Selection Tab
  const hierarchicalQuizzes = useMemo(() => {
    const map = {};

    categories.forEach((cat) => {
      map[cat.id] = {
        id: cat.id,
        name: cat.name,
        icon: cat.icon || "📚",
        color: cat.color || "purple",
        modules: {},
        unassigned: [],
        totalQuizzes: 0,
      };
      if (Array.isArray(cat.modules)) {
        cat.modules.forEach((mod) => {
          map[cat.id].modules[mod] = [];
        });
      }
    });

    const generalKey = "__general__";
    map[generalKey] = {
      id: generalKey,
      name: "General / Sin Clase",
      icon: "📁",
      color: "blue",
      modules: {},
      unassigned: [],
      totalQuizzes: 0,
    };

    quizzes.forEach((quiz) => {
      const qTitle = (quiz.title || "").toLowerCase();
      const qCourse = (quiz.course_name || quiz.subject || "").toLowerCase();
      const qModule = (quiz.module_name || "").toLowerCase();
      const qTopic = (quiz.topic_name || "").toLowerCase();
      const qry = searchQuery.toLowerCase().trim();

      if (qry && !qTitle.includes(qry) && !qCourse.includes(qry) && !qModule.includes(qry) && !qTopic.includes(qry)) {
        return;
      }

      let courseKey = generalKey;
      if (quiz.course_id && map[quiz.course_id]) {
        courseKey = quiz.course_id;
      } else if (quiz.course_name || quiz.subject) {
        const found = categories.find((c) => c.name.toLowerCase() === (quiz.course_name || quiz.subject).toLowerCase());
        if (found) courseKey = found.id;
      }

      const courseObj = map[courseKey];
      courseObj.totalQuizzes += 1;

      const modName = quiz.module_name && quiz.module_name !== "General" ? quiz.module_name.trim() : null;
      if (modName) {
        if (!courseObj.modules[modName]) {
          courseObj.modules[modName] = [];
        }
        courseObj.modules[modName].push(quiz);
      } else {
        courseObj.unassigned.push(quiz);
      }
    });

    return Object.values(map).filter((c) => {
      if (courseFilter !== "all" && c.id !== courseFilter) return false;
      return c.totalQuizzes > 0 || (searchQuery === "" && courseFilter === "all" && c.id !== generalKey);
    });
  }, [quizzes, categories, searchQuery, courseFilter]);

  // Selection Helpers
  const toggleQuiz = (id) => {
    setSelectedQuizIds((prev) =>
      prev.includes(id) ? prev.filter((qId) => qId !== id) : [...prev, id]
    );
  };

  const toggleModule = (moduleQuizzes) => {
    const modIds = moduleQuizzes.map((q) => q.id);
    const allSelected = modIds.every((id) => selectedQuizIds.includes(id));

    if (allSelected) {
      setSelectedQuizIds((prev) => prev.filter((id) => !modIds.includes(id)));
    } else {
      setSelectedQuizIds((prev) => Array.from(new Set([...prev, ...modIds])));
    }
  };

  const toggleCourse = (courseQuizzes) => {
    const courseIds = courseQuizzes.map((q) => q.id);
    const allSelected = courseIds.every((id) => selectedQuizIds.includes(id));

    if (allSelected) {
      setSelectedQuizIds((prev) => prev.filter((id) => !courseIds.includes(id)));
    } else {
      setSelectedQuizIds((prev) => Array.from(new Set([...prev, ...courseIds])));
    }
  };

  const selectAll = () => {
    setSelectedQuizIds(quizzes.map((q) => q.id));
  };

  const clearSelection = () => {
    setSelectedQuizIds([]);
  };

  // Run the core compilation algorithm for preview
  const generatedResult = useMemo(() => {
    if (selectedQuizzes.length === 0) {
      return { questions: [], breakdown: [], totalAvailable: 0 };
    }
    const countToUse = useAllAvailable ? totalQuestionsInSelected : targetCount;
    return generateExamQuestions({
      selectedQuizzes,
      targetCount: countToUse,
      strategy,
      historyStatsMap,
    });
  }, [selectedQuizzes, targetCount, useAllAvailable, totalQuestionsInSelected, strategy, historyStatsMap]);

  // Save or Launch Handler
  const handleSaveExam = async (shouldLaunchDirectly = false) => {
    if (generatedResult.questions.length === 0) {
      alert("No hay preguntas seleccionadas para el examen general.");
      return;
    }

    setSaving(true);
    try {
      const selectedCategory = categories.find((c) => c.id === targetClassId);
      const targetCourseName = selectedCategory?.name || (targetClassId === "__general__" ? "General" : "General");

      const payload = buildGeneralExamPayload({
        title: examTitle || "Examen General",
        description: `Examen integrador generado automáticamente a partir de ${selectedQuizzes.length} quizzes y ${generatedResult.questions.length} preguntas balanceadas.`,
        courseId: targetClassId === "__general__" ? "" : targetClassId,
        courseName: targetCourseName,
        moduleName: targetModuleName === "none" ? "" : targetModuleName,
        topicName: "Examen General",
        rawQuestions: generatedResult.questions,
        gameSettings: {
          default_time_limit: timeLimitMode === "original" ? 20 : Number(timeLimitMode),
          shuffle_questions: shuffleQuestions,
          shuffle_options: shuffleOptions,
          show_leaderboard: showLeaderboard,
          sound_enabled: soundEnabled,
          music_volume: musicVolume,
          background_music: backgroundMusic,
        },
        sourceQuizIds: selectedQuizIds,
      });

      const created = await api.entities.Quiz.create(payload);

      if (onSuccess) {
        onSuccess(created);
      }

      onClose();

      if (shouldLaunchDirectly) {
        navigate(`/create-quiz/${created.id}?launch=true`);
      } else {
        navigate(`/create-quiz/${created.id}`);
      }
    } catch (e) {
      console.error("Error creating general exam:", e);
      alert("Error al generar el examen general. Inténtalo nuevamente.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent 
        showCloseButton={false}
        onOpenAutoFocus={(e) => e.preventDefault()}
        className="bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950/95 border border-purple-500/30 text-white sm:max-w-5xl md:max-w-5xl lg:max-w-5xl max-w-5xl w-[95vw] sm:w-[92vw] md:w-[90vw] lg:w-[85vw] xl:w-[1100px] h-[88vh] max-h-[88vh] flex flex-col p-0 overflow-hidden shadow-2xl shadow-purple-950/90 rounded-3xl backdrop-blur-2xl"
      >
        {/* Header with Title and Stepper */}
        <DialogHeader className="px-6 py-5 border-b border-white/10 bg-slate-950/60 flex flex-row items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-400 p-0.5 shadow-xl shadow-purple-600/30 flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-purple-300" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <DialogTitle className="text-xl font-black text-white tracking-tight">
                  Generador de Examen General
                </DialogTitle>
                <span className="text-[11px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Sin IA (0 Tokens)
                </span>
              </div>
              <DialogDescription className="text-xs text-white/50 mt-0.5">
                Compila exámenes a partir de quizzes previos con cuota garantizada por tema y priorización de errores.
              </DialogDescription>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-white/40 hover:text-white rounded-xl p-2 hover:bg-white/10 transition-colors focus:outline-none"
          >
            <X className="w-5 h-5" />
          </button>
        </DialogHeader>

        {/* Stepper Pipeline Bar */}
        <div className="px-6 py-3 bg-slate-950/40 border-b border-white/5 flex items-center justify-between gap-4 shrink-0 flex-wrap">
          <div className="flex items-center gap-2">
            {/* Step 1 Tab */}
            <button
              onClick={() => setCurrentStep("selection")}
              className={`flex items-center gap-2.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                currentStep === "selection"
                  ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/30 ring-1 ring-purple-400/40"
                  : "text-white/60 hover:text-white hover:bg-white/5"
              }`}
            >
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                currentStep === "selection" ? "bg-white text-purple-900" : "bg-white/15 text-white"
              }`}>
                1
              </span>
              <span>Selección de Quizzes</span>
              {selectedQuizIds.length > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-extrabold tabular-nums">
                  {selectedQuizIds.length}
                </span>
              )}
            </button>

            <ChevronRight className="w-4 h-4 text-white/20" />

            {/* Step 2 Tab */}
            <button
              disabled={selectedQuizIds.length === 0}
              onClick={() => setCurrentStep("config")}
              className={`flex items-center gap-2.5 px-4 py-2 rounded-xl text-xs font-bold transition-all disabled:opacity-30 disabled:pointer-events-none ${
                currentStep === "config"
                  ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/30 ring-1 ring-purple-400/40"
                  : "text-white/60 hover:text-white hover:bg-white/5"
              }`}
            >
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                currentStep === "config" ? "bg-white text-purple-900" : "bg-white/15 text-white"
              }`}>
                2
              </span>
              <span>Reglas y Priorización</span>
            </button>

            <ChevronRight className="w-4 h-4 text-white/20" />

            {/* Step 3 Tab */}
            <button
              disabled={selectedQuizIds.length === 0}
              onClick={() => setCurrentStep("preview")}
              className={`flex items-center gap-2.5 px-4 py-2 rounded-xl text-xs font-bold transition-all disabled:opacity-30 disabled:pointer-events-none ${
                currentStep === "preview"
                  ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/30 ring-1 ring-purple-400/40"
                  : "text-white/60 hover:text-white hover:bg-white/5"
              }`}
            >
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                currentStep === "preview" ? "bg-white text-purple-900" : "bg-white/15 text-white"
              }`}>
                3
              </span>
              <span>Previsualización</span>
              {generatedResult.questions.length > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 text-[10px] font-extrabold tabular-nums border border-emerald-400/30">
                  {generatedResult.questions.length} preg.
                </span>
              )}
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <div className="bg-white/5 border border-white/10 px-3 py-1 rounded-xl text-white/60 flex items-center gap-2">
              <span>Pool total disponible:</span>
              <span className="text-purple-300 font-extrabold tabular-nums">{totalQuestionsInSelected} preguntas</span>
            </div>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {/* ======================================================== */}
          {/* STEP 1: SELECTION OF QUIZZES AND MODULES */}
          {/* ======================================================== */}
          {currentStep === "selection" && (
            <div className="space-y-6">
              {/* Search & Actions Bar */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3.5 backdrop-blur-sm">
                <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
                  <div className="relative w-full sm:max-w-md">
                    <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar por tema, clase o título..."
                      className="bg-black/30 border-white/15 text-white pl-10 pr-9 h-10 rounded-xl text-xs placeholder:text-white/30 focus-visible:ring-purple-400"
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

                  <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={selectedQuizIds.length === quizzes.length ? clearSelection : selectAll}
                      className="border-white/15 text-white/80 hover:bg-white/10 rounded-xl text-xs h-10 px-3.5 gap-2"
                    >
                      {selectedQuizIds.length === quizzes.length ? (
                        <>
                          <CheckSquare className="w-4 h-4 text-purple-400" />
                          <span>Deseleccionar Todos</span>
                        </>
                      ) : (
                        <>
                          <Square className="w-4 h-4 text-white/40" />
                          <span>Seleccionar Todos ({quizzes.length})</span>
                        </>
                      )}
                    </Button>

                    {selectedQuizIds.length > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={clearSelection}
                        className="text-rose-400 hover:bg-rose-500/10 rounded-xl text-xs h-10 px-3"
                      >
                        Limpiar ({selectedQuizIds.length})
                      </Button>
                    )}
                  </div>
                </div>

                {/* Course Filter Pills */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar pt-1 border-t border-white/5">
                  <span className="text-white/40 text-[11px] font-bold uppercase mr-1 shrink-0">Filtrar por Clase:</span>
                  <button
                    onClick={() => setCourseFilter("all")}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all shrink-0 ${
                      courseFilter === "all"
                        ? "bg-purple-600 text-white shadow-md"
                        : "bg-white/10 text-white/70 hover:bg-white/15 hover:text-white"
                    }`}
                  >
                    Todas ({quizzes.length})
                  </button>

                  {categories.map((cat) => {
                    const catQuizzes = quizzes.filter(
                      (q) => q.course_id === cat.id || (!q.course_id && q.subject === cat.name)
                    );
                    const isSelected = courseFilter === cat.id;
                    const theme = getTheme(cat.color);

                    return (
                      <button
                        key={cat.id}
                        onClick={() => setCourseFilter(isSelected ? "all" : cat.id)}
                        className={`flex items-center gap-2 px-3 py-1 rounded-lg text-xs font-bold transition-all shrink-0 border ${
                          isSelected
                            ? `${theme.badge} border-transparent shadow-md ring-2 ring-white/30`
                            : `${theme.bg} ${theme.border} ${theme.text} hover:opacity-90`
                        }`}
                      >
                        <span>{cat.icon || "📚"}</span>
                        <span>{cat.name}</span>
                        <span className="text-[10px] opacity-80 tabular-nums">({catQuizzes.length})</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Hierarchical Quizzes List */}
              <div className="space-y-4">
                {hierarchicalQuizzes.map((course) => {
                  const theme = getTheme(course.color);
                  const isCourseCollapsed = !!collapsedCourses[course.id];
                  const moduleKeys = Object.keys(course.modules);

                  const allCourseQuizzes = [
                    ...Object.values(course.modules).flat(),
                    ...course.unassigned,
                  ];

                  const isCourseAllSelected =
                    allCourseQuizzes.length > 0 &&
                    allCourseQuizzes.every((q) => selectedQuizIds.includes(q.id));
                  const isCoursePartiallySelected =
                    allCourseQuizzes.some((q) => selectedQuizIds.includes(q.id)) && !isCourseAllSelected;

                  return (
                    <div
                      key={course.id}
                      className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden backdrop-blur-sm shadow-md"
                    >
                      {/* Course Header Bar */}
                      <div className={`p-4 flex items-center justify-between border-b border-white/5 ${theme.bg}`}>
                        <div className="flex items-center gap-3.5 min-w-0">
                          <button
                            type="button"
                            onClick={() => toggleCourse(allCourseQuizzes)}
                            className="text-white/60 hover:text-white transition-colors focus:outline-none"
                            title={isCourseAllSelected ? "Deseleccionar todo el curso" : "Seleccionar todo el curso"}
                          >
                            {isCourseAllSelected ? (
                              <CheckSquare className="w-5 h-5 text-purple-400" />
                            ) : isCoursePartiallySelected ? (
                              <div className="w-5 h-5 rounded-md bg-purple-500/40 flex items-center justify-center text-white text-xs font-black">
                                -
                              </div>
                            ) : (
                              <Square className="w-5 h-5 text-white/40" />
                            )}
                          </button>

                          <span className="text-2xl shrink-0">{course.icon}</span>

                          <div className="min-w-0">
                            <h4 className="text-base font-bold text-white truncate flex items-center gap-2.5">
                              {course.name}
                              <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/10 text-white/90 font-bold tabular-nums">
                                {allCourseQuizzes.length} quiz{allCourseQuizzes.length === 1 ? "" : "zes"}
                              </span>
                            </h4>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => toggleCourse(allCourseQuizzes)}
                            className="text-xs text-white/80 hover:text-white h-8 px-3 rounded-lg"
                          >
                            {isCourseAllSelected ? "Deseleccionar curso" : "Seleccionar todo el curso"}
                          </Button>

                          <button
                            type="button"
                            onClick={() =>
                              setCollapsedCourses((prev) => ({ ...prev, [course.id]: !prev[course.id] }))
                            }
                            className="text-white/40 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                          >
                            {isCourseCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                          </button>
                        </div>
                      </div>

                      {/* Course Modules & Quizzes */}
                      <AnimatePresence initial={false}>
                        {!isCourseCollapsed && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{
                              height: "auto",
                              opacity: 1,
                              transition: { height: { duration: 0.25, ease: [0.23, 1, 0.32, 1] }, opacity: { duration: 0.18 } },
                            }}
                            exit={{
                              height: 0,
                              opacity: 0,
                              transition: { height: { duration: 0.2, ease: [0.23, 1, 0.32, 1] } },
                            }}
                            className="overflow-hidden"
                          >
                            <div className="p-4 space-y-4">
                              {moduleKeys.map((modName) => {
                                const modQuizzes = course.modules[modName] || [];
                                const modKey = `${course.id}_${modName}`;
                                const isModCollapsed = !!collapsedModules[modKey];

                                const isModAllSelected =
                                  modQuizzes.length > 0 &&
                                  modQuizzes.every((q) => selectedQuizIds.includes(q.id));
                                const isModPartial =
                                  modQuizzes.some((q) => selectedQuizIds.includes(q.id)) && !isModAllSelected;

                                return (
                                  <div
                                    key={modName}
                                    className="bg-black/30 rounded-2xl border border-white/10 overflow-hidden space-y-0"
                                  >
                                    {/* Module Header Bar */}
                                    <div className="px-4 py-3 flex items-center justify-between border-b border-white/5 bg-white/[0.02]">
                                      <div className="flex items-center gap-3 min-w-0">
                                        <button
                                          type="button"
                                          onClick={() => toggleModule(modQuizzes)}
                                          className="text-white/60 hover:text-white transition-colors focus:outline-none"
                                        >
                                          {isModAllSelected ? (
                                            <CheckSquare className="w-4 h-4 text-purple-400" />
                                          ) : isModPartial ? (
                                            <div className="w-4 h-4 rounded bg-purple-500/40 flex items-center justify-center text-white text-[10px] font-black">
                                              -
                                            </div>
                                          ) : (
                                            <Square className="w-4 h-4 text-white/40" />
                                          )}
                                        </button>

                                        <div className="w-7 h-7 rounded-lg bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300 shrink-0">
                                          <Layers className="w-3.5 h-3.5" />
                                        </div>

                                        <span className="text-sm font-bold text-white truncate">{modName}</span>
                                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/10 text-white/70 font-semibold tabular-nums">
                                          {modQuizzes.length} quiz{modQuizzes.length === 1 ? "" : "zes"}
                                        </span>
                                      </div>

                                      <div className="flex items-center gap-2">
                                        <Button
                                          type="button"
                                          size="sm"
                                          variant="ghost"
                                          onClick={() => toggleModule(modQuizzes)}
                                          className="text-xs text-purple-300 hover:text-purple-200 hover:bg-purple-500/10 h-7 px-2.5 font-bold rounded-lg"
                                        >
                                          {isModAllSelected ? "Deseleccionar módulo" : "⚡ Seleccionar módulo"}
                                        </Button>

                                        <button
                                          type="button"
                                          onClick={() =>
                                            setCollapsedModules((prev) => ({ ...prev, [modKey]: !prev[modKey] }))
                                          }
                                          className="text-white/40 hover:text-white p-1 rounded-md"
                                        >
                                          {isModCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                        </button>
                                      </div>
                                    </div>

                                    {/* Quizzes Grid in Module */}
                                    <AnimatePresence initial={false}>
                                      {!isModCollapsed && (
                                        <motion.div
                                          initial={{ height: 0, opacity: 0 }}
                                          animate={{
                                            height: "auto",
                                            opacity: 1,
                                            transition: { height: { duration: 0.22, ease: [0.23, 1, 0.32, 1] } },
                                          }}
                                          exit={{
                                            height: 0,
                                            opacity: 0,
                                            transition: { height: { duration: 0.18 } },
                                          }}
                                          className="overflow-hidden p-3.5"
                                        >
                                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                            {modQuizzes.map((q) => {
                                              const isQSelected = selectedQuizIds.includes(q.id);
                                              const qCount = q.questions?.length || 0;

                                              return (
                                                <div
                                                  key={q.id}
                                                  onClick={() => toggleQuiz(q.id)}
                                                  className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2.5 select-none ${
                                                    isQSelected
                                                      ? "bg-purple-600/20 border-purple-500/60 ring-2 ring-purple-400/40 shadow-md"
                                                      : "bg-white/[0.03] border-white/10 hover:bg-white/[0.07] hover:border-white/20"
                                                  }`}
                                                >
                                                  <div className="flex items-start gap-2.5 min-w-0">
                                                    <div className="mt-0.5 shrink-0">
                                                      {isQSelected ? (
                                                        <CheckSquare className="w-4 h-4 text-purple-400" />
                                                      ) : (
                                                        <Square className="w-4 h-4 text-white/30" />
                                                      )}
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                      <p className="text-xs font-bold text-white leading-snug line-clamp-2">
                                                        {q.title || "Quiz sin título"}
                                                      </p>
                                                      {q.topic_name && (
                                                        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300 font-medium bg-emerald-500/10 px-1.5 py-0.2 rounded mt-1">
                                                          <Hash className="w-2.5 h-2.5" /> {q.topic_name}
                                                        </span>
                                                      )}
                                                    </div>
                                                  </div>

                                                  <div className="flex items-center justify-between text-[11px] text-white/50 border-t border-white/5 pt-2">
                                                    <span className="font-semibold text-white/80 tabular-nums">{qCount} preguntas</span>
                                                    <span className="capitalize text-[10px] bg-white/10 px-2 py-0.5 rounded text-white/70">
                                                      {q.settings?.ai_difficulty || "Medio"}
                                                    </span>
                                                  </div>
                                                </div>
                                              );
                                            })}
                                          </div>
                                        </motion.div>
                                      )}
                                    </AnimatePresence>
                                  </div>
                                );
                              })}

                              {/* Unassigned quizzes in course */}
                              {course.unassigned.length > 0 && (
                                <div className="p-3.5 bg-black/20 rounded-2xl border border-white/10 space-y-3">
                                  <div className="flex items-center justify-between text-xs text-white/70 font-bold px-1">
                                    <span>Quizzes sin módulo específico</span>
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => toggleModule(course.unassigned)}
                                      className="text-xs text-purple-300 hover:text-purple-200 h-6 px-2 font-bold"
                                    >
                                      {course.unassigned.every((q) => selectedQuizIds.includes(q.id))
                                        ? "Deseleccionar"
                                        : "⚡ Seleccionar todos"}
                                    </Button>
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {course.unassigned.map((q) => {
                                      const isQSelected = selectedQuizIds.includes(q.id);
                                      const qCount = q.questions?.length || 0;

                                      return (
                                        <div
                                          key={q.id}
                                          onClick={() => toggleQuiz(q.id)}
                                          className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2.5 select-none ${
                                            isQSelected
                                              ? "bg-purple-600/20 border-purple-500/60 ring-2 ring-purple-400/40 shadow-md"
                                              : "bg-white/[0.03] border-white/10 hover:bg-white/[0.07] hover:border-white/20"
                                          }`}
                                        >
                                          <div className="flex items-start gap-2.5 min-w-0">
                                            <div className="mt-0.5 shrink-0">
                                              {isQSelected ? (
                                                <CheckSquare className="w-4 h-4 text-purple-400" />
                                              ) : (
                                                <Square className="w-4 h-4 text-white/30" />
                                              )}
                                            </div>

                                            <div className="min-w-0 flex-1">
                                              <p className="text-xs font-bold text-white leading-snug line-clamp-2">
                                                {q.title || "Quiz sin título"}
                                              </p>
                                            </div>
                                          </div>

                                          <div className="flex items-center justify-between text-[11px] text-white/50 border-t border-white/5 pt-2">
                                            <span className="font-semibold text-white/80 tabular-nums">{qCount} preguntas</span>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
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
            </div>
          )}

          {/* ======================================================== */}
          {/* STEP 2: RULES AND CONFIGURATION */}
          {/* ======================================================== */}
          {currentStep === "config" && (
            <div className="space-y-6">
              {/* Exam Identification */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4 backdrop-blur-sm">
                <h4 className="text-xs font-bold text-white/60 uppercase tracking-wider flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-purple-400" /> Datos Principales del Examen
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-white/80">Título del Examen:</label>
                    <Input
                      value={examTitle}
                      onChange={(e) => setExamTitle(e.target.value)}
                      placeholder="Ej: Examen Parcial / Repaso General"
                      className="bg-black/30 border-white/15 text-white h-11 rounded-xl text-sm placeholder:text-white/30 focus-visible:ring-purple-400"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-white/80">Asignar a Clase / Curso:</label>
                    <Select value={targetClassId || "__general__"} onValueChange={setTargetClassId}>
                      <SelectTrigger className="bg-black/30 border-white/15 text-white h-11 text-sm rounded-xl">
                        <SelectValue placeholder="Selecciona una clase" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-900 border-white/15 text-white">
                        <SelectItem value="__general__">📁 General / Sin Curso</SelectItem>
                        {categories.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.icon || "📚"} {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Target Question Count */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4 backdrop-blur-sm">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-white/60 uppercase tracking-wider flex items-center gap-2">
                    <ListOrdered className="w-4 h-4 text-purple-400" /> Cantidad de Preguntas a Compilar
                  </h4>
                  <span className="text-xs text-purple-300 font-bold tabular-nums">
                    Pool total: {totalQuestionsInSelected} preguntas en {selectedQuizIds.length} quizzes
                  </span>
                </div>

                <div className="flex items-center gap-2.5 flex-wrap">
                  {PRESET_COUNTS.map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      disabled={cnt > totalQuestionsInSelected && totalQuestionsInSelected > 0}
                      onClick={() => {
                        setTargetCount(cnt);
                        setUseAllAvailable(false);
                      }}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all disabled:opacity-30 ${
                        !useAllAvailable && targetCount === cnt
                          ? "bg-purple-600 text-white shadow-lg shadow-purple-600/30 ring-2 ring-purple-400/50 scale-105"
                          : "bg-white/10 text-white/70 hover:bg-white/15 hover:text-white"
                      }`}
                    >
                      {cnt} preguntas
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => {
                      setUseAllAvailable(true);
                      setTargetCount(totalQuestionsInSelected);
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      useAllAvailable
                        ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 ring-2 ring-emerald-400/50 scale-105"
                        : "bg-white/10 text-white/70 hover:bg-white/15 hover:text-white"
                    }`}
                  >
                    ⚡ Todas ({totalQuestionsInSelected})
                  </button>
                </div>

                {!useAllAvailable && (
                  <div className="flex items-center gap-3 pt-2">
                    <span className="text-xs text-white/60">Cantidad personalizada:</span>
                    <Input
                      type="number"
                      min={1}
                      max={totalQuestionsInSelected || 100}
                      value={targetCount}
                      onChange={(e) => setTargetCount(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-28 bg-black/30 border-white/15 text-white h-9 text-xs rounded-xl"
                    />
                  </div>
                )}
              </div>

              {/* Strategy Selection Cards */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4 backdrop-blur-sm">
                <h4 className="text-xs font-bold text-white/60 uppercase tracking-wider flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-400" /> Criterio de Priorización
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Strategy 1: Smart Mistakes */}
                  <div
                    onClick={() => setStrategy("smart_mistakes_hesitation")}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 select-none ${
                      strategy === "smart_mistakes_hesitation"
                        ? "bg-gradient-to-br from-amber-500/20 to-purple-500/20 border-amber-400/70 ring-2 ring-amber-400/30 shadow-lg"
                        : "bg-white/[0.02] border-white/10 hover:bg-white/[0.06]"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-2xl">🎯</span>
                        {strategy === "smart_mistakes_hesitation" && (
                          <span className="text-[10px] bg-amber-400/20 text-amber-300 font-bold px-2 py-0.5 rounded-full border border-amber-400/30">
                            Recomendado
                          </span>
                        )}
                      </div>
                      <h5 className="text-sm font-bold text-white">Repaso Inteligente</h5>
                      <p className="text-xs text-white/60 leading-relaxed">
                        Prioriza las preguntas que los alumnos fallaron más y demoraron más en contestar en partidas previas.
                      </p>
                    </div>
                  </div>

                  {/* Strategy 2: Balanced */}
                  <div
                    onClick={() => setStrategy("balanced")}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 select-none ${
                      strategy === "balanced"
                        ? "bg-purple-600/20 border-purple-400/70 ring-2 ring-purple-400/30 shadow-lg"
                        : "bg-white/[0.02] border-white/10 hover:bg-white/[0.06]"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-2xl">⚖️</span>
                      </div>
                      <h5 className="text-sm font-bold text-white">Equitativo & Balanceado</h5>
                      <p className="text-xs text-white/60 leading-relaxed">
                        Distribuye el mismo número de preguntas por cada tema y módulo seleccionado de manera homogénea.
                      </p>
                    </div>
                  </div>

                  {/* Strategy 3: Random */}
                  <div
                    onClick={() => setStrategy("random")}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 select-none ${
                      strategy === "random"
                        ? "bg-purple-600/20 border-purple-400/70 ring-2 ring-purple-400/30 shadow-lg"
                        : "bg-white/[0.02] border-white/10 hover:bg-white/[0.06]"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-2xl">🎲</span>
                      </div>
                      <h5 className="text-sm font-bold text-white">Aleatorio Puro</h5>
                      <p className="text-xs text-white/60 leading-relaxed">
                        Baraja preguntas aleatoriamente preservando la cuota mínima de representación de cada quiz.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Game Settings */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4 backdrop-blur-sm">
                <h4 className="text-xs font-bold text-white/60 uppercase tracking-wider flex items-center gap-2">
                  <Shuffle className="w-4 h-4 text-purple-400" /> Dinámica de Partida y Tiempo
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Shuffle Questions */}
                  <div className="flex items-center justify-between p-3.5 bg-black/25 rounded-xl border border-white/5">
                    <div>
                      <p className="text-xs font-bold text-white">Barajar Preguntas</p>
                      <p className="text-[11px] text-white/50">Orden aleatorio para los jugadores</p>
                    </div>
                    <Switch checked={shuffleQuestions} onCheckedChange={setShuffleQuestions} />
                  </div>

                  {/* Shuffle Options */}
                  <div className="flex items-center justify-between p-3.5 bg-black/25 rounded-xl border border-white/5">
                    <div>
                      <p className="text-xs font-bold text-white">Barajar Opciones</p>
                      <p className="text-[11px] text-white/50">Cambia de orden las respuestas</p>
                    </div>
                    <Switch checked={shuffleOptions} onCheckedChange={setShuffleOptions} />
                  </div>

                  {/* Time limit per question */}
                  <div className="p-3.5 bg-black/25 rounded-xl border border-white/5 space-y-2 md:col-span-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-white">Tiempo Límite por Pregunta</p>
                      <span className="text-xs text-purple-300 font-bold">
                        {timeLimitMode === "original" ? "Conservar original de cada pregunta" : `${timeLimitMode} segundos`}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {["original", "15", "20", "30", "45", "60"].map((tMode) => (
                        <button
                          key={tMode}
                          type="button"
                          onClick={() => setTimeLimitMode(tMode)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                            timeLimitMode === tMode
                              ? "bg-purple-600 text-white shadow-md"
                              : "bg-white/10 text-white/70 hover:bg-white/15"
                          }`}
                        >
                          {tMode === "original" ? "Original" : `${tMode}s`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Show Leaderboard */}
                  <div className="flex items-center justify-between p-3.5 bg-black/25 rounded-xl border border-white/5">
                    <div>
                      <p className="text-xs font-bold text-white">Tabla de Posiciones</p>
                      <p className="text-[11px] text-white/50">Mostrar podio entre preguntas</p>
                    </div>
                    <Switch checked={showLeaderboard} onCheckedChange={setShowLeaderboard} />
                  </div>

                  {/* Music Track */}
                  <div className="p-3.5 bg-black/25 rounded-xl border border-white/5 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-white">Música de Fondo</p>
                      <button
                        type="button"
                        onClick={() => playMusicPreview(backgroundMusic, musicVolume)}
                        className="text-[11px] text-purple-300 hover:text-purple-200 flex items-center gap-1 font-bold"
                      >
                        {previewingAudio ? <Volume2 className="w-3.5 h-3.5 text-emerald-400 animate-pulse" /> : <Play className="w-3.5 h-3.5" />}
                        {previewingAudio ? "Reproduciendo..." : "Probar pista"}
                      </button>
                    </div>

                    <Select
                      value={backgroundMusic}
                      onValueChange={(val) => {
                        setBackgroundMusic(val);
                        playMusicPreview(val, musicVolume);
                      }}
                    >
                      <SelectTrigger className="bg-black/30 border-white/15 text-white h-9 text-xs rounded-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-900 border-white/15 text-white">
                        {MUSIC_TRACKS.map((t) => (
                          <SelectItem key={t.id} value={t.id}>
                            {t.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* STEP 3: PREVIEW & DISTRIBUTION BREAKDOWN */}
          {/* ======================================================== */}
          {currentStep === "preview" && (
            <div className="space-y-5">
              {/* Summary Banner */}
              <div className="bg-gradient-to-r from-purple-900/50 via-indigo-900/40 to-slate-900/50 border border-purple-500/30 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <h4 className="text-base font-black text-white">{examTitle || "Examen General"}</h4>
                    <span className="text-xs px-3 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold tabular-nums">
                      {generatedResult.questions.length} preguntas seleccionadas
                    </span>
                  </div>
                  <p className="text-xs text-white/50">
                    Compilado de {generatedResult.breakdown.length} quizzes seleccionados con cuota mínima garantizada por tema.
                  </p>
                </div>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setCurrentStep("config")}
                  className="border-white/15 text-white/80 hover:bg-white/10 text-xs h-9 rounded-xl self-start sm:self-auto"
                >
                  Modificar Parámetros
                </Button>
              </div>

              {/* Quota Breakdown Badges */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2.5">
                <span className="text-white/40 text-[11px] font-bold uppercase tracking-wider">Desglose de Cuota por Quiz:</span>
                <div className="flex items-center gap-2 flex-wrap">
                  {generatedResult.breakdown.map((item) => (
                    <span
                      key={item.quizId}
                      className="bg-black/40 border border-white/10 px-3 py-1.5 rounded-xl text-xs flex items-center gap-2"
                    >
                      <span className="text-white/80 font-medium truncate max-w-[180px]">{item.quizTitle}</span>
                      <span className="text-purple-300 font-bold tabular-nums bg-purple-500/15 px-2 py-0.5 rounded-md">
                        {item.selectedCount} / {item.totalAvailable}
                      </span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Questions List Preview */}
              <div className="space-y-3.5 max-h-[460px] overflow-y-auto pr-1.5 custom-scrollbar">
                {generatedResult.questions.map((q, idx) => {
                  const hasErr = q.hasHistory && q.errorRate > 0;
                  const errPct = Math.round((q.errorRate || 0) * 100);
                  const delaySec = q.avgTimeTaken ? q.avgTimeTaken.toFixed(1) : null;

                  return (
                    <div
                      key={q.id || idx}
                      className="bg-black/35 border border-white/10 rounded-2xl p-4 space-y-3 hover:border-purple-500/40 transition-colors shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <span className="text-purple-400 font-black text-sm shrink-0 mt-0.5">
                            #{idx + 1}
                          </span>
                          <div className="space-y-1">
                            <p className="text-sm font-bold text-white leading-snug">{q.question}</p>
                            <div className="flex items-center gap-2 text-[11px] text-white/50 flex-wrap pt-0.5">
                              <span className="bg-white/10 px-2 py-0.5 rounded-md text-white/80 font-medium">
                                {q.originalQuizTitle}
                              </span>
                              {q.moduleName && (
                                <span className="text-purple-300 font-medium">📦 {q.moduleName}</span>
                              )}
                              {q.topicName && (
                                <span className="text-emerald-300 font-medium">#{q.topicName}</span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Badges */}
                        <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                          {hasErr && errPct >= 20 && (
                            <span className="text-[11px] bg-rose-500/20 text-rose-300 border border-rose-500/30 px-2 py-0.5 rounded-lg font-bold flex items-center gap-1">
                              ⚠️ {errPct}% fallos
                            </span>
                          )}

                          {delaySec && Number(delaySec) > 8 && (
                            <span className="text-[11px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-lg font-bold flex items-center gap-1">
                              ⏱️ {delaySec}s demora
                            </span>
                          )}

                          <span className="text-[11px] bg-white/10 text-white/70 px-2 py-0.5 rounded-lg font-semibold">
                            {timeLimitMode === "original" ? `${q.time_limit || 20}s` : `${timeLimitMode}s`}
                          </span>
                        </div>
                      </div>

                      {/* Options Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-white/5">
                        {q.options?.map((opt, oIdx) => (
                          <div
                            key={oIdx}
                            className={`text-xs px-3 py-2 rounded-xl flex items-center justify-between ${
                              opt.is_correct
                                ? "bg-emerald-500/20 text-emerald-200 border border-emerald-500/30 font-semibold"
                                : "bg-white/[0.02] text-white/60 border border-white/5"
                            }`}
                          >
                            <span className="truncate">{opt.text}</span>
                            {opt.is_correct && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 ml-1.5" />}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="px-6 py-4 border-t border-white/10 bg-slate-950/95 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
          <div className="text-xs text-white/50">
            {selectedQuizIds.length === 0 ? (
              <span className="text-rose-400 font-medium">Selecciona al menos 1 quiz para continuar</span>
            ) : (
              <span>
                <strong className="text-white">{selectedQuizIds.length}</strong> quizzes seleccionados (
                <strong className="text-purple-300 font-bold">{generatedResult.questions.length}</strong> preguntas compiladas)
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            {currentStep === "selection" ? (
              <>
                <Button variant="ghost" size="sm" onClick={onClose} className="text-white/60 hover:text-white text-xs h-10 px-4 rounded-xl">
                  Cancelar
                </Button>
                <Button
                  disabled={selectedQuizIds.length === 0}
                  onClick={() => setCurrentStep("config")}
                  className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold rounded-xl text-xs h-10 px-5 shadow-lg shadow-purple-600/30"
                >
                  Siguiente: Configurar Reglas <ChevronRight className="w-4 h-4 ml-1.5" />
                </Button>
              </>
            ) : currentStep === "config" ? (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentStep("selection")}
                  className="border-white/15 text-white text-xs h-10 px-4 rounded-xl"
                >
                  Atrás
                </Button>
                <Button
                  onClick={() => setCurrentStep("preview")}
                  className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold rounded-xl text-xs h-10 px-5 shadow-lg shadow-purple-600/30"
                >
                  <Eye className="w-4 h-4 mr-1.5" /> Previsualizar Preguntas <ChevronRight className="w-4 h-4 ml-1.5" />
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentStep("config")}
                  className="border-white/15 text-white text-xs h-10 px-4 rounded-xl"
                >
                  Atrás
                </Button>

                <Button
                  disabled={saving || generatedResult.questions.length === 0}
                  onClick={() => handleSaveExam(false)}
                  variant="outline"
                  className="border-purple-500/40 text-purple-200 hover:bg-purple-500/15 font-bold rounded-xl text-xs h-10 px-4"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : <Save className="w-4 h-4 mr-1.5" />}
                  Guardar en Librería
                </Button>

                <Button
                  disabled={saving || generatedResult.questions.length === 0}
                  onClick={() => handleSaveExam(true)}
                  className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-bold rounded-xl text-xs h-10 px-5 shadow-lg shadow-emerald-900/30"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : <Play className="w-4 h-4 mr-1.5" />}
                  Guardar y Jugar en Vivo
                </Button>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
