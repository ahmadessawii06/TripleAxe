// الألبوم: كروت بدرجات، بتطلع من صناديق. السيرفر بيستعمل نفس الملف
// محتوى كل صندوق ثابت (من اسم اللاعب ورقم الصندوق)، فبنحفظ بس أي صناديق انفتحت

export const CHEST_EVERY = 3;
export const ICE_COST = 10; // قطع ثلج لكرت جليدي
export const ICE_LEVEL_COST = 5; // وبعدها لكل مستوى
export const TOP = 5;
const COPIES = [1, 2, 4, 7, 11]; // كم نسخة لكل مستوى

export const RARITIES = {
  common: { name: 'عادي', plural: 'العاديين' },
  rare: { name: 'نادر', plural: 'النادرين' },
  legend: { name: 'أسطوري', plural: 'الأسطوريين' },
  ice: { name: 'جليدي', plural: 'الجليديين' },
};
export const RANKS = ['common', 'rare', 'legend', 'ice'];

// أول كروت بالترتيب القديم، عشان كروت اللعب القديم تضل مع أصحابها
export const CARDS = [
  ['m:pig', 'common', 'بتركبه بسرج، وبتسوقه بجزرة على عصاية'],
  ['m:cow', 'common', 'بتعطيك حليب، والحليب بشيل كل التأثيرات'],
  ['m:zombie', 'common', 'بكسر باب الخشب بالصعوبة العالية'],
  ['m:skeleton', 'common', 'إذا ضرب كريبر بالغلط وقتله بنزل قرص موسيقى'],
  ['m:creeper', 'common', 'أصله كان خنزير انرسم غلط!'],
  ['m:cat', 'common', 'بتهرّب الكريبر والفانتوم'],
  ['m:spider', 'common', 'بالنهار ما بهاجمك إذا ما قرّبت عليه'],
  ['m:wolf', 'common', 'عظمة وحدة ممكن تكفي عشان يصير صاحبك'],
  ['m:slime', 'common', 'بنقسم لأصغر كل ما تضربه'],
  ['m:husk', 'common', 'ضربته بتجوّعك'],
  ['m:horse', 'common', 'كل حصان إله سرعة ونطة مختلفة'],
  ['m:parrot', 'rare', 'برقص إذا شغّلت قرص موسيقى جنبه'],
  ['m:villager', 'rare', 'إذا بعته كثير بصير تاجر خبير'],
  ['m:enderman', 'rare', 'بحمل بلوكات وبمشي فيها'],
  ['m:stray', 'common', 'سهامه بتبطّئك'],
  ['m:drowned', 'rare', 'هو اللي بوقّع الترايدنت'],
  ['m:goat', 'common', 'بتنطح أي حد واقف محله'],
  ['m:turtle', 'rare', 'بترجع تبيض على نفس الشط اللي انولدت فيه'],
  ['m:panda', 'rare', 'في باندا كسلانة وباندا لعوبة وباندا بتعطس'],
  ['m:polar_bear', 'rare', 'هادي، إلا إذا كان ابنه معه'],
  ['m:piglin', 'common', 'بحب الذهب أكثر من أي إشي'],
  ['m:zpiglin', 'common', 'اضرب واحد، بهجموا عليك كلهم'],
  ['m:magma_cube', 'common', 'سلايم النذر، وما بتأذى من اللافا'],
  ['m:strider', 'rare', 'بمشي على اللافا وبسقع براها'],
  ['m:blaze', 'rare', 'كرات الثلج بتأذيه!'],
  ['m:ghast', 'legend', 'فيك ترجّع كرة النار عليه'],
  ['m:pillager', 'common', 'بحمل راية، وإذا قتلت القائد بتيجيك غارة'],
  ['m:evoker', 'legend', 'بطلّع أنياب من الأرض'],
  ['m:ravager', 'legend', 'بكسر الزرع والورق وهو بركض'],
  ['m:shulker', 'rare', 'ضربته بتطيّرك'],
  ['m:wither_skeleton', 'rare', 'ضربته بتسممك بتأثير الويذر'],
  ['m:warden', 'legend', 'أعمى، بس بسمعك وبشمّك'],
  ['m:wither', 'legend', 'إله 3 روس وبكسر أي إشي حواليه'],
  ['m:chicken', 'common', 'ما بتنجرح من الوقعة، بترفرف وبتنزل شوي شوي'],
  ['m:sheep', 'common', 'في منه زهري بطلع لحاله، بس نادر كثير'],
  ['m:rabbit', 'common', 'بوكل الجزر من مزرعتك'],
  ['m:bat', 'common', 'بنام مقلوب عالسقف'],
  ['m:squid', 'common', 'إذا ضربته بطلّع حبر أسود'],
  ['m:cod', 'common', 'بتعيش بالبحر مجموعات'],
  ['m:salmon', 'common', 'بقدر يسبح لفوق بالشلال'],
  ['m:llama', 'common', 'إذا ضربتها بتبزق عليك'],
  ['m:donkey', 'common', 'بتقدر تحمّله صندوق أغراض'],
  ['m:silverfish', 'common', 'بتتخبّى جوا بلوكات الحجر'],
  ['m:endermite', 'common', 'ممكن يطلعلك لما ترمي إندر بيرل'],
  ['m:cave_spider', 'common', 'أصغر من العنكبوت العادي، بس عضتها سامة'],
  ['m:zombie_villager', 'common', 'بتشفيه بجرعة ضعف وتفاحة ذهبية'],
  ['m:tropical_fish', 'common', 'إلها أكثر من 2000 شكل ولون'],
  ['m:fox', 'rare', 'بنام بالنهار، وبحمل الأغراض بثمه'],
  ['m:bee', 'rare', 'إذا قرصتك، بتموت بعدها'],
  ['m:frog', 'rare', 'بوكل الماغما كيوب الصغير وبطلّع ضوء'],
  ['m:dolphin', 'rare', 'إذا طعميته سمك بدلّك على كنز'],
  ['m:ocelot', 'rare', 'بهرب منك إلا إذا قربت عليه شوي شوي'],
  ['m:mooshroom', 'rare', 'بتحلب منها شوربة فطر'],
  ['m:glow_squid', 'rare', 'بلمع بالعتمة، بس ما بنوّر المكان'],
  ['m:snow_golem', 'rare', 'بتصنعه من بلوكين ثلج ويقطينة'],
  ['m:phantom', 'rare', 'بطلعلك إذا ما نمت 3 أيام'],
  ['m:hoglin', 'rare', 'بهرب من الفطر الأزرق'],
  ['m:zoglin', 'rare', 'هوجلن طلع من النذر وصار زومبي'],
  ['m:vindicator', 'rare', 'إذا سميته Johnny بصير يهاجم الكل'],
  ['m:vex', 'rare', 'بمرق من الحيطان'],
  ['m:witch', 'rare', 'بتشرب جرعات عشان تعالج حالها'],
  ['m:guardian', 'rare', 'بضربك بليزر من عينه'],
  ['m:wandering_trader', 'rare', 'بيجي لعندك ومعه لامتين'],
  ['m:pufferfish', 'rare', 'بتنفخ حالها وبتسممك إذا قربت'],
  ['m:camel', 'rare', 'بتركبه إنت وصاحبك مع بعض'],
  ['m:bogged', 'rare', 'سهامه مسمومة، والمقص بيقطف فطره'],
  ['m:armadillo', 'rare', 'بلف حاله إذا خاف، والعناكب بتهرب منه'],
  ['m:skeleton_horse', 'rare', 'بطلع من فخ مع الصاعقة'],
  ['m:copper_golem', 'rare', 'برتّبلك الأغراض بالصناديق'],
  ['m:iron_golem', 'legend', 'بحمي القرويين، وبعطي ولادهم وردة'],
  ['m:allay', 'legend', 'بتعطيه غرض، وبروح يلمّلك زيه'],
  ['m:axolotl', 'legend', 'الأزرق منه بطلع مرة من كل 1200'],
  ['m:piglin_brute', 'legend', 'حتى الذهب ما بهدّيه، بهاجمك على طول'],
  ['m:elder_guardian', 'legend', 'بلعنك وبصير تكسيرك بطيء'],
  ['m:sniffer', 'legend', 'كان منقرض، وبيضته بتلاقيها تحت البحر'],
  ['m:breeze', 'legend', 'بنط وبرمي عليك كرات هوا'],
  ['m:creaking', 'legend', 'ما بتحرك طول ما إنت بتطلع عليه'],
  ['m:happy_ghast', 'legend', 'بتركبوه 4 سوا وبطير فيكم'],
];
export const DRAGON = 'ice:dragon'; // نسخة وحدة، مع صاحب أكثر قلوب
export const ICE = [
  ['ice:warden', 'ice', 'تجمّد من آلاف السنين، ولسا بسمع دقة قلبك'],
  ['ice:wither', 'ice', '3 روس، وكل راس بنفخ برد من جهة'],
];
export const DRAGON_CARD = [DRAGON, 'ice', 'منه نسخة وحدة باللعبة كلها، وبطير لعند صاحب أكثر قلوب'];
const ALL = [...CARDS, ...ICE, DRAGON_CARD];
export const cardOf = (id) => ALL.find((card) => card[0] === id);
const rankOf = (id) => RANKS.indexOf(cardOf(id)[1]);

