import React from "react";
import { Button } from "@/components/ui/button";
import { CheckSquare, ChevronDown, ChevronRight, Square } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getTheme } from "@/components/quiz/categoryThemes";
import ExamModuleCard from "@/components/quiz/exam/ExamModuleCard";

export default function ExamCourseCard({
  course,
  collapsedCourses,
  setCollapsedCourses,
  collapsedModules,
  setCollapsedModules,
  selectedQuizIds,
  toggleQuiz,
  toggleModule,
  toggleCourse,
}) {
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

                return (
                  <ExamModuleCard
                    key={modName}
                    modName={modName}
                    modQuizzes={modQuizzes}
                    isCollapsed={!!collapsedModules[modKey]}
                    onToggleCollapse={() =>
                      setCollapsedModules((prev) => ({ ...prev, [modKey]: !prev[modKey] }))
                    }
                    selectedQuizIds={selectedQuizIds}
                    toggleQuiz={toggleQuiz}
                    toggleModule={toggleModule}
                  />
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
}
