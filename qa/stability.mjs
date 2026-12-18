// 3D technical stability: GLB/decoder load, fast scroll, context loss+restore, tab hide/show, orientation change, memory growth.
// node qa/stability.mjs <url> [chromium|webkit]
import { chromium, webkit } from '@playwright/test';
const [url, br = 'chromium'] = process.argv.slice(2);
const b = await (br === 'webkit' ? webkit : chromium).launch({ args: br === 'chromium' ? ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] : [] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: br === 'chromium', hasTouch: true });
const p = await ctx.newPage(); const errs = []; const req = [];
p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
p.on('response', (r) => { if (/\.glb|meshopt|ScissorsStage|three-/.test(r.url())) req.push(`${r.status()} ${r.url().split('/').pop()}`); });
await p.goto(url, { waitUntil: 'networkidle' });
await p.mouse.wheel(0, 10); await p.waitForTimeout(4000);
const d = () => p.evaluate(() => window.__stage?.debug() ?? null);
const r = (k, v) => console.log(k.padEnd(28), typeof v === 'object' ? JSON.stringify(v) : v);
let s = await d(); r('boot', s && { ready: s.ready, soft: s.soft, calls: s.calls, tris: s.tris, geos: s.geos, texs: s.texs });
r('network', req);
const H = await p.evaluate(() => document.documentElement.scrollHeight);
for (let i = 0; i < 12; i++) { await p.evaluate((y) => scrollTo(0, y), i % 2 ? 0 : Math.round(H * 0.45)); await p.waitForTimeout(60); }
await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(1500);
const m1 = await d(); r('after fast scroll x12', { geos: m1.geos, texs: m1.texs, p: m1.progress.toFixed(2) });
// context loss / restore
const lostOk = await p.evaluate(async () => { const c = document.querySelector('canvas'); const gl = c.getContext('webgl2') || c.getContext('webgl'); const ext = gl?.getExtension('WEBGL_lose_context'); if (!ext) return 'no-ext'; ext.loseContext(); await new Promise((f) => setTimeout(f, 600)); const lost = window.__stage.debug().lost; ext.restoreContext(); await new Promise((f) => setTimeout(f, 1500)); return { lostSeen: lost, lostAfter: window.__stage.debug().lost }; });
r('context loss/restore', lostOk);
await p.evaluate(() => scrollTo(0, 300)); await p.waitForTimeout(1200);
const shot = await p.locator('canvas').screenshot(); const { default: sharp } = await import('sharp');
const st = await sharp(shot).stats(); r('canvas non-empty after restore', st.channels.map((c) => Math.round(c.stdev)).join('/'));
// visibility hide/show
await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
await p.waitForTimeout(500);
await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
await p.evaluate(() => scrollTo(0, 600)); await p.waitForTimeout(1200); r('after tab hide/show', (await d()).progress.toFixed(3));
// orientation change
await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(1500); r('landscape layout', (await d()).layout);
await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(1500); r('portrait layout', (await d()).layout);
const ox = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); r('overflowX after rotate', ox);
// reload twice — renderer recreated, memory same
for (let i = 0; i < 2; i++) { await p.reload({ waitUntil: 'networkidle' }); await p.mouse.wheel(0, 10); await p.waitForTimeout(3500); }
const m2 = await d(); r('after 2 reloads', { ready: m2.ready, geos: m2.geos, texs: m2.texs });
r('console errors', errs.length ? errs : 0);
await b.close();
