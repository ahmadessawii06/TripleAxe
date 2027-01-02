import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { after, test } from 'node:test';
import { changedLevels, printsOf, savedPrints } from './fingerprints.js';
import { close, load } from './load.js';

after(close);
const { KINDS, LEVELS, artSrc, nameOf, sameRecipe } = await load('data/levels.js');
const { filmOf } = await load('level/films.js');
const { CARDS, CHESTS, DRAGON_CARD, ICE, isBoss } = await load('album/album.js');
const { sceneOf, voiceOf } = await load('shared/sfx.js');
const { PREVIEWS } = await load('admin/previews.js');

const ROOT = new URL('..', import.meta.url);
// بنجمع كل الغلطات وبنعرضهم مرة وحدة، مش أول وحدة بس
const none = (problems, title) => assert.ok(!problems.length, `${title}:\n  ${problems.join('\n  ')}`);

// كل أسئلة المرحلة: هي نفسها، وخطواتها، وجولاتها
const questionsOf = (level) => [level, ...(level.steps ?? []), ...(level.rounds ?? [])].filter(({ options }) => options);
const everyQuestion = LEVELS.flatMap((level, i) => questionsOf(level).map((question) => ({ n: i + 1, question })));

test('عدد المراحل 1000', () => assert.equal(LEVELS.length, 1000));

test('كل مرحلة إلها نوع معروف', () => {
  none(LEVELS.flatMap(({ kind, badge }, i) => (KINDS[kind] && (!badge || badge === 'boss_who' || KINDS[badge]) ? [] : [`مرحلة ${i + 1}: ${kind} / ${badge}`])), 'نوع مش معروف');
});

test('كل 10 مراحل زعيم، وما في زعيم غيرهم', () => {
  none(LEVELS.flatMap(({ kind }, i) => ((kind === 'boss') === ((i + 1) % 10 === 0) ? [] : [`مرحلة ${i + 1}: ${kind}`])), 'زعيم مش بمكانه');
});

test('الخيارات مش مكررة', () => {
  // كمان بالاسم: صورتين إلهم نفس الاسم ما بينفرقوا عند اللاعب
  const repeated = ({ options }) => [options, options.map((option) => nameOf(option) || option)].some((list) => new Set(list).size !== list.length);
  none(everyQuestion.filter(({ question }) => repeated(question)).map(({ n, question }) => `مرحلة ${n}: ${question.options.join(' | ')}`), 'خيارات مكررة');
});

test('الخيارات 4، وبالفيديو 4 أو 2', () => {
  const fits = ({ film, options: { length } }) => length === 4 || (film && length === 2);
  none(everyQuestion.filter(({ question }) => !fits(question)).map(({ n, question }) => `مرحلة ${n}: ${question.options.length} خيارات`), 'عدد خيارات غلط');
});

// ===== الملفات =====
const filesIn = (folder) => readdirSync(new URL(folder, ROOT), { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => `${entry.parentPath}/${entry.name}`.replaceAll('\\', '/'));
// من القائمة مش existsSync: ويندوز ما بفرّق بين الحرف الكبير والصغير، والاستضافة بتفرّق
const published = new Set(filesIn('public').map((file) => file.slice(file.lastIndexOf('/public/') + 7)));
const missing = (uses) => [...new Set(uses.filter(([, file]) => !published.has(file)).map(([where, file]) => `${where}: ${file}`))];
const soundFile = (name) => `/sounds/${name}.mp3`;

// كل نص جوا المرحلة، مهما كان مخبّى لجوا
const textsIn = (value) => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(textsIn) : []);
function filesOf(level) {
  const texts = textsIn(level);
  const parts = [level, ...(level.steps ?? []), ...(level.rounds ?? [])];
  return [
    `/images/backgrounds/${level.bg ?? 'forest'}.webp`,
    ...texts.filter((text) => /^(i|b|m|t|ice):/.test(text)).map(artSrc),
    ...texts.filter((text) => text.startsWith('/')),
    ...parts.filter(({ clip }) => clip).map(({ clip }) => soundFile(clip)),
    ...(level.sounds ?? []).map(([name]) => soundFile(name)),
    ...parts.filter(({ film }) => film).map((part) => filmOf(part).src),
  ];
}

