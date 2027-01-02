import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { close, load } from './load.js';

after(close);
const { CARDS, CHESTS, ICE, chestsAt, isEarned, lootOf, waitingChests } = await load('album/album.js');
const { pack, settle, syncBody } = await load('player/online.js');

// ===== الألبوم =====
const OWNERS = ['akram-1', 'amer-1', 'ahmad-2', 'guest-0'];
const ids = ['n', 'g', 'e'].flatMap((kind) => Array.from({ length: 60 }, (_, i) => `${kind}${i + 1}`)).concat('e5001', 'e5002');

test('نفس الصندوق لنفس اللاعب بعطي نفس الكروت', (t) => {
  t.mock.method(Math, 'random', () => assert.fail('محتوى الصندوق لازم ما يكون عشوائي'));
  const known = new Set([...CARDS, ...ICE].map(([id]) => id));
  for (const owner of OWNERS) {
    for (const id of ids) {
      const loot = lootOf(owner, id);
      assert.deepEqual(lootOf(owner, id), loot, `${owner} ${id}`);
      assert.equal(loot.cards.length, CHESTS[id[0]].cards, `${owner} ${id}`);
      assert.ok(loot.cards.every((card) => known.has(card)), `${owner} ${id}: ${loot.cards}`);
    }
  }
  assert.notDeepEqual(ids.map((id) => lootOf('akram-1', id)), ids.map((id) => lootOf('amer-1', id)), 'كل لاعب إله كروته');
});

// محتوى الصناديق مش محفوظ بأي مكان، بنحسبه كل مرة. لو تغير هون، كروت اللاعبين بتتغير
const GOLDEN = {
  'akram-1/n1': 'm:silverfish',
  'akram-1/g5': 'm:skeleton m:zoglin',
  'akram-1/e1': 'm:villager m:mooshroom m:ocelot',
  'amer-1/n1': 'm:villager',
  'amer-1/g5': 'm:cave_spider m:witch',
  'amer-1/e1': 'm:skeleton_horse m:vindicator m:sniffer',
  'amer-1/e5001': 'm:armadillo m:wither_skeleton m:drowned',
};
test('محتوى الصناديق القديمة ما تغير', () => {
  const now = Object.fromEntries(Object.keys(GOLDEN).map((key) => [key, lootOf(...key.split('/')).cards.join(' ')]));
  assert.deepEqual(now, GOLDEN);
});

test('isEarned برفض صندوق لسا ما استحقه', () => {
  const at = (level, stars = {}, wins = 0) => ({ level, stars, wins, opened: [], legacy: 0 });
  const full = { 1: 3, 2: 3, 3: 3 };
  const cases = [
    // صندوق الخشب: بعد كل 3 مراحل
    [at(3), 'n1', false], [at(4), 'n1', true], [at(4), 'n2', false],
    // الشولكر: كمان لازم الثلاثة بـ3 قلوب
    [at(4), 'g1', false], [at(4, { ...full, 2: 2 }), 'g1', false], [at(4, full), 'g1', true], [at(3, full), 'g1', false], [at(7, full), 'g2', false],
    // الإندر: بعد كل زعيم
    [at(10), 'e1', false], [at(11), 'e1', true], [at(11), 'e2', false],
    // جائزة التحدي: 3 صناديق لكل فوز
    [at(1001), 'e5001', false], [at(1, {}, 1), 'e5003', true], [at(1, {}, 1), 'e5004', false],
    // أسرار الخريطة
    [at(5), 's1', false], [at(6), 's1', true], [at(14), 's2', false], [at(15), 's2', true],
  ];
  for (const [progress, id, wanted] of cases) assert.equal(isEarned(progress, id), wanted, `${id} عند ${JSON.stringify(progress)}`);
  for (const id of ['n0', 'n-1', 'n01', 'n1.5', 'n1 ', 'x1', 's3', 'n', '', 'n99999']) assert.equal(isEarned(at(1001, full, 9), id), false, `رقم مش سليم: «${id}»`);
});

test('الصناديق اللي بتستنى كلها مستحقة ومش مفتوحة', () => {
  const progress = { level: 101, stars: Object.fromEntries(Array.from({ length: 100 }, (_, i) => [i + 1, 1 + (i % 7 ? 2 : 0)])), wins: 1, legacy: 4, opened: ['n5', 'e1'] };
  const waiting = waitingChests(progress);
  assert.ok(waiting.length > chestsAt(progress.level));
  assert.equal(new Set(waiting).size, waiting.length);
  assert.ok(waiting.every((id) => isEarned(progress, id) && !progress.opened.includes(id)));
});