// كل صندوق شو ممكن يطلّع
export const CHESTS = {
  n: { name: 'صندوق خشب', file: 'wood', cards: 1, odds: { common: 74, rare: 22, legend: 4 }, shard: 8, ice: 0.2 },
  g: { name: 'شولكر', file: 'shulker', cards: 2, odds: { common: 52, rare: 37, legend: 11 }, shard: 40, ice: 0.5 },
  e: { name: 'إندر تشست', file: 'ender', cards: 3, odds: { common: 0, rare: 68, legend: 32 }, shard: 100, ice: 2 },
};
export const ENDER_EVERY = 10;

export const countOf = (n, one, two, few, many) => (n === 1 ? one : n === 2 ? two : n < 11 ? `${n} ${few}` : `${n} ${many}`);
export const starsText = (n) => countOf(n, 'قلب واحد', 'قلبين', 'قلوب', 'قلب');
export const chestsText = (n) => countOf(n, 'صندوق', 'صندوقين', 'صناديق', 'صندوق');

// أرقام عشوائية ثابتة من نص
function diceOf(text) {
  let h = 1779033703 ^ text.length;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 3432918353), h = (h << 13) | (h >>> 19);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = (list, roll) => list[Math.floor(roll * list.length)][0];
function drawCard({ odds }, dice, taken) {
  let left = dice() * 100;
  const rarity = Object.keys(odds).find((name) => (left -= odds[name]) < 0) ?? 'rare';
  return pick(CARDS.filter(([id, r]) => r === rarity && !taken.includes(id)), dice());
}
// كرت للشريط، بنفس نسب الصندوق وبدون ما ينحسب لحدا
export const randomCard = (kind) => (Math.random() * 100 < kind.ice ? pick(ICE, Math.random()) : drawCard(kind, Math.random, []));

