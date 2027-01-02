import { ART, MATES, paintGear, solid, wingBones, wingFeathers, wingSkin } from './heroGear';
import { MOVES, PI, REST, SETS, choose, sin } from './heroMoves';
import { THRONE } from './throne';
import { CROWN, GOLD, RUBIES, RUBY } from '../shared/crownModel';

// محرك صغير بيرسم سكن 64×64 ثلاثي الأبعاد وبحرّكه. بدون مكتبات
// الحركات نفسها بـ heroMoves، والزينة والعربيات بـ heroGear

const PARTS = {
  // اسم: [مكان المفصل, بداية الصندوق عن المفصل, الحجم, مكانه بالسكن, مكان الطبقة الثانية]
  body: [[0, 12, 0], [-4, 0, -2], [8, 12, 4], [16, 16], [16, 32]],
  head: [[0, 24, 0], [-4, 0, -4], [8, 8, 8], [0, 0], [32, 0]],
  ra: [[-4, 22, 0], [-4, -10, -2], [4, 12, 4], [40, 16], [40, 32]],
  la: [[4, 22, 0], [0, -10, -2], [4, 12, 4], [32, 48], [48, 48]],
  rl: [[-2, 12, 0], [-2, -12, -2], [4, 12, 4], [0, 16], [0, 32]],
  ll: [[2, 12, 0], [-2, -12, -2], [4, 12, 4], [16, 48], [0, 48]],
};
// المفصل اللي بالنص: [اسم الزاوية, ارتفاعه عن أول الطرف]
const BENDS = { ra: ['re', -4], la: ['le', -4], rl: ['rk', -6], ll: ['lk', -6] };

