import React, { useState, useEffect, useRef } from "react";
import { api } from "@/api/apiClient";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Plus, Save, Play, Loader2, Settings, Zap, Bot, BookOpen, Layers, Hash } from "lucide-react";
import QuestionEditor from "@/components/quiz/QuestionEditor";
import ImportPanel from "@/components/quiz/ImportPanel";
import CategoryManagerDialog from "@/components/quiz/CategoryManagerDialog";
import { generateGamePin, MUSIC_TRACKS } from "@/lib/gameUtils";
import AISettingsDialog from "@/components/settings/AISettingsDialog";

function createEmptyQuestion() {
  return {
    id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
    question: "",
    options: [
      { text: "", is_correct: true },
      { text: "", is_correct: false },
      { text: "", is_correct: false },
      { text: "", is_correct: false },
    ],
    time_limit: 20,
    points: 1000,
  };
}

export default function CreateQuiz() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [title, setTitle] = useState("");
  const [courseId, setCourseId] = useState("");
  const [courseName, setCourseName] = useState("");
  const [moduleName, setModuleName] = useState("");
  const [topicName, setTopicName] = useState("");
  const [description, setDescription] = useState("");
  const [createdAt, setCreatedAt] = useState(null);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [questions, setQuestions] = useState([createEmptyQuestion()]);
  const [categories, setCategories] = useState([]);
  const [categoryManagerOpen, setCategoryManagerOpen] = useState(false);
  const [quickNewModule, setQuickNewModule] = useState(false);
  const [newModuleInput, setNewModuleInput] = useState("");

  const [settings, setSettings] = useState({
    default_time_limit: 20,
    shuffle_questions: false,
    shuffle_options: false,
    show_leaderboard: true,
    sound_enabled: true,
    music_volume: 70,
    background_music: 'none',
    manual_progression: true,
  });
  const [saving, setSaving] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [loading, setLoading] = useState(!!id);
  const [aiSettingsOpen, setAiSettingsOpen] = useState(false);
  
  const previewAudioRef = useRef(null);
  const previewTimeoutRef = useRef(null);

  const playMusicPreview = (musicId, vol) => {
    if (musicId === 'none' || !musicId) {
      if (previewAudioRef.current) previewAudioRef.current.pause();
      return;
    }
    const track = MUSIC_TRACKS.find(t => t.id === musicId);
    if (!track || !track.url) return;
    
    if (previewAudioRef.current) {
      if (previewAudioRef.current.src !== track.url) {
        previewAudioRef.current.src = track.url;
      }
      previewAudioRef.current.volume = vol / 100;
      previewAudioRef.current.play().catch(e => console.log("Preview blocked", e));
      
      clearTimeout(previewTimeoutRef.current);
      previewTimeoutRef.current = setTimeout(() => {
        if (previewAudioRef.current) {
          previewAudioRef.current.pause();
        }
      }, 4000); // play for 4 seconds
    }
  };

  useEffect(() => {
    loadCategories();
    if (id) loadQuiz();
  }, [id]);

  const loadCategories = async () => {
    try {
      const cats = await api.entities.Category.list();
      setCategories(cats || []);
    } catch (e) {
      console.error("Error loading categories:", e);
    }
  };

  useEffect(() => {
    if (searchParams.get("launch") === "true" && id && !loading) {
      handleLaunchGame();
    }
  }, [loading, searchParams, id]);

  const formatDate = (ms) => {
    if (!ms) return "";
    return new Date(ms).toLocaleString('es-PE', { 
      timeZone: 'America/Lima', 
      dateStyle: 'medium', 
      timeStyle: 'short' 
    });
  };

  const loadQuiz = async () => {
    try {
      const quiz = await api.entities.Quiz.get(id);
      setTitle(quiz.title || "");
      setCourseId(quiz.course_id || "");
      setCourseName(quiz.course_name || quiz.subject || "");
      setModuleName(quiz.module_name || "");
      setTopicName(quiz.topic_name || "");
      setDescription(quiz.description || "");
      setCreatedAt(quiz.created_at || (Number(quiz.id) > 1000000000 ? Number(quiz.id) : null));
      setUpdatedAt(quiz.updated_at || null);
      setQuestions(quiz.questions?.length ? quiz.questions : [createEmptyQuestion()]);
      if (quiz.settings) setSettings({ ...settings, ...quiz.settings });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (status = "draft") => {
    setSaving(true);
    try {
      const data = { 
        title, 
        description, 
        subject: courseName || "General",
        course_id: courseId,
        course_name: courseName || "General",
        module_name: moduleName === "none" ? "" : (moduleName || ""),
        topic_name: topicName || "",
        questions, 
        settings, 
        status 
      };
      if (id) {
        const updated = await api.entities.Quiz.update(id, data);
        setUpdatedAt(updated.updated_at || Date.now());
        return id;
      } else {
        const created = await api.entities.Quiz.create(data);
        setCreatedAt(created.created_at || Date.now());
        setUpdatedAt(created.updated_at || Date.now());
        navigate(`/create-quiz/${created.id}`, { replace: true });
        return created.id;
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleQuestionsGenerated = (newQuestions, detectedTitle, genDifficulty) => {
    setQuestions((prev) => {
      const existing = prev.filter((q) => q.question.trim() !== "");
      return [...existing, ...newQuestions];
    });
    if (!title && detectedTitle) setTitle(detectedTitle);
    if (genDifficulty) {
      setSettings(prev => ({ ...prev, ai_difficulty: genDifficulty }));
    }
  };

  const handleTitleDetected = (detectedTitle) => {
    if (!title && detectedTitle) setTitle(detectedTitle);
  };

  const handleSelectCourse = (selectedId) => {
    if (selectedId === "__new__") {
      setCategoryManagerOpen(true);
      return;
    }
    if (selectedId === "__general__" || !selectedId) {
      setCourseId("");
      setCourseName("General");
      setModuleName("");
      return;
    }
    if (selectedId === "__custom__") {
      return;
    }
    setCourseId(selectedId);
    const cat = categories.find(c => c.id === selectedId);
    if (cat) {
      setCourseName(cat.name);
      if (cat.modules && cat.modules.length > 0 && !cat.modules.includes(moduleName)) {
        setModuleName(cat.modules[0]);
      } else if (!moduleName) {
        setModuleName("");
      }
    } else {
      setCourseName("");
      setModuleName("");
    }
  };

  const handleQuickAddModule = async () => {
    const trimmed = newModuleInput.trim();
    if (!trimmed || !courseId) return;

    const currentCat = categories.find(c => c.id === courseId);
    if (!currentCat) return;

    const existingModules = Array.isArray(currentCat.modules) ? currentCat.modules : [];
    if (!existingModules.includes(trimmed)) {
      const updatedModules = [...existingModules, trimmed];
      try {
        const updatedCat = await api.entities.Category.update(courseId, {
          ...currentCat,
          modules: updatedModules
        });
        setCategories(categories.map(c => c.id === courseId ? updatedCat : c));
        setModuleName(trimmed);
      } catch (err) {
        console.error("Error guardando nuevo módulo:", err);
      }
    } else {
      setModuleName(trimmed);
    }
    setNewModuleInput("");
    setQuickNewModule(false);
  };

  const handleLaunchGame = async () => {
    const savedId = await handleSave("published");
    if (!savedId) return;
    const pin = generateGamePin();
    
    let snapshotQuestions = [...questions];
    if (settings.shuffle_questions) {
      snapshotQuestions = snapshotQuestions.sort(() => Math.random() - 0.5);
    }
    if (settings.shuffle_options) {
      snapshotQuestions = snapshotQuestions.map(q => ({
        ...q,
        options: [...q.options].sort(() => Math.random() - 0.5)
      }));
    }

    const session = await api.entities.GameSession.create({
      quiz_id: savedId,
      game_pin: pin,
      status: "lobby",
      current_question_index: 0,
      players: [],
      quiz_snapshot_title: title,
      quiz_snapshot_questions: snapshotQuestions,
      quiz_snapshot_settings: settings,
      auto_advance: !settings.manual_progression,
    });
    navigate(`/host/${session.id}`);
  };

  const updateQuestion = (index, data) => {
    const newQ = [...questions];
    newQ[index] = data;
    setQuestions(newQ);
  };

  const deleteQuestion = (index) => {
    if (questions.length <= 1) return;
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const activeCategory = categories.find(c => c.id === courseId);
  const availableModules = activeCategory && Array.isArray(activeCategory.modules) ? activeCategory.modules : [];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900">
      {/* Header */}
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

      <main className="max-w-5xl mx-auto px-4 py-6">
        {/* Title & Category Metadata Card */}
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

        {/* Settings Panel */}
        {showSettings && (
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-5 mb-6 space-y-4">
            <h3 className="text-white font-bold flex items-center gap-2"><Settings className="w-4 h-4" /> Configuración</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-white/70 text-sm">Tiempo por defecto</label>
                <Select value={String(settings.default_time_limit)} onValueChange={(v) => setSettings({ ...settings, default_time_limit: Number(v) })}>
                  <SelectTrigger className="bg-white/10 border-white/20 text-white"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {[5, 10, 15, 20, 30, 45, 60, 90, 120].map((t) => (
                      <SelectItem key={t} value={String(t)}>{t} segundos</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-white/70 text-sm flex justify-between">
                  <span>Volumen de música</span>
                  <span>{settings.music_volume}%</span>
                </label>
                <input
                  type="range" min="0" max="100"
                  value={settings.music_volume}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setSettings({ ...settings, music_volume: val });
                    playMusicPreview(settings.background_music, val);
                  }}
                  className="w-full accent-purple-500"
                />
              </div>
              <div className="space-y-2">
                <label className="text-white/70 text-sm">Música de fondo</label>
                <Select value={settings.background_music || 'none'} onValueChange={(v) => {
                  setSettings({ ...settings, background_music: v });
                  playMusicPreview(v, settings.music_volume);
                }}>
                  <SelectTrigger className="bg-white/10 border-white/20 text-white"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {MUSIC_TRACKS.map((track) => (
                      <SelectItem key={track.id} value={track.id}>{track.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {[
                { key: "manual_progression", label: "Manual (Tú controlas)" },
                { key: "shuffle_questions", label: "Mezclar preguntas" },
                { key: "shuffle_options", label: "Mezclar opciones" },
                { key: "show_leaderboard", label: "Mostrar clasificación" },
                { key: "sound_enabled", label: "Sonidos activados" },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between">
                  <label className="text-white/70 text-sm">{item.label}</label>
                  <Switch checked={settings[item.key]} onCheckedChange={(v) => setSettings({ ...settings, [item.key]: v })} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Import / Generate */}
        <ImportPanel
          onQuestionsGenerated={handleQuestionsGenerated}
          onTitleDetected={handleTitleDetected}
          defaultTimeLimit={settings.default_time_limit}
        />

        {/* Questions */}
        <div className="space-y-4">
          {questions.map((q, i) => (
            <QuestionEditor
              key={q.id}
              question={q}
              index={i}
              onChange={(data) => updateQuestion(i, data)}
              onDelete={() => deleteQuestion(i)}
            />
          ))}
        </div>

        <Button
          variant="outline"
          className="w-full mt-4 border-dashed border-white/20 text-white/60 hover:text-white hover:bg-white/10 rounded-2xl py-6 text-base"
          onClick={() => setQuestions([...questions, createEmptyQuestion()])}
        >
          <Plus className="w-5 h-5 mr-2" /> Agregar Pregunta
        </Button>
      </main>

      <CategoryManagerDialog
        open={categoryManagerOpen}
        onClose={() => setCategoryManagerOpen(false)}
        categories={categories}
        onCategoriesChange={(newCats) => {
          setCategories(newCats);
          if (newCats.length > 0 && !courseId) {
            setCourseId(newCats[newCats.length - 1].id);
            setCourseName(newCats[newCats.length - 1].name);
          }
        }}
        quizzes={[]}
      />

      <AISettingsDialog open={aiSettingsOpen} onClose={() => setAiSettingsOpen(false)} />
      <audio ref={previewAudioRef} />
    </div>
  );
}