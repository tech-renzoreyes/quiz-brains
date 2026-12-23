import React, { useState, useEffect, useMemo } from "react";
import { api } from "@/api/apiClient";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import {
  analyzeQuestionHistory,
  generateExamQuestions,
  buildGeneralExamPayload,
} from "@/lib/examGenerator";
import { groupQuizzesForExam } from "@/lib/quizGrouping";
import { useExamMusicPreview } from "@/components/quiz/exam/useExamMusicPreview";
import ExamDialogHeader from "@/components/quiz/exam/ExamDialogHeader";
import ExamStepperBar from "@/components/quiz/exam/ExamStepperBar";
import ExamSelectionToolbar from "@/components/quiz/exam/ExamSelectionToolbar";
import ExamCourseCard from "@/components/quiz/exam/ExamCourseCard";
import ExamConfigStep from "@/components/quiz/exam/ExamConfigStep";
import ExamPreviewStep from "@/components/quiz/exam/ExamPreviewStep";
import ExamDialogFooter from "@/components/quiz/exam/ExamDialogFooter";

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

  const { previewingAudio, playMusicPreview } = useExamMusicPreview(musicVolume);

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
    return groupQuizzesForExam({ quizzes, categories, searchQuery, courseFilter });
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
        <ExamDialogHeader onClose={onClose} />

        {/* Stepper Pipeline Bar */}
        <ExamStepperBar
          currentStep={currentStep}
          setCurrentStep={setCurrentStep}
          selectedQuizIds={selectedQuizIds}
          questionCount={generatedResult.questions.length}
          totalQuestionsInSelected={totalQuestionsInSelected}
        />

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {/* ======================================================== */}
          {/* STEP 1: SELECTION OF QUIZZES AND MODULES */}
          {/* ======================================================== */}
          {currentStep === "selection" && (
            <div className="space-y-6">
              {/* Search & Actions Bar */}
              <ExamSelectionToolbar
                quizzes={quizzes}
                categories={categories}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                courseFilter={courseFilter}
                setCourseFilter={setCourseFilter}
                selectedQuizIds={selectedQuizIds}
                selectAll={selectAll}
                clearSelection={clearSelection}
              />

              {/* Hierarchical Quizzes List */}
              <div className="space-y-4">
                {hierarchicalQuizzes.map((course) => (
                  <ExamCourseCard
                    key={course.id}
                    course={course}
                    collapsedCourses={collapsedCourses}
                    setCollapsedCourses={setCollapsedCourses}
                    collapsedModules={collapsedModules}
                    setCollapsedModules={setCollapsedModules}
                    selectedQuizIds={selectedQuizIds}
                    toggleQuiz={toggleQuiz}
                    toggleModule={toggleModule}
                    toggleCourse={toggleCourse}
                  />
                ))}
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* STEP 2: RULES AND CONFIGURATION */}
          {/* ======================================================== */}
          {currentStep === "config" && (
            <ExamConfigStep
              categories={categories}
              examTitle={examTitle}
              setExamTitle={setExamTitle}
              targetClassId={targetClassId}
              setTargetClassId={setTargetClassId}
              targetCount={targetCount}
              setTargetCount={setTargetCount}
              useAllAvailable={useAllAvailable}
              setUseAllAvailable={setUseAllAvailable}
              totalQuestionsInSelected={totalQuestionsInSelected}
              selectedQuizIds={selectedQuizIds}
              strategy={strategy}
              setStrategy={setStrategy}
              shuffleQuestions={shuffleQuestions}
              setShuffleQuestions={setShuffleQuestions}
              shuffleOptions={shuffleOptions}
              setShuffleOptions={setShuffleOptions}
              timeLimitMode={timeLimitMode}
              setTimeLimitMode={setTimeLimitMode}
              showLeaderboard={showLeaderboard}
              setShowLeaderboard={setShowLeaderboard}
              backgroundMusic={backgroundMusic}
              setBackgroundMusic={setBackgroundMusic}
              musicVolume={musicVolume}
              previewingAudio={previewingAudio}
              playMusicPreview={playMusicPreview}
            />
          )}

          {/* ======================================================== */}
          {/* STEP 3: PREVIEW & DISTRIBUTION BREAKDOWN */}
          {/* ======================================================== */}
          {currentStep === "preview" && (
            <ExamPreviewStep
              examTitle={examTitle}
              generatedResult={generatedResult}
              timeLimitMode={timeLimitMode}
              setCurrentStep={setCurrentStep}
            />
          )}
        </div>

        {/* Modal Footer Actions */}
        <ExamDialogFooter
          currentStep={currentStep}
          setCurrentStep={setCurrentStep}
          selectedQuizIds={selectedQuizIds}
          generatedResult={generatedResult}
          saving={saving}
          handleSaveExam={handleSaveExam}
          onClose={onClose}
        />
      </DialogContent>
    </Dialog>
  );
}
