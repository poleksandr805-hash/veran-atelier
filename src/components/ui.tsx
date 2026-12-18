import logo from '../data/logo.json';
import photos from '../data/photos.json';
import { asset } from '../util';

export function Logo({ className = '', compact = false, title = 'VÉRAN Atelier' }: { className?: string; compact?: boolean; title?: string }) {
  const vb = compact ? logo.word.viewBox : logo.viewBox;
  return (
    <svg className={`logo ${className}`} viewBox={vb.join(' ')} role="img" aria-label={title} fill="currentColor">
      <path d={logo.main} />
      {!compact && <path transform={`translate(0 ${logo.lineY})`} d={logo.atelier} />}
    </svg>
  );
}

type PhotoKey = keyof typeof photos;
export function Picture({ name, alt, sizes = '100vw', className = '', eager = false }: { name: string; alt: string; sizes?: string; className?: string; eager?: boolean }) {
  const meta = photos[name as PhotoKey] as { w: number; h: number; lqip: string };
  const ws = [640, 1200, 1920].filter((w) => w <= meta.w + 100);
  const set = (ext: string) => ws.map((w) => `${asset(`img/${name}-${w}.${ext}`)} ${Math.min(w, meta.w)}w`).join(', ');
  return (
    <picture className={`pic ${className}`} style={{ backgroundImage: `url(${meta.lqip})` }}>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      <img src={asset(`img/${name}-${ws[Math.min(1, ws.length - 1)]}.webp`)} alt={alt} width={meta.w} height={meta.h}
        loading={eager ? 'eager' : 'lazy'} decoding="async" />
    </picture>
  );
}
