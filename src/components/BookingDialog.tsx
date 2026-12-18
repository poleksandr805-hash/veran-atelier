import { useEffect, useMemo, useRef, useState } from 'react';
import type { Lang, ServiceId, T } from '../i18n';
import { LANGS } from '../i18n';
import {
  SERVICES, serviceById, freeSlots, fmtTime, warsawNow, addDays, parseISO, toISO, weekday, pickStaff, makeCode,
  repo, validators, icsFor, toMin, dayAvailability, loadPhoneCheck, type Booking,
} from '../booking/engine';

export type Draft = {
  step: number; serviceId: ServiceId | null; staff: string; date: string | null; time: number | null;
  name: string; phone: string; email: string; notes: string; consent: boolean; editingId: string | null; result: Booking | null; cancelled: boolean;
};
export const emptyDraft = (): Draft => ({ step: 1, serviceId: null, staff: 'any', date: null, time: null, name: '', phone: '', email: '', notes: '', consent: false, editingId: null, result: null, cancelled: false });
const DRAFT_KEY = 'veran.draft.v1';
export const loadDraft = (): Draft | null => { try { const d = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || 'null'); return d ? { ...emptyDraft(), ...d } : null; } catch { return null; } };

export function BookingDialog({ t, lang, draft, setDraft, onClose, onChanged }: {
  t: T; lang: Lang; draft: Draft; setDraft: (f: (d: Draft) => Draft) => void; onClose: () => void; onChanged: () => void;
}) {
  useEffect(() => { loadPhoneCheck(); }, []);
  const b = t.booking; const intl = LANGS.find((l) => l.id === lang)!.intl;
  const panel = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [notice, setNotice] = useState('');
  const set = (p: Partial<Draft>) => setDraft((d) => ({ ...d, ...p }));
  const go = (step: number) => { setNotice(''); set({ step }); };

  useEffect(() => { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft)); }, [draft]);
  // focus management + Esc + focus trap
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    document.documentElement.classList.add('no-scroll');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); }
      if (e.key === 'Tab' && panel.current) {
        const f = [...panel.current.querySelectorAll<HTMLElement>('button:not([disabled]), input, textarea, a[href], [tabindex="0"]')].filter((x) => x.offsetParent !== null);
        if (!f.length) return; const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); document.documentElement.classList.remove('no-scroll'); prev?.focus?.(); };
  }, [onClose]);
  useEffect(() => { panel.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus(); panel.current?.querySelector('.bk__body')?.scrollTo(0, 0); }, [draft.step]);

  const svc = serviceById(draft.serviceId);
  const dateFmt = (d: string) => new Intl.DateTimeFormat(intl, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(parseISO(d));
  const staffLabel = (id: string) => id === 'any' ? b.any : b.staff.find((s) => s.id === id)?.role ?? id;

  const confirm = () => {
    if (!svc || !draft.date || draft.time === null) return;
    const staffId = pickStaff(draft.date, svc.id, draft.staff, draft.time, draft.editingId ?? undefined);
    if (!staffId) { setNotice(b.slotTaken); go(4); return; }
    const existing = draft.editingId ? repo.list().find((x) => x.id === draft.editingId) : undefined;
    const booking: Booking = {
      id: existing?.id ?? crypto.randomUUID(), code: existing?.code ?? makeCode(), serviceId: svc.id, staffId, date: draft.date, time: fmtTime(draft.time),
      name: draft.name.trim(), phone: draft.phone.trim(), email: draft.email.trim(), notes: draft.notes.trim() || undefined, createdAt: existing?.createdAt ?? new Date().toISOString(),
    };
    repo.save(booking); onChanged();
    set({ result: booking, step: 7, editingId: null, cancelled: false });
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!validators.name(draft.name)) e.name = b.form.errName;
    if (!validators.phone(draft.phone)) e.phone = b.form.errPhone;
    if (!validators.email(draft.email)) e.email = b.form.errEmail;
    if (!draft.consent) e.consent = b.form.errConsent;
    setErrors(e);
    if (Object.keys(e).length) { panel.current?.querySelector<HTMLElement>(`[name="${Object.keys(e)[0]}"]`)?.focus(); return false; }
    return true;
  };

  const downloadIcs = () => {
    if (!draft.result) return;
    const blob = new Blob([icsFor(draft.result, `VÉRAN Atelier — ${t.services.items[draft.result.serviceId].name}`)], { type: 'text/calendar' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `veran-${draft.result.code}.ics`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const canNext = draft.step === 1 ? !!draft.serviceId : draft.step === 2 ? !!draft.staff : draft.step === 3 ? !!draft.date : draft.step === 4 ? draft.time !== null : true;
  const next = () => {
    if (draft.step === 5) { if (validate()) go(6); return; }
    if (draft.step === 6) { confirm(); return; }
    if (canNext) go(draft.step + 1);
  };

  return (
    <div className="bk" role="dialog" aria-modal="true" aria-labelledby="bk-title">
      <div className="bk__scrim" onClick={onClose} />
      <div className="bk__panel" ref={panel}>
        <header className="bk__head">
          <div>
            <p className="label">{draft.editingId ? b.resched : b.title} <span className="badge">{b.demoBadge}</span></p>
            <h2 id="bk-title" className="bk__title">{b.steps[draft.step - 1]}</h2>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label={b.close}>✕</button>
          <div className="bk__progress" aria-label={`${b.step} ${draft.step} ${b.of} 7`}>
            {b.steps.map((s, i) => <span key={s} className={i < draft.step ? 'is-done' : ''} />)}
            <small>{b.step} {draft.step} {b.of} 7</small>
          </div>
        </header>

        <div className="bk__body" aria-live="polite">
          {notice && <p className="bk__notice" role="alert">{notice}</p>}

          {draft.step === 1 && (
            <fieldset className="bk__choices">
              <legend className="sr-only">{b.chooseService}</legend>
              {SERVICES.map((s, i) => (
                <button key={s.id} className={`choice${draft.serviceId === s.id ? ' is-on' : ''}`} aria-pressed={draft.serviceId === s.id} data-autofocus={i === 0 ? '' : undefined}
                  onClick={() => { const keepStaff = draft.staff === 'any' || s.staff.includes(draft.staff); set({ serviceId: s.id, staff: keepStaff ? draft.staff : 'any', time: null, step: 2 }); }}>
                  <span className="choice__name">{t.services.items[s.id].name}</span>
                  <span className="choice__meta">{s.minutes} {t.services.min} · {t.services.from} {s.price} zł</span>
                </button>
              ))}
            </fieldset>
          )}

          {draft.step === 2 && svc && (
            <fieldset className="bk__choices">
              <legend className="sr-only">{b.chooseStaff}</legend>
              <button className={`choice${draft.staff === 'any' ? ' is-on' : ''}`} aria-pressed={draft.staff === 'any'} data-autofocus="" onClick={() => set({ staff: 'any', time: null, step: 3 })}>
                <span className="choice__name">{b.any}</span><span className="choice__meta">{b.anyDesc}</span>
              </button>
              {b.staff.map((s) => {
                const ok = svc.staff.includes(s.id);
                return (
                  <button key={s.id} className={`choice${draft.staff === s.id ? ' is-on' : ''}`} aria-pressed={draft.staff === s.id} disabled={!ok} onClick={() => set({ staff: s.id, time: null, step: 3 })}>
                    <span className="choice__name">{s.role}</span><span className="choice__meta">{s.desc}</span>
                  </button>
                );
              })}
            </fieldset>
          )}

          {draft.step === 3 && svc && <Calendar t={t} intl={intl} value={draft.date} serviceId={svc.id} staff={draft.staff} ignoreId={draft.editingId ?? undefined} onPick={(d) => set({ date: d, time: null, step: 4 })} />}

          {draft.step === 4 && svc && draft.date && (
            <TimeGrid t={t} date={draft.date} label={dateFmt(draft.date)} slots={freeSlots(draft.date, svc.id, draft.staff, draft.editingId ?? undefined)} value={draft.time}
              onPick={(m) => set({ time: m, step: draft.editingId ? 6 : 5 })} />
          )}

          {draft.step === 5 && (
            <form className="bk__form" noValidate onSubmit={(e) => { e.preventDefault(); next(); }}>
              <Field label={b.form.name} name="name" autoComplete="name" value={draft.name} error={errors.name} onChange={(v) => set({ name: v })} autoFocus />
              <Field label={b.form.phone} name="phone" type="tel" inputMode="tel" autoComplete="tel" value={draft.phone} error={errors.phone} onChange={(v) => set({ phone: v })} placeholder="+48 5xx xxx xxx" />
              <Field label={b.form.email} name="email" type="email" inputMode="email" autoComplete="email" value={draft.email} error={errors.email} onChange={(v) => set({ email: v })} />
              <label className="field">
                <span className="field__label">{b.form.notes}</span>
                <textarea name="notes" rows={3} value={draft.notes} onChange={(e) => set({ notes: e.target.value })} maxLength={400} />
              </label>
              <label className={`check${errors.consent ? ' has-error' : ''}`}>
                <input type="checkbox" name="consent" checked={draft.consent} onChange={(e) => set({ consent: e.target.checked })} aria-describedby={errors.consent ? 'err-consent' : undefined} />
                <span>{b.form.consent}</span>
              </label>
              {errors.consent && <p className="field__err" id="err-consent">{errors.consent}</p>}
              <button type="submit" hidden />
            </form>
          )}

          {draft.step === 6 && svc && draft.date && draft.time !== null && (
            <div className="bk__review">
              <dl>
                <Row k={b.review.service} v={t.services.items[svc.id].name} onEdit={() => go(1)} edit={b.review.edit} />
                <Row k={b.review.staff} v={staffLabel(draft.staff)} onEdit={() => go(2)} edit={b.review.edit} />
                <Row k={b.review.when} v={`${dateFmt(draft.date)}, ${fmtTime(draft.time)}–${fmtTime(draft.time + svc.minutes)}`} onEdit={() => go(3)} edit={b.review.edit} />
                <Row k={b.review.client} v={`${draft.name} · ${draft.phone} · ${draft.email}`} onEdit={() => go(5)} edit={b.review.edit} />
                <Row k={b.review.price} v={`${t.services.from} ${svc.price} zł`} />
              </dl>
              <p className="note">{b.timezone}</p>
            </div>
          )}

          {draft.step === 7 && draft.result && !draft.cancelled && (
            <div className="bk__done">
              <p className="bk__done-title display">{b.done.title}</p>
              <p>{b.done.text}</p>
              <dl>
                <Row k={b.done.code} v={draft.result.code} />
                <Row k={b.review.service} v={t.services.items[draft.result.serviceId].name} />
                <Row k={b.review.staff} v={staffLabel(draft.result.staffId)} />
                <Row k={b.review.when} v={`${dateFmt(draft.result.date)}, ${draft.result.time}–${fmtTime(toMin(draft.result.time) + (serviceById(draft.result.serviceId)?.minutes ?? 60))}`} />
              </dl>
              <div className="bk__done-actions">
                <button className="btn btn--ink" data-autofocus="" onClick={downloadIcs}>{b.done.addCal}</button>
                <button className="btn btn--line" onClick={() => {
                  const r = draft.result!; setDraft((d) => ({ ...d, serviceId: r.serviceId, staff: r.staffId, name: r.name, phone: r.phone, email: r.email, notes: r.notes ?? '', consent: true, editingId: r.id, date: null, time: null, step: 3 }));
                }}>{b.done.reschedule}</button>
                {!confirmCancel ? (
                  <button className="btn btn--line" onClick={() => setConfirmCancel(true)}>{b.done.cancel}</button>
                ) : (
                  <div className="bk__confirm" role="alert">
                    <p>{b.done.cancelConfirm}</p>
                    <button className="btn btn--ink" onClick={() => { repo.remove(draft.result!.id); onChanged(); setConfirmCancel(false); set({ cancelled: true }); }}>{b.done.cancel}</button>
                    <button className="btn btn--line" onClick={() => setConfirmCancel(false)}>{b.back}</button>
                  </div>
                )}
              </div>
            </div>
          )}
          {draft.step === 7 && draft.cancelled && (
            <div className="bk__done"><p className="bk__done-title display">{b.done.cancelled}</p>
              <button className="btn btn--ink" data-autofocus="" onClick={() => setDraft(() => emptyDraft())}>{t.nav.book}</button></div>
          )}
        </div>

        <footer className="bk__foot">
          <p className="note">{b.demoNote}</p>
          <div className="bk__btns">
            {draft.step > 1 && draft.step < 7 && <button className="btn btn--line" onClick={() => go(draft.step === 6 && draft.editingId ? 4 : draft.step - 1)}>← {b.back}</button>}
            {draft.step < 6 && <button className="btn btn--ink" disabled={!canNext} onClick={next}>{b.next} →</button>}
            {draft.step === 6 && <button className="btn btn--ink" onClick={next}>{b.review.confirm}</button>}
            {draft.step === 7 && <button className="btn btn--line" onClick={onClose}>{b.done.close}</button>}
          </div>
        </footer>
      </div>
    </div>
  );
}

function Row({ k, v, onEdit, edit }: { k: string; v: string; onEdit?: () => void; edit?: string }) {
  return <div className="row"><dt>{k}</dt><dd>{v}</dd>{onEdit && <button className="link" onClick={onEdit}>{edit}</button>}</div>;
}

function Field({ label, name, value, onChange, error, ...rest }: { label: string; name: string; value: string; onChange: (v: string) => void; error?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'>) {
  const id = `f-${name}`;
  return (
    <label className={`field${error ? ' has-error' : ''}`} htmlFor={id}>
      <span className="field__label">{label}</span>
      <input id={id} name={name} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} {...rest} />
      {error && <span className="field__err" id={`${id}-err`}>{error}</span>}
    </label>
  );
}

function Calendar({ t, intl, value, serviceId, staff, ignoreId, onPick }: { t: T; intl: string; value: string | null; serviceId: ServiceId; staff: string; ignoreId?: string; onPick: (d: string) => void }) {
  const today = warsawNow().date;
  const [month, setMonth] = useState(() => (value ?? today).slice(0, 7));
  const days = useMemo(() => {
    const first = `${month}-01`; const lead = (weekday(first) + 6) % 7; // Monday first
    const out: (string | null)[] = Array(lead).fill(null);
    const d = parseISO(first); const m = d.getUTCMonth();
    while (d.getUTCMonth() === m) { out.push(toISO(d)); d.setUTCDate(d.getUTCDate() + 1); }
    return out;
  }, [month]);
  const shift = (n: number) => { const d = parseISO(`${month}-01`); d.setUTCMonth(d.getUTCMonth() + n); setMonth(toISO(d).slice(0, 7)); };
  const minMonth = today.slice(0, 7), maxMonth = addDays(today, 60).slice(0, 7);
  const title = new Intl.DateTimeFormat(intl, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(parseISO(`${month}-01`));
  return (
    <div className="cal">
      <div className="cal__head">
        <button className="icon-btn" onClick={() => shift(-1)} disabled={month <= minMonth} aria-label="←">←</button>
        <p className="cal__title" aria-live="polite">{title}</p>
        <button className="icon-btn" onClick={() => shift(1)} disabled={month >= maxMonth} aria-label="→">→</button>
      </div>
      <div className="cal__grid" role="grid">
        {t.booking.weekdays.split(',').map((w) => <span key={w} className="cal__wd" aria-hidden="true">{w}</span>)}
        {days.map((d, i) => {
          if (!d) return <span key={`e${i}`} />;
          const st = dayAvailability(d, serviceId, staff, ignoreId); const ok = st === 'open';
          const label = new Intl.DateTimeFormat(intl, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(parseISO(d));
          return (
            <button key={d} className={`cal__day is-${st}${value === d ? ' is-on' : ''}${d === today ? ' is-today' : ''}`} disabled={!ok}
              onClick={() => onPick(d)} aria-pressed={value === d} aria-label={st === 'closed' ? `${label} — ${t.booking.closed}` : st === 'full' ? `${label} — ${t.booking.full}` : label} title={st === 'full' ? t.booking.full : st === 'closed' ? t.booking.closed : undefined} data-autofocus={value === d || (!value && d === today) ? '' : undefined}>
              {+d.slice(8)}
            </button>
          );
        })}
      </div>
      <p className="note cal__legend"><span className="cal__key is-closed">12</span> {t.booking.closed} <span className="cal__key is-full">12</span> {t.booking.full}</p>
      <p className="note">{t.booking.timezone}</p>
    </div>
  );
}

function TimeGrid({ t, label, slots, value, onPick }: { t: T; date: string; label: string; slots: number[]; value: number | null; onPick: (m: number) => void }) {
  return (
    <div className="times">
      <p className="times__date">{label}</p>
      {slots.length === 0 ? <p className="bk__notice">{t.booking.noSlots}</p> : (
        <div className="times__grid">
          {slots.map((m, i) => <button key={m} className={`time${value === m ? ' is-on' : ''}`} aria-pressed={value === m} onClick={() => onPick(m)} data-autofocus={i === 0 ? '' : undefined}>{fmtTime(m)}</button>)}
        </div>
      )}
      <p className="note cal__legend"><span className="cal__key is-closed">12</span> {t.booking.closed} <span className="cal__key is-full">12</span> {t.booking.full}</p>
      <p className="note">{t.booking.timezone}</p>
    </div>
  );
}
