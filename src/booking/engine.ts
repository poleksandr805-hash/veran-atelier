// Demo booking engine. All times are wall-clock times in Europe/Warsaw.
// Persistence goes through a BookingRepository so a Supabase implementation can replace LocalRepository later
// (see docs/booking-architecture.md).
import type { ServiceId } from '../i18n';

export const TZ = 'Europe/Warsaw';

export type Service = { id: ServiceId; price: number; minutes: number; staff: string[] };
export const SERVICES: Service[] = [
  { id: 'women', price: 160, minutes: 60, staff: ['s1', 's3'] },
  { id: 'men', price: 110, minutes: 45, staff: ['s1', 's3'] },
  { id: 'colour', price: 350, minutes: 120, staff: ['s1', 's2'] },
  { id: 'balayage', price: 550, minutes: 180, staff: ['s1', 's2'] },
  { id: 'styling', price: 120, minutes: 45, staff: ['s1', 's3'] },
  { id: 'care', price: 180, minutes: 60, staff: ['s2', 's3'] },
  { id: 'consult', price: 80, minutes: 30, staff: ['s1', 's2', 's3'] },
];
export const STAFF = ['s1', 's2', 's3'];
export const serviceById = (id: ServiceId | null | undefined) => SERVICES.find((s) => s.id === id);

// Demo opening hours (minutes from midnight). JS weekday: 0 = Sunday.
export const HOURS: Record<number, [number, number] | null> = {
  0: null, 1: null, 2: [600, 1200], 3: [600, 1200], 4: [600, 1200], 5: [600, 1200], 6: [540, 960],
};
export const STEP = 30;
export const WINDOW_DAYS = 60;

export type Booking = {
  id: string; code: string; serviceId: ServiceId; staffId: string; date: string; time: string;
  name: string; phone: string; email: string; notes?: string; createdAt: string;
};

export interface BookingRepository {
  list(): Booking[];
  save(b: Booking): void;
  remove(id: string): void;
}

const KEY = 'veran.bookings.v1';
export const LocalRepository: BookingRepository = {
  list() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]') as Booking[]; } catch { return []; }
  },
  save(b) {
    const all = this.list().filter((x) => x.id !== b.id);
    all.push(b);
    localStorage.setItem(KEY, JSON.stringify(all));
  },
  remove(id) {
    localStorage.setItem(KEY, JSON.stringify(this.list().filter((x) => x.id !== id)));
  },
};
export const repo: BookingRepository = LocalRepository;

// ---- time helpers (Warsaw wall clock, independent of the visitor's own time zone) ----
export function warsawNow(): { date: string; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date());
  const g = (t: string) => parts.find((p) => p.type === t)!.value;
  return { date: `${g('year')}-${g('month')}-${g('day')}`, minutes: +g('hour') * 60 + +g('minute') };
}
export const parseISO = (d: string) => { const [y, m, dd] = d.split('-').map(Number); return new Date(Date.UTC(y, m - 1, dd)); };
export const toISO = (dt: Date) => dt.toISOString().slice(0, 10);
export const addDays = (d: string, n: number) => { const x = parseISO(d); x.setUTCDate(x.getUTCDate() + n); return toISO(x); };
export const weekday = (d: string) => parseISO(d).getUTCDay();
export const fmtTime = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
export const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };

export function dayState(date: string): 'past' | 'closed' | 'open' | 'beyond' {
  const now = warsawNow();
  if (date < now.date) return 'past';
  if (date > addDays(now.date, WINDOW_DAYS)) return 'beyond';
  if (!HOURS[weekday(date)]) return 'closed';
  return 'open';
}

// Deterministic "already booked by other clients" blocks, so the calendar looks alive but stays stable.
function hash(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; }
function demoBusy(date: string, staff: string): [number, number][] {
  const hrs = HOURS[weekday(date)]; if (!hrs) return [];
  const out: [number, number][] = [];
  for (let t = hrs[0]; t < hrs[1]; t += 60) {
    const r = hash(`${date}|${staff}|${t}`);
    if (r < 0.34) out.push([t, t + (r < 0.12 ? 120 : 60)]);
  }
  return out;
}

