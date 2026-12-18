// One WebGL scene for the whole scroll story: our own GLB shears, a procedural neutral studio environment,
// scroll keyframes with damping, cursor parallax, intro, adaptive DPR, idle pause and context-loss recovery.
import {
  ACESFilmicToneMapping, BoxGeometry, Color, DoubleSide, Group, MathUtils, Mesh, MeshBasicMaterial, Object3D,
  PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, SRGBColorSpace, Texture, Vector3, WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

type Pose = { p: number; open: number; x: number; y: number; z: number; rx: number; ry: number; rz: number; s: number };

// slit angle of the "cut" (radians, line rising to the right on screen) — shared with the DOM transition
import { CUT_ANGLE, type Layout } from './cut';
export { CUT_ANGLE };
export type { Layout };

const K = (p: number, open: number, x: number, y: number, z: number, rx: number, ry: number, rz: number, s: number): Pose => ({ p, open, x, y, z, rx, ry, rz, s });
const PI = Math.PI;
const KEYS: Record<Layout, Pose[]> = {
  desktop: [
    K(0.0, 3, 0.3, 0.13, 0, -0.30, 0.34, 0.40, 0.92),
    K(0.15, 7, 0.24, 0.1, 0.04, -0.26, 0.22, 0.62, 0.95),
    K(0.35, 35, 0.10, 0.02, 0.06, -0.16, -0.12, 1.50, 0.98),
    K(0.45, 44, 0.44, 0.02, 0.08, -0.10, -0.30, 2.20, 0.86),
    K(0.55, 45, 0.46, 0.0, 0.2, -0.06, -0.34, 2.55, 0.92),
    K(0.60, 38, 0.18, 0.0, 0.06, -0.04, -0.12, 2.95, 1.0),
    K(0.645, 0, 0.0, 0.0, 0.0, 0, 0, PI + CUT_ANGLE.desktop, 1.04),
    K(0.72, 6, 0.06, 0.02, 0.0, -0.22, 0.30, PI + CUT_ANGLE.desktop + 0.45, 0.9),
    K(0.8, 12, 0.5, 0.42, -0.05, -0.22, 0.32, PI + CUT_ANGLE.desktop + 1.1, 0.55),
    K(0.9, 22, 0.74, 0.6, -0.1, -0.20, 0.34, PI + CUT_ANGLE.desktop + 1.75, 0.42),
    K(1.0, 30, 1.35, 0.95, -0.2, -0.16, 0.30, PI + CUT_ANGLE.desktop + 2.35, 0.32),
  ],
  mobile: [
    K(0.0, 3, 0.06, 0.33, 0, -0.30, 0.30, 1.05, 0.84),
    K(0.15, 8, 0.0, 0.26, 0.04, -0.26, 0.22, 1.25, 0.9),
    K(0.35, 35, 0.0, 0.16, 0.05, -0.16, -0.12, 2.0, 0.92),
    K(0.45, 44, 0.04, 0.47, 0.05, -0.10, -0.26, 2.75, 0.66),
    K(0.55, 45, 0.06, 0.48, 0.12, -0.06, -0.30, 3.05, 0.7),
    K(0.60, 38, 0.0, 0.12, 0.04, -0.04, -0.10, 3.3, 0.9),
    K(0.645, 0, 0.0, 0.0, 0.0, 0, 0, PI + CUT_ANGLE.mobile, 1.0),
    K(0.72, 6, 0.0, 0.04, 0.0, -0.22, 0.28, PI + CUT_ANGLE.mobile + 0.45, 0.85),
    K(0.8, 12, 0.2, 0.62, -0.05, -0.22, 0.3, PI + CUT_ANGLE.mobile + 1.1, 0.55),
    K(0.9, 22, 0.45, 0.74, -0.1, -0.20, 0.3, PI + CUT_ANGLE.mobile + 1.7, 0.42),
    K(1.0, 30, 1.2, 1.05, -0.2, -0.16, 0.28, PI + CUT_ANGLE.mobile + 2.3, 0.3),
  ],
};

const smooth = (t: number) => t * t * (3 - 2 * t);
function sample(keys: Pose[], p: number): Pose {
  if (p <= keys[0].p) return { ...keys[0] };
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (p <= b.p) {
      const t = smooth((p - a.p) / (b.p - a.p));
      const o = {} as Pose;
      (Object.keys(a) as (keyof Pose)[]).forEach((k) => { o[k] = a[k] + (b[k] - a[k]) * t; });
      return o;
    }
  }
  return { ...keys[keys.length - 1] };
}

