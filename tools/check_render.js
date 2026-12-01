#!/usr/bin/env node
/*
 * Browser render check: opens chapters in headless Chromium and reports
 * Mermaid diagrams that fail to render, widgets that fail to load,
 * KaTeX errors, JavaScript errors and horizontal overflow.
 *
 * tools/build.py checks structure; this checks what a reader actually sees.
 * Run both before committing any change to a chapter.
 *
 * Usage (from the repository root):
 *   npm install --no-save playwright && npx playwright install chromium   # once
 *   node tools/check_render.js                     # every page
 *   node tools/check_render.js p2-07 p8-04         # pages whose file name contains these strings
 *
 * The script starts its own static server on a free port, so nothing else needs to be running.
 * Exit code 1 if any page has a problem.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

let chromium;
try { ({ chromium } = require('playwright')); } catch (e) {
  console.error('Playwright is not installed. Run: npm install --no-save playwright && npx playwright install chromium');
  process.exit(2);
}

const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };

function serve() {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      const rel = decodeURIComponent(req.url.split('?')[0]);
      const file = path.join(ROOT, rel === '/' ? 'index.html' : rel);
      if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

(async () => {
  const only = process.argv.slice(2);
  const dir = path.join(ROOT, 'chapters');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.html') && !f.startsWith('_') && (!only.length || only.some(o => f.includes(o)))).sort();
  if (!files.length) { console.error('No matching chapter files.'); process.exit(2); }

  const server = await serve();
  const base = 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch();
  let bad = 0;

  for (const f of files) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errs = [];
    page.on('pageerror', e => errs.push('pageerror: ' + e.message.slice(0, 160)));
    page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 160)); });
    await page.goto(base + '/chapters/' + f, { waitUntil: 'load' });
    await page.waitForFunction(() => [...document.querySelectorAll('pre.mermaid')].every(n => n.querySelector('svg') || (n.previousElementSibling && n.previousElementSibling.classList.contains('diagram-error'))), null, { timeout: 90000 })
      .catch(() => errs.push('timed out waiting for diagrams to render'));
    await page.waitForTimeout(800);
    const r = await page.evaluate(() => ({
      mermaidFail: [...document.querySelectorAll('.diagram-error')].map(e => e.textContent.slice(0, 160) + ' || first line: ' + ((e.nextElementSibling && e.nextElementSibling.getAttribute('data-src')) || '').trim().split('\n')[0]),
      widgetsFail: [...document.querySelectorAll('.widget .w-fallback')].map(e => e.textContent),
      katexErr: document.querySelectorAll('.katex-error').length,
      overflow: document.documentElement.scrollWidth > window.innerWidth + 2
    }));
    const problems = r.mermaidFail.length + r.widgetsFail.length + r.katexErr + errs.length + (r.overflow ? 1 : 0);
    if (problems) bad++;
    console.log((problems ? 'PROBLEM ' : 'ok      ') + f);
    r.mermaidFail.forEach(m => console.log('   mermaid: ' + m));
    r.widgetsFail.forEach(m => console.log('   widget: ' + m));
    if (r.katexErr) console.log('   katex errors: ' + r.katexErr);
    if (r.overflow) console.log('   horizontal overflow at 1280px');
    errs.forEach(e => console.log('   ' + e));
    await page.close();
  }

  console.log(`\n${files.length} pages, ${bad} with problems`);
  await browser.close();
  server.close();
  process.exit(bad ? 1 : 0);
})();
