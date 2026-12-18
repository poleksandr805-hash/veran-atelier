// Tap-target audit: lists visible interactive elements smaller than 44×44 at a given width.
import { webkit } from '@playwright/test';
const [url, w = '390', h = '844'] = process.argv.slice(2);
const b = await webkit.launch(); const p = await (await b.newContext({ viewport: { width: +w, height: +h }, isMobile: true, hasTouch: true })).newPage();
await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
const H = await p.evaluate(() => document.documentElement.scrollHeight); const small = new Map();
for (let y = 0; y < H; y += +h) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(250);
  for (const r of await p.$$eval('a[href], button, [role=button], input, select, textarea', (els) => els.map((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return { k: (e.className || e.tagName) + ':' + (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 24), w: Math.round(r.width), h: Math.round(r.height), vis: r.width > 0 && cs.visibility !== 'hidden' && +cs.opacity > 0.05 && r.bottom > 0 && r.top < innerHeight && !e.closest('[inert]') }; })))
    if (r.vis && (r.w < 44 || r.h < 44)) small.set(r.k, `${r.w}×${r.h}`); }
console.log(`${w}px small targets:`, small.size); for (const [k, v] of small) console.log('  ', v, k); await b.close();
