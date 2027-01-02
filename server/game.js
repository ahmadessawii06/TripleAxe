import { CARDS, DRAGON, albumOf, chestsAt, isEarned, ownerKey, showOf, withAlbum } from '../src/album/album.js';
import { CROWN_TIME, PRIZE_GEMS, ROUNDS, dayIn } from '../src/daily/rules.js';
import { CODE_DAYS, giveCode } from './codes.js';
import { PLAYERS, START, database } from './db.js';
import { cookie, cookieOf, forgetDevices, knownDevice, rememberDevice } from './devices.js';
import { fingerprint, lock, newRun, newToken, opens } from './secrets.js';

// سيرفر اللعبة: دخول بالرقم السري، حفظ التقدم، والترتيب
// GET بترجع اللاعبين، وPOST بتنفذ الطلب المكتوب بـ do

const ADMIN = 'ahmad';
const COOKIE = 'tripleaxe';
const YEAR = 365 * 24 * 60 * 60;
const FREE_TRIES = 5; // بعدها كل غلطة بتقفل الدخول ضعف المرة اللي قبلها، لحد ساعة
const KEPT = 40; // آخر عمليات زمرد منتذكرها، عشان ما تنحسب وحدة مرتين
const LEVELS = 1000; // وبعد آخر وحدة اللاعب بصير بالمرحلة 1001
const MOST_GEMS = 50000; // أكثر زيادة زمرد بعملية وحدة، والزايد بنقصّه
const QUICKEST = 4000; // أقل وقت ممكن لجولة بالتحدي
const LONGEST = 20 * 60 * 1000; // بعدها اللي سكّر بنص التحدي بنحسبه وقع
const EASY = /^(\d)\1{3}$|^1234$|^4321$|^0123$/;

const reply = (body, status = 200, cookies = []) => Response.json(body, { status, headers: [['Cache-Control', 'no-store'], ...cookies] });
const fail = (error, status, more) => reply({ error, ...more }, status);

const total = (stars) => Object.values(stars).reduce((sum, n) => sum + n, 0);
const stateOf = (player) => {
  const { epoch, level, gems, stars, gift, opened, legacy, show, wins = 0 } = withAlbum(player);
  return { epoch, level, gems: Math.max(0, gems), stars, gift, opened, legacy, show, wins };
};
// وين وصل اليوم بالتحدي
const dailyOf = ({ daily }) => (daily?.day === dayIn() ? { round: daily.round, over: daily.over || Date.now() - daily.at > LONGEST } : null);

async function whoIs(db, request) {
  const token = cookieOf(request, COOKIE);
  const session = token && await db.collection('sessions').findOne({ _id: fingerprint(token), expires: { $gt: new Date() } });
  return session ? session.player : null;
}

// دخل صح: كوكي للدخول، وكوكي ثانية بتعرّفنا على جهازه حتى بعد تسجيل الخروج
async function open(db, request, id) {
  const token = newToken();
  await db.collection('sessions').insertOne({ _id: fingerprint(token), player: id, expires: new Date(Date.now() + YEAR * 1000) });
  const device = await rememberDevice(db, request, id);
  const player = await db.collection('players').findOne({ _id: id });
  return reply({ me: id, state: stateOf(player) }, 200, [cookie(request, COOKIE, token, YEAR), device]);
}

// عدّاد الرقم السري، وعدّاد كود التفعيل لحاله. لاعب قديم ما عنده الحقول: كأنه ما غلط ولا مرة
const PIN = { fails: 'fails', until: 'lockedUntil' };
const CODE = { fails: 'codeFails', until: 'codeLockedUntil' };