// ===== مصفوفات =====
const mul = (a, b) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
};
const size = (x, y, z) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]);
const move = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
const rotX = (a) => { const c = Math.cos(a), s = sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
const rotY = (a) => { const c = Math.cos(a), s = sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
const rotZ = (a) => { const c = Math.cos(a), s = sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };

// صندوق بست وجوه: uv(وجه) بترجع [x, y, عرض, طول] على السكن
function box(out, [x, y, z], [w, h, d], grow, uv, rows = 1) {
  const [x0, y0, z0, x1, y1, z1] = [x - grow, y - grow, z - grow, x + w + grow, y + h + grow, z + d + grow];
  const faces = [
    ['right', [-1, 0, 0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z0], [x0, y0, z1]],
    ['front', [0, 0, 1], [x0, y1, z1], [x1, y1, z1], [x0, y0, z1], [x1, y0, z1]],
    ['left', [1, 0, 0], [x1, y1, z1], [x1, y1, z0], [x1, y0, z1], [x1, y0, z0]],
    ['back', [0, 0, -1], [x1, y1, z0], [x0, y1, z0], [x1, y0, z0], [x0, y0, z0]],
    ['top', [0, 1, 0], [x0, y1, z0], [x1, y1, z0], [x0, y1, z1], [x1, y1, z1]],
    ['bottom', [0, -1, 0], [x0, y0, z1], [x1, y0, z1], [x0, y0, z0], [x1, y0, z0]],
  ];
  for (const [name, n, a, b, c, e] of faces) {
    const [u, v, fw, fh] = uv(name);
    // الجوانب مقسومة لصفوف عشان الكوع والركبة ينثنوا بنعومة
    const parts = n[1] ? 1 : rows;
    const down = (p, q, k) => p.map((value, i) => value + (q[i] - value) * k);
    for (let r = 0; r < parts; r++) {
      const [k0, k1] = [r / parts, (r + 1) / parts];
      const at = [[down(a, c, k0), u, v + fh * k0], [down(b, e, k0), u + fw, v + fh * k0], [down(a, c, k1), u, v + fh * k1], [down(b, e, k1), u + fw, v + fh * k1]];
      for (const i of [0, 2, 1, 1, 2, 3]) out.push(...at[i][0], at[i][1] / 128, at[i][2] / 128, ...n);
    }
  }
}
const layout = ([u, v], [w, h, d]) => (f) => ({ right: [u, v + d, d, h], front: [u + d, v + d, w, h], left: [u + d + w, v + d, d, h], back: [u + 2 * d + w, v + d, w, h], top: [u + d, v, w, d], bottom: [u + d + w, v, w, d] })[f];

const FOLDS = 8; // الكيب مقسوم لقطع بتلحق بعضها زي القماش
const HALO = [0.045, 0.045, 0.055];
const NEON = [0.267, 1, 0.267];
// إطار مربع مقصوص الزوايا
function ring(out, r, cut, thick, tall) {
  const corners = (a, c) => [[a, c], [c, a], [-c, a], [-a, c], [-a, -c], [-c, -a], [c, -a], [a, -c]];
  const big = corners(r, r - cut);
  const small = corners(r - thick, r - cut - thick * 0.41);
  const face = (a, b, c, d) => [a, b, c, c, b, d].forEach((p) => out.push(...p, 0, 0, 0, 1, 0));
  big.forEach((a, i) => {
    const n = (i + 1) % 8;
    const at = ([x, z], y) => [x, y, z];
    face(at(a, tall), at(big[n], tall), at(small[i], tall), at(small[n], tall));
    face(at(a, 0), at(big[n], 0), at(small[i], 0), at(small[n], 0));
    face(at(a, 0), at(big[n], 0), at(a, tall), at(big[n], tall));
    face(at(small[i], 0), at(small[n], 0), at(small[i], tall), at(small[n], tall));
  });
}

function meshOf({ slim, plain, feathers, ball, cosmetics, crown, throne }) {
  const data = [];
  const ranges = [];
  const add = (name, build) => {
    const from = data.length / 8;
    build();
    ranges.push([name, from, data.length / 8 - from]);
  };
  for (const [name, [, at, size, uv, uv2]] of Object.entries(PARTS)) {
    const arm = slim && (name === 'ra' || name === 'la');
    const s = arm ? [3, 12, 4] : size;
    const o = arm && name === 'ra' ? [-3, -10, -2] : at;
    add(name, () => {
      box(data, o, s, 0, layout(uv, s), BENDS[name] ? 12 : 1);
      if (!plain) box(data, o, s, name === 'head' ? 0.5 : 0.27, layout(uv2, s), BENDS[name] ? 12 : 1);
    });
  }
  if (ball) add('ball', () => box(data, [-2.5, -2.5, -2.5], [5, 5, 5], 0, () => [56, 0, 8, 8]));
  add('cube', () => box(data, [-0.5, -0.5, -0.5], [1, 1, 1], 0, () => [0, 0, 0, 0])); // للغبار والشرار والظل
  if (feathers) add('feathers', () => wingFeathers(box, data));
  const flat = () => [0, 0, 0, 0];
  const build = (list) => list.forEach(([x, y, z, ...whd]) => box(data, [x, y, z], whd, 0, flat));
  if (throne) THRONE.forEach(([name, list]) => add(name, () => build(list)));
  if (crown) {
    add('crown', () => build(CROWN));
    add('ruby', () => build(RUBIES));
  }
  if (cosmetics) {
    add('halo', () => ring(data, 5, 1.6, 1.5, 1));
    add('board', () => box(data, [-9, -1.4, -2.6], [18, 1.3, 5.2], 0, flat));
    add('neon', () => box(data, [-9.3, -1.75, -2.9], [18.6, 0.4, 5.8], 0, flat));
    add('cape', () => { for (let i = 0; i < FOLDS; i++) box(data, [-5, -2, -0.7], [10, 2.1, 0.7], 0, (f) => { const [u, v, w] = f === 'back' ? ART.cape : f === 'front' ? ART.lining : ART.side; return [u, v + i * 2, w, 2]; }); });
    add('bones', () => wingBones(box, data));
    add('skin', () => [-0.12, 0.12].forEach((z) => wingSkin(data, ART.wing, z)));
    add('edge', () => [-0.2, 0.2].forEach((z) => wingSkin(data, ART.glow, z)));
    add('tnt', () => [[-0.5, 1, 0, 0], [-0.5, 0, 0, 1], [0.5, 1, 1, 0], [0.5, 1, 1, 0], [-0.5, 0, 0, 1], [0.5, 0, 1, 1]].forEach(([x, y, u, v]) => data.push(x, y, 0, u, v, 0, 0, 1)));
    for (const [kind, { parts }] of Object.entries(MATES)) parts.forEach(([, , boxes], i) => add(`${kind}:${i}`, () => boxes.forEach((b) => (typeof b === 'function' ? b(box, data) : solid(box, data, b)))));
  }
  return [new Float32Array(data), ranges];
}

// f: انحناء الجناح. b: زاوية ثنية الطرف وارتفاع مفصلها. u: لون سادة بدل السكن (2 = بدون ظل، 3 = رسمة مضوية، 4 + رقم = شفاف)
const VS = `attribute vec3 p;attribute vec2 t;attribute vec3 n;uniform mat4 m,c;uniform vec2 b;uniform float f;varying vec2 v;varying float l;
void main(){float a=b.x*clamp((b.y+1.6-p.y)/3.2,0.,1.);mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));vec3 q=p,o=n;q.yz=r*vec2(p.y-b.y,p.z)+vec2(b.y,0.);o.yz=r*n.yz;q.z-=f*q.x*q.x;
vec3 w=normalize((m*vec4(o,0.)).xyz);l=.66+.30*max(0.,dot(w,normalize(vec3(-.45,.75,.65))))+.12*w.y;gl_Position=c*m*vec4(q,1.);v=t;}`;
const FS = `precision mediump float;uniform sampler2D s;uniform vec4 u;varying vec2 v;varying float l;
void main(){if(u.a>3.5){float g=u.a-4.;gl_FragColor=vec4(u.rgb*g,g);return;}bool soft=u.a>2.5;vec4 c=u.a>.5&&!soft?vec4(u.rgb,1.):texture2D(s,v);if(c.a<(soft?.06:.5))discard;
float a=soft?c.a:1.;gl_FragColor=vec4(min(c.rgb*(u.a>1.5?1.:l*1.18),1.)*a,a);}`;

// مساحة الرسم بوحدات السكن: 64 × 64، والرجلين فوق الحافة بـ8
export const VIEW = [64, 64, 8];

const GEAR = ['cape', 'bones', 'skin', 'edge', 'feathers'];
// هدول بيمشوا على خطهم بالضبط، والباقي كل مفصل فيه نابض: بيلحق الحركة وبيرتد شوي زي الجسم الحقيقي
const EXACT = ['x', 'z', 'h', 'turn', 'flip', 'grow'];
const SPRING = { y: [26, 1], yaw: [15, 0.9], pitch: [17, 0.75], roll: [15, 0.7], tilt: [16, 0.95], wings: [14, 0.6], board: [18, 0.8], head: [16, 0.72], ra: [21, 0.68], la: [21, 0.68], re: [17, 0.58], le: [17, 0.58], rl: [26, 0.85], ll: [26, 0.85], rk: [26, 0.85], lk: [26, 0.85] };
const wrap = (a) => a - Math.round(a / (PI * 2)) * PI * 2;

export function createHero(canvas, { src, slim, plain, feathers, ball, cosmetics, crown, throne, yaw = 0.45, still = false, shadow, onArrive, onCarry, onRelease, onSound, onMove }) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, code] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  gl.useProgram(program);
  const [data, ranges] = meshOf({ slim, plain, feathers, ball, cosmetics, crown, throne });
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  [['p', 3, 0], ['t', 2, 12], ['n', 3, 20]].forEach(([name, size, offset]) => {
    const at = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, 32, offset);
  });
  const uM = gl.getUniformLocation(program, 'm');
  const uC = gl.getUniformLocation(program, 'c');
  const uB = gl.getUniformLocation(program, 'b');
  const uF = gl.getUniformLocation(program, 'f');
  const uU = gl.getUniformLocation(program, 'u');
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  // كاميرا قريبة من المستوية، بتطلّع من فوق شوي
  const [W, H, FLOOR] = VIEW;
  const camera = mul(new Float32Array([2 / W, 0, 0, 0, 0, 2 / H, 0, 0, 0, 0, -1 / 100, -1 / 260, 0, 0, 0, 1]), mul(rotX(0.16), move(0, FLOOR - H / 2, 0)));

  let skinArt;
  let gearArt;
  const upload = (source, min, mag) => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, min], [gl.TEXTURE_MAG_FILTER, mag], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return texture;
  };
  let ready = false;
  let mobArt = null;
  let dead = false;
  const image = new Image();
  image.onload = () => {
    if (dead) return;
    // السكن على ورقة 128×128 زي ورقة الزينة، عشان نفس الحساب يمشي على الثنتين
    const sheet = document.createElement('canvas');
    sheet.width = 128;
    sheet.height = 128;
    sheet.getContext('2d').drawImage(image, 0, 0);
    skinArt = upload(sheet, gl.NEAREST, gl.NEAREST);
    if (cosmetics || feathers) gearArt = upload(paintGear(), gl.NEAREST, gl.NEAREST);
    // صور الموبات لازم تكون جاهزة قبل الدخلة
    if (!cosmetics || still) begin();
    else if (mobs.complete) start3d();
    else mobs.onload = mobs.onerror = start3d;
  };
  const begin = () => {
    ready = true;
    if (still) draw(0);
  };
  const mobs = new Image();
  const start3d = () => {
    if (dead) return;
    if (mobs.naturalWidth) mobArt = upload(mobs, gl.NEAREST, gl.NEAREST);
    begin();
  };
  if (cosmetics && !still) mobs.src = '/images/hero/mobs.png';
  image.src = src;

  const now = structuredClone(REST);
  const speed = structuredClone(REST);
  const left = { x: 0, z: 0, h: 0, turn: 0, flip: 0, grow: 0 }; // الباقي من الحركة اللي انقطعت، بيختفي بنعومة
  const folds = Array(FOLDS).fill(0.1); // زاوية كل قطعة من الكيب
  let before = { x: 0, h: 0, turn: 0 };
  let beat = 0;
  let snap = true; // أول رسمة أو أول دخلة: بدون انتقال
  let changed = false;
  let entering = false;
  let loaded = false; // ماسك أغراض السؤال ولسا ما رماها
  let tntArt = null;
  if (cosmetics && !still) {
    const tnt = new Image();
    tnt.onload = () => { if (!dead) tntArt = upload(tnt, gl.LINEAR, gl.LINEAR); };
    tnt.src = '/images/hero/tnt.webp';
  }
  let mate = null; // العربية أو البوابة اللي معه
  let fired = 0; // كم مؤثر طلع من الحركة الحالية
  let bits = []; // غبار وشرار وفقاعات
  let trail = 0;
  const extra = () => (act && MOVES[act[0]][3]) || {};
  const start = (name) => {
    act = [name, clock];
    onMove?.();
    changed = true;
    fired = 0;
    if (name.endsWith('-in')) {
      entering = true;
      snap = true;
      mate = null;
    } else settle();
    if (extra().mate) mate = { kind: extra().mate, side: extra().side ?? 1, move: name, after: extra().after, x: 99, y: 0, z: 0, yaw: 0, gait: 0, grow: 1, step: 0, speed: 0, age: 0, open: 0 };
  };
  // وصل مكانه. لو معه أغراض، السؤال بستنى لحد ما يرميهم
  const settle = () => {
    if (!entering) return;
    entering = false;
    if (!loaded) onArrive?.();
  };
  const release = (kind) => {
    if (!loaded) return;
    loaded = false;
    onRelease?.(kind);
  };
  let loop = 'idle';
  let act = null; // [اسم الحركة, وقت بدايتها]
  let queue = [];
  let face = yaw; // لوين واقف
  let nextIdle = 5 + Math.random() * 3;
  let clock = 0;

  // الدخلة والرمية أسرع شوي، عشان السؤال ما يتأخر
  const pace = () => (MOVES[act[0]][2] ?? 1) * (act[0].endsWith('-in') || SETS.toss.includes(act[0]) ? 1.28 : 1);

  function pose() {
    if (act && (clock - act[1]) * pace() > MOVES[act[0]][0]) {
      if (queue.length) start(queue.shift());
      else { act = null; changed = true; settle(); }
    }
    if (!act && loop === 'happy') start(choose('happy'));
    if (!act && (loop === 'idle' || loop === 'water') && clock > nextIdle) {
      start(choose(loop));
      nextIdle = clock + MOVES[act[0]][0] + 2.5 + Math.random() * 2.5;
    }
    return act ? MOVES[act[0]][1]((clock - act[1]) * pace()) : (MOVES[loop] ?? MOVES.idle)[1](clock);
  }

  function follow(to, dt) {
    if (changed) for (const key of EXACT) {
      const gap = now[key] - to[key];
      left[key] = snap ? 0 : key === 'turn' || key === 'flip' ? wrap(gap) : gap;
    }
    changed = false;
    for (const key of EXACT) {
      left[key] *= Math.exp(-dt * 9);
      now[key] = to[key] + left[key];
    }
    const steps = Math.max(1, Math.ceil(dt * 120));
    for (const [key, [w, damp]] of Object.entries(SPRING)) {
      const many = Array.isArray(to[key]);
      for (let i = 0; i < (many ? 3 : 1); i++) {
        const goal = many ? to[key][i] : to[key];
        let value = many ? now[key][i] : now[key];
        let v = many ? speed[key][i] : speed[key];
        if (snap) { value = goal; v = 0; }
        else for (let n = 0; n < steps; n++) {
          v += (w * w * (goal - value) - 2 * damp * w * v) * (dt / steps);
          value += v * (dt / steps);
        }
        if (many) { now[key][i] = value; speed[key][i] = v; } else { now[key] = value; speed[key] = v; }
      }
    }
    snap = false;
  }

  const BITS = { dust: [[0.86, 0.82, 0.74], 1.3, 9, 0.5, 1], dirt: [[0.45, 0.31, 0.2], 1.7, 17, 0.8, 1], smoke: [[0.93, 0.93, 0.93], 4.2, 20, 0.7, 1], fire: [[1, 0.62, 0.12], 2, 26, 0.55, 2], spark: [[0.267, 1, 0.267], 0.9, 8, 0.6, 2], ender: [[0.66, 0.25, 0.95], 1.3, 11, 0.65, 2], bubble: [[0.88, 0.97, 1], 1.2, 5, 0.9, 2] };
  function burst(kind, count, x, y, z = 0) {
    const [, , speed, life] = BITS[kind];
    for (let i = 0; i < count && bits.length < 90; i++) {
      const a = Math.random() * PI * 2;
      const v = speed * (0.4 + Math.random() * 0.8);
      const up = kind === 'smoke' || kind === 'fire' ? (Math.random() - 0.3) * 1.6 : Math.random() * 1.2;
      bits.push({ kind, x: x + (Math.random() - 0.5) * 5, y: y + Math.random() * 2, z: z + (Math.random() - 0.5) * 4, vx: Math.cos(a) * v, vy: up * v, vz: sin(a) * v * 0.6, age: 0, life: life * (0.6 + Math.random() * 0.6), turn: a });
    }
  }

  // المؤثرات، والأغراض اللي بإيده، والعربية اللي معه
  function guide(dt) {
    const t = act ? (clock - act[1]) * pace() : 0;
    const { fx = [], sound = [], at, trail: kind, release: drop } = extra();
    const events = [...fx.map(([when, name, count]) => [when, () => burst(name, count, now.x, name === 'ender' || name === 'spark' || name === 'smoke' ? 14 + now.h : now.h)]), ...sound.map(([when, name]) => [when, () => onSound?.(name)])].sort((a, b) => a[0] - b[0]);
    while (fired < events.length && t >= events[fired][0]) events[fired++][1]();
    if (drop && t >= drop) release(act[0]);
    trail += dt;
    if (kind && entering && trail > 0.05 && Math.hypot(now.x, now.h) > 2) {
      trail = 0;
      burst(kind, 1, now.x + Math.sign(now.x) * 4, kind === 'dust' ? 0.5 : now.h + 12);
    }
    bits = bits.filter((b) => (b.age += dt) < b.life);
    for (const b of bits) {
      b.x += b.vx * dt;
      b.y = Math.max(0.4, b.y + b.vy * dt);
      b.z += b.vz * dt;
      b.vy += (b.kind === 'bubble' ? 9 : b.kind === 'dirt' ? -48 : b.kind === 'ender' || b.kind === 'spark' ? 0 : -8) * dt;
    }
    if (!mate) return;
    if (act?.[0] === mate.move) Object.assign(mate, at(t, now));
    else if (mate.after === 'gone') mate.grow -= dt * 5;
    else if (mate.after === 'peek') {
      // الشولكر بفتح، بتطلع، بسكّر، وبختفي
      mate.age += dt;
      mate.open = Math.min(1, Math.max(0, Math.min(mate.age - 0.2, 1.3 - mate.age) * 5));
      if (mate.age > 1.5 && mate.grow === 1) {
        burst('ender', 16, mate.x, 7, mate.z);
        onSound?.('warp');
      }
      if (mate.age > 1.5) mate.grow -= dt * 7;
    } else if (mate.after === 'fly') {
      // التنين بكمّل طيران لبعيد
      mate.speed += dt * 60;
      mate.x -= mate.speed * dt * mate.side;
      mate.y += mate.speed * dt * 0.9;
      mate.gait = 1.6;
      mate.grow -= dt * 0.95;
    } else if (mate.after === 'leave') {
      mate.speed = Math.min(52, mate.speed + dt * 95);
      // بترجع من الجهة اللي إجت منها
      mate.yaw += (1.3 * mate.side - mate.yaw) * (1 - Math.exp(-dt * 7));
      mate.x += mate.speed * dt * mate.side * Math.max(0, sin(mate.yaw * mate.side));
      mate.gait = 0.5 + mate.speed / 45;
      mate.y = Math.abs(sin(clock * 10)) * 1.4;
    }
    mate.step += dt * (4 + mate.gait * 7);
    if (Math.abs(mate.x) > 80 && mate.after === 'leave' && act?.[0] !== mate.move) mate = null;
    else if (mate.grow <= 0 && act?.[0] !== mate.move) mate = null;
  }

  // مصفوفة كل قطعة بالعربية أو البوابة
  function mateParts(paint) {
    const { kind, step } = mate;
    const g = mate.grow;
    if (g <= 0.01) return;
    const base = mul(move(mate.x - now.x, mate.y - now.h, mate.z), mul(rotY(mate.yaw), size(g, g, g)));
    if (kind === 'tnt' && tntArt) {
      const [, from, count] = ranges.find(([name]) => name === 'tnt');
      gl.uniform4f(uU, 0, 0, 0, 3);
      gl.bindTexture(gl.TEXTURE_2D, tntArt);
      paint(mul(move(mate.x - now.x, mate.y - now.h, mate.z), size(g * 19.7, g * 21.8, 1)), from, count);
    }
    const { parts, long, mob, wing } = MATES[kind];
    if (mob && !mobArt) return;
    gl.bindTexture(gl.TEXTURE_2D, mob ? mobArt : gearArt);
    const flap = sin(step * 0.75) * 0.55 + 0.25;
    const lag = sin(step * 0.75 - 0.9) * 0.6;
    parts.forEach(([role, [x, y, z], , n], i) => {
      const turn = {
        wheel: () => rotX(step * 2),
        lid: () => mul(move(0, mate.open * 5.5, 0), rotY(mate.open * 0.5)),
        peek: () => move(0, mate.open * 2.5, 0),
        neck: () => move(0, sin(step * 0.4 + n) * 0.25, 0),
        leg: () => rotX(sin(step) * 0.75 * n * Math.min(1, mate.gait)),
        tentacle: () => rotX(0.25 + sin(step * 0.4 + n) * 0.22),
        jaw: () => rotX(0.18 + Math.max(0, sin(step * 0.35)) * 0.3),
        tail: () => move(sin(step * 0.45 - n * 0.7) * n * 0.55, sin(step * 0.6 - n * 0.6) * n * 0.45, 0),
        wing: () => mul(size(n, 1, 1), rotZ(flap)),
        tip: () => mul(size(n, 1, 1), mul(rotZ(flap), mul(move(wing, 0, 0), rotZ(lag)))),
        oarR: () => mul(rotZ(-0.6), rotX(sin(step) * 0.6)),
        oarL: () => mul(rotZ(0.6), rotX(sin(step) * 0.6)),
      }[role]?.() ?? null;
      const [, from, count] = ranges.find(([name]) => name === `${kind}:${i}`);
      gl.uniform4f(uU, 0, 0, 0, role === 'swirl' || role === 'eyes' ? 3 : 0);
      const held = mul(base, move(x, y, z));
      paint(turn ? mul(held, turn) : held, from, count);
    });
    gl.uniform4f(uU, 0.04, 0.1, 0.16, 4 + 0.22 / (1 + mate.y * 0.08));
    const [, from, count] = ranges.find(([name]) => name === 'cube');
    if (kind !== 'portal') paint(mul(move(mate.x - now.x, 0.12 - now.h, mate.z), mul(rotY(mate.yaw), size(g * 11, 0.02, g * long * 0.85))), from, count);
  }

  // كمشة حبوب بإيده
  const GRAIN = [[0, 0, 0], [1.3, 0.4, 0.5], [-1.2, 0.2, 0.7], [0.4, 0.9, -0.9], [-0.6, -0.8, 1.2]];
  function paintGrain(palm, paint) {
    const [, from, count] = ranges.find(([name]) => name === 'cube');
    GRAIN.forEach(([x, y, z], i) => {
      gl.uniform4f(uU, ...(i % 2 ? [0.95, 0.83, 0.52] : [0.9, 0.73, 0.36]), 1);
      paint(mul(palm, mul(move(x, y, z), size(1.3, 1.3, 1.3))), from, count);
    });
  }

  // الكيب بينتفخ مع السرعة، وكل قطعة بتلحق اللي فوقها متأخرة شوي
  function drape(dt) {
    beat += dt * (2 + now.wings * 8);
    if (!dt) return;
    const rush = Math.min(1, (Math.abs(now.x - before.x) * 1.1 + Math.abs(now.turn - before.turn) * 9) / dt / 45);
    const drop = Math.max(-0.4, Math.min(1.3, ((before.h - now.h) / dt) * 0.018));
    before = { x: now.x, h: now.h, turn: now.turn };
    const lying = Math.min(1, Math.abs(now.tilt));
    let goal = 0.13 + rush * 0.75 * (1 - lying * 0.7) + Math.max(0, drop) + Math.max(0, -now.rl[0], -now.ll[0]) * 0.1 + Math.max(0, now.rl[0], now.ll[0]) * 0.55;
    if (now.tilt < -0.5) goal = 0;
    for (let i = 0; i < FOLDS; i++) {
      const wind = sin(clock * (2.2 + (rush + lying) * 7) - i * 0.75) * (0.025 + (rush + lying) * 0.11);
      folds[i] += (Math.max(now.tilt < -0.5 ? 0 : 0.05, goal) + wind - folds[i]) * (1 - Math.exp(-dt * (15 - i)));
      goal = folds[i];
    }
  }

  function draw(dt) {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(canvas.clientWidth * ratio);
    const h = Math.round(canvas.clientHeight * ratio);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    const to = { ...REST, ...pose() };
    to.yaw += face;
    if (loaded && entering) {
      to.ra = [-2.25, 0, 0.35];
      to.re = -0.35;
    }
    follow(to, dt);
    const { land, clip } = extra();
    if (entering && (land ? (clock - act[1]) * pace() >= land : !left.x && now.x < 1 && now.h < 1.5)) {
      if (loaded && queue.length) start(queue.shift());
      else settle();
    }
    guide(dt);
    drape(dt);
    canvas.style.transform = `translate(${(now.x / W) * 100}%, ${(-now.h / H) * 100}%)`;
    if (shadow) {
      const far = 1 / (1 + Math.max(0, now.h) * 0.05);
      shadow.style.transform = `translateX(${(now.x / 16) * 100}%) scale(${far * (1 + Math.abs(now.tilt) * 0.35)}, ${far})`;
      shadow.style.opacity = far * far * Math.min(1, now.grow) * (now.y < -20 || now.h < -2 ? 0 : 1);
    }

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(uC, false, camera);
    // الجسم كله بيميل وبيتشقلب حوالين خصره
    const spin = mul(move(0, 14, 0), mul(rotX(now.tilt + now.flip), move(0, -14, 0)));
    const root = mul(mul(move(0, now.y, now.z), size(now.grow, now.grow, now.grow)), mul(rotY(now.yaw + now.turn), mul(rotZ(now.roll), spin)));
    // الميلان من الخصر، والرجلين ثابتات
    const waist = mul(root, mul(move(0, 12, 0), mul(rotX(now.pitch), move(0, -12, 0))));
    const paint = (m, from, count) => {
      gl.uniformMatrix4fv(uM, false, m);
      gl.drawArrays(gl.TRIANGLES, from, count);
    };
    // طالع من تحت الأرض: اللي تحت خط الأرض ما بيبين
    if (clip) {
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, Math.max(0, Math.round((h * (FLOOR - 0.6 - now.h)) / H)), w, h);
    }
    for (const [name, from, count] of ranges) {
      if (now.grow < 0.02 || name === 'cube' || name === 'tnt' || name.includes(':')) continue;
      gl.uniform1f(uF, 0);
      gl.uniform2f(uB, BENDS[name] ? now[BENDS[name][0]] : 0, BENDS[name]?.[1] ?? 0);
      gl.uniform4f(uU, 0, 0, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, GEAR.includes(name) ? gearArt : skinArt);
      if (name === 'ball') {
        const b = Math.abs(sin(clock * 3.2));
        paint(mul(move(4, 2.6 + b * 6 - now.h, 9), mul(rotY(clock * 1.4), rotX(clock * 2))), from, count);
      } else if (name === 'cape') {
        let m = mul(waist, move(0, 23.9, -2.35));
        for (let i = 0; i < FOLDS; i++) {
          m = mul(m, rotX(folds[i] - (i ? folds[i - 1] : 0)));
          paint(m, from + (i * count) / FOLDS, count / FOLDS);
          m = mul(m, move(0, -2, 0));
        }
      } else if (name.startsWith('throne')) {
        gl.uniform4f(uU, ...THRONE.find(([part]) => part === name)[2]);
        paint(move(0, 0, 0), from, count);
      } else if (name === 'crown' || name === 'ruby') {
        gl.uniform4f(uU, ...(name === 'crown' ? [...GOLD, 1] : [...RUBY, 2]));
        const [x, y, z] = now.head;
        paint(mul(waist, mul(move(0, 24, 0), mul(rotZ(-z), mul(rotY(y), mul(rotX(x), move(0, 7.2, 0)))))), from, count);
      } else if (name === 'halo') {
        gl.uniform4f(uU, ...HALO, 2);
        const [x, y, z] = now.head;
        paint(mul(waist, mul(move(0, 24, 0), mul(rotZ(-z), mul(rotY(y), mul(rotX(x), mul(move(0, (crown ? 14.4 : 10.8) + sin(clock * 2.2) * 0.35, 0), rotY(clock * 0.7))))))), from, count);
      } else if (name === 'board' || name === 'neon') {
        if (now.board < 0.05) continue;
        gl.uniform4f(uU, ...(name === 'neon' ? [...NEON, 2] : [0.13, 0.15, 0.18, 1]));
        const k = now.board;
        paint(mul(root, size(k, k, k)), from, count);
      } else if (name === 'bones' || name === 'skin' || name === 'edge') {
        if (name === 'edge') gl.uniform4f(uU, 0, 0, 0, 3);
        const open = now.wings;
        // نايم على ظهره: الجناحات بتنفرش عالأرض
        const flat = 1 - Math.min(1, Math.max(0, -now.tilt));
        const sweep = (1.05 - open * 0.85 + sin(beat) * (0.05 + open * 0.3)) * flat;
        gl.uniform1f(uF, (0.25 + sin(beat - 0.9) * (0.2 + open * 0.8)) * 0.009 * flat);
        const wide = 0.78 + open * 0.22;
        for (const side of [1, -1]) paint(mul(waist, mul(move(side * 2.6, 19.6, -4.2), mul(size(side, 1, 1), mul(rotY(sweep), mul(rotZ(open * 0.12 - 0.12), size(wide, 0.9 + open * 0.1, 1)))))), from, count);
      } else if (name === 'feathers') {
        const open = now.wings;
        const sweep = 0.24 + sin(beat) * (0.07 + open * 0.42);
        for (const side of [1, -1]) paint(mul(waist, mul(move(side * 2, 19.6, -3.1), mul(size(side, 1, 1), mul(rotY(sweep), rotZ(open * 0.3))))), from, count);
      } else {
        const [x, y, z] = now[name] ?? [0, 0, 0];
        const [px, py, pz] = PARTS[name][0];
        const m = mul(name === 'rl' || name === 'll' ? root : waist, mul(move(px, py, pz), mul(rotZ(-z), mul(rotY(y), rotX(x)))));
        paint(m, from, count);
        // مكان إيده بالمشهد، عشان الأغراض تلحقها
        const [from0, to0, arm] = extra().grain ?? [];
        const t = act ? (clock - act[1]) * pace() : 0;
        const grain = name === arm && t > from0 && t < to0 + 0.1;
        if ((name === 'ra' && loaded) || grain) {
          const [elbow, side] = name === 'ra' ? [now.re, -1] : [now.le, 1];
          const palm = mul(m, move(side * 1.5, -4 - 6 * Math.cos(elbow), -6 * sin(elbow) + 1));
          if (grain && t < to0) paintGrain(mul(palm, move(0, -1, 1)), paint);
          const hand = mul(camera, palm);
          onCarry?.((hand[12] / hand[15]) * (W / 2) + now.x, (hand[13] / hand[15]) * (H / 2) + H / 2 - FLOOR + now.h, now.grow);
        }
      }
    }
    gl.uniform1f(uF, 0);
    gl.uniform2f(uB, 0, 0);
    if (mate) mateParts(paint);
    if (bits.length) {
      const [, from, count] = ranges.find(([name]) => name === 'cube');
      for (const b of bits) {
        const [color, big, , , mode] = BITS[b.kind];
        const k = big * (1 - (b.age / b.life) ** 2);
        gl.uniform4f(uU, ...color, mode);
        paint(mul(move(b.x - now.x, b.y - now.h, b.z + 3), mul(rotY(b.turn), mul(rotX(b.turn + b.age * 4), size(k, k, k)))), from, count);
      }
    }
    gl.disable(gl.SCISSOR_TEST);
  }

  let raf = 0;
  let last = 0;
  const frame = (t) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    if (!ready) return;
    clock += dt;
    draw(dt);
  };
  // ما بنرسم وهو برا الشاشة
  const eye = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(raf);
    if (e.isIntersecting && !still) raf = requestAnimationFrame(frame);
    else if (still && ready) draw(0);
  });
  eye.observe(canvas.parentElement);

  return {
    // اسم حركة، أو مجموعة (sad / happy) وبنختار منها وحدة غير اللي قبل
    play(...names) {
      const list = names.map((n) => (SETS[n] ? choose(n) : n));
      const carries = list.some((name) => SETS.toss.includes(name));
      if (still) {
        if (carries) onRelease?.('none');
        else onArrive?.();
        return;
      }
      release('throw');
      loaded = carries;
      queue = list.slice(1);
      start(list[0]);
      nextIdle = clock + 6;
    },
    setLoop(name) {
      if (loop === name) return;
      loop = name;
      queue = [];
      act = null;
      changed = true;
      release('throw');
      settle();
    },
    // كبسة عليه: بيرد بحركة، إلا إذا مشغول بالدخول
    poke() {
      if (still || entering || loaded) return;
      queue = [];
      start(choose('happy'));
      nextIdle = clock + 6;
    },
    turn(angle) { face = angle; },
    stop() {
      dead = true;
      cancelAnimationFrame(raf);
      eye.disconnect();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
