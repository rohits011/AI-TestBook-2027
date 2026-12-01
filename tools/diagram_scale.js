#!/usr/bin/env node
// Report how far each Mermaid diagram is shrunk to fit its column at desktop width (1440px).
//
//   node tools/diagram_scale.js [chapter-id-prefix ...] [--all]
//
// scale = displayed width / natural width. Labels are drawn at 14px, so a scale below 0.72
// makes them smaller than ~10px. book.js stops shrinking there and lets the diagram scroll
// sideways instead, which is acceptable for a detailed body figure but not for a chapter's
// "big picture" hero figure, which must be readable at a glance.
// By default only diagrams below 0.72 are listed; --all lists every diagram.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');

const root = path.resolve(__dirname, '..');
const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
const showAll = process.argv.includes('--all');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.json': 'application/json' };

const srv = http.createServer((q, r) => {
  let p = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  if (p.endsWith('/')) p += 'index.html';
  fs.readFile(p, (e, d) => {
    if (e) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
    r.end(d);
  });
}).listen(0);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const files = fs.readdirSync(path.join(root, 'chapters'))
    .filter(f => /^p\d.*\.html$/.test(f) && (!args.length || args.some(a => f.startsWith(a))));
  let heroBad = 0;
  for (const f of files) {
    await page.goto(`http://localhost:${srv.address().port}/chapters/${f}`);
    await page.waitForFunction(() => [...document.querySelectorAll('pre.mermaid')]
      .every(n => n.querySelector('svg') || n.previousElementSibling?.classList?.contains('diagram-error')),
      { timeout: 60000 }).catch(() => {});
    const rows = await page.evaluate(() => [...document.querySelectorAll('pre.mermaid svg')].map(s => {
      const vb = s.viewBox.baseVal, col = s.parentNode.clientWidth;
      return {
        hero: !!s.closest('.hero-figure'),
        scale: +(Math.min(1, col / vb.width)).toFixed(2),
        natural: Math.round(vb.width), col,
        cap: (s.closest('figure')?.querySelector('figcaption')?.textContent || '').trim().slice(0, 60),
      };
    }));
    for (const r of rows) {
      const bad = r.scale < 0.72;
      if (bad && r.hero) heroBad++;
      if (bad || showAll) console.log(`${f}  ${r.hero ? 'HERO' : '    '}  scale ${r.scale.toFixed(2)}  natural ${r.natural}px / column ${r.col}px  ${bad ? 'TOO SMALL' : 'ok'}  ${r.cap}`);
    }
  }
  console.log(`\n${files.length} pages, ${heroBad} hero figure(s) below scale 0.72`);
  await browser.close(); srv.close();
  process.exit(heroBad ? 1 : 0);
})();
