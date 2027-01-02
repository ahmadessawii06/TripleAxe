import { all, makeProgram, move, mul, readVoxels, rotX, rotY, rotZ, size } from '../shared/gl';
import { RINGS, buildDove } from './doveModel';

// محرك الحمامة. السيناريو script(ثانية) بيحكي شو بدها تعمل، وهون بتتحرك زي الحقيقي:
//   الرجل بتضل مزروعة بالأرض لحد ما يبعد الجسم عنها، وبعدها بتخطي
//   والراس بثبت بالهوا والجسم بيمشي من تحته، وبعدها بنط لقدام

export const WIDE = 100;
export const TALL = 72;
const FLOOR = 6;
const STAND = 15.5; // ارتفاع نص الجسم
const LEAN = 0.42; // ميلة الجسم الطبيعية
const DEG = Math.PI / 180;
const VIEW = 9 * DEG; // الكاميرا فوق شوي
const STEP = 1 / 120;
const { sin, cos, min, max, abs, hypot, PI } = Math;

const spot = (m, [x, y, z]) => [0, 1, 2].map((i) => m[i] * x + m[4 + i] * y + m[8 + i] * z + m[12 + i]);
const mix = (a, b, k) => a + (b - a) * k;
const clamp = (n, a = 0, b = 1) => min(b, max(a, n));
export const ease = (k) => { const n = clamp(k); return n * n * (3 - 2 * n); };

const VS = `attribute vec3 p,n,c;uniform mat4 v,m;uniform vec3 g;varying vec3 k;
void main(){vec3 w=normalize((m*vec4(n/g,0.)).xyz);float l=.6+.52*max(0.,dot(w,normalize(vec3(-.45,.8,.55))))+.1*w.y;float r=max(0.,dot(w,normalize(vec3(.9,.15,-.1))))*.13;
k=c*l+vec3(1.,.6,.25)*r;gl_Position=v*m*vec4(p,1.);}`;
const FS = 'precision mediump float;varying vec3 k;uniform float a;void main(){gl_FragColor=vec4(min(k,1.)*a,a);}';

const REST = { x: 0, yaw: 0, up: 0, fly: 0, brake: 0, coo: 0, peck: 0, look: 0, nod: 0, tilt: 0, blink: 0, ruffle: 0, sit: 0 };
const SIDES = [1, -1];

// عالفأس بالصفحة الرئيسية: الكاميرا تحتها، زي الصورة بالضبط. والبلوكات اللي حواليها ما بتنرسم، بس بتغطي اللي وراها
const BELOW = -18 * DEG;
const ASIDE = 7.9 * DEG;
export const EDGE = 9; // حافة البلوك القدامية، وعليها بتمسك
const [GRIP, CENTER] = [[2.7, EDGE - 3.5], 4.5]; // وين رجليها، ونص جسمها
const LOAF = 7.6; // ارتفاع نص الجسم وهي قاعدة
const BLOCKS = [[0, 12, 0, 9], [9, 6, 6, 9], [15, 6, 12, 6], [21, 6, 18, 3], [27, 6, 6, 3]]; // [بعده لبرا, عرضه, سطحه, نص سماكته]

// نقطة عالأرض، وين بتيجي عالشاشة. box = مكان اللوحة
export const onScreen = (box, x, z) => {
  const unit = box.width / WIDE;
  return [box.left + box.width / 2 + x * unit, box.bottom - (FLOOR + 0.6 - z * sin(VIEW)) * unit];
};

