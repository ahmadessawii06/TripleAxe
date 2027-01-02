// الموبات اللي بيركبها اللاعب بالدخلات: نفس مقاسات مجسّمات ماينكرافت ونفس صورها (public/images/hero/mobs.png)
// كل صندوق: [x, y, z, عرض, طول, عمق, u, v] زي ملفات اللعبة، يعني y لتحت والوجه لـ z-
const HOME = { dragon: [0, 0], eyes: [0, 256], shulker: [256, 0], ghast: [256, 64], strider: [320, 0] };
const SHEET = 512;

// turn: [زاوية x, y, z] حوالين أصل القطعة، وبعدها at: مكانها
export const cube = (skin, k, [x, y, z, w, h, d, u, v], { turn, at = [0, 0, 0], mirror } = {}) => (box, out) => {
  const from = out.length;
  const [left, top] = HOME[skin];
  const flip = mirror ? { right: 'left', left: 'right' } : {};
  // مية بالمية صندوق سكن اللعبة، بس الورقة هون أكبر بـ4
  box(out, [x * k, (-y - h) * k, (-z - d) * k], [w * k, h * k, d * k], 0, (name) => {
    const [a, b, fw, fh] = { right: [0, d, d, h], front: [d, d, w, h], left: [d + w, d, d, h], back: [2 * d + w, d, w, h], top: [d, 0, w, d], bottom: [d + w, 0, w, d] }[flip[name] ?? name];
    const s = 128 / SHEET;
    return [(left + u + a + (mirror ? fw : 0)) * s, (top + v + b) * s, (mirror ? -fw : fw) * s, fh * s];
  });
  if (!turn && !at.some(Boolean)) return;
  const [rx = 0, ry = 0, rz = 0] = turn ?? [];
  const spin = (i) => {
    let [a, b, c] = [out[i], out[i + 1], out[i + 2]];
    [b, c] = [b * Math.cos(rx) - c * Math.sin(rx), b * Math.sin(rx) + c * Math.cos(rx)];
    [a, c] = [a * Math.cos(ry) + c * Math.sin(ry), c * Math.cos(ry) - a * Math.sin(ry)];
    [a, b] = [a * Math.cos(rz) - b * Math.sin(rz), a * Math.sin(rz) + b * Math.cos(rz)];
    [out[i], out[i + 1], out[i + 2]] = [a, b, c];
  };
  for (let i = from; i < out.length; i += 8) {
    spin(i);
    spin(i + 5);
    for (let n = 0; n < 3; n++) out[i + n] += at[n] * k;
  }
};

const S = 0.9; // الشولكر
const D = 0.3; // التنين
const R = 0.8; // السترايدر
const G = 1.05; // الغاست
const spine = [[-5, -5, -5, 10, 10, 10, 192, 104], [-1, -9, -3, 2, 4, 6, 48, 0]];
const dragon = (list, more) => list.map((b) => cube('dragon', D, b, more));
// رجل التنين: فخذ وساق وقدم، مطويات تحته وهو طاير
const leg = (side, [px, py, pz], [thigh, shin, foot], [a, b, c], [low, end]) => {
  const at = (turn, [y, z]) => [0, y * Math.cos(turn) - z * Math.sin(turn), y * Math.sin(turn) + z * Math.cos(turn)];
  const add = (p, q) => p.map((n, i) => n + q[i]);
  const hip = [px * side, py, pz];
  const knee = add(hip, at(a, low));
  const ankle = add(knee, at(a + b, end));
  return [cube('dragon', D, thigh, { turn: [a], at: hip }), cube('dragon', D, shin, { turn: [a + b], at: knee }), cube('dragon', D, foot, { turn: [a + b + c], at: ankle })];
};
const LENS = [8, 9, 11, 9, 10, 8, 12, 9, 10]; // أطوال مجسّات الغاست

