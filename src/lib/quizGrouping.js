/**
 * Groups the quizzes of the exam selector: course -> module -> quizzes.
 * @param {any} params
 */
export function groupQuizzesForExam({ quizzes, categories, searchQuery, courseFilter }) {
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
}

/**
 * Groups the filtered quizzes of the library: course -> module -> quizzes.
 * @param {any} params
 */
export function groupQuizzesForLibrary({ filteredQuizzes, categories, selectedCourseFilter, searchQuery }) {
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
}
