import React, { useState, useEffect, useMemo } from "react";
import { api } from "@/api/apiClient";
import { useNavigate } from "react-router-dom";
import AISettingsDialog from "@/components/settings/AISettingsDialog";
import ProfileDialog from "@/components/ProfileDialog";
import CategoryManagerDialog, { getTheme } from "@/components/quiz/CategoryManagerDialog";
import MoveQuizDialog from "@/components/quiz/MoveQuizDialog";
import GeneralExamDialog from "@/components/quiz/GeneralExamDialog";
import { groupQuizzesForLibrary } from "@/lib/quizGrouping";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardStats from "@/components/dashboard/DashboardStats";
import DashboardTabs from "@/components/dashboard/DashboardTabs";
import LibraryToolbar from "@/components/dashboard/LibraryToolbar";
import LibraryEmptyState from "@/components/dashboard/LibraryEmptyState";
import CourseSection from "@/components/dashboard/CourseSection";
import QuizCard from "@/components/dashboard/QuizCard";
import HistoryTab from "@/components/dashboard/HistoryTab";
import BulkActionBar from "@/components/dashboard/BulkActionBar";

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
    return groupQuizzesForLibrary({ filteredQuizzes, categories, selectedCourseFilter, searchQuery });
  }, [filteredQuizzes, categories, selectedCourseFilter, searchQuery]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 text-white pb-20">
      {/* Top Header */}
      <DashboardHeader
        user={user}
        setGeneralExamInitialIds={setGeneralExamInitialIds}
        setGeneralExamOpen={setGeneralExamOpen}
        setCategoryManagerOpen={setCategoryManagerOpen}
        setProfileOpen={setProfileOpen}
        setAiSettingsOpen={setAiSettingsOpen}
      />

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        
        {/* KPI Strip */}
        <DashboardStats
          quizzes={quizzes}
          categories={categories}
          history={history}
        />

        {/* Navigation Tabs */}
        <DashboardTabs
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          viewMode={viewMode}
          setViewMode={setViewMode}
          quizzes={quizzes}
          history={history}
        />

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
            <LibraryToolbar
              quizzes={quizzes}
              categories={categories}
              filteredQuizzes={filteredQuizzes}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              selectedCourseFilter={selectedCourseFilter}
              setSelectedCourseFilter={setSelectedCourseFilter}
              selectedQuizIds={selectedQuizIds}
              selectAllFiltered={selectAllFiltered}
              clearSelection={clearSelection}
              setCategoryManagerOpen={setCategoryManagerOpen}
            />

            {/* Empty State */}
            {filteredQuizzes.length === 0 ? (
              <LibraryEmptyState
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                selectedCourseFilter={selectedCourseFilter}
                setSelectedCourseFilter={setSelectedCourseFilter}
              />
            ) : viewMode === "hierarchical" ? (
              /* ======================================================== */
              /* HIERARCHICAL VIEW (COURSES -> MODULES -> QUIZZES) */
              /* ======================================================== */
              <div className="space-y-5">
                {hierarchicalData.map((course) => (
                  <CourseSection
                    key={course.id}
                    course={course}
                    collapsedCourses={collapsedCourses}
                    toggleCourseCollapse={toggleCourseCollapse}
                    collapsedModules={collapsedModules}
                    toggleModuleCollapse={toggleModuleCollapse}
                    selectedQuizIds={selectedQuizIds}
                    toggleSelectQuiz={toggleSelectQuiz}
                    startGame={startGame}
                    deleteQuiz={deleteQuiz}
                    openMoveForSingle={openMoveForSingle}
                  />
                ))}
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
          <HistoryTab
            history={history}
            downloadingPdf={downloadingPdf}
            setDownloadingPdf={setDownloadingPdf}
          />
        )}
      </main>

      {/* Floating Bulk Action Bar */}
      <BulkActionBar
        selectedQuizIds={selectedQuizIds}
        setGeneralExamInitialIds={setGeneralExamInitialIds}
        setGeneralExamOpen={setGeneralExamOpen}
        openMoveForSelected={openMoveForSelected}
        deleteSelectedQuizzes={deleteSelectedQuizzes}
        clearSelection={clearSelection}
      />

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
