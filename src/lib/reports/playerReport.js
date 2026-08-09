/**
 * Player Report — Individual report for a single player in a quiz session.
 *
 * Shows the player's score, correct/incorrect counts, and per-question results.
 */

import { exportToPDF } from './pdfExporter';
import { formatPeruDate, getDifficultyLabel, getPlayerStats, renderQuestionOptionsHtml } from './utils';

/**
 * Generate and download an individual PDF report for a specific player.
 * @param {Object} session - The game session object from the server.
 * @param {string} playerName - The player's name to generate the report for.
 */
export async function generatePlayerIndividualReport(session, playerName) {
  const playerState = session.players.find(p => p.name === playerName || p.nickname === playerName);

  if (!playerState) {
    alert("No se encontraron resultados para tu jugador.");
    return;
  }

  const score = playerState.score || 0;
  const questions = session.quiz_snapshot_questions || [];
  const totalQuestions = questions.length;

  const { correct, wrong, unanswered } = getPlayerStats(playerState, totalQuestions);
  const difficultyLabel = getDifficultyLabel(session);

  const evalDate = session.created_at || session.updated_date || session.updated_at;
  const formattedDate = evalDate ? formatPeruDate(evalDate) : "Fecha no disponible";

  const detailsHtml = questions.map((q, qi) => {
    const playerAnswer = playerState.answers?.find((a) => a.question_index === qi);
    const optionsHtml = renderQuestionOptionsHtml(q, playerAnswer);

    let statusHtml = '';
    if (playerAnswer) {
      statusHtml = playerAnswer.is_correct
        ? `<span class="text-green">✓ Correcta (${playerAnswer.time_taken?.toFixed(1) || 0}s, +${playerAnswer.points_earned || 0} pts)</span>`
        : `<span class="text-red">✗ Incorrecta (${playerAnswer.time_taken?.toFixed(1) || 0}s, +${playerAnswer.points_earned || 0} pts)</span>`;
    } else {
      statusHtml = `<span class="text-gray">- Sin respuesta</span>`;
    }

    return `
      <div class="question-card" style="margin-bottom: 12px; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; background: #ffffff; page-break-inside: avoid;">
        <p style="margin: 0 0 8px 0; font-weight: bold; font-size: 13px; color: #1e293b; display: flex; justify-content: space-between; align-items: center;">
          <span>Pregunta ${qi + 1}: ${q.question}</span>
          <span style="font-size: 11px;">${statusHtml}</span>
        </p>
        <div style="margin-top: 6px; display: flex; flex-direction: column; gap: 4px;">
          ${optionsHtml}
        </div>
      </div>
    `;
  }).join('');

  const htmlContent = `
    <div class="ind-header">
      <h1>Reporte Individual - Quiz Brains</h1>
      <h2 style="margin-top: 5px; color: #334155;">Jugador: ${playerName}</h2>
      <p style="color: #64748b; font-weight: bold; margin-bottom: 4px;">Quiz: ${session.quiz_snapshot_title || 'Quiz'}</p>
      <p style="color: #64748b; font-size: 14px; margin-top: 0; margin-bottom: 12px;"><strong>Dificultad (IA):</strong> ${difficultyLabel}</p>
      <div style="display: inline-block; border: 2px solid #4f46e5; color: #4f46e5; background: #eeebff; padding: 6px 14px; border-radius: 8px; font-weight: bold; font-size: 13px; margin-top: 5px; margin-bottom: 5px;">
        📅 Fecha de la Evaluación: ${formattedDate}
      </div>
    </div>

    <div class="stats">
      <div class="stat-box"><span class="num" style="color: #0f172a">${score}</span><span class="label">Puntos</span></div>
      <div class="stat-box green"><span class="num" style="color: #166534">${correct}</span><span class="label">Correctas</span></div>
      <div class="stat-box red"><span class="num" style="color: #991b1b">${wrong}</span><span class="label">Incorrectas</span></div>
      <div class="stat-box yellow"><span class="num" style="color: #92400e">${unanswered}</span><span class="label">No Respondidas</span></div>
    </div>

    <h2>Detalle de Respuestas</h2>
    <div class="player-questions" style="padding: 0; background: transparent;">
      ${detailsHtml || '<p style="color: #64748b;">No respondiste ninguna pregunta.</p>'}
    </div>
  `;

  await exportToPDF(htmlContent, `reporte_individual_${playerName}_${session.game_pin}.pdf`);
}
