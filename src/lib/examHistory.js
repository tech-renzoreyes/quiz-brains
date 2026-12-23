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
