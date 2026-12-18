import { chromium, webkit } from '@playwright/test';
const [url, out] = process.argv.slice(2);
const b = await webkit.launch();
for (const [lang, w, h] of [['ru', 320, 568], ['uk', 390, 844], ['en', 1440, 900], ['pl', 390, 844]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 768, hasTouch: w < 768 });
  await ctx.addInitScript((l) => localStorage.setItem('veran.lang', l), lang);
  const p = await ctx.newPage(); await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(3200);
  await p.screenshot({ path: `${out}/${lang}-${w}-hero.png` });
  const over = []; for (const id of ['uslugi', 'doswiadczenie', 'rezerwacja', 'kontakt']) { await p.evaluate((id) => document.getElementById(id).scrollIntoView(), id); await p.waitForTimeout(700); over.push(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); }
  await p.screenshot({ path: `${out}/${lang}-${w}-kontakt.png` });
  console.log(lang, w, await p.title(), 'overflow', over.join(','), await p.evaluate(() => document.documentElement.lang));
  await ctx.close();
}
await b.close();