/** Procedural studio: dark (or light-grey) room with softboxes and strips; neutral colours only. */
function studioScene(kind: 'dark' | 'light') {
  const s = new Scene();
  const room = new Mesh(new BoxGeometry(20, 12, 20), new MeshBasicMaterial({ color: kind === 'dark' ? 0x080808 : 0x8f8c87, side: DoubleSide }));
  s.add(room);
  const panel = (w: number, h: number, c: number, pos: [number, number, number], look: [number, number, number] = [0, 0, 0]) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c), side: DoubleSide }));
    m.position.set(...pos); m.lookAt(new Vector3(...look)); s.add(m); return m;
  };
  const W = (v: number) => (v << 16) | (v << 8) | Math.round(v * 0.97); // very slightly warm white
  if (kind === 'dark') {
    panel(7, 4, W(255) * 1, [0, 5.5, 3]);            // overhead softbox
    panel(1.1, 9, W(235), [-6.5, 1, 2]);             // long left strip
    panel(0.8, 8, W(180), [6.5, 0.5, -1]);           // right rim strip
    panel(5, 2.2, W(140), [0, -1.5, 7]);             // front low fill
    panel(2.5, 2.5, W(255), [3, 3, 6]);              // key card
  } else {
    panel(7, 4, W(255), [0, 5.5, 3]);
    panel(1.5, 9, 0x141414, [-6.5, 1, 2]);           // black flags give steel its contrast on a light page
    panel(1.2, 9, 0x1a1a1a, [6.5, 0.5, -1]);
    panel(3, 9, 0x222222, [0, 0, -9]);
    panel(2.5, 2.5, W(255), [3, 3, 6]);
    panel(5, 2.2, W(230), [0, -1.5, 7]);
  }
  // all MeshBasicMaterial colours above are LDR; boost the lights so PMREM produces bright highlights
  s.traverse((o) => {
    const m = (o as Mesh).material as MeshBasicMaterial | undefined;
    if (m && o !== room && m.color.getHex() > 0x444444) m.color.multiplyScalar(kind === 'dark' ? 5.0 : 3.2);
  });
  return s;
}

export type StageOptions = { modelUrl: string; reducedMotion: boolean; onReady?: () => void; onError?: (e: unknown) => void };

export class ScissorsStage {
  renderer: WebGLRenderer; scene = new Scene(); camera = new PerspectiveCamera(26, 1, 0.05, 50);
  private present = new Group(); private orient = new Group();
  private pivA?: Object3D; private pivB?: Object3D;
  private env: Record<'dark' | 'light', Texture | null> = { dark: null, light: null };
  private envKind: 'dark' | 'light' = 'dark';
  private layout: Layout = 'desktop';
  private progress = 0; private light = 0;
  private cur: Pose = sample(KEYS.desktop, 0);
  private mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  private visibleH = 1; private visibleW = 1; private baseLen = 1;
  private raf = 0; private last = 0; private active = true; private ready = false;
  private introStart = -1; private intro = 0;
  private dpr = 1; private maxDpr = 2; private frameTimes: number[] = [];
  private lost = false; private opts: StageOptions; private canvas: HTMLCanvasElement;
  private width = 1; private height = 1; private time = 0; private soft = false;

