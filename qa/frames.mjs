// Deterministic scroll film: step scroll → screenshot each frame → ffmpeg. usage: node qa/frames.mjs <url> <framesdir> desktop|mobile
import { chromium, devices } from '@playwright/test';
import fs from 'fs';
const [url, dir, dev] = process.argv.slice(2); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
const mob = dev === 'mobile'; const FPS = 25;
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const base = mob ? { ...devices['iPhone 15 Pro'], deviceScaleFactor: 2 } : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 };
delete base.defaultBrowserType;
const p = await (await b.newContext(base)).newPage();
await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.__stage?.debug().ready);
let n = 0; const snap = async () => { await p.screenshot({ path: `${dir}/f${String(n++).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 86 }); };
// intro: 2.4 s real time at ~FPS
const t0 = Date.now(); while (Date.now() - t0 < 2600) { await snap(); await p.waitForTimeout(Math.max(0, 1000 / FPS - 30)); }
const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const glide = async (a, z, sec) => { const N = Math.round(sec * FPS); for (let i = 1; i <= N; i++) { await p.evaluate((y) => scrollTo(0, y), a + (z - a) * ease(i / N)); await p.waitForTimeout(34); await snap(); } };
const hold = async (sec) => { for (let i = 0; i < sec * FPS; i++) { await p.waitForTimeout(34); await snap(); } };
const storyEnd = await p.evaluate(() => { const s = document.querySelector('.story'); return s.offsetTop + s.offsetHeight - innerHeight; });
await hold(0.6); await glide(0, storyEnd, mob ? 11 : 13); await hold(0.6);
let y = storyEnd;
for (const id of ['uslugi', 'galeria', 'doswiadczenie', 'rezerwacja', 'kontakt']) { const t = await p.evaluate((id) => document.getElementById(id).offsetTop, id); if (t <= y) continue; await glide(y, t, 1.8); y = t; await hold(0.9); }
const H = await p.evaluate(() => document.body.scrollHeight - innerHeight); await glide(y, H, 1.4); await hold(1);
console.log('frames', n); await b.close();
