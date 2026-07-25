/**
 * Player Report — Individual report for a single player in a quiz session.
 *
 * Shows the player's score, correct/incorrect counts, and per-question results.
 */

import { exportToPDF } from './pdfExporter';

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
  const totalQuestions = session.quiz_snapshot_questions?.length || 0;

  const myAnswers = playerState.answers || [];
  const correct = myAnswers.filter(a => a.is_correct).length;
  const wrong = myAnswers.length - correct;
  const unanswered = totalQuestions - myAnswers.length;

  const detailsHtml = myAnswers.map((ans, i) => {
    let color = ans.is_correct ? "#16a34a" : "#dc2626";
    return `
      <div class="question-box" style="border-left-color: ${color}">
        <h3>Pregunta ${i + 1}</h3>
        <p><strong>Resultado:</strong> <span style="color: ${color}; font-weight: bold;">${ans.is_correct ? '¡Correcto!' : 'Incorrecto'}</span></p>
      </div>
    `;
  }).join('');

  const htmlContent = `
    <div class="ind-header">
      <h1>Reporte Individual - Quiz Brains</h1>
      <h2 style="margin-top: 5px; color: #334155;">Jugador: ${playerName}</h2>
      <p style="color: #64748b; font-weight: bold;">Quiz: ${session.quiz_snapshot_title || 'Quiz'}</p>
    </div>

    <div class="stats">
      <div class="stat-box"><span class="num" style="color: #0f172a">${score}</span><span class="label">Puntos</span></div>
      <div class="stat-box green"><span class="num" style="color: #166534">${correct}</span><span class="label">Correctas</span></div>
      <div class="stat-box red"><span class="num" style="color: #991b1b">${wrong}</span><span class="label">Incorrectas</span></div>
      <div class="stat-box yellow"><span class="num" style="color: #92400e">${unanswered}</span><span class="label">No Respondidas</span></div>
    </div>

    <h2>Resumen de Respuestas</h2>
    ${detailsHtml || '<p style="color: #64748b;">No respondiste ninguna pregunta.</p>'}
  `;

  await exportToPDF(htmlContent, `reporte_individual_${playerName}_${session.game_pin}.pdf`);
}
