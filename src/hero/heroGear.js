import { MOBS } from './heroMobs';

// زينة أحمد والعربيات مرسومة هون بالكود

// ===== الورقة: 128×128 بكسل، كل بكسل = وحدة سكن =====
const GREENS = ['#2c651a', '#377823', '#438b2b', '#529c3a', '#66ad4d', '#86bd72'];
const FACE = ['.ee..ee.', '.ee..ee.', '...ee...', '..eeee..', '..eeee..', '..e..e..'];
const noise = (x, y) => (((Math.sin(x * 12.9 + y * 78.2) * 43758.5) % 1) + 1) % 1;

// كل خامة مربع 16×16: درجات لون، وممكن بقع فوقهم
const MATERIALS = {
  cream: ['#f7ead2', '#fff5e2'], iron: ['#6d7278', '#7a8087', '#878d94'], rock: ['#2b2e33', '#35383e'], oak: ['#a07843', '#ac834b', '#b88e55'],
  oakdark: ['#6d4f2a', '#785830'], obsidian: ['#120b1e', '#1c1130', '#291a45'], portal: ['#7a22d6', '#9236ea', '#a94ff5', '#c476ff'], bone: ['#1a1e25', '#20252d', '#272d37'],
  feather: ['#c9ced5', '#d3d7dd', '#dcdfe4'], down: ['#bcc2ca', '#dfe3e7', '#cdd2d8', '#e6e9ec'],
};
const NAMES = Object.keys(MATERIALS);
const place = (name) => { const i = NAMES.indexOf(name); return [(i % 8) * 16, 16 + Math.floor(i / 8) * 16]; };
export const ART = { cape: [0, 0, 10, 16], lining: [12, 0, 10, 16], side: [23, 0, 1, 16], wing: [0, 82, 42, 38], glow: [44, 82, 42, 38] };

// ===== جناح التنين =====
const WRIST = [7.5, 8.5];
const FINGERS = [[19.5, 8.5], [18.5, 0.5], [13.5, -6.5], [6.5, -8.8]];
const PIXEL = 0.5;
const LEFT = -0.5;
const TOP = 9.5;
function sag(a, b, deep) {
  return Array.from({ length: 9 }, (_, i) => {
    const [x, y] = [a[0] + ((b[0] - a[0]) * i) / 8, a[1] + ((b[1] - a[1]) * i) / 8];
    const [dx, dy] = [WRIST[0] - x, WRIST[1] - y];
    const k = (Math.sin((i / 8) * Math.PI) * deep) / Math.hypot(dx, dy);
    return [x + dx * k, y + dy * k];
  });
}
const OUTLINE = [[0, 0], WRIST, ...sag(FINGERS[0], FINGERS[1], 2.6), ...sag(FINGERS[1], FINGERS[2], 2.4), ...sag(FINGERS[2], FINGERS[3], 2.2), ...sag(FINGERS[3], [0.4, -5.5], 1.8)];
function inside(x, y) {
  let hit = false;
  for (let i = 0, j = OUTLINE.length - 1; i < OUTLINE.length; j = i++) {
    const [a, b] = OUTLINE[i];
    const [c, d] = OUTLINE[j];
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) hit = !hit;
  }
  return hit;
}

