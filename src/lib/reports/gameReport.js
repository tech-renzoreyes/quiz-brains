/**
 * Game Report — General report for a complete quiz session.
 *
 * Shows a summary of all players, scores, and detailed answers per player.
 */

import { exportToPDF } from './pdfExporter';
import { formatPeruDate } from './utils';

/**
 * Generate and download a PDF report for the entire game session.
 * @param {Object} session - The game session object from the server.
 */
export async function generateGameReport(session) {
  const questions = session.quiz_snapshot_questions || [];
  const players = session.players || [];

  const playerRows = players.map((p) => {
    const answers = p.answers || [];
    const correct = answers.filter((a) => a.is_correct).length;
    const incorrect = answers.filter((a) => !a.is_correct).length;
    const unanswered = questions.length - answers.length;
    const accuracy = questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0;

    return `
      <tr>
        <td>${p.avatar || '👤'} ${p.name || 'Anónimo'}</td>
        <td class="text-green">${correct}</td>
        <td class="text-red">${incorrect}</td>
        <td class="text-gray">${unanswered}</td>
        <td>${accuracy}%</td>
        <td class="font-bold">${p.score || 0}</td>
      </tr>
    `;
  }).join('');

  const detailsHtml = players.map((p) => {
    const answers = p.answers || [];
    const qDetails = questions.map((q, qi) => {
      const correctIdx = q.options.findIndex((o) => o.is_correct);
      const correctText = q.options[correctIdx]?.text || "-";
      const playerAnswer = answers.find((a) => a.question_index === qi);

      let ansHtml = '';
      if (playerAnswer) {
        const ansText = q.options[playerAnswer.answer_index]?.text || "(opción eliminada)";
        if (playerAnswer.is_correct) {
          ansHtml = `<span class="text-green">✓ Respuesta: ${ansText} (${playerAnswer.time_taken?.toFixed(1) || 0}s)</span>`;
        } else {
          ansHtml = `<span class="text-red">✗ Respuesta: ${ansText} (${playerAnswer.time_taken?.toFixed(1) || 0}s)</span>`;
        }
      } else {
        ansHtml = `<span class="text-gray">- Sin respuesta</span>`;
      }

      return `
        <div class="question-card">
          <p class="q-title">Pregunta ${qi + 1}: ${q.question}</p>
          <p class="q-correct">Opción Correcta: ${correctText}</p>
          <p class="q-player">${ansHtml}</p>
        </div>
      `;
    }).join('');

    return `
      <div class="player-detail">
        <div class="player-header">
          <h3>${p.avatar || '👤'} ${p.name || 'Anónimo'}</h3>
          <span>${p.score || 0} pts</span>
        </div>
        <div class="player-questions">
          ${qDetails}
        </div>
      </div>
    `;
  }).join('');

  const htmlContent = `
    <div class="header">
      <h1>Reporte de Evaluación - Quiz Brains</h1>
      <p><strong>Quiz:</strong> ${session.quiz_snapshot_title || "Quiz"}</p>
      <p><strong>Fecha:</strong> ${formatPeruDate(session.updated_date)}</p>
      <p><strong>PIN:</strong> ${session.game_pin}</p>
    </div>

    <div class="stats">
      <div class="stat-box">
        <span class="num">${players.length}</span>
        <span class="label">Jugadores</span>
      </div>
      <div class="stat-box">
        <span class="num">${questions.length}</span>
        <span class="label">Preguntas</span>
      </div>
    </div>

    <h2>Resultados por Jugador</h2>
    <table>
      <thead>
        <tr>
          <th>Jugador</th>
          <th>Correctas</th>
          <th>Incorrectas</th>
          <th>No respondidas</th>
          <th>Aciertos</th>
          <th>Puntaje</th>
        </tr>
      </thead>
      <tbody>
        ${playerRows}
      </tbody>
    </table>

    <h2>Detalle de Respuestas</h2>
    ${detailsHtml}
  `;

  await exportToPDF(htmlContent, `reporte_${session.game_pin}_${Date.now()}.pdf`);
}
