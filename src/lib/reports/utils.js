/**
 * Shared utility functions for report generation.
 */

/**
 * Format a date in Peru timezone (America/Lima, UTC-5).
 * @param {string|Date|number} date - The date to format.
 * @returns {string} Formatted date string.
 */
export function formatPeruDate(date) {
  const d = new Date(date || Date.now());
  return d.toLocaleString("es-PE", {
    timeZone: "America/Lima",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

/**
 * Get formatted difficulty label.
 * @param {Object} session - The game session.
 * @returns {string} Translated difficulty name.
 */
export function getDifficultyLabel(session) {
  const difficultyMap = {
    facil: "Fácil",
    medio: "Medio",
    dificil: "Difícil"
  };
  const rawDifficulty = session?.quiz_snapshot_settings?.ai_difficulty || "medio";
  return difficultyMap[rawDifficulty] || "Medio";
}

/**
 * Process a player's answers to calculate stats.
 * @param {Object} player - The player object.
 * @param {number} totalQuestions - Total questions in the quiz.
 * @returns {Object} Calculated stats.
 */
export function getPlayerStats(player, totalQuestions) {
  const answers = player?.answers || [];
  const correct = answers.filter(a => a.is_correct).length;
  const wrong = answers.length - correct;
  const unanswered = Math.max(0, totalQuestions - answers.length);
  const accuracy = totalQuestions > 0 ? Math.round((correct / totalQuestions) * 100) : 0;
  
  const validTimes = answers.map(a => a.time_taken).filter(t => typeof t === 'number');
  const avgTime = validTimes.length > 0 
    ? (validTimes.reduce((sum, t) => sum + t, 0) / validTimes.length).toFixed(1) + "s" 
    : '-';

  return { correct, wrong, unanswered, accuracy, avgTime };
}

/**
 * Render the alternatives/options list for a question.
 * @param {Object} q - The question object.
 * @param {Object} playerAnswer - The answer selected by the player (if any).
 * @returns {string} HTML markup string.
 */
export function renderQuestionOptionsHtml(q, playerAnswer) {
  return q.options.map((opt, oi) => {
    const isCorrectOpt = opt.is_correct;
    const isPlayerSelected = playerAnswer && playerAnswer.answer_index === oi;
    
    let style = "padding: 6px 10px; margin: 4px 0; border-radius: 4px; font-size: 12px; display: flex; align-items: center; justify-content: space-between; border: 1px solid #e2e8f0; background: #ffffff; color: #475569;";
    let icon = "⚪";
    let badge = "";

    if (isCorrectOpt && isPlayerSelected) {
      style = "padding: 6px 10px; margin: 4px 0; border-radius: 4px; font-size: 12px; display: flex; align-items: center; justify-content: space-between; border: 1px solid #86efac; background: #f0fdf4; color: #166534; font-weight: bold;";
      icon = "✅";
      badge = '<span style="font-size: 10px; background: #22c55e; color: white; padding: 1px 6px; border-radius: 10px;">Correcta y Elegida</span>';
    } else if (isCorrectOpt) {
      style = "padding: 6px 10px; margin: 4px 0; border-radius: 4px; font-size: 12px; display: flex; align-items: center; justify-content: space-between; border: 1px solid #86efac; background: #f0fdf4; color: #166534;";
      icon = "🟢";
      badge = '<span style="font-size: 10px; background: #e8f5e9; color: #2e7d32; border: 1px solid #86efac; padding: 1px 6px; border-radius: 10px;">Correcta</span>';
    } else if (isPlayerSelected) {
      style = "padding: 6px 10px; margin: 4px 0; border-radius: 4px; font-size: 12px; display: flex; align-items: center; justify-content: space-between; border: 1px solid #fca5a5; background: #fef2f2; color: #991b1b; font-weight: bold;";
      icon = "❌";
      badge = '<span style="font-size: 10px; background: #ef4444; color: white; padding: 1px 6px; border-radius: 10px;">Elegida</span>';
    }

    return `
      <div style="${style}">
        <div style="display: flex; align-items: center; gap: 6px;">
          <span>${icon}</span>
          <span>${opt.text}</span>
        </div>
        ${badge}
      </div>
    `;
  }).join('');
}
