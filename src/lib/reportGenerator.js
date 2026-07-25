// Format date in Peru timezone
function formatPeruDate(date) {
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

// Shared styles for PDF reports — optimized for print rendering
const sharedStyles = `
  * { box-sizing: border-box; }
  body {
    margin: 0; padding: 0;
    font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    color: #1f2937;
    background: #ffffff;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .report-container { max-width: 100%; padding: 0; }
  .header { background: linear-gradient(135deg, #4f46e5, #7c3aed); color: white; padding: 25px 30px; border-radius: 10px; margin-bottom: 25px; }
  .header h1 { margin: 0 0 8px 0; font-size: 24px; font-weight: 900; }
  .header p { margin: 4px 0; opacity: 0.9; font-size: 14px; }
  .stats { display: flex; gap: 15px; margin-bottom: 25px; }
  .stat-box { background: #f8fafc; padding: 12px 16px; border-radius: 8px; border: 1px solid #e2e8f0; flex: 1; text-align: center; }
  .stat-box .num { font-size: 22px; font-weight: bold; color: #4f46e5; display: block; }
  .stat-box .label { font-size: 11px; color: #64748b; text-transform: uppercase; font-weight: bold; }
  h2 { border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; margin-top: 30px; margin-bottom: 15px; color: #111827; font-size: 18px; page-break-after: avoid; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 25px; }
  th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #e2e8f0; font-size: 13px; }
  th { background: #f8fafc; font-weight: bold; color: #475569; text-transform: uppercase; font-size: 11px; }
  tr { page-break-inside: avoid; }
  .text-green { color: #16a34a; font-weight: bold; }
  .text-red { color: #dc2626; font-weight: bold; }
  .text-gray { color: #94a3b8; font-weight: bold; }
  .font-bold { font-weight: bold; }

  .player-detail { border: 1px solid #e2e8f0; border-radius: 8px; margin-bottom: 18px; overflow: hidden; page-break-inside: avoid; }
  .player-header { background: #f8fafc; padding: 12px 15px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; }
  .player-header h3 { margin: 0; font-size: 16px; }
  .player-header span { font-weight: bold; color: #4f46e5; background: #e0e7ff; padding: 3px 10px; border-radius: 20px; font-size: 13px; }
  .player-questions { padding: 12px; display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .question-card { background: #ffffff; border: 1px solid #e2e8f0; padding: 10px; border-radius: 6px; }
  .q-title { margin: 0 0 6px 0; font-weight: bold; font-size: 13px; }
  .q-correct { margin: 0 0 3px 0; font-size: 12px; color: #16a34a; }
  .q-player { margin: 0; font-size: 12px; }

  .ind-header { text-align: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 18px; margin-bottom: 25px; }
  .ind-header h1 { color: #4338ca; margin-bottom: 5px; font-size: 24px; }
  .stat-box.green { background: #dcfce7; color: #166534; }
  .stat-box.red { background: #fee2e2; color: #991b1b; }
  .stat-box.yellow { background: #fef3c7; color: #92400e; }
  .question-box { background: #f8fafc; padding: 18px; border-radius: 10px; margin-bottom: 12px; border-left: 4px solid #4338ca; page-break-inside: avoid; }
  .question-box h3 { margin-top: 0; margin-bottom: 8px; color: #334155; font-size: 15px; }
`;

/**
 * Build a full standalone HTML document from the report content.
 */
function buildFullHtml(htmlContent, title) {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>${title}</title>
  <style>${sharedStyles}</style>
</head>
<body>
  <div class="report-container">
    ${htmlContent}
  </div>
</body>
</html>`;
}

/**
 * Send HTML to the server's Puppeteer endpoint for PDF generation.
 * The server renders it with headless Chromium (same engine as the browser)
 * and returns the PDF for automatic download — no print dialog needed.
 */
async function exportToPDF(htmlContent, filename) {
  const fullHtml = buildFullHtml(htmlContent, filename.replace('.pdf', ''));

  try {
    const response = await fetch('/api/generate-pdf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ html: fullHtml, filename }),
    });

    if (!response.ok) {
      throw new Error(`Server returned ${response.status}`);
    }

    // Download the PDF automatically
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (e) {
    console.error("Error generating PDF:", e);
    // Fallback: open print dialog if server is unavailable
    console.warn("Falling back to browser print dialog...");
    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) {
      alert('No se pudo generar el PDF. Verifica que el servidor esté corriendo.');
      return;
    }
    const fallbackHtml = buildFullHtml(htmlContent, filename.replace('.pdf', ''));
    printWindow.document.open();
    printWindow.document.write(fallbackHtml);
    printWindow.document.close();
    printWindow.onload = () => {
      setTimeout(() => { printWindow.focus(); printWindow.print(); }, 300);
    };
  }
}

export async function generateGameReport(session) {
  const questions = session.quiz_snapshot_questions || [];
  const players = session.players || [];

  // Build Player Rows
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

  // Build Detailed Answers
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