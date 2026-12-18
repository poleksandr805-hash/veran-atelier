import { useCallback, useEffect, useState } from 'react';
import { DICTS, LANGS, type Lang, type ServiceId } from './i18n';
import { Story } from './components/Story';
import { Services, Gallery, Experience, Reserve, Contact, Footer } from './components/Sections';
import { BookingDialog, emptyDraft, loadDraft, type Draft } from './components/BookingDialog';
import { Logo } from './components/ui';
import type { Booking } from './booking/engine';

const initialLang = (): Lang => {
  const saved = localStorage.getItem('veran.lang') as Lang | null;
  if (saved && DICTS[saved]) return saved;
  return 'pl';
};

export default function App() {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const t = DICTS[lang];
  const [menu, setMenu] = useState(false);
  const [bookOpen, setBookOpen] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [draft, setDraftState] = useState<Draft>(() => loadDraft() ?? emptyDraft());
  const [version, setVersion] = useState(0);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [overMedia, setOverMedia] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const setLang = useCallback((l: Lang) => { setLangState(l); localStorage.setItem('veran.lang', l); }, []);
  const setDraft = useCallback((f: (d: Draft) => Draft) => setDraftState(f), []);

  useEffect(() => {
    const l = LANGS.find((x) => x.id === lang)!;
    document.documentElement.lang = l.html;
    document.title = t.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.meta.description);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', t.meta.description);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', t.meta.title);
    document.querySelector('meta[property="og:locale"]')?.setAttribute('content', l.intl.replace('-', '_'));
  }, [lang, t]);

  // header colour follows the section underneath it
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      setScrolled(scrollY > 40);
      // sample the strip under the bar (logo · centre · controls): theme from the centre, veil if any point sits on a photo
      const y = Math.min(34, innerHeight / 2);
      let media = false; let found: 'dark' | 'light' | null = null;
      for (const x of [innerWidth * 0.5, innerWidth * 0.12, innerWidth * 0.88]) {
        const stack = document.elementsFromPoint(x, y).filter((el) => !el.closest('.header, .mmenu'));
        if (stack.some((el) => el.closest('.pic, picture, .g-btn'))) media = true;
        const sec = stack.find((el) => el.closest('[data-theme]'))?.closest('[data-theme]') as HTMLElement | undefined;
        if (sec && !found) found = sec.dataset.theme === 'light' ? 'light' : 'dark';
      }
      if (found) setTheme(found);
      setOverMedia(media);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(check); };
    window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on); window.addEventListener('veran:theme', on); check();
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); window.removeEventListener('veran:theme', on); };
  }, []);

  // reveal-on-scroll for [data-reveal]
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [lang, version]);

  // magnetic buttons (desktop, fine pointer only)
  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const move = (e: PointerEvent) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('.magnetic'); if (!b) return;
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${((e.clientX - r.left) / r.width - 0.5) * 10}px, ${((e.clientY - r.top) / r.height - 0.5) * 8}px)`;
    };
    const out = (e: PointerEvent) => { const b = (e.target as HTMLElement).closest<HTMLElement>('.magnetic'); if (b && !b.contains(e.relatedTarget as Node)) b.style.transform = ''; };
    document.addEventListener('pointermove', move); document.addEventListener('pointerout', out);
    return () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerout', out); };
  }, []);

  useEffect(() => {
    if (!menu) return;
    document.documentElement.classList.add('no-scroll');
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
    window.addEventListener('keydown', k);
    return () => { document.documentElement.classList.remove('no-scroll'); window.removeEventListener('keydown', k); };
  }, [menu]);

  const openBooking = useCallback((s?: ServiceId) => {
    setMenu(false);
    setDraftState((d) => {
      if (s) return { ...emptyDraft(), name: d.name, phone: d.phone, email: d.email, serviceId: s, step: 2 };
      if (d.step === 7) return { ...emptyDraft(), name: d.name, phone: d.phone, email: d.email };
      return d;
    });
    setBookOpen(true);
  }, []);
  const manage = useCallback((bk: Booking) => { setDraftState({ ...emptyDraft(), result: bk, step: 7 }); setBookOpen(true); }, []);
  const closeBooking = useCallback(() => setBookOpen(false), []);
  const changed = useCallback(() => setVersion((v) => v + 1), []);

  const navLinks = [
    { href: '#atelier', label: t.nav.atelier }, { href: '#uslugi', label: t.nav.services },
    { href: '#galeria', label: t.nav.gallery }, { href: '#kontakt', label: t.nav.contact },
  ];
  const langs = (cls = '') => (
    <ul className={`langs ${cls}`} aria-label={t.footer.langs}>
      {LANGS.map((l) => <li key={l.id}><button className={lang === l.id ? 'is-active' : ''} aria-pressed={lang === l.id} lang={l.html} onClick={() => setLang(l.id)}>{l.label}</button></li>)}
    </ul>
  );

  return (
    <>
      <a className="skip" href="#uslugi">{t.nav.skip}</a>
      <header className={`header is-${menu ? 'dark' : theme}${scrolled ? ' is-scrolled' : ''}${overMedia && !menu ? ' is-over-media' : ''}`}>
        <a href="#top" className="header__logo intro" style={{ '--d': '0.15s' } as React.CSSProperties} aria-label="VÉRAN Atelier" onClick={() => setMenu(false)}>
          <Logo />
        </a>
        <nav className="header__nav intro" style={{ '--d': '1.35s' } as React.CSSProperties} aria-label="Main">
          <ul>{navLinks.map((l) => <li key={l.href}><a className="ulink" href={l.href}>{l.label}</a></li>)}</ul>
        </nav>
        <div className="header__side intro" style={{ '--d': '1.45s' } as React.CSSProperties}>
          {langs('langs--head')}
          <button className="btn btn--pill magnetic" onClick={() => openBooking()}>{t.nav.book}</button>
          <button className={`burger${menu ? ' is-open' : ''}`} aria-expanded={menu} aria-controls="mmenu" aria-label={menu ? t.nav.close : t.nav.menu} onClick={() => setMenu((m) => !m)}>
            <span /><span />
          </button>
        </div>
      </header>

      <div id="mmenu" className={`mmenu${menu ? ' is-open' : ''}`} aria-hidden={!menu} inert={!menu}>
        <nav aria-label="Mobile">
          <ol>{navLinks.map((l, i) => <li key={l.href} style={{ '--i': i } as React.CSSProperties}><a href={l.href} onClick={() => setMenu(false)}><small>{String(i + 1).padStart(2, '0')}</small>{l.label}</a></li>)}</ol>
        </nav>
        <div className="mmenu__foot">
          {langs()}
          <button className="btn btn--light btn--block" onClick={() => openBooking()}>{t.nav.book}<span className="btn__arrow" aria-hidden="true">→</span></button>
          <p className="note">{t.contact.city}</p>
        </div>
      </div>

      <main id="main">
        <Story t={t} onBook={() => openBooking()} />
        <Services t={t} onBook={openBooking} />
        <Gallery t={t} />
        <Experience t={t} />
        <Reserve t={t} onBook={() => openBooking()} onManage={manage} version={version} />
        <Contact t={t} onBook={() => openBooking()} />
      </main>
      <Footer t={t} lang={lang} setLang={setLang} onPrivacy={() => setPrivacy(true)} />

      {bookOpen && <BookingDialog t={t} lang={lang} draft={draft} setDraft={setDraft} onClose={closeBooking} onChanged={changed} />}
      {privacy && (
        <div className="bk" role="dialog" aria-modal="true" aria-labelledby="pv-title" onKeyDown={(e) => e.key === 'Escape' && setPrivacy(false)}>
          <div className="bk__scrim" onClick={() => setPrivacy(false)} />
          <div className="bk__panel bk__panel--text">
            <header className="bk__head"><h2 id="pv-title" className="bk__title">{t.privacy.title}</h2>
              <button className="icon-btn" onClick={() => setPrivacy(false)} aria-label={t.privacy.close} autoFocus>✕</button></header>
            <div className="bk__body">{t.privacy.body.map((p) => <p key={p}>{p}</p>)}</div>
          </div>
        </div>
      )}
    </>
  );
}
