import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const FILE = new URL('./levels.lock.json', import.meta.url);

// ترتيب المفاتيح جوا المرحلة مش تغيير، فبنرتّبهم قبل البصمة
const tidy = (_, value) => (value && typeof value === 'object' && !Array.isArray(value)
  ? Object.fromEntries(Object.keys(value).sort().map((key) => [key, value[key]]))
  : value);
const printOf = (level) => createHash('sha256').update(JSON.stringify(level, tidy)).digest('hex').slice(0, 10);

// { رقم المرحلة: بصمتها }
export const printsOf = (levels) => Object.fromEntries(levels.map((level, i) => [i + 1, printOf(level)]));
export const savedPrints = () => JSON.parse(readFileSync(FILE, 'utf8'));
export const savePrints = (prints) => writeFileSync(FILE, `${JSON.stringify(prints, null, 1)}\n`);

// أرقام المراحل اللي تغيرت أو انضافت أو انحذفت
export const changedLevels = (before, now) =>
  Object.keys({ ...before, ...now }).filter((n) => before[n] !== now[n]).map(Number);
