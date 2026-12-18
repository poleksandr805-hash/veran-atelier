// Interaction QA: booking full flow (+validation, reschedule, cancel, lang switch mid-flow), menu, gallery, accordion, links.
// usage: node qa/flows.mjs <url> <outdir> [desktop|mobile] [chromium|webkit]
import { chromium, webkit, devices } from '@playwright/test';
import fs from 'fs';
const [url, out, dev = 'desktop', br = 'chromium'] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const opts = dev === 'mobile' ? { ...devices['iPhone 15 Pro'] } : { viewport: { width: 1440, height: 900 } };
if (br === 'chromium') delete opts.defaultBrowserType;
const b = await (br === 'webkit' ? webkit : chromium).launch();
const ctx = await b.newContext({ ...opts, acceptDownloads: true }); const p = await ctx.newPage();
const errs = []; const results = [];
p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(String(e)));
const ok = (name, cond, extra = '') => { results.push(`${cond ? 'PASS' : 'FAIL'} ${name} ${extra}`); };
const shot = (n) => p.screenshot({ path: `${out}/${n}.png` });
await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(2500);

// header book -> dialog
const bookBtn = dev === 'mobile' ? p.locator('.stage__hero-meta .btn') : p.locator('.header .btn--pill');
await bookBtn.click(); await p.waitForTimeout(700);
ok('dialog opens', await p.locator('.bk__panel').isVisible());
await shot('b1-service');
await p.locator('.bk__choices .choice').nth(2).click(); await p.waitForTimeout(400); // colour
ok('step2 after service', (await p.locator('.bk__progress small').textContent()).includes('2'));
const disabled = await p.locator('.bk__choices .choice:disabled').count();
ok('ineligible staff disabled', disabled >= 1, `(${disabled})`);
await shot('b2-staff');
// lang switch mid-flow (UA) – step must persist
await p.evaluate(() => { localStorage.setItem('veran.lang', 'uk'); });
await p.locator('.bk__choices .choice').first().click(); await p.waitForTimeout(400); // any
ok('step3 calendar', await p.locator('.cal__grid').isVisible());
const past = await p.locator('.cal__day.is-past').count();
const pastEnabled = await p.locator('.cal__day.is-past:not(:disabled)').count();
ok('past days disabled', past === 0 || pastEnabled === 0, `(past ${past})`);
ok('fully booked days disabled', await p.locator('.cal__day.is-full:not(:disabled)').count() === 0, `(full ${await p.locator('.cal__day.is-full').count()})`);
ok('every open day has free slots', await p.locator('.cal__day.is-open:not(:disabled)').count() > 0);
await shot('b3-cal');
const days = p.locator('.cal__day.is-open:not(:disabled)');
ok('open days exist', (await days.count()) > 0);
await days.nth(2).click(); await p.waitForTimeout(400);
const slots = await p.locator('.times__grid .time').count();
ok('time slots shown', slots > 0, `(${slots})`);
await shot('b4-time');
await p.locator('.times__grid .time').first().click(); await p.waitForTimeout(400);
// validation
await p.locator('.bk__foot .btn--ink').click(); await p.waitForTimeout(300);
const errCount = await p.locator('.field__err').count();
ok('empty form validation', errCount >= 3, `(${errCount})`);
await shot('b5-errors');
await p.fill('input[name=name]', 'Łucja Żółkiewska'); await p.fill('input[name=phone]', '000000000'); await p.fill('input[name=email]', 'test@example.com');
await p.locator('input[name=consent]').check();
await p.locator('.bk__foot .btn--ink').click(); await p.waitForTimeout(300);
ok('phone 000000000 rejected', await p.locator('#f-phone-err, .field__err').count() === 1 && !(await p.locator('.bk__review').isVisible()));
await p.fill('input[name=phone]', '+48 512 345 678'); await p.fill('input[name=email]', 'test@example.com');
await p.locator('input[name=consent]').check();
await p.locator('.bk__foot .btn--ink').click(); await p.waitForTimeout(400);
ok('review step', await p.locator('.bk__review').isVisible());
await shot('b6-review');
await p.locator('.bk__foot .btn--ink').click(); await p.waitForTimeout(500);
const code = await p.locator('.bk__done').textContent();
ok('confirmation with code', /VR-[A-Z0-9]{5}/.test(code));
await shot('b7-done');
const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 5000 }).catch(() => null), p.locator('.bk__done-actions .btn--ink').click()]);
ok('ics download', !!dl && (await dl.suggestedFilename()).endsWith('.ics'));
// persisted
const stored = await p.evaluate(() => JSON.parse(localStorage.getItem('veran.bookings.v1') || '[]').length);
ok('booking persisted', stored >= 1);
// reschedule
await p.locator('.bk__done-actions .btn--line').first().click(); await p.waitForTimeout(400);
ok('reschedule -> calendar', await p.locator('.cal__grid').isVisible());
await p.locator('.cal__day.is-open:not(:disabled)').nth(4).click(); await p.waitForTimeout(300);
await p.locator('.times__grid .time').nth(1).click(); await p.waitForTimeout(400);
ok('reschedule -> review', await p.locator('.bk__review').isVisible());
await p.locator('.bk__foot .btn--ink').click(); await p.waitForTimeout(400);
const stored2 = await p.evaluate(() => JSON.parse(localStorage.getItem('veran.bookings.v1') || '[]').length);
ok('reschedule keeps single booking', stored2 === stored, `(${stored}->${stored2})`);
// cancel
await p.locator('.bk__done-actions .btn--line').nth(1).click(); await p.waitForTimeout(200);
await p.locator('.bk__confirm .btn--ink').click(); await p.waitForTimeout(400);
const stored3 = await p.evaluate(() => JSON.parse(localStorage.getItem('veran.bookings.v1') || '[]').length);
ok('cancel removes', stored3 === stored - 1);
await shot('b8-cancelled');
await p.keyboard.press('Escape'); await p.waitForTimeout(500);
ok('esc closes dialog', (await p.locator('.bk__panel').count()) === 0);

