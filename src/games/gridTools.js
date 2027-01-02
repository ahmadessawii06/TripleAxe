import { shuffle } from '../data/levels';

const FILL = 'ابتجحدرسعفقكلمنهوي';

// شبكة حروف 7×7 فيها الكلمات بكل الاتجاهات. الخانة 0 فوق على اليمين (الصفحة RTL)
export function makeWordGrid(words, seed) {
  const cols = 7;
  const size = cols * cols;
  const ways = [1, cols, cols + 1, -1, 1 - cols]; // لليسار، لتحت، قطري، لليمين، قطري لفوق
  for (let attempt = 0; ; attempt++) {
    const cells = Array(size).fill(null);
    const places = [];
    for (const [w, word] of words.entries()) {
      const spots = shuffle(Array.from({ length: size * ways.length }, (_, i) => i), seed + attempt * 31 + w);
      const place = spots.map((s) => {
        const start = Math.floor(s / ways.length);
        const way = ways[s % ways.length];
        const dc = way === cols ? 0 : way === -1 ? -1 : 1;
        const endCol = (start % cols) + dc * (word.length - 1);
        const line = [...word].map((_, i) => start + way * i);
        const fits = endCol >= 0 && endCol < cols && line.every((c, i) => c >= 0 && c < size && (cells[c] === null || cells[c] === word[i]));
        return fits ? line : null;
      }).find(Boolean);
      if (!place) break;
      place.forEach((c, i) => { cells[c] = word[i]; });
      places.push(place);
    }
    if (places.length < words.length) continue;
    const fill = shuffle([...FILL.repeat(3)], seed + 3);
    return { cols, places, cells: cells.map((c, i) => c ?? fill[i]) };
  }
}

// الطريق ما بلمس حاله، عشان الخطوة الجاية تكون وحدة بس
const isClear = (path, cols) => path.every((a, i) => path.slice(i + 2).every((b) => Math.abs((a % cols) - (b % cols)) + Math.abs(Math.floor(a / cols) - Math.floor(b / cols)) > 1));
// طريق من آخر صف لأول صف: خطوة لفوق، ومرات خطوات على الجنب. length: كم خطوة بالزبط
export function makePath(cols, rows, seed, length) {
  for (let at = seed; length; at += 1009) {
    const path = makePath(cols, rows, at);
    if (path.length === length && isClear(path, cols)) return path;
  }
  const turns = shuffle([-2, -1, 1, 2, 0, 1, -1, 2, -2], seed);
  let col = shuffle(Array.from({ length: cols }, (_, i) => i), seed + 1)[0];
  const path = [(rows - 1) * cols + col];
  for (let row = rows - 2; row >= 0; row--) {
    path.push(row * cols + col);
    const target = Math.min(cols - 1, Math.max(0, col + (row > 0 ? turns[row] : 0)));
    while (col !== target) {
      col += Math.sign(target - col);
      path.push(row * cols + col);
    }
  }
  return path;
}

// ===== رتّب البلوكات: كل عمود فيه لحد 4، والأول هو اللي تحت =====
export const DEEP = 4;
export const sorted = (tubes) => tubes.every((tube) => !tube.length || (tube.length === DEEP && new Set(tube).size === 1));
export function pour(tubes, from, to) {
  const [a, b] = [tubes[from], tubes[to]];
  const color = a.at(-1);
  if (from === to || color === undefined || b.length === DEEP || (b.length && b.at(-1) !== color)) return null;
  let many = 0;
  while (many < a.length && a[a.length - 1 - many] === color && b.length + many < DEEP) many++;
  return tubes.map((tube, i) => (i === from ? tube.slice(0, -many) : i === to ? [...tube, ...Array(many).fill(color)] : tube));
}
// في حل ولا لا؟ بندوّر عليه لحد 20 ألف خطوة
function canSort(tubes) {
  const seen = new Set();
  const paths = [tubes];
  while (paths.length && seen.size < 20000) {
    const now = paths.pop();
    if (sorted(now)) return true;
    const key = now.map((tube) => tube.join('')).sort().join('|');
    if (seen.has(key)) continue;
    seen.add(key);
    now.forEach((__, from) => now.forEach((___, to) => {
      const next = pour(now, from, to);
      if (next) paths.push(next);
    }));
  }
  return false;
}
export function dealTubes(colors, seed) {
  for (let turn = 0; ; turn++) {
    const all = shuffle(Array.from({ length: colors * DEEP }, (_, i) => i % colors), seed * 31 + turn * 101 + 7);
    const tubes = [...Array.from({ length: colors }, (_, i) => all.slice(i * DEEP, (i + 1) * DEEP)), [], []];
    if (tubes.every((tube) => new Set(tube).size !== 1) && canSort(tubes)) return tubes;
  }
}

// خيارات «كم واحد شفت؟»: 4 أرقام ورا بعض، ومكان الصح بينهم بتغيّر (0 الأصغر، 3 الأكبر) وثابت لنفس salt
// العدد 3 ما بزبط يكون الأكبر لأنه بطلع معه صفر، فالأكبر مكرر عند الباقي عشان الأماكن تتعادل
export function countOptions(many, salt) {
  const [place] = shuffle([0, 1, 2, 3, 3].filter((p) => p < many), salt + 668); // 668 مجرّب: أعدل توزيع على مراحل العد كلها
  return [0, 1, 2, 3].map((i) => many - place + i);
}
