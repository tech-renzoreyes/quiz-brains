// ==========================================
// PDF GENERATION ENDPOINT (Puppeteer)
// ==========================================
const puppeteer = require('puppeteer');
let browserInstance = null;

async function getBrowser() {
  if (!browserInstance || !browserInstance.connected) {
    browserInstance = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
    });
  }
  return browserInstance;
}

function registerPdfRoutes({ app, logSystemError }) {
  app.post('/api/generate-pdf', async (req, res) => {
    const { html, filename } = req.body;
    if (!html) return res.status(400).json({ error: 'HTML content is required' });

    let page;
    try {
      const browser = await getBrowser();
      page = await browser.newPage();

      await page.setContent(html, { waitUntil: 'load' });
      await page.evaluateHandle('document.fonts.ready');

      const pdfBuffer = Buffer.from(await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '15mm',
          right: '15mm',
          bottom: '15mm',
          left: '15mm',
        },
        preferCSSPageSize: false,
      }));

      res.writeHead(200, {
        'Content-Type': 'application/octet-stream',
        'Content-Length': pdfBuffer.length,
        'Content-Disposition': `attachment; filename="${filename || 'reporte.pdf'}"`,
      });
      res.write(pdfBuffer);
      res.end();
    } catch (err) {
      logSystemError(err, 'PDF Generation');
      res.status(500).json({ error: 'Error generating PDF' });
    } finally {
      if (page) await page.close().catch(() => {});
    }
  });
}

module.exports = { registerPdfRoutes };
