import { ease } from './doveEngine';

const DEG = Math.PI / 180;
// بين نقطتين بالوقت
const go = (t, from, to) => ease((t - from) / (to - from));
const at = (t, from, to) => t >= from && t < to;
// كووو-رووو: نفختين ورا بعض
const cooing = (t, from, long) => {
  const k = (t - from) / long;
  return k <= 0 || k >= 1 ? 0 : Math.min(1, Math.sin(k * Math.PI) ** 0.6 * (0.82 + 0.18 * Math.cos(k * Math.PI * 6)));
};
const winks = (t, list) => Number(list.some((when) => at(t, when, when + 0.11)));
// خطوة بخطوة: المشي بسرعة ثابتة، مع بداية ونهاية ناعمة
const stroll = (t, from, to) => {
  const k = Math.min(1, Math.max(0, (t - from) / (to - from)));
  const soft = 0.14;
  const full = 1 - soft;
  if (k < soft) return (k * k) / (2 * soft * full);
  if (k > full) return 1 - (1 - k) ** 2 / (2 * soft * full);
  return (k - soft / 2) / full;
};
const heads = (t, list) => list.findLast(([when]) => t >= when)?.slice(1) ?? [0, 0, 0];

// نقرة: نزلة سريعة ورجعة أبطأ. بين النقرات الراس بضل واطي. rounds = [[وقت كل نقرة], ...]
const pecking = (t, rounds) => {
  let low = 0;
  for (const list of rounds) {
    const [first, last] = [list[0], list.at(-1)];
    low = Math.max(low, 0.5 * (go(t, first - 0.16, first) - go(t, last, last + 0.24)));
    for (const when of list) low = Math.max(low, t < when ? go(t, when - 0.12, when) : 1 - go(t, when + 0.03, when + 0.2));
  }
  return low;
};

// ===== الافتتاحية =====
// بتنزل مع الصوت عند 0.58، وبتهدل عند 0.64 و3.98. الأوقات من لحظة ما بتبلش تطير
export const SPLASH_AT = 4.5; // وين هاي اللحظة من شاشة الشعار
export const LANDED = 0.58;
export const COO = 3.3; // وين ببلش الهديل بملف الصوت (boot/dove.mp3)، وقبله سكوت
const SIDE = 76 * DEG;
const PECK = 22.5; // بُعد المنقار عنها وهي بتنقر
const [NEAR_X, NEAR_Z] = [Math.sin(SIDE) * PECK, Math.cos(SIDE) * PECK];
const landing = (t) => ({
  fly: 1 - go(t, LANDED - 0.02, LANDED + 0.16),
  brake: go(t, 0.18, 0.46) - go(t, LANDED, LANDED + 0.16),
  up: t < LANDED ? 1 + (LANDED - t) * 3 : 0,
  coo: cooing(t, 0.64, 0.72) + cooing(t, 4.0, 0.6),
});
// كمشة: [بعدها عن مكان النقر]، واللي بالأول بتنأكل مع النقرات
const SPREAD = [[0, 0], [1.6, 0.8], [-1.2, -0.6], [4.5, -2], [-4, 2.4], [3, 3.4], [6.5, 1.5]];
const handful = (x, lands, pecks) => SPREAD.map(([dx, dz], i) => [x + dx, NEAR_Z + dz, SPLASH_AT + lands + i * 0.035, SPLASH_AT + (pecks[i] ?? 99)]);

