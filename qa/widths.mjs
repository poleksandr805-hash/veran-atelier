// Hero + overflow check across the brief's widths. usage: node qa/widths.mjs <url> <outdir> [browser]
import { chromium, webkit } from '@playwright/test';
import fs from 'fs';
const [url, out, br = 'chromium'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const SIZES = [[320, 568], [360, 800], [375, 812], [390, 844], [393, 852], [402, 874], [414, 896], [430, 932], [768, 1024], [1024, 768], [1366, 768], [1440, 900], [1920, 1080]];
const b = await (br === 'webkit' ? webkit : chromium).launch();
for (const [w, hh] of SIZES) {
  const mob = w < 768;
  const ctx = await b.newContext({ viewport: { width: w, height: hh }, deviceScaleFactor: 1, isMobile: mob && br === 'chromium', hasTouch: mob });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(2600);
  await p.screenshot({ path: `${out}/w${w}x${hh}.png` });
  const r = await p.evaluate(() => {
    const over = document.documentElement.scrollWidth - innerWidth;
    const small = [...document.querySelectorAll('button, a')].filter((el) => { const b = el.getBoundingClientRect(); const cs = getComputedStyle(el); return b.width > 0 && cs.visibility !== 'hidden' && el.offsetParent && (b.height < 40 || b.width < 24) && !el.closest('.footer,.mine,.lightbox,.skip,.header__logo'); }).map((el) => (el.className || el.tagName) + ':' + Math.round(el.getBoundingClientRect().height));
    const offender = [...document.querySelectorAll('body *')].filter((el) => el.getBoundingClientRect().right > innerWidth + 1 && !el.closest('.stage,.reserve__visual,.footer__mark,.mmenu')).slice(0, 3).map((el) => el.className);
    return { over, small: [...new Set(small)].slice(0, 6), offender };
  });
  // horizontal overflow anywhere on the page (sample down the whole document)
  const Hd = await p.evaluate(() => document.documentElement.scrollHeight); let maxOver = 0;
  for (let y = 0; y < Hd; y += hh) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(120); maxOver = Math.max(maxOver, await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); }
  r.maxOver = maxOver;
  console.log(`${w}x${hh}`, JSON.stringify(r), errs.length ? 'ERR ' + errs[0] : '');
  await ctx.close();
}
await b.close();
