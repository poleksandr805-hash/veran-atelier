// Grades every source photo to one warm-monochrome "VÉRAN" look and exports AVIF + WebP sizes.
import sharp from 'sharp'; import fs from 'fs'; import path from 'path';
const src = 'assets-src/photos', out = 'public/img', widths = [640, 1200, 1920];
fs.mkdirSync(out, { recursive: true });
const manifest = {};
for (const f of fs.readdirSync(src).filter((f) => f.endsWith('.jpg'))) {
  const name = path.basename(f, '.jpg');
  const base = sharp(path.join(src, f)).rotate()
    .modulate({ saturation: 0.16, brightness: 1.0 })
    .recomb([[1.035, 0.02, 0], [0.01, 1.0, 0], [0, 0.02, 0.92]]) // warm neutral, pushes away from green/teal
    .linear(1.06, -6) // gentle contrast
    .gamma(1.05);
  const buf = await base.jpeg({ quality: 95 }).toBuffer();
  const meta = await sharp(buf).metadata();
  manifest[name] = { w: meta.width, h: meta.height };
  for (const w of widths) {
    if (w > meta.width + 100) continue;
    const r = sharp(buf).resize({ width: Math.min(w, meta.width) });
    await r.clone().avif({ quality: 52, effort: 6 }).toFile(`${out}/${name}-${w}.avif`);
    await r.clone().webp({ quality: 76 }).toFile(`${out}/${name}-${w}.webp`);
  }
  // tiny blurred placeholder (base64) for instant paint
  const lq = await sharp(buf).resize(24).blur(1).webp({ quality: 40 }).toBuffer();
  manifest[name].lqip = 'data:image/webp;base64,' + lq.toString('base64');
}
fs.writeFileSync('src/data/photos.json', JSON.stringify(manifest, null, 1));
console.log('processed', Object.keys(manifest).length);