// جائزة التحدي المستحيل: إندر تشست برقم بعيد عن صناديق المراحل، وبدون ولا إشي جليدي
const PRIZE_FROM = 5000;
export const PRIZE_CHESTS = 3;
export const isPrize = (id) => id[0] === 'e' && Number(id.slice(1)) > PRIZE_FROM;

export function lootOf(owner, id) {
  const kind = CHESTS[id[0]];
  const dice = diceOf(`${owner}/${id}`);
  dice();
  const cards = [];
  while (cards.length < kind.cards) cards.push(drawCard(kind, dice, cards));
  cards.sort((a, b) => rankOf(a) - rankOf(b));
  if (isPrize(id)) return { cards, shards: 0 };
  const shards = dice() * 100 < kind.shard ? 1 : 0;
  // الجليدي بياخد مكان آخر كرت
  if (dice() * 100 < kind.ice) cards[cards.length - 1] = pick(ICE, dice());
  return { cards, shards };
}

export const chestsAt = (level) => Math.floor((level - 1) / CHEST_EVERY);
const trioOf = (k) => [2, 1, 0].map((back) => k * CHEST_EVERY - back);
const missingStars = (stars, k) => trioOf(k).reduce((sum, n) => sum + 3 - (stars[n] ?? 0), 0);

// أسرار مخبّاية بالخريطة: رقم السر، وبعد أي مرحلة بذوب الثلج عنه. بتنحفظ مع الصناديق المفتوحة
export const SECRETS = { s1: 5, s2: 14 };
export const SECRET_GEMS = 15;

// n كل 3 مراحل، g زيادة إذا الثلاثة كلهم بـ3 قلوب، e كل 10 مراحل
export const isEarned = ({ level, stars, wins = 0 }, id) => {
  if (id in SECRETS) return level > SECRETS[id];
  const k = Number(id.slice(1));
  if (!/^[nge][1-9]\d{0,3}$/.test(id)) return false;
  if (isPrize(id)) return k <= PRIZE_FROM + wins * PRIZE_CHESTS;
  if (id[0] === 'e') return level > k * ENDER_EVERY;
  return k <= chestsAt(level) && (id[0] === 'n' || !missingStars(stars, k));
};
export function waitingChests(progress) {
  const list = [];
  for (let k = 1; k <= chestsAt(progress.level); k++) {
    if (k > progress.legacy) list.push(`n${k}`);
    list.push(`g${k}`);
  }
  // الأقوى بالآخر
  list.sort((a, b) => 'nge'.indexOf(a[0]) - 'nge'.indexOf(b[0]));
  for (let k = 1; k * ENDER_EVERY < progress.level; k++) list.push(`e${k}`);
  for (let k = 1; k <= (progress.wins ?? 0) * PRIZE_CHESTS; k++) list.push(`e${PRIZE_FROM + k}`);
  return list.filter((id) => isEarned(progress, id) && !progress.opened.includes(id));
}
// الصندوق الجاي وكم مرحلة ضايل عليه. إذا الثنين مع بعض، الإندر أهم
export function nextChest({ level }) {
  const [wood, ender] = [CHEST_EVERY, ENDER_EVERY].map((every) => every - ((level - 1) % every));
  return ender <= wood ? { kind: 'e', left: ender } : { kind: 'n', left: wood };
}
// أقرب شولكر ناقصه قلوب: وين يرجع يلعب
export function nearestShulker({ level, stars }, helped = {}) {
  let best = null;
  for (let k = 1; k <= chestsAt(level); k++) {
    const missing = missingStars(stars, k);
    if (trioOf(k).some((n) => helped[n] && (stars[n] ?? 0) < 3)) continue; // بكرا بقدر يكملها
    if (missing && (!best || missing < best.missing)) best = { missing, level: trioOf(k).find((n) => (stars[n] ?? 0) < 3) };
  }
  return best;
}

