import { all, move, rotX, rotY, rotZ, size } from '../shared/gl';
import { MID } from './axeModel';
import { LEVEL } from './seaShaders';

const { sin, cos, min, max, PI, atan2, hypot } = Math;
const ease = (k) => { const n = min(1, max(0, k)); return n * n * (3 - 2 * n); };

// الدلافين بتلف حوالين الفأس، دلفين وابنه وراه. كل الطريق مي (مفحوصة على المشهد)
const LAP = 30; // ثواني اللفة
const TURN = (2 * PI) / LAP;
const ROAD = { z: 132, wide: 30, long: 50 };
const DEEP = -2.6;
const LEAP = { from: -0.27, size: 0.28, high: 8 }; // النطة وهي قدام، بين الأزرار وأحمد
const DIVES = 12; // كم مرة بتطلع تتنفس باللفة
const PAIR = [{ late: 0, unit: 0.25 }, { late: 0.24, unit: 0.17 }];
export const LEAP_TIME = LEAP.size / TURN;

// الأكسولوتل: شقلبة قدام، والدلافين ورا الفأس
export const FLIP_TIME = 1.25;
const FLIPS = [0.36, 0.7]; // بأي جزء من اللفة
const FLIP = { from: [190, 184], to: [181, 185], high: 7, deep: -2.2, unit: 0.165 };

// متى أول حركة، عشان نبلش اللفة من المكان الصح
export const startFor = (who, wait) => (who === 'axolotl' ? FLIPS[0] * LAP : 0) - wait;

const lapOf = (t) => (((t / LAP) % 1) + 1) % 1;
const swim = (t, scale) => {
  const turned = lapOf(t) * 2 * PI; // من لحظة ما بتبلش النطة
  const angle = LEAP.from + turned;
  const k = turned / LEAP.size;
  const rest = (turned - LEAP.size) / (2 * PI - LEAP.size);
  const y = k < 1 ? DEEP * scale + LEAP.high * (0.55 + 0.45 * scale) * 4 * k * (1 - k) : scale * (DEEP + 2.5 * sin(rest * PI * DIVES) ** 2);
  return [MID[0] + ROAD.wide * sin(angle), LEVEL + y, ROAD.z + ROAD.long * cos(angle)];
};

function dolphin(t, { late, unit }, draw) {
  const time = t - late / TURN;
  const scale = unit / PAIR[0].unit;
  const at = swim(time, scale);
  const [a, b] = [swim(time - 0.03, scale), swim(time + 0.03, scale)];
  const [dx, dy, dz] = [0, 1, 2].map((n) => b[n] - a[n]);
  const leaping = lapOf(time) * LAP < LEAP_TIME;
  const pitch = atan2(dy, hypot(dx, dz)) * (leaping ? 0.9 : 0.7);
  const m = all(move(...at), rotY(atan2(dx, dz)), rotX(-pitch), size(unit, unit, unit));
  draw('dolphin', m);
  draw('fluke', all(m, move(0, 0, -12), rotX(sin(time * 6.5) * 0.32)));
  for (const [part, way] of [['flipL', 1], ['flipR', -1]]) draw(part, all(m, move(way * 4, -3, 5), rotZ(way * (-0.55 - sin(time * 8) * 0.2))));
  return { at, wet: at[1] < LEVEL + DEEP * scale * 0.45, big: leaping ? scale : 0 };
}

function axolotl(age, draw) {
  const k = age / FLIP_TIME;
  const u = FLIP.unit;
  const at = [FLIP.from[0] + (FLIP.to[0] - FLIP.from[0]) * k, LEVEL + FLIP.deep + FLIP.high * 4 * k * (1 - k), FLIP.from[1] + (FLIP.to[1] - FLIP.from[1]) * k];
  const wag = sin(age * 22);
  const m = all(move(...at), rotY(-1.2), rotX(-(0.9 - 1.8 * k + ease((k - 0.16) / 0.68) * PI * 2)), size(u, u, u));
  draw('axolotl', m);
  const head = all(m, move(0, 0.5, 11), rotY(wag * 0.07));
  draw('axoHead', head);
  for (const [part, way] of [['gillL', 1], ['gillR', -1]]) draw(part, all(head, move(way * 6.4, 0, -2), rotY(way * (0.5 + wag * 0.16))));
  draw('axoTail', all(m, move(0, 0.4, -9), rotY(wag * 0.4)));
  for (const way of [1, -1]) for (const z of [5, -5]) draw('leg', all(m, move(way * 3.3, -1.5, z), rotZ(way * 0.8), rotX(wag * 0.05 * z)));
  return { at, wet: at[1] < LEVEL - 0.9, big: 0.8 };
}

// كل اللي بالمي هاللحظة: { at, wet, big }، وbig قوة الرذاذ
export function drawSwimmers(t, draw) {
  const out = PAIR.map((one) => dolphin(t, one, draw));
  const age = FLIPS.map((at) => (lapOf(t) - at) * LAP).find((n) => n >= 0 && n < FLIP_TIME);
  out.push(age === undefined ? { at: [0, 0, 0], wet: true, big: 0, hidden: true } : axolotl(age, draw));
  return out;
}
// مين بلّش ينط بين اللحظتين
export function leaperIn(before, t) {
  const passed = (at) => lapOf(before - at * LAP) > lapOf(t - at * LAP);
  return passed(0) ? 'dolphin' : FLIPS.some(passed) ? 'axolotl' : null;
}

const DROPS = Array.from({ length: 18 }, (_, i) => ({ turn: i * 2.4, out: 0.5 + ((i * 7) % 10) * 0.16, up: 6 + ((i * 5) % 9) * 0.8, big: 0.18 + ((i * 3) % 4) * 0.06 }));
export const WET = 1.1;
export function drawSplash(age, { x, z, power }, draw) {
  DROPS.forEach(({ turn, out, up, big }, i) => {
    const y = (up * age - 11 * age * age) * power;
    if (y < 0) return;
    const s = big * (1 - (age / WET) * 0.6);
    const far = out * (0.4 + age * 1.6) * power;
    draw(i % 3 ? 'drop' : 'foam', all(move(x + cos(turn) * far, LEVEL + y, z + sin(turn) * far), rotZ(turn + age * 6), rotY(turn), size(s, s, s)));
  });
}
