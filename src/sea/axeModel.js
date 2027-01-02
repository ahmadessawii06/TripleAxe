// الفأس والجزيرة، بنفس مقاسات المشهد اللي انرسمت منه صورة الصفحة (images/home)
export const MID = [190, 26, 118]; // كعب العصاية
const HEAD = 23; // نص الراس، بالمكعبات من الكعب

// سماكة كل مكعب من الفأس: «عمود,سطر» ← نص السماكة
function cells() {
  const out = new Map();
  const put = (i, j, thick) => out.set(`${i},${j}`, [i, j, thick]);
  const pair = (u, j, thick) => { put(u, j, thick); put(-u - 1, j, thick); };
  for (let j = 0; j < 23; j++) pair(0, j, j >= 8 && j <= 14 ? 3 : 2);
  // الشفرتين عالجوانب: كل ما قربت من الحد بترق
  for (let u = 2; u < 15; u++) {
    const k = (u - 2) / 12;
    for (let w = -15; w < 12; w++) {
      const edge = 14.6 - (w + 1.6) ** 2 / 34 - u;
      if (w < -(2.6 + 11.5 * k ** 2) || w > 2.6 + 6.6 * k ** 2.1 || edge < 0) continue;
      pair(u, HEAD + w, edge < 1 ? 1 : edge < 3 ? 2 : u > 5 ? 3 : 4);
    }
  }
  // والثالثة لفوق
  for (let u = 3; u < 17; u++) {
    const half = u < 10 ? 1.7 + 1.9 * Math.sin(Math.min(1, (u - 3) / 7) * (Math.PI / 2)) : 3.6 * (1 - ((u - 10) / 6.6) ** 1.25);
    for (let w = 0; w <= Math.min(4, half); w++) pair(w, HEAD + u, half - w < 1 || u >= 15 ? 1 : half - w < 2 ? 2 : 3);
  }
  for (let i = -3; i < 3; i++) for (let j = -3; j < 4; j++) if (Math.abs(i + 0.5) + Math.abs(j) < 4.6) put(i, HEAD + j, 5);
  for (const [i, j] of [[-2, -1], [1, -1], [-1, 2], [0, 2]]) put(i, HEAD + j, 6);
  return out;
}

// مكعب: 12 مثلث
function box(out, [x0, x1], [y0, y1], [z0, z1]) {
  const p = (n) => [n & 1 ? x1 : x0, n & 2 ? y1 : y0, n & 4 ? z1 : z0];
  for (const [a, b, c, d] of [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]]) for (const n of [a, b, c, a, c, d]) out.push(...p(n));
}

// الجزيرة: [x, من z, لـ z]
const ISLAND = [[172, 108, 128], [176, 104, 132], [180, 100, 136], [184, 100, 136], [188, 100, 136], [192, 100, 136], [196, 100, 132], [200, 104, 132], [204, 112, 128]];

// ما بينرسموا (هم بالصورة)، بس بيغطوا اللي بيسبح وراهم
export function buildSolid() {
  const out = [];
  for (const [i, j, t] of cells().values()) box(out, [MID[0] + i * 2, MID[0] + i * 2 + 2], [MID[1] + j * 2, MID[1] + j * 2 + 2], [MID[2] - t, MID[2] + t]);
  for (const [x, z0, z1] of ISLAND) box(out, [x, x + 4], [16, 20], [z0, z1]);
  box(out, [182, 198], [20, 24], [110, 126]);
  box(out, [186, 194], [24, 28], [114, 122]);
  return new Float32Array(out);
}
