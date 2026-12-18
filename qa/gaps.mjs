// Empty-screen audit: scrolls the whole page in 1/4-viewport steps and measures how much of each frame differs
// from its dominant background colour. Frames below the threshold are reported as "empty".
// usage: node qa/gaps.mjs <url> <outdir> [WxH] [chromium|webkit]
import { chromium, webkit } from '@playwright/test';
import sharp from 'sharp';
import fs from 'fs';
const [url, out, size = '1440x900', br = 'chromium'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const [w, h] = size.split('x').map(Number); const mob = w < 768;
const b = await (br === 'webkit' ? webkit : chromium).launch({ args: br === 'chromium' ? ['--use-angle=d3d11', '--ignore-gpu-blocklist'] : [] });
const p = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: mob && br === 'chromium', hasTouch: mob })).newPage();
await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(3000);
const H = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
const rows = [];
for (let y = 0, i = 0; y <= H; y += Math.round(h / 4), i++) {
  await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(900);
  const buf = await p.screenshot();
  const { data, info } = await sharp(buf).resize(160).raw().toBuffer({ resolveWithObject: true });
  const hist = new Map(); const px = info.width * info.height;
  for (let k = 0; k < data.length; k += info.channels) { const key = (data[k] >> 3) << 10 | (data[k + 1] >> 3) << 5 | (data[k + 2] >> 3); hist.set(key, (hist.get(key) || 0) + 1); }
  const bg = [...hist.entries()].sort((a, c) => c[1] - a[1])[0][0];
  const br0 = (bg >> 10) << 3, bg0 = ((bg >> 5) & 31) << 3, bb0 = (bg & 31) << 3; let diff = 0;
  for (let k = 0; k < data.length; k += info.channels) if (Math.abs(data[k] - br0) + Math.abs(data[k + 1] - bg0) + Math.abs(data[k + 2] - bb0) > 40) diff++;
  const content = diff / px; const sec = await p.evaluate(() => { const el = document.elementsFromPoint(innerWidth / 2, innerHeight / 2).find((e) => e.closest('section, footer')); const s = el?.closest('section, footer'); return s ? (s.id || s.className.split(' ')[0]) : '?'; });
  const prog = await p.evaluate(() => window.__stage?.debug().progress ?? null);
  rows.push({ i, y, sec, prog: prog === null ? '' : prog.toFixed(2), content: +(content * 100).toFixed(1) });
  if (content < 0.03) await p.screenshot({ path: `${out}/empty-${String(i).padStart(3, '0')}.png` });
}
for (const r of rows) console.log(`${r.content < 3 ? 'EMPTY' : '     '} #${r.i} y=${r.y} ${r.sec} p=${r.prog} content=${r.content}%`);
await b.close();
