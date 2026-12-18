// Unit check of booking validators: node --experimental-strip-types qa/validate.test.mjs
import { validators as v, loadPhoneCheck } from '../src/booking/engine.ts';
await loadPhoneCheck();
const cases = [
  ['phone', '000000000', false], ['phone', '+48 000 000 000', false], ['phone', '600000000', false], ['phone', '123456789', false], ['phone', '+48 123', false], ['phone', 'abc', false],
  ['phone', '+48 512 345 678', true], ['phone', '512345678', true], ['phone', '+48 71 344 55 66', true], ['phone', '+380 67 123 4567', true], ['phone', '+44 7911 123456', true], ['phone', '+49 1512 3456789', true],
  ['name', 'A', false], ['name', '12', false], ['name', 'aaaa', false], ['name', 'Jan<script>', false],
  ['name', 'Łucja Żółkiewska', true], ['name', 'Олександр Ґудзь', true], ['name', 'Анна-Марія', true], ['name', "O'Neil", true], ['name', 'Jo', true],
  ['email', 'a@b', false], ['email', 'jan..k@x.pl', false], ['email', 'jan@x', false], ['email', '@x.pl', false], ['email', 'jan@-x.pl', false],
  ['email', 'jan.kowalski@poczta.pl', true], ['email', 'a+b@sub.example.co.uk', true],
];
let fail = 0; for (const [k, val, exp] of cases) { const got = v[k](val); if (got !== exp) { fail++; console.log('FAIL', k, JSON.stringify(val), 'got', got); } }
console.log(fail ? `${fail} FAILED` : `all ${cases.length} validator cases PASS`); process.exit(fail ? 1 : 0);