// كل اللي مع اللاعب: مستوى كل كرت وكم نسخة، وقطع الثلج
export function albumOf(owner, { opened, legacy }) {
  const copies = {};
  const add = (id) => { copies[id] = (copies[id] ?? 0) + 1; };
  CARDS.slice(0, legacy).forEach(([id]) => add(id));
  let shards = 0;
  const ice = {};
  for (const id of opened) {
    if (id in SECRETS) continue;
    if (id[0] === 'n' && Number(id.slice(1)) <= legacy) continue;
    const loot = lootOf(owner, id);
    shards += loot.shards;
    for (const card of loot.cards) {
      if (rankOf(card) < 3) add(card);
      else if (ice[card]) shards += ICE_LEVEL_COST;
      else ice[card] = 1;
    }
  }
  const levels = Object.fromEntries(Object.entries(copies).map(([id, n]) => [id, COPIES.filter((need) => n >= need).length]));
  // القطع: أول إشي كرت جليدي ناقص، وبعدها مستويات. target = الكرت اللي عم نركّبه هلأ
  const targetOf = () => ICE.find(([id]) => !ice[id])?.[0] ?? ICE.find(([id]) => ice[id] < TOP)?.[0] ?? null;
  const costOf = (id) => (ice[id] ? ICE_LEVEL_COST : ICE_COST);
  let target = targetOf();
  while (target && shards >= costOf(target)) {
    shards -= costOf(target);
    ice[target] = (ice[target] ?? 0) + 1;
    target = targetOf();
  }
  return { levels: { ...levels, ...ice }, copies, shards: target ? shards : 0, need: target ? costOf(target) : ICE_LEVEL_COST, target };
}
// كل ما كرت يرتفع مستوى بعطي زمرد، والأفخم والأعلى بعطي أكثر
const LEVEL_GEMS = { common: 5, rare: 10, legend: 25, ice: 50 };
export const levelGems = (id, level) => LEVEL_GEMS[cardOf(id)[1]] * (level - 1);
export function gemsOf(owner, progress, chest) {
  const before = albumOf(owner, progress).levels;
  const after = albumOf(owner, { ...progress, opened: [...progress.opened, chest] }).levels;
  let gems = 0;
  for (const id of Object.keys(before)) for (let level = before[id] + 1; level <= after[id]; level++) gems += levelGems(id, level);
  return gems;
}
// هدول إلهم لحظة إنجاز كاملة أول مرة بيجوا
export const isBoss = (id) => id.endsWith(':warden') || id.endsWith(':wither') || id === DRAGON;
export const nextCopies = (level) => COPIES[level] ?? null;
// وين واصل الكرت بشريط الخبرة: كم خانة للمستوى الجاي، وكم معبّى منها
export function xpOf({ levels, copies, shards, need, target }, id) {
  const level = levels[id] ?? 0;
  if (level >= TOP) return { level, filled: 1, size: 1 };
  if (rankOf(id) === 3) return { level, filled: id === target ? shards : 0, size: id === target ? need : ICE_LEVEL_COST };
  const from = COPIES[level - 1] ?? 0;
  return { level, filled: (copies[id] ?? 0) - from, size: COPIES[level] - from };
}

// الكرت اللي بيظهر جنب الاسم: اللي اختاره، أو أفخم واحد معه
export function showOf(levels, wanted, hasDragon) {
  if (wanted === DRAGON ? hasDragon : levels[wanted]) return { id: wanted, level: levels[wanted] ?? 1 };
  if (hasDragon) return { id: DRAGON, level: 1 };
  const [best] = Object.keys(levels).sort((a, b) => rankOf(b) - rankOf(a) || levels[b] - levels[a]);
  return best ? { id: best, level: levels[best] } : null;
}
export const ownerKey = (player, epoch) => `${player ?? 'guest'}-${epoch ?? 0}`;

// تقدم من قبل الصناديق: كروته القديمة بتنحسب إله
export const withAlbum = (progress) => (progress.opened ? progress : { ...progress, opened: [], show: '', legacy: Math.min(CARDS.length, chestsAt(progress.level)) });