// المحاولة بتنحسب قبل ما نفحص الرقم، فحتى ألف محاولة مع بعض ما بتعدي عن القفل
// بترجع null إذا صح، أو الرد إذا غلط أو مقفول
async function attempt(list, id, { fails, until }, check) {
  const now = new Date();
  const wait = { $multiply: [60000, { $min: [60, { $pow: [2, { $min: [10, { $subtract: [`$${fails}`, FREE_TRIES] }] }] }] }] };
  const counted = await list.findOneAndUpdate(
    { _id: id, [until]: { $not: { $gt: now } } },
    [{ $set: { [fails]: { $add: [{ $ifNull: [`$${fails}`, 0] }, 1] } } }, { $set: { [until]: { $cond: [{ $gte: [`$${fails}`, FREE_TRIES] }, { $add: [now, wait] }, now] } } }],
    { returnDocument: 'after' },
  );
  if (!counted) {
    const locked = await list.findOne({ _id: id });
    return locked ? fail('locked', 429, { wait: Math.ceil((locked[until] - now) / 1000) }) : fail('setup', 503);
  }
  if (await check()) {
    await list.updateOne({ _id: id }, { $set: { [fails]: 0, [until]: new Date(0) } });
    return null;
  }
  const locked = Math.ceil((counted[until] - now) / 1000);
  return locked > 0 ? fail('locked', 429, { wait: locked }) : fail('wrong', 401, { left: FREE_TRIES - counted[fails] });
}

const whole = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;

function cleanProgress({ level, gift }) {
  const better = {};
  if (whole(level, 1, LEVELS + 1)) better.level = level;
  const tomorrow = new Date(Date.now() + 26 * 60 * 60 * 1000).toISOString().slice(0, 10);
  if (/^\d{4}-\d\d-\d\d$/.test(gift) && gift <= tomorrow) better.gift = gift;
  return better;
}
// قلوب بس لمراحل خلّصها: رقمها أقل من المرحلة اللي واصلها
const cleanStars = (stars, level) => Object.fromEntries(Object.entries(stars ?? {})
  .filter(([n, count]) => /^[1-9]\d{0,3}$/.test(n) && n <= LEVELS && n < level && whole(count, 1, 3))
  .map(([n, count]) => [`stars.${n}`, count]));

// لاعب من قبل الصناديق: بنثبّت كروته القديمة قبل ما تزيد مرحلته
async function moveIn(players, id) {
  const player = await players.findOne({ _id: id, opened: { $exists: false } });
  if (!player) return;
  const { opened, legacy, show } = withAlbum(player);
  await players.updateOne({ _id: id, opened: { $exists: false } }, { $set: { opened, legacy, show } });
}

// بنقبل بس صندوق مستحق، وكرت موجود عنده
async function saveAlbum(db, players, where, player, { opened, legacy, show }) {
  if (whole(legacy, player.legacy + 1, Math.min(CARDS.length, chestsAt(player.level)))) {
    await players.updateOne(where, { $max: { legacy } });
    player.legacy = legacy;
  }
  const fresh = Array.isArray(opened) ? opened.filter((id) => typeof id === 'string' && !player.opened.includes(id) && isEarned(player, id)) : [];
  if (fresh.length) await players.updateOne(where, { $addToSet: { opened: { $each: fresh } } });
  if (typeof show !== 'string' || show === player.show) return;
  const { levels } = albumOf(ownerKey(player._id, player.epoch), { ...player, opened: [...player.opened, ...fresh] });
  const mine = show === DRAGON ? (await db.collection('meta').findOne({ _id: 'dragon' }))?.holder === player._id : show === '' || Object.hasOwn(levels, show);
  if (mine) await players.updateOne(where, { $set: { show } });
}

// التنين الجليدي: نسخة وحدة. بينتقل بس لما حدا يسبق صاحبه بالقلوب، والتعادل ما بكفي
async function dragonOf(db, all) {
  const meta = db.collection('meta');
  const now = await meta.findOne({ _id: 'dragon' });
  const racing = all.filter((p) => p.pin && total(p.stars)).sort((a, b) => total(b.stars) - total(a.stars) || b.level - a.level);
  const held = racing.find((p) => p._id === now?.holder);
  const first = racing[0];
  if (!first || (held && total(held.stars) >= total(first.stars))) return now;
  const next = { holder: first._id, from: now?.holder ?? null, at: Date.now() };
  // تلفونين سألوا بنفس اللحظة: واحد بس بينقله
  if (!now) await meta.updateOne({ _id: 'dragon' }, { $setOnInsert: next }, { upsert: true }).catch(() => {});
  else await meta.updateOne({ _id: 'dragon', at: now.at }, { $set: next });
  return meta.findOne({ _id: 'dragon' });
}

