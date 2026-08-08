import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Plus, Save, Play, Loader2, Settings, Zap, Bot } from "lucide-react";
import QuestionEditor from "@/components/quiz/QuestionEditor";
import ImportPanel from "@/components/quiz/ImportPanel";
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
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState([createEmptyQuestion()]);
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
  const [activeTab, setActiveTab] = useState("questions");
  const [aiSettingsOpen, setAiSettingsOpen] = useState(false);
  const [availableSubjects, setAvailableSubjects] = useState([]);
  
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
    if (id) loadQuiz();
  }, [id]);

  useEffect(() => {
    const loadSubjects = async () => {
      try {
        const quizzes = await base44.entities.Quiz.list();
        const subjects = [...new Set(quizzes.map(q => q.subject).filter(Boolean))];
        setAvailableSubjects(subjects);
      } catch (e) {
        console.error("Error loading subjects:", e);
      }
    };
    loadSubjects();
  }, []);

  useEffect(() => {
    if (searchParams.get("launch") === "true" && id && !loading) {
      handleLaunchGame();
    }
  }, [loading, searchParams, id]);

  const loadQuiz = async () => {
    try {
      const quiz = await base44.entities.Quiz.get(id);
      setTitle(quiz.title || "");
      setSubject(quiz.subject || "");
      setDescription(quiz.description || "");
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
      const data = { title, description, subject, questions, settings, status };
      if (id) {
        await base44.entities.Quiz.update(id, data);
        return id;
      } else {
        const created = await base44.entities.Quiz.create(data);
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

    const session = await base44.entities.GameSession.create({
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
        {/* Title Section */}
        <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-5 mb-6">
          <Textarea
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Título del Quiz"
            className="text-2xl font-black bg-transparent border-0 text-white placeholder:text-white/30 focus-visible:ring-0 p-0 mb-2 resize-none overflow-hidden"
            rows={1}
            onInput={(e) => {
              e.target.style.height = "auto";
              e.target.style.height = e.target.scrollHeight + "px";
            }}
          />
          <div className="flex gap-4 mt-2">
            <div className="flex flex-col">
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                list="subjects-list"
                placeholder="Temática / Curso (Ej: Historia)"
                className="bg-transparent border-0 border-b border-white/20 text-white/80 placeholder:text-white/30 focus-visible:ring-0 focus-visible:border-white/50 p-0 rounded-none h-8 max-w-[200px]"
              />
              <datalist id="subjects-list">
                {availableSubjects.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </div>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descripción opcional..."
              className="bg-transparent border-0 text-white/60 placeholder:text-white/20 focus-visible:ring-0 p-0 min-h-0 resize-none flex-1"
              rows={1}
            />
          </div>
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
              <div className="space-y-2">
                <label className="text-white/70 text-sm">Nivel de dificultad (IA)</label>
                <Select value={settings.ai_difficulty || 'medio'} onValueChange={(v) => {
                  setSettings({ ...settings, ai_difficulty: v });
                }}>
                  <SelectTrigger className="bg-white/10 border-white/20 text-white"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="facil">Fácil</SelectItem>
                    <SelectItem value="medio">Medio (Por defecto)</SelectItem>
                    <SelectItem value="dificil">Difícil</SelectItem>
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

      <AISettingsDialog open={aiSettingsOpen} onClose={() => setAiSettingsOpen(false)} />
      <audio ref={previewAudioRef} />
    </div>
  );
}