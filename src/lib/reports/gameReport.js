/**
 * Game Report — General report for a complete quiz session.
 *
 * Shows a summary of all players, scores, and detailed answers per player.
 */

import { exportToPDF } from './pdfExporter';
import { formatPeruDate } from './utils';

function renderQuestionOptionsHtml(q, playerAnswer) {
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

/**
 * Generate and download a PDF report for the entire game session.
 * @param {Object} session - The game session object from the server.
 */
export async function generateGameReport(session) {
  const questions = session.quiz_snapshot_questions || [];
  const players = session.players || [];

  const difficultyMap = {
    facil: "Fácil",
    medio: "Medio",
    dificil: "Difícil"
  };
  const rawDifficulty = session.quiz_snapshot_settings?.ai_difficulty || "medio";
  const difficultyLabel = difficultyMap[rawDifficulty] || "Medio";

  const evalDate = session.created_at || session.updated_date || session.updated_at;
  const formattedDate = evalDate ? formatPeruDate(evalDate) : "Fecha no disponible";

  // Calculate global average response time
  const allTimes = players.flatMap(p => (p.answers || []).map(a => a.time_taken)).filter(t => typeof t === 'number');
  const globalAvgTime = allTimes.length > 0 ? (allTimes.reduce((sum, t) => sum + t, 0) / allTimes.length).toFixed(1) + "s" : 'N/A';

  const playerRows = players.map((p) => {
    const answers = p.answers || [];
    const correct = answers.filter((a) => a.is_correct).length;
    const incorrect = answers.filter((a) => !a.is_correct).length;
    const unanswered = questions.length - answers.length;
    const accuracy = questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0;

    // Average response time for this player
    const validTimes = answers.map(a => a.time_taken).filter(t => typeof t === 'number');
    const avgTime = validTimes.length > 0 ? (validTimes.reduce((sum, t) => sum + t, 0) / validTimes.length).toFixed(1) + "s" : '-';

    return `
      <tr>
        <td>${p.avatar || '👤'} ${p.name || 'Anónimo'}</td>
        <td class="text-green">${correct}</td>
        <td class="text-red">${incorrect}</td>
        <td class="text-gray">${unanswered}</td>
        <td>${accuracy}%</td>
        <td>${avgTime}</td>
        <td class="font-bold">${p.score || 0}</td>
      </tr>
    `;
  }).join('');

  // Calculate average response time per question
  const questionTimesHtml = questions.map((q, qi) => {
    const playerTimes = players
      .map(p => p.answers?.find(a => a.question_index === qi)?.time_taken)
      .filter(t => typeof t === 'number');
    const avgQTime = playerTimes.length > 0 ? (playerTimes.reduce((sum, t) => sum + t, 0) / playerTimes.length).toFixed(1) + "s" : 'Sin respuestas';
    return `
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; padding: 10px; border-radius: 6px; font-size: 13px; margin-bottom: 8px;">
        <strong>Pregunta ${qi + 1}:</strong> ${q.question}<br/>
        <span style="color: #4f46e5; font-weight: bold;">Tiempo promedio de respuesta: ${avgQTime}</span>
      </div>
    `;
  }).join('');

  const detailsHtml = players.map((p) => {
    const answers = p.answers || [];
    const qDetails = questions.map((q, qi) => {
      const playerAnswer = answers.find((a) => a.question_index === qi);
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
        <div class="question-card" style="margin-bottom: 12px; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; background: #ffffff;">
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

    return `
      <div style="page-break-inside: avoid; margin-bottom: 25px;">
        <h3 style="font-size: 15px; font-weight: bold; border-bottom: 2px solid #cbd5e1; padding-bottom: 6px; margin-bottom: 12px; color: #1e293b; display: flex; justify-content: space-between; align-items: center; margin-top: 15px;">
          <span>${p.avatar || '👤'} ${p.name || 'Anónimo'}</span>
          <span style="font-size: 12px; background: #e0e7ff; color: #4f46e5; padding: 2px 8px; border-radius: 10px; font-weight: bold;">${p.score || 0} pts</span>
        </h3>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${qDetails}
        </div>
      </div>
    `;
  }).join('');

  const htmlContent = `
    <div class="ind-header">
      <h1>Reporte de Evaluación - Quiz Brains</h1>
      <p style="color: #64748b; font-weight: bold; margin-bottom: 4px; font-size: 16px;">Quiz: ${session.quiz_snapshot_title || 'Quiz'}</p>
      <p style="color: #64748b; font-size: 14px; margin-top: 0; margin-bottom: 12px;"><strong>Dificultad (IA):</strong> ${difficultyLabel} | <strong>PIN:</strong> ${session.game_pin}</p>
      <div style="display: inline-block; border: 2px solid #4f46e5; color: #4f46e5; background: #eeebff; padding: 6px 14px; border-radius: 8px; font-weight: bold; font-size: 13px; margin-top: 5px; margin-bottom: 5px;">
        📅 Fecha de la Evaluación: ${formattedDate}
      </div>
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
      <div class="stat-box">
        <span class="num">${globalAvgTime}</span>
        <span class="label">Tiempo Promedio</span>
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
          <th>Tiempo Prom.</th>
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
