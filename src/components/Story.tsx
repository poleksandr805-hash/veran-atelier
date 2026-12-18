import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ScissorsStage } from '../three/ScissorsStage';
import { CUT_ANGLE } from '../three/cut';
import type { T } from '../i18n';
import { asset } from '../util';

gsap.registerPlugin(ScrollTrigger);
// iOS Safari: the URL bar collapsing only changes height — don't recompute every trigger (avoids scroll jumps)
ScrollTrigger.config({ ignoreMobileResize: true });

/** Timeline positions (0–1 of the story scroll). Atelier text is fully readable between ~0.43 and 0.548. */
const ATELIER_IN = 0.33;
const ATELIER_FULL = 0.5;

const gl = (() => {
  try {
    const c = document.createElement('canvas'); const ctx = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null;
    if (!ctx) return { ok: false, soft: false };
    const dbg = ctx.getExtension('WEBGL_debug_renderer_info');
    const name = String(dbg ? ctx.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : ctx.getParameter(ctx.RENDERER));
    ctx.getExtension('WEBGL_lose_context')?.loseContext();
    return { ok: true, soft: /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name) };
  } catch { return { ok: false, soft: false }; }
})();
const webglOK = gl.ok;

export function Story({ t, onBook }: { t: T; onBook: () => void }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(!webglOK);

  useEffect(() => {
    const el = root.current!; const cv = canvas.current!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let stage: ScissorsStage | null = null; let disposed = false; let lastP = 0, lastL = 0;
    // Three.js is code-split and started once the page has painted, so text + poster win LCP.
    const boot = () => import('../three/ScissorsStage').then(({ ScissorsStage }) => {
      if (disposed) return;
      try {
        stage = new ScissorsStage(cv, {
          modelUrl: asset('models/scissors.glb'), reducedMotion: reduced,
          onReady: () => setReady(true), onError: () => setFailed(true),
        });
        (window as unknown as { __stage: ScissorsStage }).__stage = stage;
        layoutCut(); stage.setProgress(lastP, lastL);
        if (!visible) stage.setActive(false);
      } catch { setFailed(true); }
    }).catch(() => setFailed(true));
    let bootTimer = 0;
    if (webglOK) {
      // GPU: start right after load. Software GL (no GPU): the poster (a render of the same model) stays until the visitor interacts.
      const start = () => {
        if (!gl.soft) { bootTimer = window.setTimeout(boot, 120); return; }
        const go = () => { ['pointerdown', 'wheel', 'touchstart', 'keydown', 'scroll'].forEach((ev) => window.removeEventListener(ev, go)); boot(); };
        ['pointerdown', 'wheel', 'touchstart', 'keydown', 'scroll'].forEach((ev) => window.addEventListener(ev, go, { once: true, passive: true }));
      };
      if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
    }
    let visible = true;
    const stageEl = el.querySelector<HTMLElement>('.stage')!;
    const panA = el.querySelector<HTMLElement>('.stage__dark--a')!;
    const panB = el.querySelector<HTMLElement>('.stage__dark--b')!;
    const lightEl = el.querySelector<HTMLElement>('.stage__light')!;

    // geometry of the cut: a line through the stage centre, rising to the right at CUT_ANGLE
    let angle = CUT_ANGLE.desktop; let diag = 2000; let cutState = 0;
    const layoutCut = () => {
      const r = stageEl.getBoundingClientRect();
      stage?.setLayoutFromSize(r.width, r.height);
      angle = CUT_ANGLE[stage ? stage.getLayout() : (r.width / r.height < 0.8 || r.width < 700 ? 'mobile' : 'desktop')];
      diag = Math.hypot(r.width, r.height);
      const cx = r.width / 2, cy = r.height / 2; const dx = Math.cos(angle), dy = -Math.sin(angle);
      const L = diag; const nx = -dy, ny = dx; // normal pointing "down-right" side
      const p1 = [cx - dx * L, cy - dy * L], p2 = [cx + dx * L, cy + dy * L];
      const far = (s: number) => [[p1[0] + nx * L * s, p1[1] + ny * L * s], [p2[0] + nx * L * s, p2[1] + ny * L * s]];
      const [a3, a4] = far(-1); const [b3, b4] = far(1);
      const poly = (pts: number[][]) => `polygon(${pts.map((p) => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(',')})`;
      panA.style.clipPath = poly([p1, p2, a4, a3]);
      panB.style.clipPath = poly([p1, p2, b4, b3]);
      el.style.setProperty('--cut-angle', `${-angle}rad`);
      applyCut(cutState);
    };
    const applyCut = (g: number) => {
      cutState = g; lightEl.style.visibility = g > 0.001 ? 'visible' : 'hidden'; const nx = Math.sin(angle), ny = Math.cos(angle); const d = g * diag * 0.6;
      panA.style.transform = `translate3d(${(-nx * d).toFixed(1)}px, ${(-ny * d).toFixed(1)}px, 0)`;
      panB.style.transform = `translate3d(${(nx * d).toFixed(1)}px, ${(ny * d).toFixed(1)}px, 0)`;
    };

    const proxy = { cut: 0 }; let cleanupNav = () => {};
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: el, start: 'top top', end: 'bottom bottom', scrub: reduced ? true : 0.6,
          onUpdate: (self) => {
            const light = proxy.cut > 0.18 ? 1 : 0;
            lastP = self.progress; lastL = light;
            stage?.setProgress(self.progress, light);
            const th = light ? 'light' : 'dark';
            if (el.dataset.theme !== th) { el.dataset.theme = th; window.dispatchEvent(new Event('veran:theme')); }
          },
        },
      });
      const st = tl.scrollTrigger!;
      const goAtelier = (e?: Event) => {
        e?.preventDefault();
        const y = st.start + ATELIER_FULL * (st.end - st.start);
        const run = () => window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
        // the mobile menu locks scrolling until it closes — wait for that frame
        if (document.documentElement.classList.contains('no-scroll')) setTimeout(run, 80); else run();
        history.replaceState(null, '', '#atelier');
      };
      const onClick = (e: MouseEvent) => { const a = (e.target as HTMLElement).closest('a[href="#atelier"]'); if (a) goAtelier(e); };
      document.addEventListener('click', onClick);
      if (location.hash === '#atelier') requestAnimationFrame(() => { ScrollTrigger.refresh(); goAtelier(); });
      cleanupNav = () => document.removeEventListener('click', onClick);
      tl.to('.stage__scroll', { autoAlpha: 0, duration: 0.05 }, 0)
        .to('.stage__hero-title', { yPercent: -18, autoAlpha: 0, duration: 0.14 }, 0.12)
        .to('.stage__hero-meta', { y: -40, autoAlpha: 0, duration: 0.1 }, 0.1)
        .to('.stage__kicker', { autoAlpha: 0, duration: 0.1 }, 0.14)
        .to('.stage__deco', { xPercent: -8, autoAlpha: 0, duration: 0.3 }, 0.02)
        .fromTo('.stage__atelier .rv', { y: 50, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.06, stagger: 0.008 }, ATELIER_IN)
        .to('.stage__atelier', { autoAlpha: 0, y: -40, duration: 0.04 }, 0.548)
        .fromTo('.stage__slit', { scaleX: 0, autoAlpha: 1 }, { scaleX: 1, duration: 0.035 }, 0.605)
        .to(proxy, { cut: 1, duration: 0.09, ease: 'power2.in', onUpdate: () => applyCut(proxy.cut) }, 0.643)
        .to('.stage__slit', { autoAlpha: 0, duration: 0.02 }, 0.655)
        // static poster (no WebGL / before 3D boots) cannot fly away like the model, so it fades before the interlude line
        .fromTo('.stage', { '--po': 1 }, { '--po': 0, duration: 0.05, ease: 'none' }, 0.69)
        .fromTo('.stage__interlude .rv', { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.06, stagger: 0.02 }, 0.745)
        // the line stays on screen and drifts up, so the stage hands over to Usługi without an empty frame
        .to('.stage__interlude', { yPercent: -12, duration: 0.2 }, 0.8);
    }, el);

    const ro = new ResizeObserver(() => { stage?.resize(); layoutCut(); ScrollTrigger.refresh(); });
    ro.observe(stageEl);
    layoutCut();
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; stage?.setActive(e.isIntersecting && !document.hidden); });
    io.observe(el);
    const vis = () => stage?.setActive(!document.hidden);
    document.addEventListener('visibilitychange', vis);
    const fine = matchMedia('(pointer: fine)').matches && !reduced;
    const onMove = (e: PointerEvent) => stage?.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    if (fine) window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      disposed = true; clearTimeout(bootTimer); cleanupNav();
      ctx.revert(); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', vis);
      window.removeEventListener('pointermove', onMove); stage?.dispose();
    };
  }, []);

  return (
    <section ref={root} className="story" id="top" data-theme="dark" aria-label="VÉRAN Atelier">
      <div className="stage">
        <div className="stage__light" aria-hidden="true" />
        <div className="stage__dark stage__dark--a" aria-hidden="true" />
        <div className="stage__dark stage__dark--b" aria-hidden="true" />
        <div className="stage__deco" aria-hidden="true"><svg viewBox="0 -86 314 106" role="presentation"><text x="157" y="0" textAnchor="middle" fontSize="100">{t.hero.deco}</text></svg></div>
        <div className="stage__slitwrap" aria-hidden="true"><div className="stage__slit" /></div>
        <picture>
          <source media="(max-width: 759px)" srcSet={asset('img/hero-poster-m.webp')} width={786} height={1704} />
          <img className={`stage__poster${ready ? ' is-hidden' : ''}${failed ? ' is-fallback' : ''}`} src={asset('img/hero-poster.webp')} alt="" aria-hidden="true"
            width={1600} height={1000} fetchPriority="high" onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')} />
        </picture>
        <canvas ref={canvas} className={`stage__canvas${ready ? ' is-ready' : ''}`} aria-hidden="true" />

        <div className="stage__hero">
          <p className="stage__kicker"><span className="intro" style={{ '--d': '0.55s', display: 'inline-block' } as React.CSSProperties}>{t.hero.kicker}</span></p>
          <h1 className="stage__hero-title">
            <span className="line"><span className="intro" style={{ '--d': '0.85s' } as React.CSSProperties}>{t.hero.title1}</span></span>
            <span className="line line--indent"><em className="intro" style={{ '--d': '1.0s' } as React.CSSProperties}>{t.hero.title2}</em></span>
          </h1>
          <div className="stage__hero-meta"><div className="intro" style={{ '--d': '1.25s' } as React.CSSProperties}>
            <p>{t.hero.sub1}<br />{t.hero.sub2}</p>
            <button className="btn btn--ghost-light magnetic" onClick={onBook}>{t.nav.book}<span className="btn__arrow" aria-hidden="true">→</span></button>
          </div></div>
        </div>

        <div className="stage__atelier">
          <p className="label rv">{t.atelier.label}</p>
          <h2 className="display rv">{t.atelier.title1}<br /><em>{t.atelier.title2}</em></h2>
          <p className="rv">{t.atelier.p1}</p>
          <p className="rv muted">{t.atelier.p2}</p>
          <ul className="points rv">{t.atelier.points.map((p) => <li key={p}>{p}</li>)}</ul>
        </div>

        <div className="stage__interlude">
          <p className="display rv">{t.interlude.line1}</p>
          <p className="display rv"><em>{t.interlude.line2}</em></p>
        </div>

        <div className="stage__scroll" aria-hidden="true"><div className="intro" style={{ '--d': '1.6s' } as React.CSSProperties}>
          <span>{t.hero.scroll}</span><i />
        </div></div>
      </div>
      <span id="atelier" className="story__anchor" aria-hidden="true" />
    </section>
  );
}