export const MOBS = {
  shulker: { long: 16, mob: true, parts: [
    ['body', [0, 0, 0], [cube('shulker', S, [-8, -8, -8, 16, 8, 16, 0, 28])]],
    ['peek', [0, 12 * S, 0], [cube('shulker', S, [-3, 0, -3, 6, 6, 6, 0, 52])]],
    ['lid', [0, 0, 0], [cube('shulker', S, [-8, -16, -8, 16, 12, 16, 0, 0])]],
  ] },
  dragon: { long: 40, mob: true, wing: 56 * D, parts: [
    ['body', [0, 14, 0], [
      ...dragon([[-12, -12, -32, 24, 24, 64, 0, 0], [-1, -18, -26, 2, 6, 12, 220, 53], [-1, -18, -6, 2, 6, 12, 220, 53], [-1, -18, 14, 2, 6, 12, 220, 53]]),
      ...[1, -1].flatMap((side) => [
        ...leg(side, [12, -8, 20], [[-4, -4, -4, 8, 24, 8, 112, 104], [-3, -1, -3, 6, 24, 6, 226, 138], [-4, 0, -12, 8, 4, 16, 144, 104]], [1.1, -0.6, 0.5], [[-20, 1], [-23, 0]]),
        ...leg(side, [13, -4, -20], [[-8, -4, -8, 16, 32, 16, 0, 0], [-6, -2, 0, 12, 32, 12, 196, 0], [-9, 0, -20, 18, 6, 24, 112, 0]], [1.15, 0.35, 0.5], [[-28, 4], [-28, -6]]),
      ]),
    ]],
    ...[0, 1, 2, 3].map((i) => ['neck', [0, 14.6 + i * 0.75, 10.6 + i * 2.8], dragon(spine), i]),
    ['head', [0, 18, 21.5], dragon([[-6, -1, -24, 12, 5, 16, 176, 44], [-8, -8, -10, 16, 16, 16, 112, 30], [-5, -12, -4, 2, 4, 6, 0, 0], [3, -12, -4, 2, 4, 6, 0, 0], [-5, -3, -22, 2, 2, 4, 112, 0], [3, -3, -22, 2, 2, 4, 112, 0]])],
    ['jaw', [0, 18 - 4 * D, 21.5 + 8 * D], dragon([[-6, 0, -16, 12, 4, 16, 176, 65]])],
    ['eyes', [0, 18, 21.5], [cube('eyes', D, [-8.1, -8.1, -10.1, 16.2, 16.2, 16.2, 112, 30])]],
    ...[0, 1, 2, 3, 4, 5, 6].map((i) => ['tail', [0, 14.4, -10.8 - i * 2.8], dragon(spine), i * 0.6]),
    ...[1, -1].flatMap((side) => [
      ['wing', [3.4 * side, 16, 6], dragon([[0, -4, -4, 56, 8, 8, 112, 88], [0, 0, 2, 56, 0.4, 56, -56, 88]], { mirror: true }), side],
      ['tip', [3.4 * side, 16, 6], dragon([[0, -2, -2, 56, 4, 4, 112, 136], [0, 0, 2, 56, 0.4, 56, -56, 144]], { mirror: true }), side],
    ]),
  ] },
  strider: { long: 18, mob: true, parts: [
    ...[1, -1].map((side) => ['leg', [4 * side * R, 16 * R, 0], [cube('strider', R, [-2, 0, -2, 4, 16, 4, 0, side > 0 ? 55 : 32])], side]),
    ['body', [0, 0, 0], [
      cube('strider', R, [-8, -14, -8, 16, 14, 16, 0, 0], { at: [0, 15, 0] }),
      ...[1, -1].flatMap((side) => [[-4, 65, 1.22], [1, 49, 1.13], [5, 33, 0.87]].map(([y, v, a]) => cube('strider', R, [side > 0 ? 0 : -12, 0, -8, 12, 0.2, 16, 16, v], { turn: [0, 0, -a * side + 0.5 * side], at: [8 * side, 21 - y, 0], mirror: side > 0 }))),
    ]],
  ] },
  ghast: { long: 18, mob: true, parts: [
    ['body', [0, 0, 0], [cube('ghast', G, [-8, -8, -8, 16, 16, 16, 0, 0], { at: [0, 18, 0] })]],
    ...LENS.map((long, i) => ['tentacle', [((i % 3) - 1 + (Math.floor(i / 3) % 2 ? 0.25 : -0.25)) * 5 * G, 10.5 * G, (Math.floor(i / 3) - 1) * 5 * G], [cube('ghast', G, [-1, 0, -1, 2, long, 2, 0, 0])], i]),
  ] },
};
