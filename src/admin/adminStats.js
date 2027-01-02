import { FACES, RECIPES, SOUNDS } from '../data/minecraft';
import { MOBS } from '../data/facts';
import { LEVELS, WORLDS, WORLD_SIZE, badgeOf, nameOf } from '../data/levels';

// أرقام لوحة المطوّر. كلها محسوبة من المراحل نفسها، فأي تغيير بالمراحل بيبين لحاله

export const BANDS = ['سهل', 'وسط', 'صعب', 'صعب كثير'];

const FAMILIES = {
  معلومات: ['choice', 'pics', 'letters', 'truth', 'multi', 'match', 'order', 'versus', 'liar', 'boss_who'],
  أرقام: ['number', 'count'],
  'بلوكات وصور': ['zoom', 'peek', 'puzzle', 'odd'],
  أصوات: ['sound', 'ears', 'simon'],
  صناعة: ['craft', 'recipe'],
  'سرعة ومهارة': ['mine', 'bridge', 'catch', 'sort', 'tower', 'bow'],
  'تفكير وذاكرة': ['redstone', 'slide', 'tubes', 'memory', 'words'],
  فيديوهات: ['clips', 'die', 'build'],
  زعماء: ['boss'],
};
const familyOf = Object.fromEntries(Object.entries(FAMILIES).flatMap(([name, kinds]) => kinds.map((kind) => [kind, name])));

// تقدير الصعوبة من 10: نقاط لنوع المرحلة، وزيادة إذا معلّمة صعبة، وزيادة للألعاب اللي بتسرع أو بتكبر مع الموسم
const BASE = {
  choice: 2, pics: 2, mine: 2, truth: 3, letters: 3, match: 3, recipe: 3, bridge: 3, catch: 3, peek: 3, sound: 3, zoom: 3, clips: 3, die: 3, build: 3,
  number: 4, multi: 4, craft: 4, memory: 4, words: 4, puzzle: 4, versus: 4, ears: 4, count: 4, sort: 4, tower: 4, boss_who: 4,
  order: 5, simon: 5, odd: 5, tubes: 5, bow: 5, liar: 5, redstone: 5, slide: 5, boss: 6,
};
const GROWS = ['mine', 'catch', 'bridge', 'count', 'sort', 'tower', 'bow', 'odd', 'tubes', 'redstone', 'slide'];
// 4 أسئلة ورا بعض أصعب من واحد، والوصفة بتصعب مع عدد أغراضها
const extraOf = ({ kind, steps, grid }) => (steps ? 1 : kind === 'craft' ? Math.max(-1, Math.min(1, new Set(grid.filter(Boolean)).size - 3)) : 0);
const scoreOf = (key, level, n) => Math.min(10, BASE[key] + extraOf(level) + (level.hard ? 3 : 0) + (GROWS.includes(key) && n > LEVELS.length / 2 ? 1 : 0));
const bandOf = (score) => (score <= 3 ? 0 : score <= 5 ? 1 : score <= 7 ? 2 : 3);

export const ROWS = LEVELS.map((level, i) => {
  const key = level.badge ?? level.kind;
  const score = scoreOf(key, level, i + 1);
  return {
    n: i + 1, level, key, score, band: bandOf(score), world: Math.min(WORLDS.length - 1, Math.floor(i / WORLD_SIZE)),
    hard: Boolean(level.hard), boss: level.kind === 'boss', family: familyOf[key],
    asks: (level.rounds ?? level.steps ?? level.statements ?? [0]).length,
  };
});

export const share = (part, all) => {
  const p = (part / all) * 100;
  return `${p > 0 && p < 10 ? Math.round(p * 10) / 10 : Math.round(p)}%`;
};
export const average = (rows) => Math.round((rows.reduce((sum, { score }) => sum + score, 0) / rows.length) * 10) / 10;
export const bandsOf = (rows) => BANDS.map((_, band) => rows.filter((row) => row.band === band).length);
const biggest = (a, b) => b.rows.length - a.rows.length;
const groupBy = (rows, field) => [...new Set(rows.map((row) => row[field]))].map((id) => ({ id, rows: rows.filter((row) => row[field] === id) })).sort(biggest);
export const familiesIn = (rows) => groupBy(rows, 'family');
export const kindsIn = (rows) => groupBy(rows, 'key').map((group) => ({ ...group, ...badgeOf(group.rows[0].level) }));

