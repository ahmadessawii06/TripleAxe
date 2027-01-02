import { ALIKE, BANK_NAMES, FACES, RECIPES, SOUNDS } from './minecraft';
import { ALSO, CLAIMS, FOOD, FUEL, GROUPS, HITS, LASTS, MOBS, NUMBERS, PAIRS, SORTS, TRIVIA, WORDS } from './facts';

// بيبني مراحل الموسم من المعلومات (minecraft.js و facts.js). نفس المراحل كل مرة وعند كل اللاعبين
// كل نوع إله قائمة، وبنوزّعهم بحيث كل قائمة تنتشر على كل الموسم وما يجي نفس النوع ورا بعض

export const SEASON = 1000;

const random = (seed) => {
  let s = (Math.imul(seed + 11, 2654435761) >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};
function mix(list, seed) {
  const roll = random(seed);
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(roll() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
const pick = (list, many, seed) => mix(list, seed).slice(0, many);
const chunk = (list, size) => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));
const times = (many, build) => Array.from({ length: many }, (_, i) => build(i));
const range = (n, from, to) => Math.round(from + (to - from) * Math.min(1, n / SEASON)); // من أول الموسم لآخره

const BGS = ['forest', 'cave', 'library', 'smithy', 'desert', 'snow', 'nether', 'ocean', 'end', 'deepdark'];
const HOME_BG = { النذر: 'nether', 'نذر فورترس': 'nether', باستيون: 'nether', 'إند سيتي': 'end', البحر: 'ocean', 'أوشن مونيومنت': 'ocean', الثلج: 'snow', 'جبال الثلج': 'snow', الصحرا: 'desert', السافانا: 'desert', 'إنشنت سيتي': 'deepdark', الكهوف: 'cave', ماينشافت: 'cave', 'سترونغ هولد': 'cave', 'لش كيف': 'cave', 'ترايل تشامبر': 'cave' };
const FACE_BG = { nether: 'nether', sea: 'ocean', ice: 'snow', dark: 'deepdark', sand: 'desert', ore: 'cave', stone: 'cave', tool: 'smithy', red: 'smithy', metal: 'smithy' };
const bgOf = (seed) => BGS[mix(BGS.map((_, i) => i), seed)[0]];

// الأسماء بتوصلنا من levels.js عشان ما نستورده هون (هو اللي بيستوردنا)
let nameOf = (id) => BANK_NAMES[id] ?? '';
const mobName = (id) => nameOf(id);

// ===== الصناعة =====
const parts = (recipe) => recipe.rows.flat().filter(Boolean);
const gridOf = (recipe) => Array.from({ length: 9 }, (_, i) => recipe.rows[Math.floor(i / 3)]?.[i % 3] || null);
const PLAIN = /^(i:(wooden|stone|iron|golden|leather)_(axe|sword|shovel|pickaxe|helmet|chestplate|leggings|boots))$|_slab$|_minecart$|nugget$|button$/;
const isEasy = (recipe) => PLAIN.test(recipe.id) || (new Set(parts(recipe)).size === 1 && [1, 4, 9].includes(parts(recipe).length));
const STUFF = [...new Set(RECIPES.flatMap(parts))];

const craft = (recipe, i) => {
  const used = [...new Set(parts(recipe))];
  return () => ({
    kind: 'craft', bg: ['smithy', 'library', 'forest', 'cave'][i % 4], art: [recipe.id], q: `اصنع: ${nameOf(recipe.id)}`, free: recipe.free,
    grid: gridOf(recipe), extra: pick(STUFF.filter((id) => !used.includes(id) && id !== recipe.id), Math.max(1, Math.min(3, 6 - used.length)), i + 40),
    why: recipe.count > 1 ? `بطلعلك ${recipe.count} مرة وحدة` : recipe.free ? 'هاي مش مهم وين تحط الأغراض بالطاولة' : undefined,
  });
};
// الوصفات من القليلة الأغراض للكثيرة، مع شوية خلط
const byParts = (recipes) => recipes.map((recipe, i) => [new Set(parts(recipe)).size + ((i * 7) % 10) / 6, recipe]).sort((a, b) => a[0] - b[0]).map(([, recipe]) => recipe);
const result = (recipe, seed) => {
  const used = parts(recipe);
  const near = RECIPES.filter((other) => other.id !== recipe.id && parts(other).some((id) => used.includes(id)));
  return { grid: gridOf(recipe), options: [recipe.id, ...pick(near.length > 3 ? near : RECIPES.filter((o) => o.id !== recipe.id), 3, seed).map((o) => o.id)] };
};

// ===== البلوكات =====
const label = (face) => nameOf(face);
const lookalikes = ([face, family], many, seed) => {
  const same = FACES.filter(([id, f]) => f === family && id !== face).map(([id]) => id);
  return pick(same.length >= many ? same : FACES.map(([id]) => id).filter((id) => id !== face), many, seed);
};
const zoomOf = (face, seed) => ({ zoom: face[0], close: seed, options: [label(face[0]), ...lookalikes(face, 3, seed).map(label)] });
const ZOOM_Q = ['قرّبنا الصورة كثير.. شو هاد البلوك؟', 'شو هاد البلوك؟ ركّز بالألوان', 'لو بعدنا شوي، شو البلوك اللي بطلع؟', 'شقفة من بلوك.. مين هو؟'];

// ===== الأصوات =====
const mobSound = ({ id }) => [`mobs/${id.slice(2)}`, mobName(id), id, 'mob'];
const soundOptions = ([, name, , family], seed) => {
  const same = SOUNDS.filter(([, n, , f]) => f === family && n !== name);
  return [name, ...pick(same.length > 2 ? same : SOUNDS.filter(([, n]) => n !== name), 3, seed).map(([, n]) => n)];
};
const SOUND_Q = ['شو هاد الصوت؟', 'سكّر عيونك واسمع.. شو هاد؟', 'اسمع منيح، شو اللي صار؟', 'مين طلّع هاد الصوت؟'];

// ===== الموبات =====
const others = (mob, many, seed) => pick(MOBS.filter(({ id }) => id !== mob.id), many, seed);
const who = (mob, i) => () => {
  const name = mobName(mob.id);
  const base = { badge: 'boss_who', bg: HOME_BG[mob.home] ?? bgOf(i + 5), art: [mob.id], shadow: true, hints: mob.hints, q: 'من أنا؟' };
  return name.length < 9 && !name.includes(' ') ? { ...base, kind: 'letters', answer: name } : { ...base, kind: 'choice', options: [name, ...others(mob, 3, i + 9).map((m) => mobName(m.id))] };
};
const peek = (mob, i) => () => ({ kind: 'peek', art: ['i:spyglass'], icon: 'question', bg: HOME_BG[mob.home] ?? bgOf(i), q: 'مين مخبّى ورا البلوكات؟', image: `/images/mobs/${mob.id.slice(2)}.webp`, options: [mobName(mob.id), ...others(mob, 3, i + 77).map((m) => mobName(m.id))] });

const droppers = MOBS.filter(({ drop }) => drop);
const dropQ = (mob, seed) => {
  const safe = MOBS.filter(({ id, drop }) => drop !== mob.drop && !(ALSO[mob.drop] ?? []).includes(id));
  return { q: `مين بوقّع ${nameOf(mob.drop)}؟`, art: [mob.drop], options: [mob.id, ...pick(safe, 3, seed).map(({ id }) => id)] };
};
const PLACES = [...new Set(MOBS.map(({ home }) => home).filter(Boolean))];
const NEAR_PLACES = [['النذر', 'نذر فورترس', 'باستيون'], ['البحر', 'أوشن مونيومنت'], ['الثلج', 'جبال الثلج'], ['الكهوف', 'ماينشافت', 'لش كيف', 'سترونغ هولد', 'إنشنت سيتي', 'ترايل تشامبر'], ['الصحرا', 'السافانا'], ['القرية', 'بيلجر أوتبوست']];
const homeQ = (mob, seed) => {
  const close = NEAR_PLACES.find((group) => group.includes(mob.home)) ?? [];
  return { q: `وين بتلاقي ${mobName(mob.id)}؟`, art: [mob.id], options: [mob.home, ...pick(PLACES.filter((p) => p !== mob.home && !close.includes(p)), 3, seed)] };
};

// ===== الأرقام =====
const guesses = (answer, seed) => {
  const wide = answer > 60 ? [0.5, 0.75, 1.25, 1.5, 2] : answer > 12 ? [0.5, 0.75, 1.25, 1.5] : [];
  const near = wide.length ? wide.map((k) => Math.round(answer * k)) : [answer - 2, answer - 1, answer + 1, answer + 2, answer + 3];
  return [answer, ...pick([...new Set(near)].filter((n) => n > 0 && n !== answer), 3, seed)].map(String);
};
const countQs = RECIPES.flatMap((recipe) => {
  const used = parts(recipe);
  return [...new Set(used)].map((id) => [id, used.filter((x) => x === id).length]).filter(([, n]) => n > 1 && n < 9).slice(0, 1)
    .map(([id, n]) => ({ q: `كم ${nameOf(id)} بدك عشان تصنع ${nameOf(recipe.id)}؟`, answer: n, art: [recipe.id] }));
});
const numberLevel = ({ q, answer, art, why }, i) => () => ({ kind: 'number', bg: bgOf(i + 31), art: [art].flat(), q, answer, why });

// ===== المقارنات =====
const fixed = MOBS.filter(({ id }) => !['m:horse', 'm:donkey', 'm:llama', 'm:magma_cube', 'm:slime'].includes(id));
const SCALES = [
  { list: fixed.map(({ id, hp }) => [id, hp]), q: 'مين صحته أكثر؟', unit: 'نقطة', order: 'رتّبهم من الأكثر صحة للأقل', bg: 'deepdark' },
  { list: FOOD, q: 'مين بشبّع أكثر؟', unit: 'نقاط', order: 'رتّب الأكل من الأكثر إشباع للأقل', bg: 'forest' },
  { list: LASTS, q: 'مين بعيش أكثر قبل ما ينكسر؟', unit: 'مرة', order: 'رتّبهم من اللي بعيش أكثر للأقل', bg: 'smithy' },
  { list: FUEL, q: 'مين بضل شغال بالفرن أكثر؟', unit: 'غرض', order: 'رتّب الوقود من الأقوى للأضعف', bg: 'smithy' },
  { list: HITS, q: 'ضربة مين أقوى؟', unit: 'نقطة', order: 'رتّبهم من الأقوى ضربة للأضعف', bg: 'cave' },
];
// أغراض قيمها مختلفة، من الأكبر للأصغر
const ladder = (list, many, seed) => {
  const out = [];
  for (const row of mix(list, seed)) if (out.length < many && !out.some(([, n]) => n === row[1])) out.push(row);
  return out.sort((a, b) => b[1] - a[1]);
};
const duels = (list, many, seed) => times(many, (i) => ladder(list, 2, seed * 13 + i)).filter((two, i, all) => two.length === 2 && all.findIndex((o) => o[0][0] === two[0][0] && o[1][0] === two[1][0]) === i).map(([[a, x], [b, y]]) => [a, b, x, y]);

// ===== جمل صح وغلط =====
const saying = (mob, seed) => {
  const right = seed % 2 === 0;
  const drop = right ? mob.drop : pick(droppers.filter((m) => m.drop !== mob.drop && !(ALSO[m.drop] ?? []).includes(mob.id)), 1, seed)[0].drop;
  return { text: `${mobName(mob.id)} بوقّع ${nameOf(drop)}`, answer: right, art: [mob.id] };
};
const claims = () => [...CLAIMS, ...droppers.map((mob, i) => saying(mob, i))];

// ===== الألعاب =====
const ARMY = ['m:creeper', 'm:zombie', 'm:skeleton', 'm:spider', 'm:enderman', 'm:slime', 'm:pig', 'm:cow', 'm:sheep', 'm:blaze', 'm:piglin', 'm:bee', 'm:cat', 'm:wolf', 'm:axolotl', 'm:fox'];
const LOOKALIKES = [['m:zombie', 'm:husk', 'm:drowned', 'm:zombie_villager'], ['m:skeleton', 'm:stray', 'm:bogged', 'm:wither_skeleton'], ['m:cow', 'm:mooshroom', 'm:pig', 'm:hoglin'], ['m:squid', 'm:glow_squid', 'm:guardian', 'm:elder_guardian'], ['m:villager', 'm:witch', 'm:evoker', 'm:pillager'], ['m:spider', 'm:cave_spider', 'm:silverfish', 'm:endermite'], ['m:piglin', 'm:piglin_brute', 'm:zpiglin', 'm:pig']];
const crowd = (n, i, hard) => ({
  kind: 'count', hard, bg: bgOf(i + 3), art: ['i:spyglass'], q: 'عدّهم قبل ما يختفوا!',
  rounds: times(hard ? 4 : 3, (r) => {
    const cast = hard ? mix(LOOKALIKES[(i + r) % LOOKALIKES.length], i + r) : pick(ARMY, 3, i * 5 + r);
    const rest = times(range(n, 4, 9) + r, (k) => cast[1 + (k % (cast.length - 1))]);
    return [cast[0], 3 + ((i * 3 + r * 2) % (hard ? 6 : 4)), rest, (hard ? 2.2 : 3) - Math.min(0.8, n / SEASON)];
  }),
});
const CUBES = ['t:diamond_block', 't:gold_block', 't:emerald_block', 't:redstone_block', 't:amethyst_block', 't:iron_block', 't:copper_block'];
const tubes = (n, i, hard) => ({ kind: 'tubes', hard, bg: bgOf(i + 13), art: ['b:chest'], q: 'رتّب البلوكات: كل عمود نوع واحد', faces: pick(CUBES, hard ? range(n, 5, 7) : range(n, 3, 5), i) });
const FLOORS = [['t:oak_planks', 't:birch_planks', 't:spruce_planks'], ['t:stone_bricks', 't:mossy_stone_bricks'], ['t:iron_block', 't:gold_block', 't:diamond_block', 't:emerald_block'], ['t:nether_bricks', 't:red_nether_bricks'], ['t:prismarine_bricks', 't:dark_prismarine'], ['t:bricks', 't:mud_bricks'], ['t:white_wool', 't:lime_wool', 't:pink_wool']];
const tower = (n, i, hard) => ({ kind: 'tower', hard, bg: 'snow', art: ['b:bricks'], q: hard ? 'برج عالي وسريع! ما توقّعه' : 'ابنِ برج عالي', goal: hard ? range(n, 12, 16) : range(n, 7, 10), speed: hard ? range(n, 62, 84) : range(n, 42, 58), faces: FLOORS[i % FLOORS.length] });
const bow = (n, i, hard) => ({ kind: 'bow', hard, bg: 'desert', art: ['i:bow'], q: 'صيب التارغت وهو ماشي!', goal: hard ? 8 : 5, arrows: hard ? 11 : 9, speed: (hard ? 2 : 1.35) + (n / SEASON) * 0.7 });
const sort = (n, i, hard) => ({ kind: 'sort', hard, bg: bgOf(i + 21), art: ['b:chest'], ...SORTS[i % SORTS.length], goal: hard ? 18 : 12, seconds: hard ? range(n, 19, 15) : range(n, 18, 14) });

// المختلفة: الأزواج الأشبه للآخر. turned = نفس البلوك بس ملفوف
// بس اللي ببين عليها إنها ملفوفة. الكرافتينك تيبل والبرميل وأمثالهم نفسهم من الجهتين، فانشالوا
const TURNED = ['t:furnace_front', 't:loom_front', 't:dispenser_front', 't:observer_front', 't:bookshelf', 't:tnt_side', 't:lime_glazed_terracotta', 't:white_glazed_terracotta', 't:cartography_table_top', 't:beehive_front', 't:composter_side', 't:crafter_north'];
const CLOSE = ALIKE.slice(12); // أول 12 زوج العين ما بتفرّقهم
const odd = (n, i, hard) => {
  const span = CLOSE.length / 3;
  const zone = hard ? 0 : n < SEASON / 2 ? span * 1.6 : span * 0.8; // الصعبة من الأشبه
  return {
    kind: 'odd', hard, bg: 'cave', art: ['i:spyglass'], q: 'وين البلوكة المختلفة؟', seconds: hard ? 3.6 - (n / SEASON) * 0.6 : 4.5 - (n / SEASON) * 0.7,
    rounds: times(hard ? 7 : 6, (r) => {
      const size = Math.min(7, (hard ? 6 : 5) + Math.floor(r / 3));
      if (r % 3 === 2) return [size, TURNED[(i * 5 + r) % TURNED.length], 'turned'];
      const [a, b] = CLOSE[Math.floor(zone + ((i * 37 + r * 53) % (hard ? span * 0.6 : span)))];
      return (i + r) % 2 ? [size, a, b] : [size, b, a];
    }),
  };
};
const MEMORY = [MOBS.map(({ id }) => id), STUFF, SOUNDS.map(([, , art]) => art).filter((id) => id[0] === 'b')];
const memory = (n, i, hard) => ({ kind: 'memory', hard, bg: bgOf(i + 41), art: ['i:ender_eye'], q: 'لاقي كل زوجين', cards: pick([...new Set(MEMORY[i % MEMORY.length])].filter(nameOf), hard ? 10 : 8, i + 3) });
const letters = 'أإآ';
const words = (n, i, hard) => ({ kind: 'words', hard, bg: bgOf(i + 51), art: ['i:book'], q: 'لاقي أسماء الصور بين الحروف', words: pick(WORDS.filter(([word]) => ![...letters].some((c) => word.includes(c)) && word.length < 7), 4, i + 6) });
const redstone = (n, i) => ({ kind: 'redstone', hard: true, bg: ['smithy', 'cave', 'deepdark'][i % 3], art: ['i:redstone'], q: ['لفّ القطع ووصّل الكهربا لكل اللمبات', 'اللمبات طافية! رجّعلهم الكهربا', 'الشبكة خربانة، صلّحها قبل ما يخلص الوقت'][i % 3], size: range(n, 5, 7), seconds: range(n, 60, 95) });
// size: كم خانة، moves: أقصر حل، spare: كم نقلة زيادة معك
const slide = (n, i) => ({ kind: 'slide', hard: true, bg: 'snow', art: ['b:chest'], q: ['الأرض ثلج! اسحب بإصبعك، وبتزحلق لحد ما تخبط. وصّل للصندوق', 'زحلقة جديدة! فكّر وين رح تخبط قبل ما تتحرك', 'الصندوق قريب، بس الثلج ما برحم'][i % 3], size: range(n, 7, 9), moves: range(n, 5, 10), spare: range(n, 6, 4) });
const simon = (n, i, hard) => ({ kind: 'simon', hard, bg: 'smithy', art: ['b:note_block'], q: 'كرّر لحن النوت بلوك', length: hard ? 8 : 6 + (i % 2) });
const versus = (n, i, hard) => {
  const scale = SCALES[i % SCALES.length];
  return { kind: 'versus', hard, bg: scale.bg, art: [scale.list[i % scale.list.length][0]], q: hard ? `${scale.q} بسرعة!` : scale.q, unit: scale.unit, seconds: hard ? 5 : undefined, duels: duels(scale.list, hard ? 7 : 5, i + 2) };
};
const order = (n, i) => {
  const scale = SCALES[i % SCALES.length];
  const rows = ladder(scale.list, 4, i * 3 + 1);
  return { kind: 'order', bg: scale.bg, art: [rows[0][0]], q: scale.order, items: rows.map(([id]) => id), why: rows.map(([, v]) => v).join(' ثم ') };
};
const liar = (n, i, hard) => {
  const all = claims();
  const lies = mix(all.filter(({ answer }) => !answer), 5);
  const truths = mix(all.filter(({ answer }) => answer), 6);
  return { kind: 'liar', hard, bg: 'library', art: ['m:villager'], q: ['القروي قال 4 أشياء، وين الكذبة؟', 'واحد فيهم بكذب عليك.. مين؟'][i % 2], rounds: times(hard ? 4 : 3, (r) => [lies[(i * 4 + r) % lies.length].text, ...times(3, (k) => truths[(i * 12 + r * 3 + k) % truths.length].text)]) };
};
const truth = (n, i) => {
  const all = mix(claims(), 9);
  const many = i % 2 ? 4 : 3;
  return { kind: 'truth', bg: bgOf(i + 61), q: `${many} ورا بعض بدون غلط`, statements: times(many, (k) => all[(i * 4 + k) % all.length]) };
};
const match = (n, i) => {
  const sets = Object.values(PAIRS);
  const at = i % (sets.length + 1);
  if (at === sets.length) return { kind: 'match', bg: 'nether', art: ['i:diamond_sword'], q: 'مين بوقّع شو؟', pairs: unique(mix(droppers, i + 1).map(({ id, drop }) => [id, drop])).slice(0, 4) };
  const [q, art, pairs] = sets[at];
  return { kind: 'match', bg: bgOf(i + 71), art: [art], q, pairs: pick(pairs, 4, i + 5) };
};
// كل غرض مرة وحدة، وما في اثنين ممكن يوقّعوا نفس الغرض
const unique = (pairs) => pairs.filter(([id, drop], i) => pairs.findIndex((p) => p[1] === drop) === i && !Object.values(ALSO).some((list) => list.includes(id)));

// ===== الزعيم: أسئلة من كل اللعبة =====
const BOSSES = ['m:warden', 'm:wither', 'm:ravager', 'm:elder_guardian', 'm:evoker', 'm:piglin_brute', 'm:breeze', 'm:creaking', 'm:hoglin', 'm:witch', 'm:ghast', 'm:blaze', 'm:enderman', 'm:wither_skeleton', 'm:phantom', 'm:vindicator'];
function bossRounds(faces) {
  const asked = [
    TRIVIA, NUMBERS.map(({ q, answer, art }, i) => ({ q, art: [art], options: guesses(answer, i) })),
    droppers.map((mob, i) => { const { q, art, options } = dropQ(mob, i + 3); return { q, art, options: options.map(mobName) }; }),
    MOBS.filter(({ id, home }) => home && !mobName(id).includes(home)).map(homeQ),
    mix(countQs, 4).map(({ q, answer, art }, i) => ({ q, art, options: guesses(answer, i) })),
    faces.map((face, i) => ({ q: 'شو هاد البلوك؟', ...zoomOf(face, i + 500) })),
    fixed.map(({ id, hp }, i) => ({ q: `كم نقطة صحة عند ${mobName(id)}؟`, art: [id], options: guesses(hp, i) })),
  ].map((list, i) => mix(list, i + 21));
  // دور دور من كل نوع، ولما تخلص قائمة بترجع من أولها
  const ask = (at) => { const list = asked[at % asked.length]; return list[Math.floor(at / asked.length) % list.length]; };
  return { ask, bank: times(Math.max(...asked.map((list) => list.length)), (i) => asked.flatMap((list) => list[i] ?? [])).flat() };
}
// نفس السؤال 3 مرات بالكثير بكل اللعبة، وبين كل مرة ومرة 5 زعماء. المكرر بينحط مكانه سؤال ما انسأل من نفس القوائم
// all: كل المراحل من 1، mine: الزعماء اللي بنيناهم هون (المكتوبين بالإيد ما بنلمسهم)
const keyOf = ({ zoom, q }) => zoom ?? q; // «شو هاد البلوك؟» بتنحسب حسب البلوك
function freshBosses(all, mine, bank) {
  const places = new Map(); // السؤال: بأي مراحل انسأل
  const note = (round, n) => places.set(keyOf(round), [...(places.get(keyOf(round)) ?? []), n]);
  const roundsOf = ({ kind, rounds, steps = [], ...level }) => (kind === 'boss' ? rounds : [level, ...steps]);
  const planned = new Set(all.flatMap(roundsOf).map(keyOf));
  const spare = bank.filter((round) => !planned.has(keyOf(round)));
  all.forEach((level, i) => { if (!mine.has(level)) roundsOf(level).forEach((round) => note(round, level.kind === 'boss' ? i + 1 : -SEASON)); });
  const fits = (round, n) => {
    const before = places.get(keyOf(round)) ?? [];
    return before.length < 3 && before.every((at) => Math.abs(at - n) >= 50);
  };
  return all.map((level, i) => {
    if (!mine.has(level)) return level;
    const rounds = level.rounds.map((round) => {
      const next = fits(round, i + 1) ? round : spare.shift() ?? bank.find((other) => fits(other, i + 1));
      note(next, i + 1);
      return next;
    });
    return { ...level, rounds };
  });
}

// ===== ألعاب حركة مكان وصفات سهلة أو متشابهة =====
// أرقام ثابتة، لأن قلوب اللاعبين محفوظة على رقم المرحلة. التوزيع تحت ما بتأثر فيهم
const MOVES = {
  mine: [38, 57, 129, 182, 249, 303, 369, 418, 491, 559, 599, 647, 699, 773, 826, 896, 956],
  catch: [43, 87, 134, 193, 259, 319, 377, 447, 496, 542, 616, 664, 725, 795, 854, 914, 977],
  bridge: [47, 102, 159, 214, 278, 344, 408, 472, 519, 579, 636, 688, 754, 799, 874, 928],
};
const MOVE = {
  mine: (n, i) => ({ kind: 'mine', bg: 'cave', art: ['b:diamond_ore', 'i:diamond_pickaxe'], q: ['كسّر الدايموند بسرعة!', 'عرق دايموند جديد، يلا!'][i % 2], goal: range(n, 15, 32) }),
  // speed: قديش أسرع من العادي
  catch: (n) => ({ kind: 'catch', bg: 'forest', art: ['i:chest_minecart', 'i:emerald'], q: 'جمّع الزمرد وابعد عن الـTNT', goal: range(n, 16, 30), speed: 1 + (n / SEASON) * 0.15 }),
  // length: كم خطوة بالطريق، seconds: قديش بضل مبيّن
  bridge: (n, i) => ({ kind: 'bridge', bg: 'nether', art: ['i:lava_bucket'], q: ['اعبر بحر اللافا', 'جسر جديد، طريق جديد!'][i % 2], length: range(n, 7, 12), seconds: 3.2 - n / SEASON }),
};
const moveAt = new Map(Object.entries(MOVES).flatMap(([kind, all]) => all.map((n, i) => [n, () => MOVE[kind](n, i)])));

// ===== التوزيع =====
const [HARD_FROM, HARD_TO] = [0.12, 0.55]; // نسبة المراحل الصعبة كثير: أول الموسم وآخره
const LEAN = {
  zoom: 0.6, sound: 0.6, choice: 0.75, recipe: 0.6, who: 0.3, peek: 0.5, truth: 0.7, match: 0.7, letters: 0.6, mine: 0.6, catch: 0.5, bridge: 0.4,
  craft: -0.2, number: -0.4, multi: -0.5, zooms: -0.6, sounds: -0.6, ears: -0.4, puzzle: -0.3, words: -0.4, memory: -0.4, versus: -0.4, count: -0.5, sort: -0.6, tower: -0.6,
  order: -0.7, odd: -0.7, tubes: -0.7, bow: -0.7, simon: -0.7, liar: -0.7,
};
// first: أول المراحل زي ما هم. old: باقي المراحل المكتوبة بالإيد، موزعة بالموسم
export function buildSeason(first, old, names) {
  const from = first.length + 1;
  nameOf = names;
  const ready = (...kinds) => old.filter((level) => kinds.includes(level.badge ?? level.kind) && level.kind !== 'boss').map((level) => () => level);
  const taken = new Set(old.map(({ zoom }) => zoom).filter(Boolean));
  const crafted = new Set(old.filter(({ kind }) => kind === 'craft').map(({ art }) => art[0]));

  const faces = mix(FACES.filter(([id]) => !taken.has(id)), 1);
  const [zoomed, rowed, left] = [faces.slice(0, 40), faces.slice(40, 124), faces.slice(124)];
  const mobs = mix(MOBS, 2);
  const hinted = new Set(old.filter(({ badge }) => badge === 'boss_who').map(({ art }) => art[0]));
  const sounds = mix(SOUNDS, 3);
  const voices = mix(MOBS, 4).map(mobSound);
  const recipes = mix(RECIPES.filter(({ id }) => !crafted.has(id)), 5);
  const steps = (badge, kind, q, rows, bg) => () => ({ kind: 'clips', badge, bg, art: rows[0].art ?? [], steps: rows.map((row) => ({ q, kind, ...row })) });

  // القوائم الأساسية: لازم كلها تطلع. بعدها الألعاب بتعبّي الباقي
  const core = {
    craft: [...ready('craft'), ...byParts(recipes.filter((r) => !isEasy(r))).map(craft)],
    recipe: chunk(recipes.filter(isEasy), 4).map((rows, i) => () => ({ kind: 'recipe', bg: 'smithy', art: ['b:crafting_table'], q: 'شو بطلع من الطاولة؟', rounds: rows.map((r, k) => result(r, i * 7 + k)) })),
    zoom: [...old.filter(({ zoom }) => zoom).map((level) => () => level), ...zoomed.map((face, i) => () => ({ kind: 'choice', badge: 'zoom', bg: FACE_BG[face[1]] ?? 'forest', q: ZOOM_Q[i % ZOOM_Q.length], solvedArt: [face[0]], ...zoomOf(face, i) }))],
    zooms: chunk(rowed, 4).map((rows, i) => steps('zoom', 'choice', '4 بلوكات ورا بعض.. شو هاد؟', rows.map((face, k) => zoomOf(face, i * 9 + k + 200)), FACE_BG[rows[0][1]] ?? 'forest')),
    sound: [...ready('sound'), ...sounds.slice(0, 32).map((row, i) => () => ({ kind: 'choice', badge: 'sound', bg: bgOf(i + 90), clip: row[0], q: SOUND_Q[i % SOUND_Q.length], options: soundOptions(row, i), solvedArt: [row[2]] }))],
    sounds: chunk(sounds.slice(32), 4).map((rows, i) => steps('sound', 'choice', '4 أصوات ورا بعض.. شو هاد؟', rows.map((row, k) => ({ clip: row[0], options: soundOptions(row, i * 5 + k) })), bgOf(i + 95))),
    ears: chunk([...voices, ...pick(voices, 4 - (voices.length % 4 || 4), 8)], 4).map((rows, i) => () => ({ kind: 'ears', bg: bgOf(i + 80), art: ['b:jukebox'], q: 'كل صوت لمين؟', sounds: rows.map(([file, name, art]) => [file, art, name]) })),
    who: [...ready('boss_who'), ...mobs.filter(({ id }) => !hinted.has(id)).slice(0, 48).map(who)],
    peek: [...ready('peek'), ...mobs.filter(({ id }) => !hinted.has(id)).slice(48).map(peek)],
    number: [...ready('number'), ...mix(NUMBERS.filter(({ answer }) => answer > 4), 7).slice(0, 44).map(numberLevel)],
    choice: [...old.filter(({ kind, badge, zoom }) => ['choice', 'pics'].includes(kind) && !badge && !zoom).map((level) => () => level), ...pick(TRIVIA, 16, 9).map((round, i) => () => ({ kind: 'choice', bg: bgOf(i + 33), ...round })), ...pick(droppers, 10, 10).map((mob, i) => () => ({ kind: 'pics', bg: 'cave', ...dropQ(mob, i) }))],
    letters: ready('letters'),
    clips: ready('clips', 'die', 'build'),
    multi: [...ready('multi'), ...mix(GROUPS, 11).map((group, i) => () => ({ kind: 'multi', bg: bgOf(i + 17), ...group }))],
    puzzle: ready('puzzle'),
  };
  const play = { match: ready('match'), order: ready('order'), truth: ready('truth'), words: ready('words'), memory: ready('memory'), odd: ready('odd'), simon: ready('simon'), mine: ready('mine'), bridge: ready('bridge'), catch: ready('catch') };
  const extra = {
    match: [match, 16], order: [order, 14], truth: [truth, 14], words: [words, 12], memory: [memory, 9], versus: [versus, 12], count: [crowd, 12], sort: [sort, 12], tubes: [tubes, 13], tower: [tower, 10], bow: [bow, 9], odd: [odd, 12], liar: [liar, 5], simon: [simon, 5],
    mine: [(n, i) => ({ kind: 'mine', bg: 'cave', art: ['b:diamond_ore', 'i:diamond_pickaxe'], q: ['كسّر الدايموند بسرعة!', 'عرق دايموند جديد، يلا!'][i % 2], goal: range(n, 18, 24) }), 5],
    bridge: [(n, i) => ({ kind: 'bridge', bg: 'nether', art: ['i:lava_bucket'], q: ['اعبر بحر اللافا', 'جسر جديد، طريق جديد!'][i % 2] }), 5],
    catch: [(n) => ({ kind: 'catch', bg: 'forest', art: ['i:chest_minecart', 'i:emerald'], q: 'جمّع الزمرد وابعد عن الـTNT', goal: range(n, 20, 28) }), 5],
  };
  const tough = { redstone: 36, slide: 26, odd: 34, tubes: 20, tower: 14, count: 16, versus: 14, sort: 12, bow: 12, memory: 8, liar: 8, simon: 6 };
  const makers = { ...Object.fromEntries(Object.entries(extra).map(([kind, [build]]) => [kind, build])), redstone, slide };

  // مكان كل مرحلة: كل 10 زعيم. والصعبة كثير بتبدأ وحدة كل 6 تقريباً (عشان البداية ما تكون كلها سهلة) وبتصير نص المراحل بآخر الموسم
  const slots = Array.from({ length: SEASON - from + 1 }, (_, i) => from + i);
  const isBoss = (n) => n % 10 === 0;
  const hardAt = new Set();
  let due = 0.5;
  for (const n of slots) {
    if (isBoss(n)) continue;
    due += HARD_FROM + (HARD_TO - HARD_FROM) * (n / SEASON);
    if (due >= 1) { hardAt.add(n); due -= 1; }
  }
  const isHard = (n) => hardAt.has(n);
  const plain = slots.filter((n) => !isBoss(n) && !isHard(n)).length;
  const rough = slots.filter((n) => !isBoss(n) && isHard(n)).length;

  const fixedMany = Object.values(core).reduce((sum, list) => sum + list.length, 0) + Object.values(play).reduce((sum, list) => sum + list.length, 0);
  const share = (weights, total) => {
    const sum = Object.values(weights).reduce((a, b) => a + b, 0);
    const out = Object.fromEntries(Object.entries(weights).map(([k, w]) => [k, Math.floor((w / sum) * total)]));
    const keys = Object.keys(out);
    for (let i = 0, missing = total - Object.values(out).reduce((a, b) => a + b, 0); i < missing; i++) out[keys[i % keys.length]] += 1;
    return out;
  };
  const added = share(Object.fromEntries(Object.entries(extra).map(([kind, [, many]]) => [kind, many])), Math.max(0, plain - fixedMany));
  const easy = { ...core };
  for (const [kind, [build]] of Object.entries(extra)) easy[kind] = [...(play[kind] ?? []), ...times(added[kind], (i) => (n) => build(n, i, false))];
  const hard = Object.fromEntries(Object.entries(share(tough, rough)).map(([kind, many]) => [kind, times(many, (i) => (n) => ({ ...makers[kind](n, i + 100, true), hard: true }))]));

  // وين بتيجي كل مرحلة من قائمتها. lean موجب = أكثرهم بأول الموسم، وسالب = أكثرهم بآخره، بس دايماً في منهم بكل مكان
  const place = (q, lean) => (lean ? (1 + lean - Math.sqrt((1 + lean) ** 2 - 4 * lean * q)) / (2 * lean) : q);
  const spread = (pools) => {
    const at = Object.fromEntries(Object.keys(pools).map((kind) => [kind, 0]));
    return (last) => {
      const open = Object.keys(pools).filter((kind) => at[kind] < pools[kind].length);
      const fresh = open.filter((kind) => !last.includes(kind));
      const next = (fresh.length ? fresh : open).reduce((best, kind) => {
        const when = place((at[kind] + 0.5) / pools[kind].length, LEAN[kind] ?? 0);
        return !best || when < best[1] ? [kind, when] : best;
      }, null);
      const [kind] = next;
      return [kind, pools[kind][at[kind]++]];
    };
  };
  const nextEasy = spread(easy);
  const nextHard = spread(hard);
  const oldBosses = old.filter(({ kind }) => kind === 'boss');
  const { ask, bank } = bossRounds(left);
  const built = new Set(); // الزعماء اللي مش مكتوبين بالإيد
  let asked = 0;
  const TWINS = { zooms: 'zoom', sounds: 'sound', ears: 'sound', recipe: 'craft', peek: 'who' };
  const twin = (kind) => TWINS[kind] ?? kind;
  let last = [];
  const season = slots.map((n) => {
    if (isBoss(n)) {
      // الزعماء القدام موزعين على كل الموسم
      const turn = n / 10 - from / 10;
      if (turn > 0 && Math.floor(turn) % 20 === 5 && oldBosses.length) return oldBosses.shift();
      const big = n > SEASON * 0.7 || n % (n > SEASON * 0.3 ? 20 : 40) === 0; // الزعيم الصعب بكثر مع الوقت
      const boss = { kind: 'boss', hard: big, bg: bgOf(n), art: [BOSSES[(n / 10) % BOSSES.length]], rounds: times(big ? 8 : 6, () => ask(asked++)) };
      built.add(boss);
      return boss;
    }
    const banned = last.flatMap((kind) => [kind, ...Object.keys(TWINS).filter((k) => TWINS[k] === kind)]);
    const [kind, build] = (isHard(n) ? nextHard : nextEasy)(banned);
    last = [...last, twin(kind)].slice(-3);
    const level = build(n);
    return moveAt.has(n) ? moveAt.get(n)() : level;
  });
  return freshBosses([...first, ...season], built, bank);
}
