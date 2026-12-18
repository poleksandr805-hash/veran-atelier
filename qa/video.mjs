// Records a smooth scroll-through video. usage: node qa/video.mjs <url> <outdir> desktop|mobile
import { chromium, webkit, devices } from '@playwright/test';
import fs from 'fs';
const [url, out, dev] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const mob = dev === 'mobile';
const size = mob ? { width: 393, height: 852 } : { width: 1440, height: 900 };
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const base = mob ? { ...devices['iPhone 15 Pro'] } : { viewport: size };
delete base.defaultBrowserType;
const ctx = await b.newContext({ ...base, deviceScaleFactor: mob ? 2 : 1, recordVideo: { dir: out, size: mob ? { width: 786, height: 1704 } : size } });
const p = await ctx.newPage();
await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(3500);
const H = await p.evaluate(() => document.body.scrollHeight - innerHeight);
const storyEnd = await p.evaluate(() => { const s = document.querySelector('.story'); return s.offsetTop + s.offsetHeight - innerHeight; });
// story: slow; rest of page: faster, pauses on sections
const glide = async (from, to, ms) => { await p.evaluate(([a, b2, d]) => new Promise((res) => { const t0 = performance.now(); const f = (t) => { const k = Math.min(1, (t - t0) / d); const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; scrollTo(0, a + (b2 - a) * e); k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); }), [from, to, ms]); };
await glide(0, storyEnd, mob ? 12000 : 14000); await p.waitForTimeout(800);
let y = storyEnd;
for (const id of ['galeria', 'doswiadczenie', 'rezerwacja', 'kontakt']) { const t = await p.evaluate((id) => document.getElementById(id).offsetTop, id); await glide(y, t, 2200); y = t; await p.waitForTimeout(900); }
await glide(y, H, 1800); await p.waitForTimeout(1200);
const v = p.video(); await ctx.close(); console.log(await v.path()); await b.close();
