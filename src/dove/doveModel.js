import { ball, pack, palette, voxels } from '../shared/voxels';

// مجسم الحمامة: مكعبات صغيرة، بنسب وألوان حمامة حقيقية. الوجه z+، والمقاس بالمكعب
const C = palette({
  back: '#93a1b6', side: '#a9b5c6', belly: '#bcc6d4', chest: '#76829c', slate: '#56647e', dusk: '#48546d', bar: '#2e3544', tip: '#4a5367', rump: '#e9eef4',
  green: '#3f9c80', teal: '#3a8593', violet: '#80609f', plum: '#6e5788', beak: '#353842', cere: '#eef1f4', iris: '#f0702a', pupil: '#14161c', lid: '#67758f', leg: '#d8586a', claw: '#4b3138', wheat: '#e6b95c', corn: '#f3d384', husk: '#c98f3c', shade: '#000000',
});

// الجسم: صدر مليان وبيرفع لورا
function body(x, y, z) {
  const long = z > 3 ? (z - 3) / 11 : (z - 3) / 19;
  if (Math.abs(long) >= 1) return null;
  const fat = Math.sqrt(1 - long * long);
  if ((x / (8.3 * fat)) ** 2 + ((y + 0.6 * (1 - fat)) / (7.8 * fat)) ** 2 > 1) return null;
  if (z < -8 && y > 0) return C.rump;
  if (z > 7 + y * 0.35 - (x * x) * 0.03 && y > -4) return y > 1 ? C.plum : C.chest;
  return y > 3 ? C.back : y > -3 ? C.side : C.belly;
}
// الذيل: ريش عريض وآخره خط غامق
const tail = (x, y, z) => (Math.abs(x) <= 4 - z * 0.16 && y >= -1 && y <= (z > -6 ? 1 : 0) ? (z < -14 ? C.tip : z < -11 ? C.bar : (x + 20) % 3 === 0 ? C.side : C.back) : null);
const head = (x, y, z) => {
  const eye = (Math.abs(x) === 4 || Math.abs(x) === 5) && Math.abs(y - 1) <= 1 && Math.abs(z - 1) <= 1;
  if (eye && Math.abs(x) === 4) return y === 1 && z === 1 ? C.pupil : C.iris;
  if (eye) return null;
  if (Math.abs(x) <= 1 && y === 0 && z >= 5 && z <= 6) return C.cere;
  if (Math.abs(x) <= 1 - (z > 7 ? 1 : 0) && y === -1 && z >= 4 && z <= 9) return C.beak;
  if (x === 0 && y === -2 && (z === 9 || z <= 6) && z >= 4) return C.beak;
  return ball(4.4, 4.5, 5.2)(x, y, z) ? (y < -2 ? C.dusk : C.slate) : null;
};
const lid = (x, y, z) => (Math.abs(x) === 5 && Math.abs(y - 1) <= 1 && Math.abs(z - 1) <= 1 ? C.lid : null);
// الجناح المسكّر: خطين سود وطرف غامق، زي حمام الساحات
const shut = (side) => (x, y, z) => {
  const long = z > -2 ? (z + 2) / 9 : (z + 2) / 20;
  if (Math.abs(long) >= 1) return null;
  const fat = Math.sqrt(1 - long * long);
  const out = x * side;
  if (out < -1 || out > 1.9 * fat || Math.abs(y - long * 1.5) > 6.2 * fat ** 1.3) return null;
  const slant = z - y * 0.45;
  if (z < -15) return C.tip;
  return (slant < -5 && slant > -7.6) || (slant < -10 && slant > -12.6) ? C.bar : y > 3 ? C.back : C.side;
};
// الجناح المفرود، قطعتين بينحنوا عند الكوع
const arm = (side) => (x, y, z) => {
  const out = x * side;
  if (out < 0 || out > 12 || z > 3 || z < -11 || y < 0 || y > (z > -1 ? 1 : 0)) return null;
  return (z < -7 && z > -10) || (z < -3 && z > -6) ? C.bar : out < 3 ? C.back : C.side;
};
const hand = (side) => (x, y, z) => {
  const out = x * side;
  if (out < 0 || out > 17 || y !== 0) return null;
  const lead = 3 - out * 0.22;
  const trail = -11 + Math.max(0, out - 3) * 0.42;
  const slot = out > 10 && (Math.round(z) + 30) % 3 === 0; // فتحات بين ريش الطرف
  if (z > lead || z < trail || slot) return null;
  return out > 11 || z < trail + 2 ? C.tip : C.side;
};
const foot = (x, y, z) => {
  if (y !== 0) return null;
  const toe = (x === 0 && z >= -3 && z <= 5) || (Math.abs(x) === Math.round(z * 0.6) && z >= 0 && z <= 4);
  return toe ? (z === 5 || z === -3 || (z === 4 && x) ? C.claw : C.leg) : null;
};
// رجل ماسكة بحافة البلوك: الأصابع لقدام، والمخالب نازلة على وجهه
const grip = (x, y, z) => {
  if (y === 0 && z >= -2 && z <= 4 && (x === 0 || (z >= 0 && Math.abs(x) === Math.min(2, Math.round(z * 0.7))))) return C.leg;
  if (z !== 4 || y > 0 || y < -3 || (x !== 0 && Math.abs(x) !== 2)) return null;
  return y < (x ? -1 : -2) ? C.claw : C.leg;
};
// حلقات الرقبة من الصدر للراس، واللمعة الخضرا والبنفسجي فيهم
export const RINGS = 9;
const ring = (i) => (x, y, z) => {
  if (!ball(6, 2.1, 6)(x, y, z)) return null;
  const at = i / (RINGS - 1);
  const shine = (x * 3 + z * 5 + i * 2 + 60) % 4;
  if (at < 0.25) return shine ? C.plum : C.chest;
  if (at < 0.5) return shine > 1 ? C.violet : shine ? C.plum : C.teal;
  if (at < 0.8) return shine > 1 ? C.green : C.teal;
  return shine ? C.slate : C.teal;
};
const disc = () => {
  const out = [];
  for (let i = 0; i < 24; i++) for (const k of [null, i, i + 1]) out.push(...(k === null ? [0, 0, 0] : [Math.cos((k / 12) * Math.PI), 0, -Math.sin((k / 12) * Math.PI)]), 0, 1, 0, ...C.shade);
  return out;
};

