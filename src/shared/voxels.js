// مجسمات من مكعبات صغيرة، للحمامة وحيوانات البحر
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
export const palette = (colors) => Object.fromEntries(Object.entries(colors).map(([name, hex]) => [name, rgb(hex)]));

const FACES = [
  [[1, 0, 0], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]]], [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]]],
  [[0, 1, 0], [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]]], [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]]],
  [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]], [[0, 0, -1], [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]]],
];

// pick(x, y, z) بترجع اللون، أو null إذا فاضي
export function voxels([x0, x1], [y0, y1], [z0, z1], pick) {
  const cells = new Map();
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) {
    const color = pick(x, y, z);
    if (color) cells.set(`${x},${y},${z}`, [x, y, z, color]);
  }
  const has = (x, y, z) => cells.has(`${x},${y},${z}`);
  const out = [];
  for (const [x, y, z, color] of cells.values()) {
    const grain = ((((x * 7 + y * 13 + z * 5) % 7) + 7) % 7 - 3) * 0.008;
    for (const [n, corners] of FACES) {
      if (has(x + n[0], y + n[1], z + n[2])) continue;
      // الزوايا اللي جنبها مكعبات أغمق شوي
      const near = FACES.filter(([e]) => !(e[0] * n[0] + e[1] * n[1] + e[2] * n[2]) && has(x + n[0] + e[0], y + n[1] + e[1], z + n[2] + e[2])).length;
      const c = color.map((v) => Math.max(0, v * (1 - near * 0.045) + grain));
      for (const k of [0, 1, 2, 0, 2, 3]) out.push(x + corners[k][0] - 0.5, y + corners[k][1] - 0.5, z + corners[k][2] - 0.5, ...n, ...c);
    }
  }
  return out;
}
// صناديق بأي حجم ولون واحد: [x, y, z, عرض, طول, عمق]
export const boxes = (list, color) => list.flatMap(([x, y, z, w, h, d]) => FACES.flatMap(([n, corners]) => [0, 1, 2, 0, 2, 3].flatMap((k) => [x + corners[k][0] * w, y + corners[k][1] * h, z + corners[k][2] * d, ...n, ...color])));
export const ball = (rx, ry, rz) => (x, y, z) => (x / rx) ** 2 + (y / ry) ** 2 + (z / rz) ** 2 <= 1;

// كل القطع بلستة وحدة للكرت، ووين كل قطعة فيها
export function pack(parts) {
  const data = [];
  const at = {};
  for (const [name, list] of Object.entries(parts)) {
    at[name] = [data.length / 9, list.length / 9];
    for (const n of list) data.push(n);
  }
  return [new Float32Array(data), at];
}
