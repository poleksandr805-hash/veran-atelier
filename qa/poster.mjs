// Captures the transparent 3D frame at story p=0 (after intro) as the loading poster.
import { chromium, devices } from '@playwright/test';
import sharp from 'sharp';
const url = process.argv[2];
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
for (const [name, opts, w] of [['hero-poster', { viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 }, 1600], ['hero-poster-m', { viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, 786]]) {
  const ctx = await b.newContext({ ...opts, reducedMotion: 'no-preference' }); const p = await ctx.newPage();
  await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.__stage?.debug().ready); await p.waitForTimeout(4500);
  await p.addStyleTag({ content: 'html,body,.story{background:transparent!important} .stage>*:not(canvas),.header,.stage__poster{visibility:hidden!important}' });
  await p.waitForTimeout(300);
  const buf = await p.screenshot({ omitBackground: true });
  await sharp(buf).resize({ width: w }).webp({ quality: 82, alphaQuality: 90 }).toFile(`public/img/${name}.webp`);
  console.log(name, (await sharp(`public/img/${name}.webp`).metadata()).width);
  await ctx.close();
}
await b.close();