let built; // بينبنى مرة وحدة
export function buildDove() {
  built ??= build();
  return built;
}
function build() {
  const wide = [-20, 20];
  const parts = {
    shade: disc(), body: voxels([-9, 9], [-9, 9], [-16, 14], body), tail: voxels([-8, 8], [-1, 1], [-17, 0], tail),
    head: voxels([-5, 5], [-5, 5], [-6, 9], head), lid: voxels([-5, 5], [-1, 3], [-1, 3], lid),
    seed0: voxels([0, 0], [0, 0], [0, 0], () => C.wheat), seed1: voxels([0, 0], [0, 0], [0, 0], () => C.corn), seed2: voxels([0, 0], [0, 0], [0, 0], () => C.husk),
    thigh: voxels([-3, 3], [-4, 2], [-3, 3], (x, y, z) => (ball(3, 4.4, 3.2)(x, y, z) ? C.belly : null)),
    shin: voxels([0, 0], [0, 0], [0, 0], () => C.leg), foot: voxels([-3, 3], [0, 0], [-3, 5], foot), grip: voxels([-2, 2], [-3, 0], [-2, 4], grip),
  };
  for (const [name, side] of [['L', 1], ['R', -1]]) {
    parts[`shut${name}`] = voxels([-3, 3], [-8, 8], [-22, 8], shut(side));
    parts[`arm${name}`] = voxels(wide, [0, 1], [-12, 4], arm(side));
    parts[`hand${name}`] = voxels(wide, [0, 0], [-12, 4], hand(side));
  }
  for (let i = 0; i < RINGS; i++) parts[`ring${i}`] = voxels([-6, 6], [-2, 2], [-6, 6], ring(i));
  return pack(parts);
}