// بتنرسم مرة وحدة وبتضل محفوظة لكل المراحل
let sheet;
export function paintGear() {
  if (sheet) return sheet;
  sheet = document.createElement('canvas');
  sheet.width = 128;
  sheet.height = 128;
  const pen = sheet.getContext('2d');
  const dot = (x, y, color) => {
    pen.fillStyle = color;
    pen.fillRect(x, y, 1, 1);
  };
  const shade = (x, y, up) => GREENS[Math.min(5, Math.max(0, Math.floor(noise(x, y) * 4 + up)))];
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 10; x++) {
      const face = FACE[y - 5]?.[x - 1] === 'e';
      dot(x, y, face ? '#0d2208' : y === 1 && x > 2 && x < 7 ? '#82cf62' : shade(x, y, y / 9));
      dot(12 + x, y, shade(x + 3, y, -1.2));
    }
    dot(23, y, y % 4 < 2 ? '#3a8423' : '#6cc84a');
  }
  for (const name of NAMES) {
    const [left, top] = place(name);
    const colors = MATERIALS[name];
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const swirl = name === 'portal' ? (Math.sin(x * 0.9 + Math.sin(y * 0.7) * 2) + 1) / 2 : noise(x + left, y + top);
      dot(left + x, top + y, colors[Math.min(colors.length - 1, Math.floor(swirl * colors.length))]);
    }
  }
  const skin = ['#0f3d18', '#15551f', '#1c6e28', '#258a33', '#2fa840'];
  for (let j = 0; j < 38; j++) for (let i = 0; i < 42; i++) {
    const [x, y] = [LEFT + (i + 0.5) * PIXEL, TOP - (j + 0.5) * PIXEL];
    if (!inside(x, y)) continue;
    const edge = [[1, 0], [-1, 0], [0, -1], [0, 1]].some(([u, v]) => !inside(x + u * PIXEL * 1.5, y + v * PIXEL * 1.5));
    const far = Math.hypot(x - WRIST[0], y - WRIST[1]) / 14;
    if (edge) dot(ART.glow[0] + i, ART.glow[1] + j, '#44ff44');
    dot(ART.wing[0] + i, ART.wing[1] + j, skin[Math.min(4, Math.floor(far * 4 + noise(i, j) * 1.1))]);
  }
  return sheet;
}

// ===== مجسّمات =====
// صندوق بخامة: حجم البكسل واحد بكل الوجوه
export const solid = (box, out, [x, y, z, w, h, d, name]) => {
  const [u, v] = place(name);
  const [a, b, c] = [w, h, d].map((n) => Math.min(16, Math.max(1, n)));
  box(out, [x, y, z], [w, h, d], 0, (f) => ({ front: [u, v, a, b], back: [u, v, a, b], left: [u, v, c, b], right: [u, v, c, b], top: [u, v, a, c], bottom: [u, v, a, c] })[f]);
};
function bar(box, out, [x0, y0], [x1, y1], w0, w1, deep, name) {
  const long = Math.hypot(x1 - x0, y1 - y0);
  const [c, s] = [(x1 - x0) / long, (y1 - y0) / long];
  for (let i = 0; i < 5; i++) {
    const from = out.length;
    const w = w0 + ((w1 - w0) * i) / 4;
    solid(box, out, [(long * i) / 5 - 0.1, -w / 2, -deep / 2, long / 5 + 0.2, w, deep, name]);
    for (let k = from; k < out.length; k += 8) for (const at of [k, k + 5]) {
      const [x, y] = [out[at], out[at + 1]];
      out[at] = x * c - y * s + (at === k ? x0 : 0);
      out[at + 1] = x * s + y * c + (at === k ? y0 : 0);
    }
  }
}
export function wingBones(box, out) {
  bar(box, out, [-0.3, 0], WRIST, 2.1, 1.7, 2, 'bone');
  for (const tip of FINGERS) bar(box, out, WRIST, tip, 1.15, 0.45, 1.1, 'bone');
  bar(box, out, [WRIST[0] - 0.2, WRIST[1]], [WRIST[0] + 0.6, WRIST[1] + 3.4], 1.2, 0.4, 0.9, 'cream');
}
// جناح الريش الأبيض تبع عامر: كل عمود ريشة [أول صف, آخر صف] من جوا لبرا، وفوقهم طبقة ريش قصير
const PLUMES = [[1, 5], [1, 6], [0, 11], [0, 11], [0, 12], [0, 13], [0, 14], [1, 15], [2, 11], [3, 9]];
export function wingFeathers(box, out) {
  PLUMES.forEach(([top, end], i) => {
    const deep = 0.7 + (i % 2) * 0.3;
    solid(box, out, [1.1 + i, 5.6 - end, -deep / 2, 1, end - top, deep, 'feather']);
    solid(box, out, [1.1 + i, 5.6 - top - 5, -0.8, 1, 5, 1.6, 'down']);
  });
}
// الجلد مقسوم لأعمدة عشان ينحني مع الرفرفة
export function wingSkin(out, [u, v, w, h], z) {
  for (let i = 0; i < 14; i++) {
    const x = (at) => LEFT + (at / 14) * w * PIXEL;
    for (const k of [0, 2, 1, 1, 2, 3]) out.push(x(i + (k % 2)), k > 1 ? TOP - h * PIXEL : TOP, z, (u + (w * (i + (k % 2))) / 14) / 128, (v + (k > 1 ? h : 0)) / 128, 0, 0, 1);
  }
}