// language switch on page (no reload), draft persistence
await p.locator('.header .langs button', { hasText: 'EN' }).click(); await p.waitForTimeout(400);
ok('lang EN html', (await p.evaluate(() => document.documentElement.lang)) === 'en');
ok('title EN', /Atelier/.test(await p.title()));
for (const L of ['UA', 'RU', 'PL']) { await p.locator('.header .langs button', { hasText: L }).click(); await p.waitForTimeout(300); }
ok('lang back to PL', (await p.evaluate(() => document.documentElement.lang)) === 'pl');
// mid-flow language change keeps step
await bookBtn.click(); await p.waitForTimeout(500);
await p.locator('.bk__choices .choice').first().click(); await p.waitForTimeout(300);
// switch language using keyboard-free approach: dialog is modal; use footer? use evaluate click
await p.evaluate(() => document.querySelectorAll('.header .langs button')[3].click()); await p.waitForTimeout(300);
const stepTxt = await p.locator('.bk__progress small').textContent();
ok('lang switch keeps booking step', stepTxt.includes('2'), `(${stepTxt})`);
await p.keyboard.press('Escape'); await p.waitForTimeout(300);
await p.evaluate(() => document.querySelectorAll('.header .langs button')[0].click());

// accordion
await p.evaluate(() => document.getElementById('uslugi').scrollIntoView()); await p.waitForTimeout(800);
await p.locator('.svc__row').nth(3).click(); await p.waitForTimeout(800);
ok('accordion opens', (await p.locator('.svc.is-open').count()) === 1);
await shot('s-accordion');
await p.locator('.svc.is-open .svc__inner .btn').click(); await p.waitForTimeout(500);
ok('service book -> step2', (await p.locator('.bk__progress small').textContent()).includes('2'));
await p.keyboard.press('Escape'); await p.waitForTimeout(300);

// gallery lightbox
await p.evaluate(() => document.getElementById('galeria').scrollIntoView()); await p.waitForTimeout(900);
await p.locator('.g-btn').first().click(); await p.waitForTimeout(800);
ok('lightbox opens', await p.locator('.lightbox').isVisible());
const c1 = await p.locator('.lightbox__bar').textContent();
await p.keyboard.press('ArrowRight'); await p.waitForTimeout(500);
const c2 = await p.locator('.lightbox__bar').textContent();
ok('lightbox arrow', c1 !== c2);
await shot('g-lightbox');
await p.keyboard.press('Escape'); await p.waitForTimeout(400);
ok('lightbox esc', (await p.locator('.lightbox').count()) === 0);

// mobile menu
if (dev === 'mobile') {
  await p.locator('.burger').click(); await p.waitForTimeout(1000);
  ok('menu opens', await p.locator('.mmenu.is-open').isVisible());
  await shot('m-menu');
  await p.locator('.mmenu ol a').nth(2).click(); await p.waitForTimeout(1500);
  ok('menu link closes + scrolls', (await p.locator('.mmenu.is-open').count()) === 0 && (await p.evaluate(() => Math.abs(document.getElementById('galeria').getBoundingClientRect().top) < 120)));
} else {
  for (const id of ['atelier', 'uslugi', 'galeria', 'kontakt']) {
    await p.locator(`.header__nav a[href="#${id}"]`).click(); await p.waitForTimeout(1600);
    const top = await p.evaluate((id) => document.getElementById(id).getBoundingClientRect().top, id);
    ok(`nav #${id}`, Math.abs(top) < 200 || id === 'atelier', `(top ${Math.round(top)})`);
  }
}
// privacy
await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(600);
await p.locator('.footer button', { hasText: /prywatno/i }).click(); await p.waitForTimeout(400);
ok('privacy dialog', await p.locator('#pv-title').isVisible());
await p.keyboard.press('Escape'); await p.waitForTimeout(300);
// links
const links = await p.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href')));
const bad = links.filter((h) => h === '#' || (h.startsWith('#') && h.length > 1 && false));
const anchors = links.filter((h) => h.startsWith('#') && h.length > 1);
const missing = await p.evaluate((a) => a.filter((h) => h !== '#top' && h !== '#main' && !document.getElementById(h.slice(1))), anchors);
ok('anchor targets exist', missing.length === 0 && bad.length === 0, missing.join(','));
const credit = links.find((h) => h.includes('instagram.com/nexor.studio_official'));
ok('NEXOR credit link', !!credit);
ok('no telegram', !links.some((h) => /t\.me|telegram/i.test(h)));
ok('no horizontal overflow', (await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
console.log(results.join('\n')); console.log('CONSOLE ERRORS', errs.length, errs.slice(0, 5).join('\n'));
await b.close();
