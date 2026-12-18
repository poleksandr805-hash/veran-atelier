// Visual QA: screenshots of the scroll story + sections. usage: node qa/shots.mjs <url> <outdir> <device: desktop|mobile|...> [browser]
import { chromium, webkit, devices } from '@playwright/test';
import fs from 'fs';
const [url, out, dev = 'desktop', br = 'chromium'] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const ctxOpts = dev === 'mobile' ? { ...devices['iPhone 15 Pro'] } : dev.includes('x') ? { viewport: { width: +dev.split('x')[0], height: +dev.split('x')[1] } } : { viewport: { width: 1440, height: 900 } };
if (br === 'chromium' && ctxOpts.defaultBrowserType) delete ctxOpts.defaultBrowserType;
const b = await (br === 'webkit' ? webkit : chromium).launch({ args: br === 'chromium' ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : [] });
const ctx = await b.newContext(ctxOpts); const p = await ctx.newPage();
const errs = [];
p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(String(e)));
p.on('requestfailed', (r) => errs.push('REQFAIL ' + r.url()));
p.on('response', (r) => r.status() >= 400 && errs.push(`HTTP ${r.status()} ${r.url()}`));
await p.goto(url, { waitUntil: 'networkidle' });
await p.waitForFunction(() => window.__stage?.debug().ready, null, { timeout: 30000 }).catch(() => errs.push('stage not ready'));
await p.waitForTimeout(2600);
await p.screenshot({ path: `${out}/00-hero.png` });
const geo = await p.evaluate(() => { const s = document.querySelector('.story'); return { top: s.offsetTop, h: s.offsetHeight, vh: innerHeight }; });
const ps = (process.env.PS || '0.08,0.25,0.4,0.5,0.6,0.645,0.68,0.75,0.85,0.97').split(',').map(Number);
for (const q of ps) {
  await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), geo.top + q * (geo.h - geo.vh));
  await p.waitForTimeout(1700);
  await p.screenshot({ path: `${out}/s${String(Math.round(q * 1000)).padStart(4, '0')}.png` });
}
if (!process.env.NOSECT) for (const id of ['uslugi', 'galeria', 'doswiadczenie', 'rezerwacja', 'kontakt']) {
  await p.evaluate((id) => { const el = document.getElementById(id); window.scrollTo({ top: el.offsetTop, behavior: 'instant' }); }, id);
  await p.waitForTimeout(1300);
  await p.screenshot({ path: `${out}/x-${id}.png` });
}
if (!process.env.NOSECT) { await p.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' })); await p.waitForTimeout(1000); await p.screenshot({ path: `${out}/x-footer.png` }); }
const info = await p.evaluate(() => ({ dbg: window.__stage?.debug(), overflowX: document.documentElement.scrollWidth - innerWidth }));
console.log(JSON.stringify(info)); console.log('ERRORS', errs.length, errs.slice(0, 8).join('\n'));
await b.close();
