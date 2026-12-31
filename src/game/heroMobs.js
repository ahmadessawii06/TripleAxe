// الموبات اللي بيركبها اللاعب بالدخلات: نفس مقاسات مجسّمات ماينكرافت ونفس صورها (public/game/mobs.png)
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
