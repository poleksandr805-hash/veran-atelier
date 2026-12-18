import { parsePhoneNumberFromString } from 'libphonenumber-js/min';

/** Phone: real numbering-plan check (libphonenumber-js, PL default, any +country), plus rejection of filler numbers. */
export function plausiblePhone(v: string) {
  const raw = v.trim();
  if (!/^[+\d][\d\s\-().]{7,22}$/.test(raw)) return false;
  const p = parsePhoneNumberFromString(raw, 'PL');
  if (!p || !p.isValid()) return false;
  const n = p.nationalNumber;
  if (/^(\d)\1+$/.test(n) || /^\d(\d)\1{6,}$/.test(n)) return false; // 000000000, 600000000
  if ('0123456789'.includes(n) || '9876543210'.includes(n)) return false; // 123456789
  return true;
}