const DO = {
  // الجهاز المعروف بتنحسب غلطاته عليه بس. باقي الأجهزة كلها على عدّاد واحد مشترك
  async login({ db, request, players, body: { player: id, pin } }) {
    const device = await knownDevice(db, request, id);
    const check = async () => opens(String(pin), (await players.findOne({ _id: id })).pin);
    const answer = device ? await attempt(db.collection('devices'), device._id, PIN, check) : await attempt(players, id, PIN, check);
    return answer ?? open(db, request, id);
  },

  // أول مرة، أو نسي رقمه: كود التفعيل من أحمد، وبعده بختار رقم سري جديد
  async code({ db, request, players, body: { player: id, code, pin } }) {
    let player;
    const answer = await attempt(players, id, CODE, async () => {
      player = await players.findOne({ _id: id });
      return player.codeExpires > new Date() && opens(String(code), player.code);
    });
    if (answer) return answer;
    if (pin === undefined) return reply({ ok: true });
    if (!/^\d{4}$/.test(pin) || EASY.test(pin)) return fail('easy', 400);
    const used = await players.updateOne({ _id: id, 'code.hash': player.code.hash }, { $set: { pin: await lock(pin), code: null, fails: 0, lockedUntil: new Date(0) } });
    if (!used.modifiedCount) return fail('wrong', 401);
    // الرقم تغيّر: كل الأجهزة القديمة بتطلع، وبتصير غريبة
    await db.collection('sessions').deleteMany({ player: id });
    await forgetDevices(db, id);
    return open(db, request, id);
  },

  // القلوب والمرحلة والصناديق المفتوحة بيزيدوا بس. الزمرد بيوصل كفرق مع رقم عملية
  async sync({ db, request, players, me, body }) {
    await moveIn(players, me);
    const where = { _id: me, epoch: body.epoch };
    const improve = async (better) => { if (Object.keys(better).length) await players.updateOne(where, { $max: better }); };
    if (/^[\w-]{8,40}$/.test(body.op) && whole(body.gems, -1e6, Infinity)) {
      await players.updateOne({ ...where, ops: { $ne: body.op } }, { $inc: { gems: Math.min(body.gems, MOST_GEMS) }, $push: { ops: { $each: [body.op], $slice: -KEPT } } });
    }
    // المرحلة أول، وبعدها القلوب حسب المرحلة اللي صار فيها
    await improve(cleanProgress(body));
    const reached = await players.findOne(where);
    if (reached) await improve(cleanStars(body.stars, reached.level));
    const now = await players.findOne(where);
    if (now) await saveAlbum(db, players, where, now, body);
    // داخل من قبل ما نعرف الأجهزة: جهازه بصير معروف هون
    const cookies = await knownDevice(db, request, me) ? [] : [await rememberDevice(db, request, me)];
    return reply({ me, state: stateOf(await players.findOne({ _id: me })) }, 200, cookies);
  },

  // البداية من جديد: التقدم القديم بنحفظ على جنب، وما بنمسح
  async reset({ players, me, body }) {
    await players.updateOne({ _id: me, epoch: body.epoch }, [{
      $set: {
        old: { $slice: [{ $concatArrays: [[{ at: '$$NOW', level: '$level', gems: '$gems', stars: '$stars', opened: '$opened', legacy: '$legacy', wins: '$wins' }], '$old'] }, 10] },
        epoch: { $add: ['$epoch', 1] },
        level: START.level,
        gems: START.gems,
        stars: { $literal: {} },
        opened: { $literal: [] },
        legacy: START.legacy,
        show: START.show,
        wins: START.wins,
      },
    }]);
    return reply({ me, state: stateOf(await players.findOne({ _id: me })) });
  },

  // التحدي المستحيل: محاولة وحدة باليوم، وبتنحسب من لحظة ما يبلش
  async daily({ players, me }) {
    const day = dayIn();
    const run = newRun();
    const got = await players.updateOne({ _id: me, 'daily.day': { $ne: day } }, { $set: { daily: { day, run, at: Date.now(), round: 0, over: false } } });
    return got.modifiedCount ? reply({ run }) : fail('used', 409);
  },

  // round = كم جولة خلّص. نفس الطلب مرتين ما بعطي الجائزة مرتين
  async dailyStep({ players, me, body: { run, round, over } }) {
    if (typeof run !== 'string' || !whole(round, 0, ROUNDS)) return fail('bad', 400);
    const mine = { _id: me, 'daily.run': run };
    const player = await players.findOne(mine);
    if (!player) return fail('used', 409);
    if (Date.now() - player.daily.at < round * QUICKEST) return fail('bad', 400);
    const won = round === ROUNDS;
    await players.updateOne({ ...mine, 'daily.over': false, 'daily.round': { $lt: round } }, {
      $set: { 'daily.round': round, 'daily.over': won, ...(won && { crown: Date.now() + CROWN_TIME }) },
      ...(won && { $inc: { gems: PRIZE_GEMS, wins: 1 } }),
    });
    if (over === true) await players.updateOne(mine, { $set: { 'daily.over': true } });
    return reply({ me, state: stateOf(await players.findOne({ _id: me })) });
  },

  // لوحة اللاعبين، لأحمد بس. الرقم السري نفسه ما بنعرفه، عنا بصمته
  async accounts({ players, me }) {
    if (me !== ADMIN) return fail('bad', 403);
    const now = new Date();
    const all = await players.find({}, { projection: { pin: 1, level: 1, stars: 1, lockedUntil: 1, codeExpires: 1, 'code.hash': 1 } }).toArray();
    return reply({ accounts: all.map((p) => ({ id: p._id, ready: Boolean(p.pin), level: p.level, stars: total(p.stars), locked: p.lockedUntil > now, waiting: Boolean(p.code) && p.codeExpires > now })) });
  },

  // حدا نسي رقمه: كود جديد بيعطيه أحمد إياه. كود أحمد نفسه بس من npm run players
  async newCode({ db, me, body: { who } }) {
    if (me !== ADMIN || who === ADMIN || !PLAYERS.includes(who)) return fail('bad', 403);
    return reply({ code: await giveCode(db, who), days: CODE_DAYS });
  },

  async logout({ db, request }) {
    await db.collection('sessions').deleteOne({ _id: fingerprint(cookieOf(request, COOKIE)) });
    return reply({ ok: true }, 200, [cookie(request, COOKIE, '', 0)]);
  },
};
const OPEN = ['login', 'code'];

