/**
 * Shared CSS styles for all PDF reports.
 *
 * These styles are designed for Chromium's print renderer (Puppeteer)
 * and support page-break rules, proper margins, and print colors.
 *
 * To add styles for a new report type, extend this string or create
 * a report-specific style string and concatenate it.
 */
export const sharedStyles = `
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

  /* Header */
  .header { background: linear-gradient(135deg, #4f46e5, #7c3aed); color: white; padding: 25px 30px; border-radius: 10px; margin-bottom: 25px; }
  .header h1 { margin: 0 0 8px 0; font-size: 24px; font-weight: 900; }
  .header p { margin: 4px 0; opacity: 0.9; font-size: 14px; }

  /* Stats row */
  .stats { display: flex; gap: 15px; margin-bottom: 25px; }
  .stat-box { background: #f8fafc; padding: 12px 16px; border-radius: 8px; border: 1px solid #e2e8f0; flex: 1; text-align: center; }
  .stat-box .num { font-size: 22px; font-weight: bold; color: #4f46e5; display: block; }
  .stat-box .label { font-size: 11px; color: #64748b; text-transform: uppercase; font-weight: bold; }
  .stat-box.green { background: #dcfce7; color: #166534; }
  .stat-box.red { background: #fee2e2; color: #991b1b; }
  .stat-box.yellow { background: #fef3c7; color: #92400e; }

  /* Section headings */
  h2 { border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; margin-top: 30px; margin-bottom: 15px; color: #111827; font-size: 18px; page-break-after: avoid; }

  /* Tables */
  table { width: 100%; border-collapse: collapse; margin-bottom: 25px; }
  th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #e2e8f0; font-size: 13px; }
  th { background: #f8fafc; font-weight: bold; color: #475569; text-transform: uppercase; font-size: 11px; }
  tr { page-break-inside: avoid; }

  /* Text colors */
  .text-green { color: #16a34a; font-weight: bold; }
  .text-red { color: #dc2626; font-weight: bold; }
  .text-gray { color: #94a3b8; font-weight: bold; }
  .font-bold { font-weight: bold; }

  /* Player detail cards */
  .player-detail { border: 1px solid #e2e8f0; border-radius: 8px; margin-bottom: 18px; overflow: hidden; page-break-inside: avoid; }
  .player-header { background: #f8fafc; padding: 12px 15px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; }
  .player-header h3 { margin: 0; font-size: 16px; }
  .player-header span { font-weight: bold; color: #4f46e5; background: #e0e7ff; padding: 3px 10px; border-radius: 20px; font-size: 13px; }
  .player-questions { padding: 12px; display: flex; flex-direction: column; gap: 12px; }
  .question-card { background: #ffffff; border: 1px solid #e2e8f0; padding: 12px; border-radius: 8px; page-break-inside: avoid; }
  .q-title { margin: 0 0 6px 0; font-weight: bold; font-size: 13px; }
  .q-correct { margin: 0 0 3px 0; font-size: 12px; color: #16a34a; }
  .q-player { margin: 0; font-size: 12px; }

  /* Individual report header */
  .ind-header { text-align: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 18px; margin-bottom: 25px; }
  .ind-header h1 { color: #4338ca; margin-bottom: 5px; font-size: 24px; }

  /* Question boxes */
  .question-box { background: #f8fafc; padding: 18px; border-radius: 10px; margin-bottom: 12px; border-left: 4px solid #4338ca; page-break-inside: avoid; }
  .question-box h3 { margin-top: 0; margin-bottom: 8px; color: #334155; font-size: 15px; }
`;