// جوعانة: بتطلب أكل، فعامر بيرميلها حبوب، وبعده أكرم. وبالآخر بترجع للنص وبتطلّع علينا وبتهدل
const WAGE_PECKS = [[2.92, 3.18, 3.42], [5.66, 5.94, 6.2]];
const [EAST, WEST] = [10, -8]; // وين بتوقف تاكل
export const wage = (time) => {
  const t = time - SPLASH_AT;
  const right = go(t, 2.06, 2.36) - go(t, 3.58, 3.86) + go(t, 7.5, 7.82) - go(t, 8.26, 8.52);
  const left = go(t, 4.84, 5.12) - go(t, 7.5, 7.82);
  const [look, nod, tilt] = heads(t, [[0, 0, 0, 0], [0.72, 0, -0.4, 0.12], [1.3, 0.55, -0.45, 0], [1.72, 0.7, 0.1, 0], [2.1, 0, 0, 0], [3.66, 0.3, 0, 0], [3.95, 0, -0.35, -0.14], [4.3, -0.55, -0.45, 0], [4.66, -0.7, 0.1, 0], [4.95, 0, 0, 0], [6.45, 0.5, -0.5, 0], [7.4, 0, 0, 0], [9.9, 0, -0.1, 0.16], [11.1, 0, -0.1, -0.12], [12, 0, -0.08, 0]]);
  return {
    ...landing(t),
    x: EAST * stroll(t, 2.28, 2.86) + (WEST - EAST) * stroll(t, 5.02, 5.6) - WEST * stroll(t, 7.72, 8.28),
    coo: landing(t).coo + cooing(t, 8.72, 0.72),
    yaw: (right - left) * SIDE - 42 * DEG * (1 - go(t, 0.15, LANDED)),
    ruffle: at(t, 0.76, 0.98) ? 0.6 : 0,
    peck: pecking(t, WAGE_PECKS),
    look, nod, tilt, blink: winks(t, [1.2, 3.7, 4.75, 7, 8.5, 10.1, 11.3]),
  };
};
// الافتتاحية القصيرة: بتنزل وبتهدل بس
export const QUICK_AT = 2.72;
export const hello = (time) => {
  const t = time - QUICK_AT;
  return { ...landing(t), yaw: -42 * DEG * (1 - go(t, 0.15, LANDED)), blink: winks(t, [1.1]) };
};
// مين برمي ومتى. الحبوب بتطير من إيده برا لوحة الحمامة (boot/DoveTale.jsx)
const FLIGHT = 0.45;
export const TOSSES = [
  { who: 'amer', at: 1.6, long: FLIGHT, seeds: handful(EAST + NEAR_X, 1.6 + FLIGHT, WAGE_PECKS[0]) },
  { who: 'akram', at: 4.5, long: FLIGHT, seeds: handful(WEST - NEAR_X, 4.5 + FLIGHT, WAGE_PECKS[1]) },
];
wage.seeds = TOSSES.flatMap(({ seeds }) => seeds);

// ===== عالفأس بالصفحة الرئيسية =====
// way: 1 عالشفرة الشمال، و-1 عاليمين. وجهها دايماً لعند نص الفأس شوي
const FACE = 0.5;
const on = (way, script) => Object.assign(script, { block: -way });
// بتوقف، بتطلّع حواليها، بتنفش ريشها وبتقعد عالبلوك، وقبل ما تروح بتقوم
export const STAY = 24; // ثواني
const [DOWN, RISE] = [3.4, 20.2];
const LOOKS = [[0, 0, 0, 0], [0.9, -0.7, 0, 0.1], [1.9, 0.5, 0.15, 0], [2.7, 0.1, 0.5, 0], [3.5, 0, 0, 0], [5.6, -0.6, 0, 0.12], [7.4, 0, 0.1, 0], [9.6, 0.55, 0, -0.14], [11.2, 0.1, 0.12, 0], [14.6, -0.45, -0.1, 0.1], [16.4, 0, 0, 0], [18.9, 0.6, 0, 0], [20.1, 0, 0, 0], [21.6, -0.7, 0.1, 0], [22.8, 0.2, -0.1, 0]];
export const perching = (way) => on(way, (t) => {
  const [look, nod, tilt] = heads(t, LOOKS);
  return {
    yaw: way * FACE, look, nod, tilt,
    sit: Number(at(t, DOWN, RISE)),
    ruffle: at(t, DOWN + 0.35, DOWN + 0.85) || at(t, RISE + 0.7, RISE + 1.15) ? 1 : 0,
    blink: at(t, 12.2, 14.3) ? 1 : winks(t, [1.15, 2.8, 5.7, 7.5, 9.7, 11.3, 15.2, 17, 19, 21.7]), // غفوة صغيرة بالنص
  };
});
export const resting = (way) => on(way, () => ({ yaw: way * FACE, sit: 1 }));
export const arriving = (way, long) => on(way, (t) => ({ yaw: way * (FACE + 34 * DEG * (1 - go(t, long - 0.5, long))), fly: 1 - go(t, long - 0.06, long + 0.12), brake: go(t, long - 0.5, long - 0.15) - go(t, long, long + 0.2), up: t < long ? 2 : 0 }));
export const leaving = (way) => on(way, (t) => ({ yaw: way * (FACE + 38 * DEG * go(t, 0, 0.3)), fly: go(t, 0, 0.12), up: 2 }));
export const calling = (way) => on(way, (t) => ({ yaw: way * FACE, coo: cooing(t, 0.02, 0.9), blink: winks(t, [1.1]) }));