  constructor(canvas: HTMLCanvasElement, opts: StageOptions) {
    this.canvas = canvas; this.opts = opts;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.setClearColor(0x000000, 0);
    // software GL (SwiftShader / llvmpipe / no GPU): lower resolution, render only while something moves
    const gl = this.renderer.getContext(); const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const gpu = String(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    this.soft = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(gpu);
    this.maxDpr = this.soft ? 0.75 : Math.min(window.devicePixelRatio || 1, 2);
    this.dpr = this.soft ? 0.75 : Math.min(this.maxDpr, 1.5);
    this.scene.add(this.present); this.present.add(this.orient);
    this.orient.rotation.x = Math.PI / 2; // glTF: shears lie in XZ, thickness on Y → face the camera
    this.camera.position.set(0, 0, 4);
    this.buildEnv();
    canvas.addEventListener('webglcontextlost', this.onLost, false);
    canvas.addEventListener('webglcontextrestored', this.onRestored, false);
    this.load();
  }

  private buildEnv() {
    const pm = new PMREMGenerator(this.renderer);
    (['dark', 'light'] as const).forEach((k) => { this.env[k]?.dispose(); this.env[k] = pm.fromScene(studioScene(k), 0.035).texture; });
    pm.dispose();
    this.scene.environment = this.env[this.envKind];
  }

  private load() {
    const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
    loader.load(this.opts.modelUrl, (g) => {
      const root = g.scene.getObjectByName('Scissors_Root') ?? g.scene;
      this.pivA = root.getObjectByName('Blade_A_Pivot'); this.pivB = root.getObjectByName('Blade_B_Pivot');
      g.scene.traverse((o) => {
        const m = o as Mesh;
        if (m.isMesh) { m.frustumCulled = false; }
      });
      this.orient.add(g.scene);
      this.ready = true; this.resize();
      this.introStart = this.opts.reducedMotion || this.soft ? -2 : performance.now();
      this.opts.onReady?.();
      this.kick();
    }, undefined, (e) => this.opts.onError?.(e));
  }

  setLayoutFromSize(w: number, h: number) { this.layout = w / h < 0.8 || w < 700 ? 'mobile' : 'desktop'; }
  getLayout() { return this.layout; }

  resize = () => {
    const r = this.canvas.parentElement!.getBoundingClientRect();
    this.width = Math.max(1, r.width); this.height = Math.max(1, r.height);
    this.setLayoutFromSize(this.width, this.height);
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(this.width, this.height, false);
    this.camera.aspect = this.width / this.height; this.camera.updateProjectionMatrix();
    this.visibleH = 2 * this.camera.position.z * Math.tan(MathUtils.degToRad(this.camera.fov / 2));
    this.visibleW = this.visibleH * this.camera.aspect;
    this.baseLen = this.layout === 'desktop' ? Math.min(0.6 * this.visibleW, 0.95 * this.visibleH) : Math.min(1.08 * this.visibleW, 0.62 * this.visibleH);
    this.orient.scale.setScalar(this.baseLen / 0.157);
    this.kick();
  };

  setProgress(p: number, light: number) { this.progress = p; this.light = light; this.kick(); }
  setPointer(nx: number, ny: number) { this.mouse.tx = nx; this.mouse.ty = ny; this.kick(); }
  setActive(a: boolean) { this.active = a; if (a) this.kick(); }

  private kick() { if (!this.raf && this.active && !this.lost) { this.last = performance.now(); this.raf = requestAnimationFrame(this.tick); } }

  private tick = (now: number) => {
    this.raf = 0;
    const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now; this.time += dt;
    if (!this.ready) { this.kick(); return; }
    // intro 0 → 1 over 2.1 s (skipped for reduced motion)
    if (this.introStart > 0) this.intro = Math.min(1, (now - this.introStart) / 2100); else this.intro = 1;
    const target = sample(KEYS[this.layout], this.progress);
    const k = 1 - Math.exp(-dt * 5.5);
    let moving = false;
    (Object.keys(target) as (keyof Pose)[]).forEach((key) => {
      const d = target[key] - this.cur[key]; if (Math.abs(d) > 1e-4) moving = true; this.cur[key] += d * k;
    });
    this.mouse.x += (this.mouse.tx - this.mouse.x) * (1 - Math.exp(-dt * 3));
    this.mouse.y += (this.mouse.ty - this.mouse.y) * (1 - Math.exp(-dt * 3));
    if (Math.abs(this.mouse.tx - this.mouse.x) > 1e-3 || Math.abs(this.mouse.ty - this.mouse.y) > 1e-3) moving = true;
    this.apply();
    this.renderer.render(this.scene, this.camera);
    this.adaptDpr(dt);
    const idleSway = !this.opts.reducedMotion && !this.soft;
    if (moving || this.intro < 1 || idleSway) this.kick();
  };

  private apply() {
    const c = this.cur; const e = 1 - Math.pow(1 - this.intro, 4); // easeOutQuart
    const halfW = this.visibleW / 2, halfH = this.visibleH / 2;
    const sway = this.opts.reducedMotion || this.soft ? 0 : Math.sin(this.time * 0.6) * 0.035 * (1 - this.light * 0.5);
    // intro: start close to the pivot (camera push-out), shears slightly turned, emerging from darkness
    const introZ = (1 - e) * this.baseLen * 1.35;
    const introRz = (1 - e) * -0.35;
    this.present.position.set(c.x * halfW * e, c.y * halfH * e, c.z * this.baseLen + introZ);
    this.present.rotation.set(c.rx + this.mouse.y * 0.14 + sway * 0.5, c.ry + this.mouse.x * 0.2 + sway, c.rz + introRz, 'XYZ');
    this.present.scale.setScalar(c.s);
    const open = Math.max(0, Math.min(45, c.open + Math.sin(Math.PI * Math.min(1, this.intro * 1.15)) * 12 * (this.intro < 1 ? 1 : 0)));
    const a = MathUtils.degToRad(open);
    if (this.pivA && this.pivB) { this.pivA.rotation.y = a / 2; this.pivB.rotation.y = -a / 2; }
    // light sweep over the steel during the intro, then reflections drift with scroll
    this.scene.environmentRotation.set(0.15, -1.6 * (1 - e) + 0.35 + this.progress * 1.4, 0);
    const want = this.light > 0.5 ? 'light' : 'dark';
    if (want !== this.envKind) { this.envKind = want; this.scene.environment = this.env[want]; }
    this.scene.environmentIntensity = this.envKind === 'dark' ? 1.0 : 0.95;
    this.renderer.toneMappingExposure = (this.envKind === 'dark' ? 1.0 : 0.92) * (0.15 + 0.85 * Math.min(1, this.intro * 1.8));
  }

  private adaptDpr(dt: number) {
    if (this.soft) return;
    this.frameTimes.push(dt); if (this.frameTimes.length < 50) return;
    const avg = this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length; this.frameTimes = [];
    let next = this.dpr;
    if (avg > 1 / 45 && this.dpr > 1) next = Math.max(1, this.dpr - 0.25);
    else if (avg < 1 / 58 && this.dpr < this.maxDpr) next = Math.min(this.maxDpr, this.dpr + 0.25);
    if (next !== this.dpr) { this.dpr = next; this.renderer.setPixelRatio(next); this.renderer.setSize(this.width, this.height, false); }
  }

  private onLost = (e: Event) => { e.preventDefault(); this.lost = true; cancelAnimationFrame(this.raf); this.raf = 0; this.canvas.dataset.lost = '1'; };
  private onRestored = () => { this.lost = false; delete this.canvas.dataset.lost; this.buildEnv(); this.resize(); this.kick(); };

  /** debug hooks for automated QA */
  debug() {
    return { ready: this.ready, soft: this.soft, layout: this.layout, progress: this.progress, open: this.cur.open, dpr: this.dpr, env: this.envKind,
      a: this.pivA?.rotation.y ?? null, b: this.pivB?.rotation.y ?? null, intro: this.intro, calls: this.renderer.info.render.calls, tris: this.renderer.info.render.triangles,
      geos: this.renderer.info.memory.geometries, texs: this.renderer.info.memory.textures, lost: this.lost };
  }

  dispose() {
    cancelAnimationFrame(this.raf); this.active = false;
    this.canvas.removeEventListener('webglcontextlost', this.onLost); this.canvas.removeEventListener('webglcontextrestored', this.onRestored);
    this.scene.traverse((o) => { const m = o as Mesh; if (m.isMesh) { m.geometry.dispose(); const mats = Array.isArray(m.material) ? m.material : [m.material]; mats.forEach((x) => { for (const v of Object.values(x)) if (v && (v as { isTexture?: boolean }).isTexture) (v as { dispose: () => void }).dispose(); x.dispose(); }); } });
    this.env.dark?.dispose(); this.env.light?.dispose(); this.renderer.dispose();
    this.renderer.forceContextLoss(); // hand the GPU context back immediately (iOS caps live WebGL contexts)
  }
}
