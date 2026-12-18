// Hero + overflow check across the brief's widths. usage: node qa/widths.mjs <url> <outdir> [browser]
import { chromium, webkit } from '@playwright/test';
import fs from 'fs';
const [url, out, br = 'chromium'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const W = [320, 360, 375, 390, 393, 402, 414, 430, 768, 1024, 1280, 1440, 1536, 1920];
const H = { 320: 568, 768: 1024, 1024: 768, 1280: 800, 1440: 900, 1536: 864, 1920: 1080 };
const b = await (br === 'webkit' ? webkit : chromium).launch();
for (const w of W) {
  const mob = w < 768;
  const ctx = await b.newContext({ viewport: { width: w, height: H[w] || 844 }, deviceScaleFactor: 1, isMobile: mob && br === 'chromium', hasTouch: mob });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(2600);
  await p.screenshot({ path: `${out}/w${w}.png` });
  const r = await p.evaluate(() => {
    const over = document.documentElement.scrollWidth - innerWidth;
    const small = [...document.querySelectorAll('button, a')].filter((el) => { const b = el.getBoundingClientRect(); const cs = getComputedStyle(el); return b.width > 0 && cs.visibility !== 'hidden' && el.offsetParent && (b.height < 40 || b.width < 24) && !el.closest('.footer,.mine,.lightbox,.skip,.header__logo'); }).map((el) => (el.className || el.tagName) + ':' + Math.round(el.getBoundingClientRect().height));
    const offender = [...document.querySelectorAll('body *')].filter((el) => el.getBoundingClientRect().right > innerWidth + 1 && !el.closest('.stage,.reserve__visual,.footer__mark,.mmenu')).slice(0, 3).map((el) => el.className);
    return { over, small: [...new Set(small)].slice(0, 6), offender };
  });
  console.log(w, JSON.stringify(r), errs.length ? 'ERR ' + errs[0] : '');
  await ctx.close();
}
await b.close();
