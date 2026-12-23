// ==========================================
// SERVER-SIDE GAME ENGINE LOOP (INFALIBLE)
// ==========================================
function startGameEngineLoop({ games, saveDb }) {
  setInterval(() => {
    const now = Date.now();
    let dbChanged = false;

    Object.values(games).forEach((session) => {
      if (!session || !session.status || session.status === 'lobby' || session.status === 'finished') {
        return;
      }

      // El servidor solo gestiona automáticamente las partidas con auto_advance activo
      if (!session.auto_advance) {
        return;
      }

      const currentIndex = session.current_question_index || 0;
      const questions = session.quiz_snapshot_questions || [];
      const totalQuestions = questions.length;
      const currentQ = questions[currentIndex];

      // 1. Conteo inicial (3.5 segundos)
      if (session.status === 'countdown') {
        const startTime = new Date(session.question_start_time || session.phase_start_time || now).getTime();
        if (now - startTime >= 3500) {
          session.status = 'question';
          session.current_question_index = 0;
          session.question_start_time = new Date().toISOString();
          session.phase_start_time = now;
          dbChanged = true;
        }
      }
      // 2. Conteo entre preguntas (3.5 segundos)
      else if (session.status === 'next_countdown') {
        const startTime = new Date(session.question_start_time || session.phase_start_time || now).getTime();
        if (now - startTime >= 3500) {
          const nextIndex = (session.current_question_index || 0) + 1;
          if (nextIndex >= totalQuestions) {
            session.status = 'finished';
            session.phase_start_time = now;
          } else {
            session.status = 'question';
            session.current_question_index = nextIndex;
            session.question_start_time = new Date().toISOString();
            session.phase_start_time = now;
          }
          dbChanged = true;
        }
      }
      // 3. Pregunta en curso (Tiempo límite o todos respondieron)
      else if (session.status === 'question') {
        const timeLimit = (currentQ?.time_limit || 20) * 1000;
        const startTime = new Date(session.question_start_time || now).getTime();
        const elapsed = now - startTime;

        const players = session.players || [];
        const allAnswered =
          players.length > 0 &&
          players.every((p) =>
            (p.answers || []).some((a) => a.question_index === currentIndex)
          );

        if (elapsed >= timeLimit || allAnswered) {
          session.status = 'results';
          session.phase_start_time = now;
          dbChanged = true;
        }
      }
      // 4. Pantalla de Resultados (5 segundos)
      else if (session.status === 'results') {
        const startTime = session.phase_start_time || now;
        if (now - startTime >= 5000) {
          const showLeaderboard = session.quiz_snapshot_settings?.show_leaderboard !== false;
          if (showLeaderboard) {
            session.status = 'leaderboard';
            session.phase_start_time = now;
          } else {
            const nextIndex = currentIndex + 1;
            if (nextIndex >= totalQuestions) {
              session.status = 'finished';
              session.phase_start_time = now;
            } else {
              session.status = 'next_countdown';
              session.question_start_time = new Date().toISOString();
              session.phase_start_time = now;
            }
          }
          dbChanged = true;
        }
      }
      // 5. Pantalla de Clasificación / Podio intermedio (5 segundos)
      else if (session.status === 'leaderboard') {
        const startTime = session.phase_start_time || now;
        if (now - startTime >= 5000) {
          const nextIndex = currentIndex + 1;
          if (nextIndex >= totalQuestions) {
            session.status = 'finished';
            session.phase_start_time = now;
          } else {
            session.status = 'next_countdown';
            session.question_start_time = new Date().toISOString();
            session.phase_start_time = now;
          }
          dbChanged = true;
        }
      }
    });

    if (dbChanged) {
      saveDb();
    }
  }, 500);
}

module.exports = { startGameEngineLoop };
