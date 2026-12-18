// Builds the VÉRAN ATELIER wordmark as outlined vector paths (custom kerning + blade-shaped acute).
import opentype from 'opentype.js'; import fs from 'fs'; import sharp from 'sharp';
const F = (w) => opentype.parse(fs.readFileSync(`node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-${w}-normal.woff`).buffer);
const disp = F(500), small = F(600);
const SIZE = 200;
// optical kerning tuned by eye for the caps (units: px at SIZE)
const word = ['V', 'E', 'R', 'A', 'N'];
const kern = { VE: -4, ER: 6, RA: -14, AN: -2 };
let x = 0, d = '', bounds = [];
for (let i = 0; i < word.length; i++) {
  const ch = word[i], g = disp.charToGlyph(ch);
  const p = g.getPath(x, 0, SIZE); d += p.toPathData(2);
  const bb = p.getBoundingBox(); bounds.push(bb);
  const adv = (g.advanceWidth / disp.unitsPerEm) * SIZE;
  x += adv + 10 + (kern[ch + (word[i + 1] || '')] || 0);
}
const E = bounds[1]; const capTop = E.y1; const width = x - 10;
// blade acute: a long tapered sliver, sharp at the lower-left, 1px-ish fine edge — echoes a shear blade
const bx = (E.x1 + E.x2) / 2 + 8, by = capTop - 17;
const blade = `M${(bx - 19).toFixed(1)} ${(by + 10).toFixed(1)} L${(bx + 18).toFixed(1)} ${(by - 16).toFixed(1)} Q${(bx + 22).toFixed(1)} ${(by - 17).toFixed(1)} ${(bx + 21).toFixed(1)} ${(by - 12.5).toFixed(1)} L${(bx - 17.5).toFixed(1)} ${(by + 11.5).toFixed(1)} Z`;
const top = by - 24, vbH = -top + 4;
// ATELIER line, widely tracked
let x2 = 0, d2 = ''; const S2 = 46, track = 0.62 * S2;
const atel = 'ATELIER'.split('');
const widths2 = atel.map((c) => (small.charToGlyph(c).advanceWidth / small.unitsPerEm) * S2);
const total2 = widths2.reduce((a, b) => a + b, 0) + track * (atel.length - 1);
x2 = (width - total2) / 2;
atel.forEach((c, i) => { d2 += small.charToGlyph(c).getPath(x2, 0, S2).toPathData(2); x2 += widths2[i] + track; });
const mainPath = d + blade;
const lineY = 86;
const svgLockup = (fill) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${top.toFixed(0)} ${width.toFixed(0)} ${(vbH + lineY + 8).toFixed(0)}" fill="${fill}"><path d="${mainPath}"/><path transform="translate(0 ${lineY})" d="${d2}"/></svg>`;
fs.mkdirSync('public/brand', { recursive: true });
fs.writeFileSync('public/brand/veran-atelier-logo-dark.svg', svgLockup('#0A0A0A'));
fs.writeFileSync('public/brand/veran-atelier-logo-light.svg', svgLockup('#F3F0EA'));
fs.writeFileSync('src/data/logo.json', JSON.stringify({ viewBox: [0, +top.toFixed(1), +width.toFixed(1), +(vbH + lineY + 8).toFixed(1)], word: { viewBox: [0, +top.toFixed(1), +width.toFixed(1), +vbH.toFixed(1)] }, main: mainPath, atelier: d2, lineY }));
// monogram V with blade for favicon
const gV = disp.charToGlyph('V').getPath(0, 0, 400); const bbV = gV.getBoundingBox();
const vw = bbV.x2 - bbV.x1, vh = bbV.y2 - bbV.y1, s = 300 / 512;
const ox = (512 - vw) / 2 - bbV.x1, oy = 512 / 2 + vh / 2 - bbV.y2 + 34;
const vPath = disp.charToGlyph('V').getPath(ox, oy, 400).toPathData(2);
const fav = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="0" fill="#0A0A0A"/><path fill="#F3F0EA" d="${vPath}"/><path fill="#B9B9B9" d="M226 100 L322 50 Q329 48 326 55 L230 104 Z"/></svg>`;
fs.writeFileSync('public/favicon.svg', fav);
await sharp(Buffer.from(fav)).resize(180).png().toFile('public/apple-touch-icon.png');
await sharp(Buffer.from(fav)).resize(32).png().toFile('public/favicon-32.png');
await sharp(Buffer.from(svgLockup('#0A0A0A').replace('<svg ', '<svg width="1200" '))).flatten({ background: '#F3F0EA' }).extend({ top: 80, bottom: 80, left: 80, right: 80, background: '#F3F0EA' }).png().toFile('/c/Users/Artem/AppData/Local/Temp/claude/s/608363001876/scratchpad/logo-preview.png'.replace('/c/', 'C:/'));
console.log('logo ok', width.toFixed(0));
