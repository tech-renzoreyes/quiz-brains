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

export function generateGameReport(session) {
  const questions = session.quiz_snapshot_questions || [];
  const players = session.players || [];
  
  // Build Player Rows
  const playerRows = players.map((p, idx) => {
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

  const html = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <title>Reporte - Quiz Brains</title>
      <style>
        body { font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f3f4f6; color: #1f2937; margin: 0; padding: 20px; }
        .container { max-w-4xl; margin: 0 auto; background: white; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); padding: 30px; max-width: 900px; }
        .header { background: linear-gradient(135deg, #4f46e5, #7c3aed); color: white; padding: 30px; border-radius: 12px; margin-bottom: 30px; }
        .header h1 { margin: 0 0 10px 0; font-size: 28px; font-weight: 900; }
        .header p { margin: 5px 0; opacity: 0.9; }
        .stats { display: flex; gap: 20px; margin-bottom: 30px; }
        .stat-box { background: #f8fafc; padding: 15px 20px; border-radius: 8px; border: 1px solid #e2e8f0; flex: 1; text-align: center; }
        .stat-box .num { font-size: 24px; font-weight: bold; color: #4f46e5; display: block; }
        .stat-box .label { font-size: 13px; color: #64748b; text-transform: uppercase; font-weight: bold; }
        h2 { border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; margin-top: 40px; color: #111827; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
        th, td { text-align: left; padding: 12px 15px; border-bottom: 1px solid #e2e8f0; }
        th { background: #f8fafc; font-weight: bold; color: #475569; text-transform: uppercase; font-size: 12px; }
        .text-green { color: #16a34a; font-weight: bold; }
        .text-red { color: #dc2626; font-weight: bold; }
        .text-gray { color: #94a3b8; font-weight: bold; }
        .font-bold { font-weight: bold; }
        
        .player-detail { border: 1px solid #e2e8f0; border-radius: 8px; margin-bottom: 20px; overflow: hidden; }
        .player-header { background: #f8fafc; padding: 15px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; }
        .player-header h3 { margin: 0; font-size: 18px; }
        .player-header span { font-weight: bold; color: #4f46e5; background: #e0e7ff; padding: 4px 12px; border-radius: 20px; }
        .player-questions { padding: 15px; display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
        .question-card { background: #ffffff; border: 1px solid #e2e8f0; padding: 12px; border-radius: 6px; box-shadow: 0 1px 2px rgba(0,0,0,0.05); }
        .q-title { margin: 0 0 8px 0; font-weight: bold; font-size: 14px; }
        .q-correct { margin: 0 0 4px 0; font-size: 13px; color: #16a34a; }
        .q-player { margin: 0; font-size: 13px; }
      </style>
    </head>
    <body>
      <div class="container">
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
      </div>
    </body>
    </html>
  `;

  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `reporte_${session.game_pin}_${Date.now()}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function generatePlayerIndividualReport(session, playerName) {
  const playerState = session.players.find(p => p.nickname === playerName);
  
  if (!playerState) {
    alert("No se encontraron resultados para tu jugador.");
    return;
  }

  const score = playerState.score || 0;
  const totalQuestions = session.quiz_snapshot_questions?.length || 0;
  
  // En el lado del jugador, las respuestas son un array de objetos: { is_correct, answer }
  const myAnswers = playerState.answers || [];
  const correct = myAnswers.filter(a => a.is_correct).length;
  const wrong = myAnswers.length - correct;
  const unanswered = totalQuestions - myAnswers.length;
  
  const detailsHtml = myAnswers.map((ans, i) => {
    let color = ans.is_correct ? "#22c55e" : "#ef4444";
    return `
      <div class="question-box" style="border-left-color: ${color}">
        <h3>Pregunta ${i + 1}</h3>
        <p><strong>Resultado:</strong> <span style="color: ${color}; font-weight: bold;">${ans.is_correct ? '¡Correcto!' : 'Incorrecto'}</span></p>
      </div>
    `;
  }).join('');

  const html = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <title>Reporte de ${playerName}</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #f8fafc; color: #0f172a; padding: 40px; }
        .container { max-width: 800px; margin: 0 auto; background: white; padding: 40px; border-radius: 16px; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); }
        .header { text-align: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 30px; }
        h1 { color: #4338ca; margin-bottom: 5px; }
        .stats { display: flex; gap: 20px; justify-content: center; margin-bottom: 30px; }
        .stat-box { background: #f1f5f9; padding: 15px 25px; border-radius: 12px; text-align: center; flex: 1; }
        .stat-box.green { background: #dcfce7; color: #166534; }
        .stat-box.red { background: #fee2e2; color: #991b1b; }
        .stat-box.yellow { background: #fef3c7; color: #92400e; }
        .question-box { background: #f8fafc; padding: 20px; border-radius: 12px; margin-bottom: 15px; border-left: 4px solid #4338ca; }
        h3 { margin-top: 0; color: #334155; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Reporte Individual - Quiz Brains</h1>
          <h2>Jugador: ${playerName}</h2>
          <p>Quiz: ${session.quiz_snapshot_title || 'Quiz'}</p>
        </div>
        
        <div class="stats">
          <div class="stat-box"><h2>${score}</h2><p>Puntos</p></div>
          <div class="stat-box green"><h2>${correct}</h2><p>Correctas</p></div>
          <div class="stat-box red"><h2>${wrong}</h2><p>Incorrectas</p></div>
          <div class="stat-box yellow"><h2>${unanswered}</h2><p>No Respondidas</p></div>
        </div>

        <h2>Resumen de Respuestas</h2>
        ${detailsHtml || '<p>No respondiste ninguna pregunta.</p>'}
      </div>
    </body>
    </html>
  `;

  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `reporte_individual_${playerName}_${session.game_pin}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}