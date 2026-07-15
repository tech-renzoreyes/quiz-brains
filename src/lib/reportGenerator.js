import { jsPDF } from "jspdf";

// Sanitize text for jsPDF standard fonts (WinAnsi/CP1252)
// Removes emojis and symbols not supported, keeps Latin-1 characters
function sanitize(text) {
  if (!text) return "";
  return String(text)
    .replace(/✓/g, "OK")
    .replace(/✗/g, "X")
    .replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\uFE0F]/gu, "")
    .replace(/[^\x00-\xFF]/g, "?")
    .trim();
}

// Format date in Peru timezone (America/Lima, UTC-5)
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
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const questions = session.quiz_snapshot_questions || [];
  const players = session.players || [];
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  let y = margin;

  const addPageIfNeeded = (needed = 10) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  // Header
  doc.setFillColor(99, 102, 241);
  doc.rect(0, 0, pageWidth, 28, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text(sanitize("Reporte de Evaluacion - QuizBlitz"), margin, 13);
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text(sanitize(session.quiz_snapshot_title || "Quiz"), margin, 20);
  doc.text(sanitize(`Fecha: ${formatPeruDate(session.updated_date)}`), margin, 25);

  y = 36;
  doc.setTextColor(0, 0, 0);

  // Summary stats
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Resumen General", margin, y);
  y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(sanitize(`Jugadores: ${players.length}    |    Preguntas: ${questions.length}    |    PIN: ${session.game_pin}`), margin, y);
  y += 8;

  // Per-player summary table
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Resultados por Jugador", margin, y);
  y += 6;

  // Table header
  const colX = [margin, margin + 60, margin + 105, margin + 130, margin + 160];
  doc.setFillColor(238, 238, 238);
  doc.rect(margin, y - 4, pageWidth - margin * 2, 8, "F");
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text("Jugador", colX[0], y);
  doc.text("Correctas", colX[1], y);
  doc.text("Incorrectas", colX[2], y);
  doc.text("Aciertos %", colX[3], y);
  doc.text("Puntaje", colX[4], y);
  y += 8;

  doc.setFont("helvetica", "normal");
  players.forEach((p, idx) => {
    addPageIfNeeded(8);
    const answers = p.answers || [];
    const correct = answers.filter((a) => a.is_correct).length;
    const incorrect = answers.length - correct;
    const accuracy = questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0;
    const bgColor = idx % 2 === 0 ? [248, 248, 252] : [255, 255, 255];
    doc.setFillColor(bgColor[0], bgColor[1], bgColor[2]);
    doc.rect(margin, y - 4, pageWidth - margin * 2, 8, "F");
    doc.setTextColor(0, 0, 0);
    doc.text(sanitize(`${p.avatar} ${p.name}`), colX[0], y);
    doc.text(String(correct), colX[1], y);
    doc.text(String(incorrect), colX[2], y);
    doc.text(`${accuracy}%`, colX[3], y);
    doc.text(String(p.score || 0), colX[4], y);
    y += 8;
  });
  y += 6;

  // Detailed answers section
  addPageIfNeeded(20);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("Detalle de Respuestas", margin, y);
  y += 8;

  players.forEach((player) => {
    addPageIfNeeded(14);
    doc.setFillColor(99, 102, 241);
    doc.rect(margin, y - 5, pageWidth - margin * 2, 8, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text(sanitize(`${player.avatar} ${player.name} - ${player.score || 0} pts`), margin + 2, y);
    y += 10;

    questions.forEach((q, qi) => {
      addPageIfNeeded(12);
      doc.setTextColor(0, 0, 0);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text(sanitize(`P${qi + 1}: ${q.question}`), margin, y, { maxWidth: pageWidth - margin * 2 });
      y += 5;

      const correctIdx = q.options.findIndex((o) => o.is_correct);
      const correctText = q.options[correctIdx]?.text || "-";
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(22, 163, 74);
      doc.text(sanitize(`Correcta: ${correctText}`), margin + 3, y, { maxWidth: pageWidth - margin * 2 - 3 });
      y += 5;

      const playerAnswer = (player.answers || []).find((a) => a.question_index === qi);
      if (playerAnswer) {
        const ansText = q.options[playerAnswer.answer_index]?.text || "(sin respuesta)";
        doc.setTextColor(playerAnswer.is_correct ? 22 : 220, playerAnswer.is_correct ? 163 : 38, playerAnswer.is_correct ? 74 : 38);
        doc.text(sanitize(`Respuesta: ${ansText} ${playerAnswer.is_correct ? "OK" : "X"}    (${playerAnswer.time_taken?.toFixed(1) || 0}s)`), margin + 3, y, { maxWidth: pageWidth - margin * 2 - 3 });
      } else {
        doc.setTextColor(150, 150, 150);
        doc.text("Respuesta: (sin respuesta)", margin + 3, y);
      }
      y += 8;
    });
    y += 4;
  });

  // Footer page numbers
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(`Pagina ${i} de ${pageCount}`, pageWidth - margin, pageHeight - 5, { align: "right" });
  }

  doc.save(`reporte_${session.game_pin}_${Date.now()}.pdf`);
}