// كم من محتوى اللعبة بيطلع بهاي المراحل
export function coverage(rows) {
  const text = JSON.stringify(rows.map(({ level }) => level));
  const has = (id) => text.includes(`"${id}"`);
  const file = (id) => `mobs/${id.slice(2)}`;
  const made = new Set(rows.flatMap(({ level }) => (level.kind === 'craft' ? [level.art[0]] : level.kind === 'recipe' ? level.rounds.map(({ options }) => options[0]) : [])));
  const lists = [
    ['البلوكات', FACES.map(([id]) => id), has],
    ['الموبات', MOBS.map(({ id }) => id), (id) => has(id) || text.includes(`/images/${file(id)}.webp`)],
    ['أصوات البلوكات والأيتمات', SOUNDS.map(([id]) => id), has],
    ['أصوات الموبات', MOBS.map(({ id }) => file(id)), has],
    ['وصفات الصناعة', RECIPES.map(({ id }) => id), (id) => made.has(id)],
  ];
  return lists.map(([name, all, seen]) => ({ name, all: all.length, seen: all.filter(seen).length }));
}

// السؤال والجواب، عشان نراجع المرحلة بدون ما نلعبها
const say = (x) => (/^[a-z]:/.test(x) ? nameOf(x) : String(x));
const list = (all) => all.map(say).join('، ');
const answerOf = ({ options, answer }) => (answer === undefined ? options && say(options[0]) : typeof answer === 'boolean' ? (answer ? 'صح' : 'غلط') : String(answer));
const ANSWERS = {
  truth: ({ statements }) => statements.map((s) => [s.text, answerOf(s)]),
  order: ({ items }) => [['الترتيب الصح', items.map(say).join(' ← ')]],
  match: ({ pairs }) => pairs.map(([a, b]) => [say(a), say(b)]),
  multi: ({ right }) => [['الصح', list(right)]],
  craft: ({ grid }) => [['الأغراض', [...new Set(grid.filter(Boolean))].map((id) => `${say(id)} ×${grid.filter((x) => x === id).length}`).join('، ')]],
  recipe: ({ rounds }) => [['الأجوبة', rounds.map(answerOf).join('، ')]],
  versus: ({ duels }) => duels.map(([a, b, x, y]) => [`${say(a)} أو ${say(b)}`, `${say(a)} (${x} مقابل ${y})`]),
  liar: ({ rounds }) => rounds.map(([lie], i) => [`الكذبة ${i + 1}`, lie]),
  ears: ({ sounds }) => [['الأصوات', sounds.map(([, , name]) => name).join('، ')]],
  count: ({ rounds }) => rounds.map(([id, many]) => [say(id), many]),
  odd: ({ rounds }) => rounds.map(([size, a, b]) => [`${size}×${size}`, b === 'turned' ? `${say(a)}، وحدة ملفوفة` : `${say(a)} وبينهم ${say(b)}`]),
  words: ({ words }) => [['الكلمات', words.map(([word]) => word).join('، ')]],
  tubes: ({ faces }) => [['البلوكات', list(faces)]],
  bridge: () => [['لعبة حركة', 'ما إلها جواب']],
  memory: ({ cards }) => [['الأزواج', list(cards)]],
};
const LIMITS = { goal: 'الهدف', arrows: 'السهام', seconds: 'الثواني', size: 'حجم الشبكة', length: 'الطول', moves: 'أقصر حل' };
export function reviewOf(level) {
  const many = level.kind === 'boss' ? level.rounds : level.steps;
  const answers = many ? many.map((r) => [r.q, answerOf(r)]) : ANSWERS[level.kind]?.(level) ?? [['الجواب', answerOf(level)]];
  const limits = Object.entries(LIMITS).filter(([key]) => typeof level[key] === 'number').map(([key, name]) => [name, Math.round(level[key] * 10) / 10]);
  return [...answers.filter(([, answer]) => answer !== undefined), ...limits];
}
