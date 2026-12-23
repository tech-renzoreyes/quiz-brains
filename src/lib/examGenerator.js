/**
 * Exam Generator Engine — Quiz Brains
 *
 * Generates comprehensive review and general exams by aggregating questions
 * from previous quizzes, guaranteeing minimum quota per selected quiz/topic,
 * and prioritizing questions based on:
 *   1. Student historical error rates (questions failed most often in live games)
 *   2. Student hesitation / response time delay (questions that took the longest)
 *   3. Question and quiz difficulty levels
 *
 * Zero AI tokens consumed — runs 100% locally and instantaneously.
 */

/**
 * Normalizes question text for fuzzy/exact matching across sessions and quizzes.
 * @param {string} text 
 * @returns {string}
 */
export function normalizeQuestionText(text) {
  if (!text) return "";
  return text
    .toLowerCase()
    .trim()
    .replace(/[¿?¡!.,;:_()"'`]/g, "")
    .replace(/\s+/g, " ");
}

/**
 * Analyzes historical GameSessions to compute question-level analytics.
 * @param {Array} history - Array of GameSession objects
 * @returns {Map<string, Object>} Map keyed by normalized question text with stats
 */
export function analyzeQuestionHistory(history = []) {
  const statsMap = new Map();

  if (!Array.isArray(history) || history.length === 0) {
    return statsMap;
  }

  history.forEach((session) => {
    if (!session || !session.quiz_snapshot_questions) return;
    const questions = session.quiz_snapshot_questions || [];
    const players = session.players || [];
    const totalPlayers = players.length;

    questions.forEach((q, qIndex) => {
      const normKey = normalizeQuestionText(q.question || "");
      if (!normKey) return;

      if (!statsMap.has(normKey)) {
        statsMap.set(normKey, {
          questionText: q.question,
          totalAttempts: 0,
          correctCount: 0,
          incorrectCount: 0,
          unansweredCount: 0,
          totalTimeTaken: 0,
          timeLimit: q.time_limit || 20,
          sessionCount: 0,
        });
      }

      const stat = statsMap.get(normKey);
      stat.sessionCount += 1;

      // Track player responses for this question index
      let answeredForThisQ = 0;

      players.forEach((player) => {
        const answers = player.answers || [];
        const ans = answers.find((a) => a.question_index === qIndex);

        if (ans) {
          answeredForThisQ += 1;
          stat.totalAttempts += 1;
          if (ans.is_correct) {
            stat.correctCount += 1;
          } else {
            stat.incorrectCount += 1;
          }
          if (typeof ans.time_taken === "number" && ans.time_taken > 0) {
            stat.totalTimeTaken += ans.time_taken;
          }
        }
      });

      const unanswered = Math.max(0, totalPlayers - answeredForThisQ);
      stat.unansweredCount += unanswered;
    });
  });

  // Calculate final ratios and metrics
  statsMap.forEach((stat) => {
    const totalPossible = stat.totalAttempts + stat.unansweredCount;
    stat.errorRate = totalPossible > 0 
      ? (stat.incorrectCount + stat.unansweredCount) / totalPossible 
      : 0;
    
    stat.avgTimeTaken = stat.totalAttempts > 0 
      ? stat.totalTimeTaken / stat.totalAttempts 
      : 0;

    const baseLimit = stat.timeLimit || 20;
    stat.timeRatio = Math.min(1, stat.avgTimeTaken / baseLimit);

    // Hesitation score: higher if students took near 100% of the time or failed
    stat.hesitationScore = stat.timeRatio;

    // Combined priority score:
    // 50% Error Rate + 30% Hesitation/Time Ratio + 20% Base Weight
    stat.priorityScore = (stat.errorRate * 0.50) + (stat.hesitationScore * 0.30);
  });

  return statsMap;
}

/**
 * Gets difficulty multiplier / weight.
 * @param {string} difficulty 
 * @returns {number} Value between 0.2 and 1.0
 */
export function getDifficultyWeight(difficulty) {
  const map = {
    facil: 0.3,
    fácil: 0.3,
    medio: 0.6,
    intermedio: 0.6,
    dificil: 0.9,
    difícil: 0.9,
    avanzado: 1.0,
  };
  return map[(difficulty || "").toLowerCase()] || 0.5;
}

/**
 * Enriches each question in a quiz with analytics and priority scores.
 * @param {Object} quiz 
 * @param {Map<string, Object>} historyStatsMap 
 * @returns {Array} Array of enriched question objects
 */
export function enrichQuizQuestions(quiz, historyStatsMap) {
  const quizDifficulty = quiz.settings?.ai_difficulty || "medio";
  const diffWeight = getDifficultyWeight(quizDifficulty);

  return (quiz.questions || []).map((q, idx) => {
    const normKey = normalizeQuestionText(q.question);
    const historyStat = historyStatsMap ? historyStatsMap.get(normKey) : null;

    let errorRate = 0;
    let avgTimeTaken = 0;
    let timeRatio = 0;
    let attempts = 0;
    let priorityScore = 0;
    let hasHistory = false;

    if (historyStat && historyStat.totalAttempts > 0) {
      hasHistory = true;
      errorRate = historyStat.errorRate;
      avgTimeTaken = historyStat.avgTimeTaken;
      timeRatio = historyStat.timeRatio;
      attempts = historyStat.totalAttempts;

      // 50% Error Rate + 30% Hesitation/Delay + 20% Difficulty
      priorityScore = (errorRate * 0.50) + (timeRatio * 0.30) + (diffWeight * 0.20);
    } else {
      // If no history, rely on difficulty with subtle random variation to prevent identical ordering
      priorityScore = (diffWeight * 0.70) + (Math.random() * 0.15);
    }

    return {
      ...q,
      originalQuizId: quiz.id,
      originalQuizTitle: quiz.title || "Quiz",
      courseName: quiz.course_name || quiz.subject || "General",
      moduleName: quiz.module_name || "",
      topicName: quiz.topic_name || "",
      quizDifficulty,
      hasHistory,
      errorRate,
      avgTimeTaken,
      timeRatio,
      attempts,
      priorityScore,
      _originalIndex: idx,
    };
  });
}

/**
 * Shuffles an array using Fisher-Yates algorithm.
 * @param {Array} array 
 * @returns {Array} New shuffled array
 */
export function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Shuffles options for a question while preserving correctness.
 * @param {Object} question 
 * @returns {Object} Question with shuffled options
 */
export function shuffleQuestionOptions(question) {
  if (!question.options || question.options.length <= 1) return question;
  return {
    ...question,
    options: shuffleArray(question.options),
  };
}

/**
 * Core Algorithm: Generates the selection of questions from chosen quizzes.
 * Guarantees minimum quota per selected quiz and prioritizes based on historical errors and hesitation.
 *
 * @param {Object} params
 * @param {Array<Object>} params.selectedQuizzes - The quizzes chosen by the teacher
 * @param {number} params.targetCount - Total number of questions wanted
 * @param {string} params.strategy - 'smart_mistakes_hesitation' | 'balanced' | 'random'
 * @param {Map<string, Object>} params.historyStatsMap - Historical questions analytics
 * @returns {Object} Result containing selected questions and distribution breakdown
 */
export function generateExamQuestions({
  selectedQuizzes = [],
  targetCount = 20,
  strategy = "smart_mistakes_hesitation",
  historyStatsMap = new Map(),
}) {
  if (!selectedQuizzes || selectedQuizzes.length === 0) {
    return { questions: [], breakdown: [], totalAvailable: 0 };
  }

  // 1. Enrich all questions from each selected quiz
  const quizPools = selectedQuizzes.map((quiz) => {
    const questions = enrichQuizQuestions(quiz, historyStatsMap);
    return {
      quizId: quiz.id,
      quizTitle: quiz.title || "Quiz",
      courseName: quiz.course_name || quiz.subject || "General",
      moduleName: quiz.module_name || "",
      topicName: quiz.topic_name || "",
      questions,
      totalCount: questions.length,
      allocatedCount: 0,
      selectedQuestions: [],
    };
  }).filter(pool => pool.totalCount > 0);

  const totalAvailable = quizPools.reduce((sum, p) => sum + p.totalCount, 0);
  const effectiveTarget = Math.min(targetCount, totalAvailable);
  const numPools = quizPools.length;

  if (numPools === 0 || effectiveTarget === 0) {
    return { questions: [], breakdown: [], totalAvailable: 0 };
  }

  // 2. Sort candidate questions inside each pool according to strategy
  quizPools.forEach((pool) => {
    if (strategy === "smart_mistakes_hesitation") {
      // Highest priority score first (more errors + longer hesitation + harder)
      pool.questions.sort((a, b) => {
        if (Math.abs(b.priorityScore - a.priorityScore) > 0.001) {
          return b.priorityScore - a.priorityScore;
        }
        return (b.errorRate || 0) - (a.errorRate || 0);
      });
    } else if (strategy === "balanced") {
      // Balanced: slight priority to difficulty, but randomized
      pool.questions.sort((a, b) => b.priorityScore - a.priorityScore);
    } else {
      // Pure Random
      pool.questions = shuffleArray(pool.questions);
    }
  });

  // 3. Quota Distribution: Guaranteed representation per quiz
  if (effectiveTarget >= numPools) {
    // Each quiz gets at least Math.floor(effectiveTarget / numPools) questions
    const baseQuota = Math.floor(effectiveTarget / numPools);

    // Initial pass: grant base quota (capped by available questions in that pool)
    quizPools.forEach((pool) => {
      const grant = Math.min(pool.totalCount, baseQuota);
      pool.allocatedCount = grant;
    });

    let currentTotal = quizPools.reduce((sum, p) => sum + p.allocatedCount, 0);
    let remainingToAllocate = effectiveTarget - currentTotal;

    // Second pass: distribute remaining quota to pools with highest unselected priority questions
    while (remainingToAllocate > 0) {
      /** @type {any} */
      let bestPool = null;
      let highestNextScore = -1;

      quizPools.forEach((pool) => {
        if (pool.allocatedCount < pool.totalCount) {
          const nextCandidate = pool.questions[pool.allocatedCount];
          const score = nextCandidate ? nextCandidate.priorityScore : 0;
          if (score > highestNextScore) {
            highestNextScore = score;
            bestPool = pool;
          }
        }
      });

      if (!bestPool) break; // All pools exhausted

      bestPool.allocatedCount += 1;
      remainingToAllocate -= 1;
    }
  } else {
    // Edge case: effectiveTarget < numPools (e.g. 25 quizzes selected, but target is 20 questions)
    // Prioritize the top `effectiveTarget` quizzes that have the highest priority questions
    quizPools.sort((a, b) => {
      const topScoreA = a.questions[0]?.priorityScore || 0;
      const topScoreB = b.questions[0]?.priorityScore || 0;
      return topScoreB - topScoreA;
    });

    for (let i = 0; i < effectiveTarget; i++) {
      quizPools[i].allocatedCount = 1;
    }
  }

  // 4. Extract allocated questions from each pool
  const finalQuestions = [];
  const breakdown = [];

  quizPools.forEach((pool) => {
    const chosen = pool.questions.slice(0, pool.allocatedCount);
    pool.selectedQuestions = chosen;
    finalQuestions.push(...chosen);

    breakdown.push({
      quizId: pool.quizId,
      quizTitle: pool.quizTitle,
      courseName: pool.courseName,
      moduleName: pool.moduleName,
      topicName: pool.topicName,
      totalAvailable: pool.totalCount,
      selectedCount: pool.allocatedCount,
      questions: chosen,
    });
  });

  return {
    questions: finalQuestions,
    breakdown,
    totalAvailable,
    effectiveTarget,
  };
}

/**
 * Builds the complete Quiz payload ready to save or launch.
 *
 * @param {Object} options
 * @param {string} options.title
 * @param {string} [options.description]
 * @param {string} options.courseId
 * @param {string} options.courseName
 * @param {string} options.moduleName
 * @param {string} options.topicName
 * @param {Array<Object>} options.rawQuestions
 * @param {Object} options.gameSettings
 * @param {Array<string>} options.sourceQuizIds
 * @returns {Object} Ready-to-save Quiz entity
 */
export function buildGeneralExamPayload({
  title = "Examen General",
  description = "",
  courseId = "",
  courseName = "General",
  moduleName = "",
  topicName = "Examen General",
  rawQuestions = [],
  gameSettings = {},
  sourceQuizIds = [],
}) {
  const forceTimeLimit = Number(gameSettings.default_time_limit) || 0;
  const shuffleOpts = Boolean(gameSettings.shuffle_options);
  const shuffleQues = Boolean(gameSettings.shuffle_questions);

  let formattedQuestions = rawQuestions.map((q) => {
    // Clean and generate fresh ID for each question
    const newId = Date.now().toString(36) + Math.random().toString(36).substr(2, 6);

    const questionObj = {
      id: newId,
      question: q.question,
      options: (q.options || []).map((opt) => ({
        text: opt.text || "",
        is_correct: Boolean(opt.is_correct),
      })),
      time_limit: forceTimeLimit > 0 ? forceTimeLimit : (q.time_limit || 20),
      points: q.points || 1000,
    };

    if (shuffleOpts) {
      return shuffleQuestionOptions(questionObj);
    }
    return questionObj;
  });

  if (shuffleQues) {
    formattedQuestions = shuffleArray(formattedQuestions);
  }

  return {
    title: title.trim() || "Examen General",
    description: description.trim() || `Examen integrador generado a partir de ${sourceQuizIds.length} quizzes.`,
    subject: courseName || "General",
    course_id: courseId || "",
    course_name: courseName || "General",
    module_name: moduleName || "",
    topic_name: topicName || "Examen General",
    questions: formattedQuestions,
    settings: {
      default_time_limit: forceTimeLimit > 0 ? forceTimeLimit : 20,
      shuffle_questions: shuffleQues,
      shuffle_options: shuffleOpts,
      show_leaderboard: gameSettings.show_leaderboard !== false,
      sound_enabled: gameSettings.sound_enabled !== false,
      music_volume: typeof gameSettings.music_volume === "number" ? gameSettings.music_volume : 70,
      background_music: gameSettings.background_music || "none",
      manual_progression: true,
      is_general_exam: true,
      exam_source_quiz_ids: sourceQuizIds,
    },
    status: "published",
  };
}
