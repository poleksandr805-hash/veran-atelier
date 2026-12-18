// Mixed-language scan: switches each language, opens menu, booking (calendar + errors), lightbox, privacy; reports foreign-script words.
import { webkit } from '@playwright/test';
const [url] = process.argv.slice(2);
const ALLOW = /^(VÉRAN|VERAN|ATELIER|Atelier|NEXOR|STUDIO|Designed|Developed|by|Unsplash|License|Hair|atelier|Wrocław|E-mail|e-mail|Demo|DEMO|demo|PL|UA|EN|RU|VR|ics|localStorage|Europe|Warsaw|hello|veran|example|Balayage|balayage|Wt|Pt|Nd|Pn|Sb|zł|min|Sztuka|precyzji)$/;
const b = await webkit.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
const grab = async () => (await p.evaluate(() => document.body.innerText));
for (const lang of ['UA', 'RU', 'EN', 'PL']) {
  await p.evaluate(() => { sessionStorage.clear(); localStorage.removeItem('veran.bookings.v1'); }); await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(900);
  await p.locator('.langs--head button', { hasText: lang }).click(); await p.waitForTimeout(700);
  let text = await grab();
  await p.locator('.burger').click(); await p.waitForTimeout(700); text += '\n' + await grab(); await p.locator('.burger').click(); await p.waitForTimeout(500);
  await p.locator('.stage__hero-meta .btn').click(); await p.waitForTimeout(700);
  await p.locator('.bk__choices .choice').first().click(); await p.waitForTimeout(400); await p.locator('.bk__choices .choice').first().click(); await p.waitForTimeout(500);
  text += '\n' + await grab();
  await p.locator('.cal__day.is-open:not(:disabled)').first().click(); await p.waitForTimeout(400); await p.locator('.times__grid .time').first().click(); await p.waitForTimeout(400);
  await p.locator('.bk__foot .btn--ink').click(); await p.waitForTimeout(400); text += '\n' + await grab();
  await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  await p.locator('.g-btn').first().scrollIntoViewIfNeeded(); await p.waitForTimeout(800); await p.locator('.g-btn').first().click(); await p.waitForTimeout(600); text += '\n' + await grab(); await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  await p.locator('.footer button, .footer a', { hasText: /Polityka|Політика|Privacy|Политика/ }).first().click(); await p.waitForTimeout(500); text += '\n' + await grab(); await p.keyboard.press('Escape');
  const cyr = lang === 'UA' || lang === 'RU';
  const words = [...new Set(text.match(cyr ? /[A-Za-zÀ-ž]{2,}/g : /[А-Яа-яЁёІіЇїЄєҐґ]{2,}/g) ?? [])].filter((w) => !ALLOW.test(w));
  const htmlLang = await p.evaluate(() => document.documentElement.lang);
  console.log(lang, 'html lang=' + htmlLang, 'foreign words:', words.length ? words.join(' ') : 'none');
}
await b.close();
