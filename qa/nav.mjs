// Navigation check: every header/menu link from top, middle, footer, after language switch; Atelier must land with text fully visible.
import { chromium, webkit, devices } from '@playwright/test';
const [url, dev = 'desktop', br = 'chromium'] = process.argv.slice(2);
const mob = dev === 'mobile';
const opts = mob ? { ...devices['iPhone 15 Pro'] } : { viewport: { width: 1440, height: 900 } }; if (br === 'chromium') delete opts.defaultBrowserType;
const b = await (br === 'webkit' ? webkit : chromium).launch(); const p = await (await b.newContext(opts)).newPage();
await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(2500);
const res = [];
const click = async (id) => {
  if (mob) { await p.locator('.burger').click(); await p.waitForTimeout(900); await p.locator(`.mmenu a[href="#${id}"]`).click(); }
  else await p.locator(`.header__nav a[href="#${id}"]`).click();
  await p.waitForTimeout(2200);
};
const atelierOK = () => p.evaluate(() => { const items = [...document.querySelectorAll('.stage__atelier .rv')]; const vis = items.filter((e) => { const cs = getComputedStyle(e); const r = e.getBoundingClientRect(); return cs.visibility !== 'hidden' && +cs.opacity > 0.95 && r.top >= 0 && r.bottom <= innerHeight; }); return `${vis.length}/${items.filter((e) => getComputedStyle(e).display !== 'none' && e.offsetParent).length} p=${window.__stage?.debug().progress?.toFixed(2)}`; });
for (const start of ['top', 'middle', 'footer', 'lang']) {
  if (start === 'top') await p.evaluate(() => scrollTo(0, 0));
  if (start === 'middle') await p.evaluate(() => document.getElementById('galeria').scrollIntoView());
  if (start === 'footer') await p.evaluate(() => scrollTo(0, document.body.scrollHeight));
  if (start === 'lang') { await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(500); await p.locator('.footer .langs button', { hasText: 'UA' }).click().catch(() => {}); }
  await p.waitForTimeout(900);
  await click('atelier'); res.push(`atelier from ${start}: ${await atelierOK()}`);
}
for (const id of ['uslugi', 'galeria', 'kontakt']) { await click(id); res.push(`${id}: top=${Math.round(await p.evaluate((id) => document.getElementById(id).getBoundingClientRect().top, id))}`); }
console.log(res.join('\n')); await b.close();