// ===== العربيات والبوابة. الوجه لقدام (z+)، والأرض y = 0 =====
// القطعة: [دورها, مكان المفصل, صناديقها]
export const MATES = {
  cart: { long: 22, parts: [['body', [0, 0, 0], [[-7, 3, -9.5, 14, 1.4, 19, 'rock'], [-7.6, 3, -10, 1.4, 9.5, 20, 'iron'], [6.2, 3, -10, 1.4, 9.5, 20, 'iron'], [-7, 3, -10, 14, 9.5, 1.4, 'iron'], [-7, 3, 8.6, 14, 9.5, 1.4, 'iron'], [-7.9, 11.4, -10.3, 15.8, 1.2, 1.6, 'rock'], [-7.9, 11.4, 8.7, 15.8, 1.2, 1.6, 'rock'], [-7.9, 11.4, -10, 1.6, 1.2, 20, 'rock'], [6.3, 11.4, -10, 1.6, 1.2, 20, 'rock']]], ...[[-6.5, 6], [6.5, 6], [-6.5, -6], [6.5, -6]].map(([x, z]) => ['wheel', [x, 2, z], [[-0.8, -2, -2, 1.6, 4, 4, 'rock']]])] },
  boat: { long: 30, parts: [['body', [0, 0, 0], [[-7, 0.5, -13, 14, 1.6, 26, 'oakdark'], [-8.6, 1, -13, 1.8, 6, 26, 'oak'], [6.8, 1, -13, 1.8, 6, 26, 'oak'], [-7, 1, -14.4, 14, 6, 1.8, 'oak'], [-5, 1, 12.6, 10, 7, 1.8, 'oak'], [-7, 1, 11.6, 14, 6, 1.4, 'oak']]], ['oarR', [-8, 7, 0], [[-0.6, -9, -0.6, 1.2, 12, 1.2, 'oakdark'], [-0.8, -13, -2, 1.6, 5, 4, 'oak']]], ['oarL', [8, 7, 0], [[-0.6, -9, -0.6, 1.2, 12, 1.2, 'oakdark'], [-0.8, -13, -2, 1.6, 5, 4, 'oak']]]] },
  ...MOBS,
  tnt: { long: 16, parts: [] }, // صورة (public/images/hero/tnt.webp) مش مجسّم
  portal: { long: 24, parts: [['body', [0, 0, 0], [[-13, 0, -3, 4, 42, 6, 'obsidian'], [9, 0, -3, 4, 42, 6, 'obsidian'], [-9, 38, -3, 18, 4, 6, 'obsidian'], [-9, 0, -3, 18, 0.8, 6, 'obsidian']]], ['swirl', [0, 0, 0], [[-9, 0.8, -0.8, 18, 13, 1.6, 'portal'], [-9, 13.8, -0.8, 18, 13, 1.6, 'portal'], [-9, 26.8, -0.8, 18, 11.2, 1.6, 'portal']]]] },
};