// script = null: مخفية وما بترسم. onSound بتوصلها أسماء الأصوات بوقتها
// script.seeds: حبوب عالأرض [x, z, متى بتنزل, متى بتنأكل]
// script.block: واقفة عالفأس، وهالرقم لأي جهة طرف الشفرة (-1 شمال)
export function createDove(canvas, script, onSound) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true });
  if (!gl) return { play() {}, stop() {} };
  const [data, parts] = buildDove();
  const program = makeProgram(gl, VS, FS);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  readVoxels(gl, program);
  const [uV, uM, uG, uA] = ['v', 'm', 'g', 'a'].map((name) => gl.getUniformLocation(program, name));
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  // الأرض على بعد FLOOR من تحت
  const far = 260;
  const lens = new Float32Array([2 / WIDE, 0, 0, 0, 0, 2 / TALL, 0, 0, 0, 0, -1 / 200, -1 / far, 0, 0, 0, 1]);
  const aim = () => {
    const stage = all(lens, move(0, FLOOR - TALL / 2, 0));
    const side = script?.block;
    gl.uniformMatrix4fv(uV, false, side ? all(stage, rotX(BELOW), rotY(side * ASIDE), move(0, 0, -EDGE)) : all(stage, rotX(VIEW)));
  };
  const draw = (name, m, grow = [1, 1, 1], alpha = 1) => {
    gl.uniformMatrix4fv(uM, false, grow.every((n) => n === 1) ? m : mul(m, size(...grow)));
    gl.uniform3f(uG, grow[0] ** 2, grow[1] ** 2, grow[2] ** 2);
    gl.uniform1f(uA, alpha);
    gl.drawArrays(gl.TRIANGLES, ...parts[name]);
  };

  // ===== الحركة =====
  let now = { ...REST, ...script?.(0) };
  let carry = 0; // لفتها من الحركة اللي قبل، بتروح شوي شوي
  let pace = 0; // سرعة المشي لقدام
  let slip = 0; // الراس قديش سابق الجسم
  let thrust = false;
  let look = 0;
  let nod = 0;
  let tilt = 0;
  let drop = 0; // نزلة الركب بعد الهبوط
  let dropping = 0;
  let low = now.sit; // قاعدة ولا واقفة، وبينهم بنعومة
  const homeOf = (side) => script?.block ? [side * GRIP[0], GRIP[1]] : [now.x + cos(now.yaw) * side * 3.6 + sin(now.yaw) * 1.5, -sin(now.yaw) * side * 3.6 + cos(now.yaw) * 1.5];
  const feet = SIDES.map((side) => ({ side, at: homeOf(side), from: null, to: null, k: 1, yaw: script?.block ? 0 : now.yaw }));

  const gap = (foot) => {
    const home = homeOf(foot.side);
    return hypot(home[0] - foot.at[0], home[1] - foot.at[1]);
  };

  const live = (t) => {
    const next = { ...REST, ...script(t) };
    carry -= carry * 9 * STEP;
    next.yaw += carry;
    pace = ((next.x - now.x) * sin(next.yaw)) / STEP;
    const turning = abs(next.yaw - now.yaw) / STEP;
    if (now.fly > 0.5 && next.fly <= 0.5) dropping = -34;
    now = next;
    const passed = (when) => t <= when && t + STEP > when;
    for (const [, , , gone] of script.seeds ?? []) if (passed(gone)) onSound?.('peck');
    dropping += (-drop * 420 - dropping * 26) * STEP;
    drop += dropping * STEP;
    low += (now.sit - low) * 5 * STEP;

    // الراس: ثابت بالهوا، وبعدها نطة
    if (pace > 2) {
      if (thrust) slip += (46 - pace) * STEP;
      else slip -= pace * STEP;
      if (slip < -2.7) thrust = true;
      if (slip > 2.4) thrust = false;
    } else slip += -slip * 12 * STEP;
    // لفتة الراس سريعة وبتوقف، مش ناعمة زي الكاميرا
    const snap = 1 - Math.exp(-30 * STEP);
    look += (now.look - look) * snap;
    nod += (now.nod - nod) * snap;
    tilt += (now.tilt - tilt) * snap;

    for (const foot of feet) {
      const other = feet.find((one) => one !== foot);
      const home = homeOf(foot.side);
      if (now.up > 0.5 || script.block) {
        Object.assign(foot, { at: home, k: 1, yaw: script.block ? 0 : now.yaw });
        continue;
      }
      if (foot.k < 1) {
        foot.k = min(1, foot.k + STEP / 0.14);
        const lead = pace > 2 ? 2.6 : 0;
        foot.to = [home[0] + sin(now.yaw) * lead, home[1] + cos(now.yaw) * lead];
        const k = ease(foot.k);
        foot.at = [mix(foot.from[0], foot.to[0], k), mix(foot.from[1], foot.to[1], k)];
        foot.yaw = mix(foot.turn, now.yaw, k);
      } else if (other.k >= 1) {
        const away = gap(foot);
        const calm = pace < 1 && turning < 0.5;
        if (away >= gap(other) - 0.01 && (away > 2.2 || (calm && (away > 0.6 || abs(now.yaw - foot.yaw) > 0.12)))) Object.assign(foot, { from: foot.at, turn: foot.yaw, k: 0 });
      }
    }
  };

  // بلوكات الفأس بتغطي اللي وراها، وعلى وجه البلوك ظل خفيف من تحتها
  const paintBlocks = (near) => {
    gl.colorMask(false, false, false, false);
    for (const [out, wide, roof, deep] of BLOCKS) draw('seed0', move(script.block * out, roof - 20, 0), [wide, 40, deep * 2]);
    gl.colorMask(true, true, true, true);
    gl.depthMask(false);
    for (const k of [1, 0.6]) draw('shade', all(move(0, -1.5 * k, EDGE + 0.05), rotX(PI / 2)), [6 * k, 1, 1.5 * k], 0.2 * near);
    gl.depthMask(true);
  };

  const paint = (t) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const { x, yaw, up, fly, brake, ruffle, blink } = now;
    const coo = clamp(now.coo);
    const breath = sin(t * 5.2) * 0.012;
    const swing = feet[0].k < 1 ? sin(feet[0].k * PI) : feet[1].k < 1 ? -sin(feet[1].k * PI) : 0;
    const beat = (t / 0.15) * 2 * PI;
    const lift = fly * -cos(beat) * 0.9;

    gl.depthMask(false);
    const faint = script.block ? 0 : 0.34 * (1 - fly); // عالشفرة ما في أرض للظل
    for (const k of [1, 0.86, 0.7]) draw('shade', all(move(x - sin(yaw) * 2, 0.1, -cos(yaw) * 2), rotY(yaw)), [10 * k, 1, 15 * k], faint * 0.42);
    gl.depthMask(true);

    if (script.block) paintBlocks(1 - fly);

    const sit = ease(low);
    const root = all(move(x - (script.block ?? 0) * sit * 1.2, up, script.block ? CENTER : 0), rotY(yaw));
    const high = mix(STAND + drop, LOAF + drop * 0.2, sit) - abs(swing) * 0.45 - coo * 1.2 + lift;
    const lean = mix(mix(LEAN, 0.16, sit), 0.1, fly) + brake * 0.75 - coo * 0.1 - now.peck * 0.72 + sin(t * 2.1) * 0.006;
    const trunk = all(root, move(0, high, 0), rotZ(-swing * 0.055), rotX(-lean));
    const puff = 1 + breath + coo * 0.05 + ruffle * 0.06 + sit * 0.08;
    draw('body', trunk, [puff, puff, 1]);
    draw('tail', all(trunk, move(0, -0.4, -13), rotX(max(lean, -0.1) * 0.55 - coo * 0.22 - brake * 0.5 + ruffle * sin(t * 50) * 0.05)), [1 + fly * 0.5 + brake * 0.5 + coo * 0.3, 1, 1]);

    // الجناحات
    const open = ease(fly);
    for (const [name, side] of [['L', 1], ['R', -1]]) {
      if (open < 0.06) {
        const shake = ruffle * (0.16 + sin(t * 46) * 0.1);
        draw(`shut${name}`, all(trunk, move(side * (7.4 * puff), 1.6, 0), rotZ(side * shake), rotX(0.12)));
        continue;
      }
      const wave = sin(beat);
      const shoulder = all(trunk, move(side * 5.5, 4.5, 3.5), rotY(side * (1 - open) * 1.35), rotZ(side * (0.18 + wave * 0.92) * open), rotX(0.22 + cos(beat) * 0.32 - brake * 0.3));
      draw(`arm${name}`, shoulder, [mix(0.5, 1, open), 1, 1]);
      const elbow = all(shoulder, move(side * 12.4 * mix(0.5, 1, open), 0, 0), rotY(side * (1 - open) * 1.2), rotZ(side * sin(beat - 1.15) * 0.62 * open));
      draw(`hand${name}`, elbow, [mix(0.45, 1, open), 1, 1]);
    }

    // الرقبة قوس بين الصدر والراس، والراس بضل أفقي مهما مال الجسم
    const chest = spot(trunk, [0, 3.6, 8.6]);
    const bow = sin(clamp(now.coo) * PI * 0.5);
    const reach = mix(8.4 - sit * 1.2, 15, fly * (1 - brake)) + slip + bow * 2.6;
    const top = high + mix(17.4 - sit * 2.8, 8.5, fly * (1 - brake)) - bow * 5.6 - abs(slip) * 0.16 + sin(t * 2.1) * 0.12;
    // النقرة: الراس بينزل لحد ما المنقار يلمس الأرض قدامها (PECK)
    const dip = ease(now.peck);
    const skull = spot(root, [sin(look) * 0.9, mix(top, 9.4, dip), mix(reach, 17, sin(dip * PI * 0.5))]);
    const neck = spot(root, [0, mix(mix(high + 9.5, top, 0.25), 12, dip), mix(mix(11.6, reach, 0.3), 15, dip) + coo * 2.4]);
    for (let i = 0; i < RINGS; i++) {
      const k = i / (RINGS - 1);
      const at = [0, 1, 2].map((n) => (1 - k) ** 2 * chest[n] + 2 * k * (1 - k) * neck[n] + k * k * skull[n]);
      const girth = mix(1.06, 0.66, k ** 0.8) * (1 + coo * 0.34 * sin(PI * clamp(k * 1.15)) + ruffle * 0.1);
      draw(`ring${i}`, all(move(...at), rotY(yaw + look * k), rotX(mix(0.75, 0.1, k) + dip * 0.9)), [girth, 1.05, girth]);
    }
    const face = all(move(...skull), rotY(yaw + look), rotZ(tilt), rotX(nod + bow * 0.5 + dip * 1.1), move(0, 2.2, 0.8));
    draw('head', face);
    if (blink > 0.5) draw('lid', face);

    // الحبوب: بتنط نطة صغيرة لما تنزل عالأرض
    (script.seeds ?? []).forEach(([x, z, lands, gone], i) => {
      if (t < lands || t >= gone) return;
      const y = max(0, 3.2 * sin(min(1, (t - lands) / 0.16) * PI));
      draw(`seed${i % 3}`, all(move(x, 0.6 + y, z), rotY(i * 1.3)), [1.3, 1.1, 2]);
    });

    // الرجلين
    for (const foot of feet) {
      const hip = spot(trunk, [foot.side * 3.8, -6, 0.5]);
      const tuck = up > 0.5 ? 1 - ease(brake * 1.4) : 0;
      const raise = foot.k < 1 ? sin(foot.k * PI) * 3.6 : 0;
      const sole = up > 0.5
        ? spot(root, [foot.side * 3.6, mix(1.2, 6.5, tuck), mix(5, -7, tuck)])
        : [foot.at[0], 0.5 + raise, foot.at[1]];
      draw('thigh', all(move(...hip), rotY(yaw)));
      const ankle = [sole[0], sole[1], sole[2]];
      const way = [0, 1, 2].map((n) => hip[n] - ankle[n]);
      const long = hypot(...way);
      draw('shin', all(move(...ankle.map((n, i) => n + way[i] / 2)), rotY(Math.atan2(way[0], way[2])), rotX(Math.acos(clamp(way[1] / long, -1, 1)))), [1.5, long, 1.5]);
      if (script.block && up <= 0.5) draw('grip', move(ankle[0], 0.5, ankle[2]));
      else draw('foot', all(move(...ankle), rotY(up > 0.5 ? yaw : foot.yaw), rotX(raise * 0.2 + tuck * 1.3)));
    }
  };

  let frame;
  let first;
  let done = 0;
  const fit = () => {
    const sharp = min(2.5, window.devicePixelRatio || 1);
    canvas.width = Math.round(canvas.clientWidth * sharp);
    canvas.height = Math.round(canvas.clientHeight * sharp);
  };
  const tick = (ms) => {
    first ??= ms;
    const t = (ms - first) / 1000;
    if (t - done > 1) done = t - 1; // كانت الصفحة مخفية
    for (; done < t; done += STEP) live(done);
    paint(t);
    frame = requestAnimationFrame(tick);
  };
  const start = () => {
    cancelAnimationFrame(frame);
    if (!script) return;
    first = undefined;
    done = 0;
    aim();
    if (document.documentElement.dataset.motion === 'less') {
      now = { ...REST, ...script(0) };
      low = now.sit;
      paint(0);
    } else frame = requestAnimationFrame(tick);
  };
  fit();
  start();
  return {
    play(next) {
      const { yaw } = now;
      script = next;
      if (script) carry = yaw - (script(0).yaw ?? 0);
      start();
    },
    stop() {
      cancelAnimationFrame(frame);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
