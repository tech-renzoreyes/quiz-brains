/**
 * Reports Module — Public API
 *
 * Import everything you need from this single entry point:
 *
 *   import { generateGameReport, generatePlayerIndividualReport } from '@/lib/reports';
 *
 * To create a NEW report type in the future:
 *
 *   1. Create a new file in this folder (e.g., classReport.js)
 *   2. Import { exportToPDF } from './pdfExporter'
 *   3. Build your HTML content
 *   4. Call: await exportToPDF(htmlContent, 'filename.pdf')
 *   5. Export your function from this index.js
 *
 * The PDF engine, styles, and utilities are all reusable.
 */

// Report generators
export { generateGameReport } from './gameReport';
export { generatePlayerIndividualReport } from './playerReport';

// Core utilities (for building custom reports)
export { exportToPDF, buildFullHtml } from './pdfExporter';
export { sharedStyles } from './styles';
export { formatPeruDate, getDifficultyLabel, getPlayerStats, renderQuestionOptionsHtml } from './utils';
