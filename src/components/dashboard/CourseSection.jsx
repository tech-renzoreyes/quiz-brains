import React from "react";
import { Link } from "react-router-dom";
import { ChevronDown, ChevronRight, FileText, Layers } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getTheme } from "@/components/quiz/categoryThemes";
import QuizCard from "@/components/dashboard/QuizCard";

export default function CourseSection({
  course,
  collapsedCourses,
  toggleCourseCollapse,
  collapsedModules,
  toggleModuleCollapse,
  selectedQuizIds,
  toggleSelectQuiz,
  startGame,
  deleteQuiz,
  openMoveForSingle,
}) {
  const theme = getTheme(course.color);
  const isCollapsed = !!collapsedCourses[course.id];
  const moduleKeys = Object.keys(course.modules);

  return (
    <div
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
}