// ===== دمج التقدم =====
const START = { epoch: 1, level: 1, stars: {}, gems: 100, gift: '', opened: [], legacy: 0, wins: 0, show: '' };
const accountOf = (state) => ({ progress: { ...state }, base: { ...state }, outbox: null });
const play = (account, change) => ({ ...account, progress: { ...account.progress, ...change(account.progress) } });
const winLevel = (n, stars, gems) => (p) => ({ level: Math.max(p.level, n + 1), stars: { ...p.stars, [n]: Math.max(stars, p.stars[n] ?? 0) }, gems: p.gems + gems });

test('settle: القلوب بتضل الأحسن من الجهتين', () => {
  const mine = play(accountOf(START), () => ({ level: 4, stars: { 1: 3, 2: 1, 3: 2 } }));
  const { progress } = settle(mine, null, { ...START, level: 6, stars: { 1: 1, 2: 3, 4: 2, 5: 1 } });
  assert.deepEqual(progress.stars, { 1: 3, 2: 3, 3: 2, 4: 2, 5: 1 });
  assert.equal(progress.level, 6);
});

test('settle: الزمرد بنحسب مرة وحدة', () => {
  const sent = pack(play(accountOf(START), winLevel(1, 3, 20)));
  assert.equal(sent.outbox.gems, 20);
  // وهو بستنى الرد كسب كمان 5
  const later = play(sent, (p) => ({ gems: p.gems + 5 }));
  const done = settle(later, sent.outbox, { ...START, level: 2, stars: { 1: 3 }, gems: 120 });
  assert.equal(done.progress.gems, 125);
  assert.equal(done.outbox, null);
  assert.equal(pack(done).outbox.gems, 5, 'اللي وصل ما بنبعت مرة ثانية');
});

test('settle: رد قديم من قبل البداية الجديدة ما بغيّر إشي', () => {
  const account = accountOf({ ...START, epoch: 2, gems: 70 });
  assert.equal(settle(account, null, { ...START, epoch: 1, gems: 900 }), account);
});

// جهازين لنفس اللاعب ونت بقطع: الطلب بضيع، أو الرد بضيع بعد ما السيرفر حفظ
test('جهازين ونت بقطع: ولا قلب بضيع، ولا زمردة بتنحسب مرتين', () => {
  let seed = 7;
  const roll = (n) => (seed = (seed * 16807) % 2147483647) % n;
  for (let game = 0; game < 200; game++) {
    let server = { ...START };
    const ops = new Set();
    const best = {};
    let earned = START.gems;
    const phones = [accountOf(START), accountOf(START)];

    // زي السيرفر: بدمج الأحسن، وكل عملية زمرد مرة وحدة
    const save = ({ level, stars, op, gems }) => {
      const merged = { ...server.stars };
      for (const [n, count] of Object.entries(stars)) merged[n] = Math.max(count, merged[n] ?? 0);
      const fresh = op && !ops.has(op);
      if (fresh) ops.add(op);
      server = { ...server, level: Math.max(server.level, level), stars: merged, gems: server.gems + (fresh ? gems : 0) };
      return server;
    };
    const sync = (i, luck, during = () => {}) => {
      phones[i] = pack(phones[i]);
      const { outbox } = phones[i];
      const body = syncBody('akram', phones[i]);
      if (luck === 'lost') return;
      const answer = save(body);
      if (luck === 'no answer') return;
      during();
      const before = phones[i].progress.stars;
      phones[i] = settle(phones[i], outbox, answer);
      for (const [n, count] of Object.entries(before)) assert.ok(phones[i].progress.stars[n] >= count, `ضاع قلب بمرحلة ${n}`);
    };
    const win = (i) => {
      const [n, stars, gems] = [1 + roll(30), 1 + roll(3), 5 + roll(20)];
      best[n] = Math.max(stars, best[n] ?? 0);
      earned += gems;
      phones[i] = play(phones[i], winLevel(n, stars, gems));
    };

    for (let turn = 0; turn < 25; turn++) {
      const i = roll(2);
      win(i);
      sync(i, ['ok', 'lost', 'no answer', 'ok'][roll(4)], () => roll(3) || win(i));
    }
    // رجع النت: كل جهاز ببعت اللي عنده
    for (let k = 0; k < 6; k++) sync(k % 2, 'ok');
    for (const state of [server, phones[0].progress, phones[1].progress]) {
      assert.deepEqual(state.stars, best, `لعبة ${game}: القلوب`);
      assert.equal(state.gems, earned, `لعبة ${game}: الزمرد`);
    }
  }
});
