// Full-height screenshot of every section (reveals triggered by scrolling through first). node qa/sections.mjs <url> <out> <WxH> [browser]
import { chromium, webkit } from '@playwright/test'; import fs from 'fs';
const [url, out, size = '1440x900', br = 'chromium'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const [w, h] = size.split('x').map(Number); const mob = w < 768;
const b = await (br === 'webkit' ? webkit : chromium).launch();
const p = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: mob && br === 'chromium', hasTouch: mob, deviceScaleFactor: mob ? 2 : 1 })).newPage();
await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
const H = await p.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < H; y += Math.round(h / 2)) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(150); }
await p.waitForTimeout(1500);
for (const sel of ['#uslugi', '#galeria', '#doswiadczenie', '.reserve', '#kontakt', '.footer']) {
  const el = p.locator(sel).first(); await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(900);
  await el.screenshot({ path: `${out}/${sel.replace(/[#.]/g, '')}.png` });
}
await b.close();