test('صور وأصوات وفيديوهات المراحل موجودة', () => {
  none(missing(LEVELS.flatMap((level, i) => filesOf(level).map((file) => [`مرحلة ${i + 1}`, file]))), 'ملفات ناقصة');
});

test('كل فيديو إله وقت بوقف عنده', () => {
  none(everyQuestion.filter(({ question }) => question.film && !(filmOf(question).to > 0)).map(({ n, question }) => `مرحلة ${n}: ${question.film}`), 'بدون وقت بـ films.js');
});

test('ملفات الكروت والصناديق والميزات موجودة', () => {
  const cards = [...CARDS, ...ICE, DRAGON_CARD].map(([id]) => id);
  none(missing([
    ...cards.flatMap((id) => [[id, artSrc(id)], [id, soundFile(voiceOf(id))]]),
    ...cards.filter(isBoss).map((id) => [id, soundFile(sceneOf(id))]),
    ...Object.values(CHESTS).flatMap(({ name, file }) => [`open-${file}`, `music-${file}-3`, `music-${file}-5`, `note-${file}`].map((sound) => [name, soundFile(`boxes/${sound}`)])),
    ...Object.values(CHESTS).map(({ name, file }) => [name, `/images/boxes/${file}.png`]),
    ...PREVIEWS.flatMap(({ list }) => list).map(({ id, name }) => [name, `/images/previews/${id}.webp`]),
  ]), 'ملفات ناقصة');
});

test('الملفات المكتوب اسمها بالكود موجودة', () => {
  const uses = filesIn('src').filter((file) => /\.(jsx?|css)$/.test(file)).flatMap((file) => {
    const code = readFileSync(file, 'utf8');
    const where = file.slice(file.lastIndexOf('/src/') + 1);
    return [
      ...[...code.matchAll(/["'`(](\/(?:images|sounds|videos)\/[\w/-]+\.\w+)["'`)]/g)].map(([, path]) => [where, path]),
      ...[...code.matchAll(/["'`]((?:boot|bosses|boxes|jokes|mobs|world)\/[\w-]+)["'`]/g)].map(([, name]) => [where, soundFile(name)]),
    ];
  });
  assert.ok(uses.length > 50, 'ما لقينا أسماء الملفات بالكود');
  none(missing(uses), 'ملفات ناقصة');
});

// ===== التكرار =====
test('ما في وصفة صناعة مكررة', () => {
  const crafts = LEVELS.flatMap(({ kind, grid, free, art }, i) => (kind === 'craft' ? [{ n: i + 1, grid, free, art: art[0] }] : []));
  none(crafts.flatMap((a, i) => crafts.slice(i + 1).filter((b) => a.art === b.art || sameRecipe(b.grid, a.grid, a.free && b.free)).map((b) => `${a.n} و ${b.n}: ${nameOf(a.art)}`)), 'وصفات مكررة');
});

test('سؤال الزعيم 3 مرات بالكثير، وبين كل مرة ومرة 5 زعماء', () => {
  const places = new Map(); // «شو هاد البلوك؟» بتنحسب حسب البلوك
  LEVELS.forEach(({ kind, rounds }, i) => kind === 'boss' && rounds.forEach(({ zoom, q }) => places.set(zoom ?? q, [...(places.get(zoom ?? q) ?? []), (i + 1) / 10])));
  none([...places].filter(([, at]) => at.length > 3 || at.some((boss, i) => i && boss - at[i - 1] < 5)).map(([q, at]) => `${q} (مراحل ${at.map((boss) => boss * 10).join('، ')})`), 'أسئلة مكررة');
});

test('mine و catch و bridge ما بتكرروا بأي 4 مراحل ورا بعض', () => {
  none(LEVELS.flatMap(({ kind }, i) => (['mine', 'catch', 'bridge'].includes(kind) ? LEVELS.slice(i + 1, i + 4).flatMap((next, k) => (next.kind === kind ? [`${kind}: ${i + 1} و ${i + k + 2}`] : [])) : [])), 'ألعاب قريبة من بعض');
});

// ===== حارس الترتيب =====
test('ولا مرحلة تغيرت بدون قصد', () => {
  const changed = changedLevels(savedPrints(), printsOf(LEVELS));
  assert.ok(!changed.length, `تغيرت ${changed.length} مرحلة: ${changed.join('، ')}\nقلوب اللاعبين محفوظة على رقم المرحلة. إذا التغيير مقصود: npm run levels:accept`);
});
