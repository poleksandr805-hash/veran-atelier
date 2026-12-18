import { useCallback, useEffect, useRef, useState } from 'react';
import type { Lang, ServiceId, T } from '../i18n';
import { LANGS } from '../i18n';
import { SERVICES, repo, type Booking } from '../booking/engine';
import { Logo, Picture } from './ui';
import { asset } from '../util';

/* ---------------- Services: big typographic rows with accordion details ---------------- */
export function Services({ t, onBook }: { t: T; onBook: (s?: ServiceId) => void }) {
  const [open, setOpen] = useState<ServiceId | null>(null);
  return (
    <section className="section section--milk services" id="uslugi" data-theme="light" aria-labelledby="services-title">
      <div className="wrap">
        <header className="sec-head">
          <p className="label" data-reveal>{t.services.label}</p>
          <h2 id="services-title" className="display display--xl" data-reveal>{t.services.title1} <em>{t.services.title2}</em></h2>
          <p className="sec-head__intro muted" data-reveal>{t.services.intro}</p>
        </header>
        <ol className="svc-list">
          {SERVICES.map((s, i) => {
            const item = t.services.items[s.id]; const isOpen = open === s.id;
            return (
              <li key={s.id} className={`svc${isOpen ? ' is-open' : ''}`} data-reveal>
                <h3 className="svc__h">
                  <button className="svc__row" aria-expanded={isOpen} aria-controls={`svc-${s.id}`} onClick={() => setOpen(isOpen ? null : s.id)}>
                    <span className="svc__idx">{String(i + 1).padStart(2, '0')}</span>
                    <span className="svc__name">{item.name}</span>
                    <span className="svc__price"><small>{t.services.from}</small> {s.price} zł</span>
                    <span className="svc__toggle" aria-hidden="true" />
                  </button>
                </h3>
                <div className="svc__panel" id={`svc-${s.id}`} role="region" aria-label={item.name} aria-hidden={!isOpen} inert={!isOpen}>
                  <div className="svc__inner">
                    <p>{item.desc}</p>
                    <dl className="svc__meta">
                      <div><dt>{t.services.duration}</dt><dd>{s.minutes} {t.services.min}</dd></div>
                      <div><dt>{t.booking.review.price}</dt><dd>{t.services.from} {s.price} zł</dd></div>
                    </dl>
                    <button className="btn btn--ink" onClick={() => onBook(s.id)}>{t.services.book}<span className="btn__arrow" aria-hidden="true">→</span></button>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/* ---------------- Gallery: asymmetric editorial grid + lightbox ---------------- */
const GALLERY = ['basins-row', 'hair-macro-a', 'marble-vanity', 'chair-leather', 'marble-basin', 'tools-towel', 'mirror-light', 'products-dark'];
export function Gallery({ t }: { t: T }) {
  const [idx, setIdx] = useState<number | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const close = useCallback(() => { setIdx(null); lastFocus.current?.focus(); }, []);
  const go = useCallback((d: number) => setIdx((i) => (i === null ? i : (i + d + GALLERY.length) % GALLERY.length)), []);
  useEffect(() => {
    if (idx === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
    window.addEventListener('keydown', onKey); document.documentElement.classList.add('no-scroll');
    return () => { window.removeEventListener('keydown', onKey); document.documentElement.classList.remove('no-scroll'); };
  }, [idx, close, go]);
  const touch = useRef<{ x: number; y: number } | null>(null);
  return (
    <section className="section section--ink gallery" id="galeria" data-theme="dark" aria-labelledby="gallery-title">
      <div className="wrap">
        <header className="sec-head sec-head--split">
          <p className="label" data-reveal>{t.gallery.label}</p>
          <h2 id="gallery-title" className="display display--xl" data-reveal>{t.gallery.title1} <em>{t.gallery.title2}</em></h2>
        </header>
        <ul className="g-grid">
          {GALLERY.map((name, i) => (
            <li key={name} className={`g-item g-item--${i + 1}`} data-reveal="img">
              <button className="g-btn" onClick={(e) => { lastFocus.current = e.currentTarget; setIdx(i); }} aria-label={`${t.gallery.open}: ${t.gallery.captions[name]}`}>
                <Picture name={name} alt={t.gallery.captions[name]} sizes="(max-width: 760px) 92vw, 46vw" />
              </button>
              <p className="g-cap"><span>{String(i + 1).padStart(2, '0')}</span>{t.gallery.captions[name]}</p>
            </li>
          ))}
        </ul>
      </div>
      {idx !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={t.gallery.captions[GALLERY[idx]]}
          onPointerDown={(e) => (touch.current = { x: e.clientX, y: e.clientY })}
          onPointerUp={(e) => { const s = touch.current; touch.current = null; if (!s) return; const dx = e.clientX - s.x; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(dx < 0 ? 1 : -1); }}>
          <div className="lightbox__img" key={idx}>
            <Picture name={GALLERY[idx]} alt={t.gallery.captions[GALLERY[idx]]} sizes="100vw" eager />
          </div>
          <div className="lightbox__bar">
            <p><span>{String(idx + 1).padStart(2, '0')} / {String(GALLERY.length).padStart(2, '0')}</span> {t.gallery.captions[GALLERY[idx]]}</p>
            <div className="lightbox__nav">
              <button className="icon-btn" onClick={() => go(-1)} aria-label={t.gallery.prev}>←</button>
              <button className="icon-btn" onClick={() => go(1)} aria-label={t.gallery.next}>→</button>
              <button className="icon-btn" onClick={close} aria-label={t.gallery.close} autoFocus>✕</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/* ---------------- Experience: four steps, oversized numerals ---------------- */
const EXP_IMG = ['interior-dark', 'products-amber', 'scissors-towel', 'hair-macro-b'];
export function Experience({ t }: { t: T }) {
  return (
    <section className="section section--stone experience" id="doswiadczenie" data-theme="light" aria-labelledby="exp-title">
      <div className="wrap">
        <header className="sec-head">
          <p className="label" data-reveal>{t.experience.label}</p>
          <h2 id="exp-title" className="display display--xl" data-reveal>{t.experience.title1} <em>{t.experience.title2}</em></h2>
        </header>
        <ol className="exp">
          {t.experience.steps.map((s, i) => (
            <li key={i} className="exp__item">
              <span className="exp__num" aria-hidden="true" data-reveal>{String(i + 1).padStart(2, '0')}</span>
              <div className="exp__text" data-reveal>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
              <div className="exp__img" data-reveal="img"><Picture name={EXP_IMG[i]} alt="" sizes="(max-width: 760px) 92vw, 30vw" /></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------------- Reservation CTA ---------------- */
export function Reserve({ t, onBook, onManage, version }: { t: T; onBook: () => void; onManage: (b: Booking) => void; version: number }) {
  const [mine, setMine] = useState<Booking[]>([]);
  useEffect(() => { setMine(repo.list()); }, [version]);
  return (
    <section className="section section--ink reserve" id="rezerwacja" data-theme="dark" aria-labelledby="reserve-title">
      <div className="reserve__visual" data-reveal="img" aria-hidden="true">
        <picture>
          <source type="image/avif" srcSet={asset('img/scissors-cycles-1600.avif')} />
          <img src={asset('img/scissors-cycles-1600.webp')} alt="" width={1600} height={1000} loading="lazy" decoding="async" />
        </picture>
      </div>
      <div className="wrap reserve__inner">
        <p className="label" data-reveal>{t.reserve.label}</p>
        <h2 id="reserve-title" className="display display--xxl" data-reveal>{t.reserve.title}</h2>
        <p className="reserve__text" data-reveal>{t.reserve.text}</p>
        <div data-reveal><button className="btn btn--light btn--lg magnetic" onClick={onBook}>{t.reserve.cta}<span className="btn__arrow" aria-hidden="true">→</span></button></div>
        <p className="note" data-reveal>{t.reserve.demo}</p>
        {mine.length > 0 && (
          <div className="mine">
            <p className="label">{t.reserve.mine}</p>
            <ul>
              {mine.map((b) => (
                <li key={b.id}>
                  <span>{t.services.items[b.serviceId].name} · {b.date} · {b.time} · {b.code}</span>
                  <button className="link" onClick={() => onManage(b)}>{t.booking.done.manage}</button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------------- Contact ---------------- */
export function Contact({ t, onBook }: { t: T; onBook: () => void }) {
  return (
    <section className="section section--milk contact" id="kontakt" data-theme="light" aria-labelledby="contact-title">
      <div className="wrap contact__grid">
        <header className="contact__head">
          <p className="label" data-reveal>{t.contact.label}</p>
          <h2 id="contact-title" className="display display--xl" data-reveal>{t.contact.title1}<br /><em>{t.contact.title2}</em></h2>
        </header>
        <div className="contact__img" data-reveal="img"><Picture name="shelves" alt="" sizes="(max-width: 760px) 92vw, 40vw" /></div>
        <dl className="contact__info" data-reveal>
          <div><dt>{t.contact.city}</dt><dd><a className="ulink" href="https://www.google.com/maps/search/?api=1&query=Wroc%C5%82aw" target="_blank" rel="noopener noreferrer">{t.contact.map} ↗</a></dd></div>
          <div><dt>{t.contact.hoursLabel}</dt><dd><table className="hours"><tbody>{t.contact.hours.map(([d, h]) => <tr key={d}><th scope="row">{d}</th><td>{h}</td></tr>)}</tbody></table></dd></div>
          <div><dt>{t.contact.phoneLabel}</dt><dd>+48 000 000 000 <small>(demo)</small></dd></div>
          <div><dt>{t.contact.emailLabel}</dt><dd><a className="ulink" href="mailto:hello@veran-atelier.example">hello@veran-atelier.example</a></dd></div>
        </dl>
          <div className="contact__cta"><button className="btn btn--ink" onClick={onBook}>{t.contact.book}<span className="btn__arrow" aria-hidden="true">→</span></button><p className="note">{t.contact.demoData}</p></div>
      </div>
    </section>
  );
}

/* ---------------- Footer ---------------- */
export function Footer({ t, lang, setLang, onPrivacy }: { t: T; lang: Lang; setLang: (l: Lang) => void; onPrivacy: () => void }) {
  return (
    <footer className="footer" data-theme="dark">
      <div className="wrap">
        <div className="footer__mark" aria-hidden="true"><Logo compact /></div>
        <div className="footer__cols">
          <nav aria-label={t.footer.nav}>
            <p className="label">{t.footer.nav}</p>
            <ul>
              <li><a className="ulink" href="#atelier">{t.nav.atelier}</a></li>
              <li><a className="ulink" href="#uslugi">{t.nav.services}</a></li>
              <li><a className="ulink" href="#galeria">{t.nav.gallery}</a></li>
              <li><a className="ulink" href="#kontakt">{t.nav.contact}</a></li>
            </ul>
          </nav>
          <div>
            <p className="label">{t.footer.langs}</p>
            <ul className="langs langs--foot">
              {LANGS.map((l) => <li key={l.id}><button className={lang === l.id ? 'is-active' : ''} aria-pressed={lang === l.id} lang={l.html} onClick={() => setLang(l.id)}>{l.label}</button></li>)}
            </ul>
          </div>
          <div>
            <p className="label">VÉRAN Atelier</p>
            <ul>
              <li><button className="ulink link" onClick={onPrivacy}>{t.footer.privacy}</button></li>
              <li><a className="ulink" href="#top">{t.footer.top} ↑</a></li>
            </ul>
          </div>
        </div>
        <div className="footer__bottom">
          <p className="note">{t.footer.demo} {t.footer.rights}</p>
          <p className="credit">{t.footer.credit} <a className="ulink" href="https://www.instagram.com/nexor.studio_official/" target="_blank" rel="noopener noreferrer">NEXOR STUDIO</a></p>
        </div>
      </div>
    </footer>
  );
}