function busyFor(date: string, staff: string, ignoreId?: string): [number, number][] {
  const own = repo.list().filter((b) => b.date === date && b.staffId === staff && b.id !== ignoreId)
    .map((b) => { const s = toMin(b.time); return [s, s + (serviceById(b.serviceId)?.minutes ?? 60)] as [number, number]; });
  return [...demoBusy(date, staff), ...own];
}

export function staffFree(date: string, staff: string, start: number, minutes: number, ignoreId?: string) {
  return !busyFor(date, staff, ignoreId).some(([a, b]) => start < b && start + minutes > a);
}

/** Free start times for a service on a date. staff = specific id or 'any'. Returns minute values. */
export function freeSlots(date: string, serviceId: ServiceId, staff: string, ignoreId?: string): number[] {
  const svc = serviceById(serviceId); const hrs = HOURS[weekday(date)];
  if (!svc || !hrs || dayState(date) !== 'open') return [];
  const now = warsawNow();
  const pool = staff === 'any' ? svc.staff : [staff];
  const out: number[] = [];
  for (let t = hrs[0]; t + svc.minutes <= hrs[1]; t += STEP) {
    if (date === now.date && t < now.minutes + 60) continue; // at least 1 h notice
    if (pool.some((s) => staffFree(date, s, t, svc.minutes, ignoreId))) out.push(t);
  }
  return out;
}

/** Calendar state including availability: an open day with no free start left becomes 'full'. */
export function dayAvailability(date: string, serviceId: ServiceId, staff: string, ignoreId?: string): 'past' | 'closed' | 'open' | 'beyond' | 'full' {
  const st = dayState(date);
  if (st !== 'open') return st;
  return freeSlots(date, serviceId, staff, ignoreId).length ? 'open' : 'full';
}

export function pickStaff(date: string, serviceId: ServiceId, staff: string, start: number, ignoreId?: string): string | null {
  const svc = serviceById(serviceId); if (!svc) return null;
  const pool = staff === 'any' ? svc.staff : [staff];
  return pool.find((s) => staffFree(date, s, start, svc.minutes, ignoreId)) ?? null;
}

export function makeCode() {
  const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = 'VR-'; for (let i = 0; i < 5; i++) s += a[Math.floor(Math.random() * a.length)];
  return s;
}

/** Phone check lives in ./phone (libphonenumber-js metadata, ~40 kB gzip) and loads when the booking dialog opens. */
let phoneCheck: ((v: string) => boolean) | null = null;
export const loadPhoneCheck = () => import('./phone.ts').then((m) => { phoneCheck = m.plausiblePhone; });
function plausiblePhone(v: string) {
  if (phoneCheck) return phoneCheck(v);
  const d = v.replace(/[\s\-().]/g, ''); // fallback until the module arrives
  return /^\+?\d{9,15}$/.test(d) && !/^\+?(\d)\1+$/.test(d) && !/^(?:\+?48)?\d(\d)\1{6,}$/.test(d);
}
export const validators = {
  // letters of any script (Polish ą ę ł ż…, Ukrainian і ї є ґ…), spaces, hyphen, apostrophe; at least 2 letters
  name: (v: string) => { const t = v.trim().replace(/\s+/g, ' '); return t.length <= 60 && /^\p{L}[\p{L}\p{M}'’ .-]*$/u.test(t) && (t.match(/\p{L}/gu) ?? []).length >= 2 && !/^(\p{L})\1+$/u.test(t); },
  phone: plausiblePhone,
  email: (v: string) => { const t = v.trim(); return t.length <= 254 && !/\.\./.test(t) && /^[A-Za-z0-9._%+-]+@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,24}$/.test(t) && !/^[.]|[.]@/.test(t); },
};

export function icsFor(b: Booking, title: string) {
  const d = b.date.replace(/-/g, ''); const s = toMin(b.time); const e = s + (serviceById(b.serviceId)?.minutes ?? 60);
  const t = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}${String(m % 60).padStart(2, '0')}00`;
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//VERAN Atelier demo//EN', 'BEGIN:VEVENT', `UID:${b.id}@veran-demo`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    `DTSTART;TZID=Europe/Warsaw:${d}T${t(s)}`, `DTEND;TZID=Europe/Warsaw:${d}T${t(e)}`,
    `SUMMARY:${title} (demo)`, 'LOCATION:Wrocław', 'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
}
