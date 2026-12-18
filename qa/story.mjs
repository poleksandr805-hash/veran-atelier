// Screens of the 3D story at 0,10,…,100 % of its ScrollTrigger range. node qa/story.mjs <url> <out> <WxH> [chromium|webkit]
import { chromium, webkit } from '@playwright/test'; import fs from 'fs';
const [url, out, size = '1440x900', br = 'chromium', mode = ''] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const [w, h] = size.split('x').map(Number); const mob = w < 768;
const b = await (br === 'webkit' ? webkit : chromium).launch({ args: br !== 'chromium' ? [] : mode === 'nogl' ? ['--disable-webgl', '--disable-webgl2', '--disable-3d-apis'] : ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: mob && br === 'chromium', hasTouch: mob, deviceScaleFactor: 1 })).newPage();
await p.goto(url, { waitUntil: 'networkidle' }); await p.mouse.wheel(0, 5); await p.waitForTimeout(3500);
const [top, len] = await p.evaluate(() => { const s = document.querySelector('.story'); const r = s.getBoundingClientRect(); return [r.top + scrollY, s.offsetHeight - innerHeight]; });
for (let k = 0; k <= 10; k++) { await p.evaluate((y) => scrollTo(0, y), Math.round(top + len * k / 10)); await p.waitForTimeout(1300); await p.screenshot({ path: `${out}/p${String(k * 10).padStart(3, '0')}.png` }); }
await b.close();
