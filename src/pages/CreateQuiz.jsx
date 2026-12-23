import React, { useState, useEffect, useRef } from "react";
import { api } from "@/api/apiClient";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import QuestionEditor from "@/components/quiz/QuestionEditor";
import ImportPanel from "@/components/quiz/ImportPanel";
import CategoryManagerDialog from "@/components/quiz/CategoryManagerDialog";
import QuizEditorHeader from "@/components/quiz/QuizEditorHeader";
import QuizMetadataCard from "@/components/quiz/QuizMetadataCard";
import QuizSettingsPanel from "@/components/quiz/QuizSettingsPanel";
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
      <QuizEditorHeader
        navigate={navigate}
        saving={saving}
        questions={questions}
        showSettings={showSettings}
        setShowSettings={setShowSettings}
        setAiSettingsOpen={setAiSettingsOpen}
        handleSave={handleSave}
        handleLaunchGame={handleLaunchGame}
      />

      <main className="max-w-5xl mx-auto px-4 py-6">
        {/* Title & Category Metadata Card */}
        <QuizMetadataCard
          title={title}
          setTitle={setTitle}
          categories={categories}
          courseId={courseId}
          courseName={courseName}
          handleSelectCourse={handleSelectCourse}
          setCategoryManagerOpen={setCategoryManagerOpen}
          availableModules={availableModules}
          moduleName={moduleName}
          setModuleName={setModuleName}
          quickNewModule={quickNewModule}
          setQuickNewModule={setQuickNewModule}
          newModuleInput={newModuleInput}
          setNewModuleInput={setNewModuleInput}
          handleQuickAddModule={handleQuickAddModule}
          topicName={topicName}
          setTopicName={setTopicName}
          description={description}
          setDescription={setDescription}
          createdAt={createdAt}
          updatedAt={updatedAt}
        />

        {/* Settings Panel */}
        {showSettings && (
          <QuizSettingsPanel
            settings={settings}
            setSettings={setSettings}
            playMusicPreview={playMusicPreview}
          />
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