async function handle(request) {
  const db = await database();
  if (!db) return fail('setup', 503);
  const players = db.collection('players');
  const me = await whoIs(db, request);

  if (request.method === 'GET') {
    const all = await players.find({}, { projection: { pin: 1, level: 1, stars: 1, epoch: 1, opened: 1, legacy: 1, show: 1, wins: 1, daily: 1, crown: 1 } }).toArray();
    // برا الحساب بنعرف بس مين مفعّل
    if (!me) return reply({ me, players: all.map(({ _id: id, pin }) => ({ id, ready: Boolean(pin) })) });
    const dragon = await dragonOf(db, all);
    const seen = all.map(withAlbum).map((p) => ({
      id: p._id,
      ready: Boolean(p.pin),
      level: p.level,
      stars: total(p.stars),
      show: showOf(albumOf(ownerKey(p._id, p.epoch), p).levels, p.show, dragon?.holder === p._id),
      daily: dailyOf(p),
      crown: p.crown > Date.now(),
    }));
    return reply({ me, players: seen, dragon: dragon && { holder: dragon.holder, from: dragon.from, at: dragon.at } });
  }
  if (request.method !== 'POST' || !request.headers.get('content-type')?.startsWith('application/json')) return fail('bad', 405);
  const text = await request.text();
  if (text.length > 100000) return fail('bad', 413);
  let body;
  try { body = JSON.parse(text); } catch { return fail('bad', 400); }
  if (!body || !Object.hasOwn(DO, body.do)) return fail('bad', 400);
  if (OPEN.includes(body.do)) {
    if (!PLAYERS.includes(body.player)) return fail('bad', 400);
  } else if (!me || me !== body.player) return fail('login', 401); // صفحة مفتوحة على لاعب ثاني ما بتكتب على هالحساب
  return DO[body.do]({ db, request, players, me, body });
}

export async function game(request) {
  try {
    return await handle(request);
  } catch (error) {
    console.error('[game]', error.name, error.code ?? '');
    return fail('down', 503);
  }
}
