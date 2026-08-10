/**
 * PDF Exporter — Core reusable engine for generating PDFs.
 *
 * Uses the server-side Puppeteer endpoint to render HTML with Chromium
 * and return a PDF for automatic download. Falls back to the browser's
 * native print dialog if the server is unavailable.
 *
 * USAGE (from any report module):
 *
 *   import { exportToPDF } from '@/lib/reports/pdfExporter';
 *   import { sharedStyles } from '@/lib/reports/styles';
 *
 *   const html = `<h1>Mi Reporte</h1><p>Contenido...</p>`;
 *   await exportToPDF(html, 'mi-reporte.pdf');
 *
 *   // Or with extra styles:
 *   await exportToPDF(html, 'mi-reporte.pdf', { extraStyles: '.custom { color: red; }' });
 */

import { sharedStyles } from './styles';

/**
 * Build a full standalone HTML document from content + styles.
 * @param {string} htmlContent - The report body HTML.
 * @param {string} title - Document title (used as default filename in print dialog).
 * @param {string} [extraStyles=''] - Additional CSS to inject after shared styles.
 * @returns {string} Complete HTML document.
 */
export function buildFullHtml(htmlContent, title, extraStyles = '') {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>${title}</title>
  <style>${sharedStyles}${extraStyles ? '\n' + extraStyles : ''}</style>
</head>
<body>
  <div class="report-container">
    ${htmlContent}
  </div>
</body>
</html>`;
}

/**
 * Export HTML content to a PDF file with automatic download.
 *
 * Sends the HTML to the server's Puppeteer endpoint for rendering.
 * If the server is unavailable, opens a print dialog as fallback.
 *
 * @param {string} htmlContent - The report body HTML (NOT a full document — headers/styles are added automatically).
 * @param {string} filename - The filename for the downloaded PDF.
 * @param {Object} [options] - Optional configuration.
 * @param {string} [options.extraStyles] - Additional CSS to inject.
 * @returns {Promise<void>}
 */
export async function exportToPDF(htmlContent, filename, options = {}) {
  const { extraStyles = '' } = options;
  const fullHtml = buildFullHtml(htmlContent, filename.replace('.pdf', ''), extraStyles);

  try {
    const response = await fetch('/api/generate-pdf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ html: fullHtml, filename }),
    });

    if (!response.ok) {
      throw new Error(`Server returned ${response.status}`);
    }

    // Trigger automatic download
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
    console.error("Error generating PDF via server:", e);
    console.warn("Falling back to browser print dialog via invisible iframe...");

    // Create a hidden iframe to prevent blank pop-up windows
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = 'none';
    document.body.appendChild(iframe);

    const iframeDoc = iframe.contentWindow.document;
    iframeDoc.open();
    iframeDoc.write(fullHtml);
    iframeDoc.close();

    iframe.onload = () => {
      setTimeout(() => {
        try {
          iframe.contentWindow.focus();
          iframe.contentWindow.print();
        } catch (err) {
          console.error("Error during fallback printing:", err);
        } finally {
          // Clean up the iframe to prevent memory leaks and hidden DOM elements
          const cleanup = () => {
            if (document.body.contains(iframe)) {
              document.body.removeChild(iframe);
            }
          };
          
          // Use modern onafterprint event if available
          if ('onafterprint' in iframe.contentWindow) {
            iframe.contentWindow.onafterprint = cleanup;
          }
          
          // Safety fallback timeout to ensure it gets removed
          setTimeout(cleanup, 120000); // 2 minutes max lifetime
        }
      }, 500); // Small delay to let rendering stabilize before printing
    };
  }
}
