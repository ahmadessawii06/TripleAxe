// حركات الشخصيات. كل حركة: [مدتها, دالة بتاخد الوقت وبترجع زوايا المفاصل, سرعتها, أشياء معها]
export const REST = { x: 0, z: 0, h: 0, grow: 1, y: 0, yaw: 0, pitch: 0, roll: 0, tilt: 0, turn: 0, flip: 0, wings: 0.5, board: 0, re: 0, le: 0, rk: 0, lk: 0, head: [0, 0, 0], ra: [0, 0, 0], la: [0, 0, 0], rl: [0, 0, 0], ll: [0, 0, 0] };
export const sin = Math.sin;
export const PI = Math.PI;
const ease = (x) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const hold = (t, d, inn = 0.25, out = 0.3) => ease(t / inn) * ease((d - t) / out);

// الزوايا: x لقدام/لورا (سالب = لقدام)، z لبرا، y لفّة
// re/le: ثنية الكوع (سالب = لقدام)، rk/lk: ثنية الركبة (موجب = لورا)
// tilt: الجسم كله نايم لقدام، flip: شقلبة، turn: لفّة كاملة، x/h: مكانه بالمشهد، wings: فتحة الجناحات (0 مضمومات، 1 مفرودات)، board: اللوح الطاير، z: لقدام/لورا، grow: حجمه
const breathe = (t) => {
  const s = sin(t * 1.8);
  const sway = sin(t * 0.8);
  return { ra: [s * 0.04, 0, 0.09 + s * 0.03], la: [-s * 0.04, 0, -0.09 - s * 0.03], re: -0.16 - s * 0.05, le: -0.16 + s * 0.05, head: [sin(t * 1.3) * 0.03, sin(t * 0.7) * 0.12, sway * 0.02], roll: sway * 0.018, y: s * 0.12, pitch: 0.015 + s * 0.012 };
};
const walk = (t, k = 1, speed = 10) => {
  const s = sin(t * speed);
  const c = Math.cos(t * speed);
  return { ra: [s * 0.75 * k, 0, 0.07], la: [-s * 0.75 * k, 0, -0.07], re: (-0.35 - Math.max(0, -s) * 0.5) * k, le: (-0.35 - Math.max(0, s) * 0.5) * k, rl: [-s * 0.7 * k, 0, 0], ll: [s * 0.7 * k, 0, 0], rk: Math.max(0, c) * 1.05 * k, lk: Math.max(0, -c) * 1.05 * k, y: Math.abs(c) * 0.8 * k, yaw: 0, pitch: 0.07 * k, head: [-0.05 * k, -s * 0.06 * k, 0], roll: s * 0.025 * k };
};
// نزلة على الركب والرجلين ثابتات بالأرض
const crouch = (a) => ({ rl: [-a, 0, 0.04], ll: [-a, 0, -0.04], rk: a * 2, lk: a * 2, y: -12 * (1 - Math.cos(a)), pitch: a * 0.35 });
const bump = (t, at, d) => Math.max(0, sin(Math.min(1, Math.max(0, (t - at) / d)) * PI));
const flying = (t) => ({ ra: [-3 + sin(t * 3) * 0.06, 0, 0.05], re: 0, la: [0.25, 0, -0.22 + sin(t * 4) * 0.05], le: -0.1, rl: [0.12 + sin(t * 5) * 0.1, 0, 0.03], ll: [0.12 - sin(t * 5) * 0.1, 0, -0.03], rk: 0.2, lk: 0.35, wings: 1, head: [-0.85, 0, 0], y: 0, roll: sin(t * 2.6) * 0.1 });
const crawl = (t) => {
  const p = t * 6.5;
  const kick = sin(t * 15);
  return { ra: [-1.65 + 1.4 * sin(p), 0, 0.15 + Math.max(0, Math.cos(p)) * 0.55], la: [-1.65 - 1.4 * sin(p), 0, -0.15 - Math.max(0, -Math.cos(p)) * 0.55], re: -0.25 - Math.max(0, Math.cos(p)) * 0.8, le: -0.25 - Math.max(0, -Math.cos(p)) * 0.8, rl: [kick * 0.35, 0, 0.03], ll: [-kick * 0.35, 0, -0.03], rk: 0.25 + Math.max(0, kick) * 0.35, lk: 0.25 + Math.max(0, -kick) * 0.35, head: [-0.7, sin(p) * 0.35, 0], roll: sin(p) * 0.2, y: sin(p * 2) * 0.5 };
};
// بيخلط وضعيتين: k = 0 الأولى، 1 الثانية
function mix(a, b, k) {
  const out = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const from = a[key] ?? REST[key];
    const to = b[key] ?? REST[key];
    out[key] = Array.isArray(from) ? from.map((v, i) => v + (to[i] - v) * k) : from + (to - from) * k;
  }
  return out;
}
// حركة بنص وضعيتها الطبيعية: بتدخل وبتطلع بنعومة
const during = (d, pose, inn = 0.4, out = 0.45, more) => [d, (t) => { const to = pose(t); return { ...mix(breathe(t), to, hold(t, d, inn, out)), turn: to.turn ?? 0 }; }, 1, more];

// الافتتاحية (boot/Friend.jsx): متخبّي ورا حرفه، بيطلّ وإيديه على حافته، بيعمل شغلته وبيرجع ينزل
const peek = (t) => {
  const b = breathe(t);
  return { ...b, ra: [-1.36, 0.12, 0.06], la: [-1.36, -0.12, -0.06], re: -0.3, le: -0.3, pitch: 0.1, head: [0.22 + sin(t * 1.3) * 0.03, sin(t * 0.9) * 0.1, 0] };
};
// قاعد على كرسي الملك، وإيديه عالجوانب (hero/throne.js)
const king = (t) => ({ rl: [-1.5, -0.14, 0], ll: [-1.5, 0.14, 0], rk: 1.42, lk: 1.42, y: -4.4 + sin(t * 2.1) * 0.08, ra: [0.05, 0, 0.34], la: [0.05, 0, -0.34], re: -1.5, le: -1.5, head: [0.2 + sin(t * 1.3) * 0.03, sin(t * 0.7) * 0.14, 0] });
const HIDDEN = -36;
// d: طول الطلّة كلها.
const popUp = (d, pose, more) => [d, (t) => {
  const k = Math.min(1, t / 0.34) - 1;
  const up = (1 + 2.2 * k ** 3 + 1.2 * k ** 2) * (1 - ease((t - d + 0.3) / 0.3));
  const to = pose(t);
  return { ...to, h: HIDDEN * (1 - up) + (to.h ?? 0) * Math.min(1, Math.max(0, up)) };
}, 1, more];
export const LET_GO = 0.74; // متى الحبوب بتطلع من إيده
const feed = (arm) => {
  const [near, elbow, far, side] = arm === 'ra' ? ['ra', 're', 'la', 1] : ['la', 'le', 'ra', -1];
  return popUp(1.6, (t) => {
    const rest = peek(t);
    const wind = { ...rest, [near]: [-3.5, 0, 0.35 * side], [elbow]: -0.75, [far]: [-1.1, 0, -0.3 * side], pitch: -0.2, yaw: 0.5 * side, h: 1.5, head: [0.1, -0.3 * side, 0] };
    const go = { ...rest, [near]: [-1.25, -0.35 * side, 0.05 * side], [elbow]: -0.05, pitch: 0.34, yaw: -0.35 * side, h: 3, head: [0.05, 0.2 * side, 0] };
    if (t < 1.1) return mix(wind, go, ease((t - 0.6) / 0.2));
    return mix(go, rest, ease((t - 1.1) / 0.3));
  }, { grain: [0.05, LET_GO, near] });
};

const ears = (side) => during(2, (t) => ({ ra: [0, -1.5, 1.5], la: [0, 1.5, -1.5], re: -2.2, le: -2.2, yaw: side * 0.4, head: [-0.42, side + sin(t * 16) * 0.07, 0.06], pitch: -0.05, rl: [-0.12, 0, 0.03], ll: [-0.12, 0, -0.03], rk: 0.24, lk: 0.24, y: -0.3 }), 0.14, 0.4);

const WAWA = 4.6; // على طول صوت ميسي
const MIDDLE = -11; // نص الشاشة بالنسبة لمكانه
export const MOVES = {
  idle: [0, breathe],
  water: [0, breathe],
  walk: [0, walk],
  'feed-right': feed('ra'),
  'feed-left': feed('la'),
  hide: [0, (t) => ({ ...breathe(t), h: HIDDEN })],
  king: [0, king],
  // الكرسي بينزل من السما وهو قاعد عليه
  'king-in': [1, (t) => ({ ...king(t), h: t < 0.5 ? 64 * (1 - (t / 0.5) ** 2) : 3 * bump(t, 0.5, 0.22), head: [0.1 + 0.5 * bump(t, 0.5, 0.4), 0, 0] }), 1, { land: 0.9, fx: [[0.5, 'dust', 22]] }],
  'king-palm': [2.2, (t) => mix(king(t), { ...king(t), ra: [-1.75, 0.5, 0], re: -0.72, head: [0.42, sin(t * 6) * 0.14, 0], pitch: 0.14 }, hold(t, 2.2, 0.25, 0.4))],

  // الدخلات: أول ما يوصل مكانه بطلع السؤال. الرقم الأخير: سرعة الدخلة
  'walk-in': [1.25, (t) => { const k = ease((t - 0.95) / 0.3); return { ...mix(walk(t), breathe(t), k), x: 42 * (1 - Math.min(1, t / 1.1)), yaw: -0.8 * (1 - k) }; }, 1.55],
  'fly-in': [1.9, (t) => {
    const go = Math.min(1, t / 1.45);
    const up = ease((t - 0.95) / 0.5);
    const air = mix({ ...flying(t), tilt: 1.35, yaw: -0.8 }, { ...crouch(0.25), ra: [-0.4, 0, 0.9], la: [-0.4, 0, -0.9], re: -0.4, le: -0.4, yaw: 0, tilt: 0 }, up);
    const land = bump(t, 1.4, 0.45);
    return { ...(t < 1.4 ? air : { ...breathe(t), ...crouch(0.62 * land), ra: [-0.5 * land, 0, 0.1 + 0.6 * land], la: [0.4 * land, 0, -0.1 - 0.6 * land] }), x: 46 * (1 - go) ** 1.7, h: 26 * (1 - ease(go)) + sin(go * PI) * 5, wings: 1 - 0.5 * ease((t - 1.45) / 0.3) };
  }, 1.9, { trail: 'spark', land: 1.45, fx: [[1.42, 'dust', 10]] }],
  'swim-in': [2.1, (t) => { const go = Math.min(1, t / 1.65); const k = ease((t - 1.3) / 0.55); return { ...mix({ ...crawl(t), tilt: 1.35, yaw: -0.8 }, { ...breathe(t), tilt: 0 }, k), x: 46 * (1 - go) ** 1.35, h: (6 + sin(t * 4) * 1.5) * (1 - k) }; }, 2, { trail: 'bubble', land: 1.6 }],
  'flip-in': [1.7, (t) => {
    const x = 44 * (1 - Math.min(1, t / 1.25)) ** 1.15;
    if (t < 0.6) return { ...walk(t, 1.25, 14), x, yaw: -0.8, pitch: 0.2 };
    const a = Math.min(1, (t - 0.6) / 0.65);
    const tuck = sin(a * PI);
    const land = bump(t, 1.22, 0.42);
    return { x, h: tuck * 15, flip: ease(a) * PI * 2, yaw: -0.8 * (1 - ease((t - 1.1) / 0.3)), ...(a < 1 ? { rl: [-1.7 * tuck, 0, 0], ll: [-1.7 * tuck, 0, 0], rk: 2 * tuck, lk: 2 * tuck, ra: [-1.3 * tuck, 0, 0.2], la: [-1.3 * tuck, 0, -0.2], re: -1.1 * tuck, le: -1.1 * tuck, head: [0.4 * tuck, 0, 0] } : { ...breathe(t), ...crouch(0.7 * land), ra: [-0.6 * land, 0, 0.1 + 0.7 * land], la: [-0.6 * land, 0, -0.1 - 0.7 * land] }) };
  }, 1.75, { land: 1.3, fx: [[1.25, 'dust', 10]] }],
  // بيدخل بظهره مون ووك وبعدين بلف عليك
  'moon-in': [2, (t) => { const k = ease((t - 1.5) / 0.4); return { ...mix(moon(t), breathe(t), k), x: 42 * (1 - Math.min(1, t / 1.55)), yaw: 1.75 * (1 - k) }; }, 1.9],

  // بينزل من السما وبيهبط على ركبة
  'drop-in': [1.75, (t) => {
    const fall = Math.min(1, t / 0.75);
    const down = ease((1.55 - t) / 0.45);
    const kneel = { rl: [-1.45, 0, 0.1], rk: 1.5, ll: [-0.1, 0, -0.1], lk: 1.6, y: -6, pitch: 0.55, ra: [-0.75, 0.1, 0.1], re: -0.1, la: [0.7, 0, -1], le: -0.3, head: [-0.1, 0, 0], wings: 1 };
    if (t < 0.75) return { h: 48 * (1 - fall * fall), rl: [-0.5, 0, 0.1], rk: 0.9, ll: [0.1, 0, -0.1], lk: 0.5, ra: [0, 0, 2.3], la: [0, 0, -2.3], wings: 1, head: [0.4, 0, 0] };
    return mix(breathe(t), kneel, down);
  }, 1.55, { land: 1.2, fx: [[0.75, 'dust', 18]] }],
  // بيزحط على ركبه
  'slide-in': [1.75, (t) => { const go = 1 - (1 - Math.min(1, t / 1.05)) ** 2; const k = ease((t - 1.15) / 0.5); return mix({ rl: [0.15, 0, 0.12], ll: [0.15, 0, -0.12], rk: 1.45, lk: 1.45, y: -6, pitch: -0.35, yaw: -0.8, ra: [-0.3, 0, 1.9], la: [-0.3, 0, -1.9], re: -0.4, le: -0.4, head: [-0.35, 0, 0], wings: 1, x: 44 * (1 - go) }, { ...breathe(t), x: 0 }, k); }, 1.6, { trail: 'dust' }],
  // بيتدحرج زي الطابة
  'roll-in': [1.7, (t) => { const go = Math.min(1, t / 1.05); const k = ease((t - 0.95) / 0.35); return { ...mix({ rl: [-2, 0, 0], ll: [-2, 0, 0], rk: 2.1, lk: 2.1, ra: [-1.1, 0, 0], la: [-1.1, 0, 0], re: -1.2, le: -1.2, head: [0.8, 0, 0], pitch: 0.7, y: -4, yaw: -0.95, wings: 0 }, breathe(t), k), flip: go * PI * 4, x: 44 * (1 - go) }; }, 1.6, { trail: 'dust', land: 1.15 }],
  // بيلف زي الإعصار
  'spin-in': [1.7, (t) => { const go = Math.min(1, t / 1.25); const k = ease((t - 1.05) / 0.4); return { ...mix({ ra: [0, 0, 1.45], la: [0, 0, -1.45], wings: 1, rl: [0, 0, 0.05], ll: [-0.6, 0, 0], lk: 1.4 }, breathe(t), k), turn: (1 - (1 - go) ** 1.6) * PI * 6, x: 44 * (1 - go) ** 1.3, h: sin(go * PI) * 5 }; }, 1.6, { trail: 'dust' }],
  // راكب لوح طاير
  'board-in': [2.1, (t) => { const go = Math.min(1, t / 1.45); const k = ease((t - 1.5) / 0.4); return { ...mix({ ...ride(t), yaw: 0.25 }, breathe(t), k), x: 46 * (1 - go) ** 1.8, h: (5 + sin(t * 5) * 1.2) * (1 - ease((t - 1.2) / 0.4)) }; }, 1.75, { trail: 'spark', land: 1.6 }],
  // بيركض وإيديه لورا
  'dash-in': [1.3, (t) => { const k = ease((t - 0.95) / 0.3); return { ...mix({ ...walk(t, 1.2, 17), ra: [1.25, 0, 0.25], la: [1.25, 0, -0.25], re: 0, le: 0, pitch: 0.5, head: [-0.5, 0, 0], yaw: -0.85, wings: 0.8 }, breathe(t), k), x: 46 * (1 - Math.min(1, t / 1.05)) }; }, 1.7, { trail: 'dust' }],

  // راكب عربية أو قارب: بيوصل، بينط عنها، وهي بتروح
  'cart-in': mount('cart', 14, { ride: (t) => ({ ...crouch(0.2), ra: [-2.6 + sin(t * 9) * 0.2, 0, 0.4], la: [-0.7, 0, -0.5], roll: sin(t * 14) * 0.04 }), lift: 4.5 }),
  'boat-in': mount('boat', 4, { ride: (t) => ({ ...seat, ra: [-1.1 + sin(t * 7) * 0.4, 0, 0.35], la: [-1.1 + sin(t * 7) * 0.4, 0, -0.35], re: -0.5, le: -0.5, roll: sin(t * 4) * 0.05 }), float: 1, trail: 'bubble' }),

  // دخلات الإند: قاعد على شولكر طاير، أو راكب التنين ونازل من السما
  'shulker-in': mount('shulker', 14.4, { ride: (t) => ({ ...seat, rk: 0.9 + sin(t * 9) * 0.35, lk: 0.9 - sin(t * 9) * 0.35, ra: [-2.7 + sin(t * 10) * 0.2, 0, 0.35], la: [0.35, 0, -0.45], roll: sin(t * 5) * 0.06 }), float: 7, high: 10, trail: 'ender', park: [6, -13, 0.85], after: 'peek', sound: [[1.6, 'pop']] }),
  'dragon-in': mount('dragon', 17.6, { ride: (t) => ({ ...astride, ra: [-2.8 + sin(t * 9) * 0.2, 0, 0.35], la: [-1, -0.2, -0.1], pitch: 0.12 }), high: 30, rise: 9, park: [2, -30, -0.3], trail: 'ender', after: 'fly', sound: [[0.1, 'flap'], [0.6, 'flap'], [1.1, 'flap'], [1.7, 'flap']] }),

  // دخلات النذر: راكب سترايدر بيمشي، أو غاست طاير
  'strider-in': mount('strider', 23.2, { bounce: 0.8, ride: (t) => ({ ...astride, ra: [-1.3, 0.3, 0.1], la: [-2.6 + sin(t * 9) * 0.25, 0, -0.35], roll: sin(t * 9) * 0.05 }), park: [7, -15, 0.7], trail: 'fire', sound: [[0.2, 'step'], [0.45, 'step'], [0.7, 'step'], [0.95, 'step']] }),
  'ghast-in': mount('ghast', 27.3, { ride: (t) => ({ ...seat, rk: 0.8 + sin(t * 7) * 0.3, lk: 0.8 - sin(t * 7) * 0.3, ra: [-2.7 + sin(t * 9) * 0.2, 0, 0.35], la: [0.3, 0, -0.4] }), float: 1.5, high: 14, rise: 5, park: [6, -16, 0.8], trail: 'smoke', after: 'fly' }),

  // بيطلع من بوابة النذر
  'portal-in': [1.9, (t) => { const k = ease((t - 1.1) / 0.3); const go = ease((t - 0.3) / 0.8); return { ...mix({ ...walk(t, 0.9), yaw: 0.35, wings: 0 }, breathe(t), k), z: -11 + go * 11, grow: t < 0.3 ? 0 : 1 }; }, 1.45, { mate: 'portal', after: 'gone', at: (t) => ({ x: 0, y: 0, z: -7, yaw: -0.1, grow: ease(t / 0.3), gait: 1 }), land: 1.12, fx: [[0.4, 'ender', 14], [0.7, 'ender', 10]] }],
  // إندر بيرل: خط بنفسجي وبيظهر
  'pearl-in': [1.6, (t) => { const go = Math.min(1, t / 0.7); const k = ease((t - 0.7) / 0.25); return { ...mix({ ra: [0, 0, 1.6], la: [0, 0, -1.6], rl: [-0.6, 0, 0], rk: 1, wings: 1 }, breathe(t), ease((t - 1) / 0.35)), x: 46 * (1 - go), h: sin(go * PI) * 14, grow: k, turn: k * PI * 2 }; }, 1.45, { land: 1.1, trail: 'ender', fx: [[0.7, 'ender', 30]] }],
  // بيطلع من تحت الأرض
  'dig-in': [1.7, (t) => { const k = ease((t - 0.35) / 0.4); const over = bump(t, 0.6, 0.55); const land = bump(t, 1.1, 0.35); return { ...mix({ ...breathe(t), ra: [-2.9, 0, 0.2], la: [-2.9, 0, -0.2], wings: 0 }, breathe(t), ease((t - 0.8) / 0.35)), ...(land ? crouch(0.5 * land) : {}), y: -44 * (1 - k) + (land ? crouch(0.5 * land).y : 0), h: over * 10 }; }, 1.45, { clip: true, land: 1.2, fx: [[0.02, 'dirt', 10], [0.2, 'dirt', 12], [0.4, 'dirt', 22], [0.55, 'dirt', 14]] }],
  // تي إن تي بتنزل بنص الشاشة وبتنفجر، والانفجار بطيّره لمكانه
  'tnt-in': [2.1, (t) => { const a = Math.min(1, Math.max(0, (t - 0.85) / 0.8)); const land = bump(t, 1.62, 0.4); return { ...breathe(t), ...(a < 1 ? { ra: [-0.6, 0, 1.9], la: [-0.6, 0, -1.9], rl: [-0.8, 0, 0.3], ll: [-0.3, 0, -0.3], rk: 1, lk: 0.6, wings: 1 } : { ...crouch(0.65 * land), wings: 1 }), grow: ease((t - 0.85) / 0.1), x: MIDDLE * (1 - a), h: t < 0.4 ? 70 * (1 - (t / 0.4) ** 2) : sin(a * PI) * 24, flip: -ease(a) * PI * 2 }; }, 1.5, { mate: 'tnt', after: 'gone', at: (t, me) => ({ x: MIDDLE, z: 4, yaw: 0, y: t < 0.85 ? me.h : 0, grow: t > 0.85 ? 0 : 1 + Math.max(0, sin(t * 26)) * 0.12 * ease((t - 0.4) / 0.4) }), land: 1.66, sound: [[0.85, 'boom']], fx: [[0.4, 'dust', 8], [0.85, 'smoke', 40], [0.87, 'fire', 30]] }],

  // ===== من فوق =====
  // ماشي عالسقف بالمقلوب، وبعدين بيوقع ويعدل حاله
  'ceiling-in': [2.1, (t) => { const go = Math.min(1, t / 1.05); const k = ease((t - 1.05) / 0.45); const land = bump(t, 1.52, 0.4); return { ...mix(walk(t), { ...breathe(t), ...(land ? crouch(0.6 * land) : {}) }, k), x: -46 * (1 - go), yaw: 0.9 * (1 - k), h: 40 * (1 - ((Math.max(0, t - 1.05) / 0.47) < 1 ? (Math.max(0, t - 1.05) / 0.47) ** 2 : 1)), flip: PI * (1 + k), turn: PI * (1 - k) }; }, 1.75, { land: 1.54, fx: [[1.52, 'dust', 10]] }],
  // ===== من الزوايا =====
  // نيزك من الزاوية اليسار فوق
  'meteor-in': [1.8, (t) => { const go = Math.min(1, t / 0.95); const k = ease((t - 0.95) / 0.12); const land = bump(t, 0.95, 0.65); return { ...mix({ rl: [-1.8, 0, 0], ll: [-1.8, 0, 0], rk: 2, lk: 2, ra: [-1.1, 0, 0], la: [-1.1, 0, 0], re: -1.2, le: -1.2, head: [0.7, 0, 0], wings: 0 }, { ...breathe(t), ...crouch(0.95 * land), wings: land }, k), x: -56 * (1 - go), h: 74 * (1 - go), flip: go * PI * 6 }; }, 1.5, { trail: 'fire', land: 1.15, sound: [[0.95, 'boom']], fx: [[0.95, 'dirt', 24], [0.97, 'smoke', 12]] }],
  // بينقضّ زي التنين من الزاوية اليمين فوق، وبيلف حوالين الشاشة
  'swoop-in': [2, (t) => { const a = Math.min(1, t / 1.35); const k = ease((t - 1.15) / 0.4); const land = bump(t, 1.45, 0.35); return { ...mix({ ...flying(t), tilt: 1.15, yaw: -1.1 + ease((a - 0.35) / 0.4) * 2.2 }, { ...breathe(t), ...(land ? crouch(0.45 * land) : {}), tilt: 0 }, k), x: 44 * (1 - a) - sin(a * PI) * 52, h: 66 * (1 - a) ** 1.5 + sin(a * PI) * 10, wings: 1 }; }, 1.6, { trail: 'spark', land: 1.45 }],
  // صاروخ من الزاوية اليسار تحت
  'rocket-in': [2, (t) => { const a = Math.min(1, t / 1.25); const k = ease((t - 0.95) / 0.35); const land = bump(t, 1.24, 0.45); return { ...mix({ ra: [-3.05, 0, 0.05], la: [-3.05, 0, -0.05], re: 0, le: 0, rl: [0.1, 0, 0], ll: [0.1, 0, 0], head: [-0.4, 0, 0], wings: 0.2 }, { ...breathe(t), ...(land ? crouch(0.6 * land) : {}), wings: 1 }, k), x: -48 * (1 - a), h: -74 * (1 - a) + sin(a * PI) * 58, roll: -0.5 * (1 - k), turn: a * PI * 4 }; }, 1.5, { trail: 'fire', land: 1.27, fx: [[1.25, 'dust', 10]] }],
  // ===== من تحت =====
  // بينط من تحت الشاشة لفوق وبينزل بشقلبة
  'launch-in': [2, (t) => { const a = Math.min(1, t / 1.25); const spin = ease((t - 0.45) / 0.65); const land = bump(t, 1.24, 0.45); return { ...mix({ ra: [-2.9, 0, 0.3], la: [-2.9, 0, -0.3], re: 0, le: 0, rl: [0.15, 0, 0.1], ll: [0.15, 0, -0.1], wings: 1 }, { ...breathe(t), ...(land ? crouch(0.7 * land) : {}), wings: 1 }, ease((t - 0.95) / 0.3)), h: a < 1 ? -84 + 336 * a - 252 * a * a : 0, flip: spin * PI * 2 }; }, 1.55, { land: 1.27, trail: 'spark', fx: [[1.25, 'dust', 12]] }],
  // ===== من نص الشاشة =====
  // نقطة صغيرة بتلف لولب وبتكبر
  'spiral-in': [2, (t) => { const a = Math.min(1, t / 1.25); const r = 26 * (1 - a); const w = a * PI * 3.5; const k = ease((t - 1.05) / 0.4); return { ...mix({ ra: [0, 0, 1.5], la: [0, 0, -1.5], rl: [-0.5, 0, 0.1], ll: [0.3, 0, -0.1], rk: 0.8, wings: 1 }, breathe(t), k), x: MIDDLE * (1 - ease(a)) + sin(w) * r, h: 26 * (1 - ease(a)) + (Math.cos(w) - 1) * r * 0.4 * (1 - a) + sin(a * PI) * 6, turn: ease(a) * PI * 4, grow: 0.05 + 0.95 * ease(t / 1.1) }; }, 1.6, { trail: 'ender', land: 1.3 }],
  // بيطلع كبير بنص الشاشة قدام الكاميرا، وبينط لورا لمكانه
  'close-in': [2, (t) => { const pop = ease(t / 0.25); const a = Math.min(1, Math.max(0, (t - 0.75) / 0.55)); const land = bump(t, 1.28, 0.4); return { ...mix({ ra: [-2.5 + sin(t * 16) * 0.3, 0, 0.55], re: -0.4, la: [0.1, 0, -0.5], le: -0.6, head: [0.1, 0, 0.18], wings: 0.9, yaw: 0.45 }, { ...breathe(t), ...(land ? crouch(0.55 * land) : {}) }, ease(a * 1.4)), grow: pop * (1.55 - 0.55 * a), x: MIDDLE * (1 - a), h: 12 * (1 - a) + sin(a * PI) * 18, flip: -ease(a) * PI * 2 }; }, 1.6, { land: 1.32, fx: [[0.02, 'spark', 16], [1.3, 'dust', 8]] }],
  // ===== دخلات غريبة =====
  // خربان: بيظهر وبيختفي بأماكن الشاشة قبل ما يزبط
  'glitch-in': [1.9, (t) => { const spots = [[-34, 48, PI], [-4, -34, 0], [-30, 10, 0.4]]; const n = Math.floor(t / 0.36); const inside = (t % 0.36) / 0.36; const spot = spots[n]; const k = ease((t - 1.1) / 0.3); return spot ? { ...breathe(t), ra: [-1.4 * (n % 2), 0, 1.4], la: [0, 0, -1.4], wings: n % 2, x: spot[0], h: spot[1], flip: spot[2], grow: inside < 0.8 ? 1 : 0 } : { ...mix({ ra: [0, 0, 1.6], la: [0, 0, -1.6], wings: 1 }, breathe(t), k), grow: ease((t - 1.08) / 0.12) }; }, 1.6, { land: 1.3, fx: [[0.01, 'spark', 8], [0.36, 'spark', 8], [0.72, 'spark', 8], [1.08, 'spark', 24]] }],
  // طابة: بتنطنط من اليسار
  'bounce-in': [1.9, (t) => { const a = Math.min(1, t / 1.25); const k = ease((t - 1.2) / 0.3); return { ...mix({ rl: [-2, 0, 0], ll: [-2, 0, 0], rk: 2.1, lk: 2.1, ra: [-1.1, 0, 0], la: [-1.1, 0, 0], re: -1.2, le: -1.2, head: [0.8, 0, 0], pitch: 0.7, y: -4, yaw: 0.95, wings: 0 }, breathe(t), k), flip: a * PI * 4, x: -58 * (1 - a), h: Math.abs(Math.cos(a * PI * 2.5)) * 34 * (1 - a) }; }, 1.6, { land: 1.35, fx: [[0.25, 'dust', 6], [0.75, 'dust', 6], [1.25, 'dust', 8]] }],

  // ===== بيرمي الأغراض لمكانها. release: لحظة ما بتطلع من إيده =====
  throw: during(0.85, (t) => { const go = ease((t - 0.2) / 0.16); return { ra: [-3.1 + go * 2.1, 0, 0.3 - go * 0.4], re: -1.2 + go * 1.1, la: [-1 + go * 1.4, 0, -0.4], yaw: 0.55 - go * 1.05, pitch: -0.15 + go * 0.4, rl: [-0.3 + go * 0.6, 0, 0], ll: [0.25 - go * 0.6, 0, 0], head: [0, 0.3 - go * 0.5, 0] }; }, 0.12, 0.3, { release: 0.3 }),
  lob: during(0.9, (t) => { const go = ease((t - 0.18) / 0.22); return { ...crouch(0.35 * (1 - go)), ra: [0.9 - go * 2.9, 0, 0.15], re: -0.15, la: [-0.3, 0, -0.5], yaw: -0.2, pitch: 0.2 - go * 0.3, head: [-0.1 * go, -0.2, 0] }; }, 0.14, 0.3, { release: 0.34 }),
  kick: during(0.95, (t) => { const go = ease((t - 0.28) / 0.13); return { ra: [-0.4 + go * 0.9, 0, 0.6], la: [-0.4 - go * 0.7, 0, -0.7], rl: [0.8 - go * 2.1, 0, 0], rk: 1 - go, yaw: -0.35, pitch: 0.15 - go * 0.35, head: [0.35, 0, 0] }; }, 0.12, 0.3, { release: 0.16 }),
  summon: during(1, (t) => { const go = ease((t - 0.2) / 0.2); return { ...crouch(0.4 * (1 - go)), ra: [-1.1 - go * 1.6, 0, 0.25 + go * 0.4], la: [-1.1 - go * 1.6, 0, -0.25 - go * 0.4], re: -1 + go * 0.8, le: -1 + go * 0.8, head: [-0.35 * go, 0, 0], wings: go, h: go * 1.5 }; }, 0.12, 0.3, { release: 0.3, fx: [[0.3, 'spark', 14]] }),

  // بيحكي: إيديه بتشرح والراس بهز
  talk: during(2.6, (t) => ({ ...breathe(t), ra: [-0.55 + sin(t * 6) * 0.16, -0.25, 0.18], re: -1.05 + sin(t * 6 - 0.7) * 0.35, la: [-0.3 + sin(t * 4.3 + 1) * 0.14, 0.15, -0.16], le: -0.85 + sin(t * 4.3 + 0.3) * 0.3, head: [sin(t * 7) * 0.06, sin(t * 2.6) * 0.18, sin(t * 3.4) * 0.05], yaw: sin(t * 2.6 - 0.4) * 0.08 }), 0.25),
  point: during(2.2, (t) => ({ ...breathe(t), ra: [-1.45, -0.35, 0], re: -0.05 - Math.abs(sin(t * 5)) * 0.35, la: [0.1, 0, -0.55], le: -1.5, head: [0.1, 0.32, 0], yaw: 0.22, roll: -0.04 })),
  think: during(3.8, (t) => ({ ...breathe(t), ra: [-1.12, 0.45, 0], re: -1.4 + sin(t * 5) * 0.06, la: [-0.75, -0.75, 0.1], le: -1.05, head: [0.02 + sin(t * 1.6) * 0.05, 0.25 + sin(t * 1.1) * 0.12, 0.12], roll: 0.03, ll: [0, 0, -0.1] })),
  look: during(3.4, (t) => ({ ...breathe(t), ra: [-1.75, 0.45, 0.25], re: -0.95, head: [0, sin(t * 2) * 0.7, 0], yaw: sin(t * 2 - 0.45) * 0.3, pitch: 0.12 })),
  wave: during(2.4, (t) => ({ ...breathe(t), ra: [-0.2, 0, 2.2 + sin(t * 11) * 0.25], re: -0.25 + sin(t * 11 - 0.9) * 0.3, la: [0, 0, -0.18], head: [-0.04, 0, -0.13], roll: 0.05 }), 0.3),
  stretch: during(3, (t) => ({ ...breathe(t), ra: [0, 0, 2.85], la: [0, 0, -2.85], re: -0.35, le: -0.35, head: [-0.42, 0, 0], pitch: -0.13, y: 0.4, roll: sin(t * 2.2) * 0.16 }), 0.6, 0.5),
  tap: during(3, (t) => ({ ...breathe(t), ra: [-0.7, 0.75, 0], re: -1.25, la: [-0.85, -0.75, 0], le: -1.25, rl: [-Math.max(0, sin(t * 11)) * 0.3, 0, 0.05], head: [0.06, -0.25, 0.06], roll: -0.03 })),
  dig: during(2.4, (t) => { const s = sin(t * 10); return { ...breathe(t), ra: [-1.75 + s * 0.6, -0.15, 0], re: -0.75 + sin(t * 10 - 0.9) * 0.55, la: [-0.5, 0, -0.2], le: -0.7, head: [0.2, 0.1, 0], yaw: 0.12 + s * 0.1, pitch: 0.12 + s * 0.05, ll: [-0.25, 0, 0], rl: [0.2, 0, 0] }; }),
  nod: [0.9, (t) => ({ ...breathe(t), head: [Math.abs(sin(t * 9)) * 0.35, 0, 0], ra: [-0.9 * hold(t, 0.9, 0.15), 0, 0.12], re: -1.5 * hold(t, 0.9, 0.15) })],
  jump: [0.8, (t) => { const k = hold(t, 0.8, 0.12, 0.15); return { ra: [-2.6 * k, 0, 0.3], la: [-2.6 * k, 0, -0.3], rl: [-0.9 * k, 0, 0], rk: 1.3 * k, ll: [0.45 * k, 0, 0], lk: 0.7 * k, head: [-0.2 * k, 0, 0] }; }],

  // بيربّع وبطير بالهوا
  float: during(4.6, (t) => ({ ...lotus, ra: [-0.55, -0.2, 0.3], la: [-0.55, 0.2, -0.3], re: -0.75, le: -0.75, h: 7 + sin(t * 2.4) * 1.4, head: [0.12, 0, sin(t * 1.2) * 0.05], roll: sin(t * 1.2) * 0.05 }), 0.8, 0.7),
  // بيقلع، بلف لفة كاملة بالهوا، وبنزل
  fly: during(4.2, (t) => { const a = ease((t - 0.5) / 3.1) * PI * 2; return { ...flying(t), tilt: 1.2, h: 9 + sin(t * 2.2) * 2, x: -sin(a) * 7, turn: a, roll: 0.22, wings: 1 }; }, 0.6, 0.6),
  swim: during(4.4, (t) => ({ ...crawl(t), tilt: 1.3, yaw: -0.75, h: 5 + sin(t * 3) * 1.3, x: -sin(t * 1.43) * 6 }), 0.7, 0.7),
  backflip: [1.75, (t) => {
    const dip = bump(t, 0, 0.5);
    const a = Math.min(1, Math.max(0, (t - 0.38) / 0.75));
    const tuck = sin(a * PI);
    const land = bump(t, 1.1, 0.5);
    if (a > 0 && a < 1) return { flip: -ease(a) * PI * 2, h: tuck * 15, rl: [-1.6 * tuck, 0, 0], ll: [-1.6 * tuck, 0, 0], rk: 1.9 * tuck, lk: 1.9 * tuck, ra: [-2.4 + a * 1.6, 0, 0.2], la: [-2.4 + a * 1.6, 0, -0.2], re: -0.9 * tuck, le: -0.9 * tuck, head: [-0.3 * tuck, 0, 0] };
    const k = Math.max(dip, land);
    return { ...breathe(t), ...crouch(0.7 * k), flip: a < 1 ? 0 : -PI * 2, ra: [(a < 1 ? 0.9 : -0.8) * k, 0, 0.1 + 0.25 * k], la: [(a < 1 ? 0.9 : -0.8) * k, 0, -0.1 - 0.25 * k] };
  }],
  moonwalk: during(3.6, (t) => ({ ...moon(t), yaw: 1.7, x: -sin((t / 3.6) * PI) * 9 })),

  // بلف وبفرجيك الكيب والجناحات
  show: during(3.4, (t) => ({ ...breathe(t), turn: ease(t / 0.7) * PI + ease((t - 2.4) / 0.7) * PI, wings: 1, ra: [0.1, 0, 0.75], la: [0.1, 0, -0.75], re: -0.3, le: -0.3, head: [-0.1, sin(t * 2) * 0.2, 0] }), 0.3, 0.3),

  // الزعل
  shake: during(1.5, (t) => ({ head: [0.25, sin(t * 13) * 0.5, 0], yaw: sin(t * 13 - 0.6) * 0.06, ra: [0.1, 0, 0.5], la: [0.1, 0, -0.5], re: -1.35, le: -1.35, pitch: 0.06 }), 0.18, 0.3),
  // الحمامة بتهدل بصوت عالي: بسكّر ذانه وبطلّع عليها
  'ears-left': ears(-0.55),
  'ears-right': ears(0.3),
  facepalm: during(2.1, (t) => ({ ra: [-1.75, 0.5, 0], re: -0.72, la: [0.1, 0, -0.1], le: -0.15, head: [0.42, sin(t * 6) * 0.14, 0], pitch: 0.14, roll: 0.03 }), 0.25, 0.4),
  slump: during(2, (t) => ({ ...crouch(0.28), head: [0.66, sin(t * 3) * 0.1, 0], ra: [-0.42, 0, sin(t * 4) * 0.07], la: [-0.42, 0, sin(t * 4) * 0.07], re: -0.1, le: -0.1, pitch: 0.34 }), 0.3, 0.45),

  // الفرح
  cheer: during(2.6, (t) => { const j = Math.abs(sin(t * 6)); const d = (1 - j) ** 2; return { ...crouch(0.5 * d), h: j * 5.5, ra: [0, 0, 2.35 + sin(t * 12) * 0.25], la: [0, 0, -2.35 - sin(t * 12) * 0.25], re: -0.5 * d, le: -0.5 * d, head: [-0.2, sin(t * 6) * 0.15, 0] }; }, 0.2, 0.3),
  spin: [1.6, (t) => { const k = hold(t, 1.6, 0.2, 0.4); return { ra: [0, 0, 1.5 * k], la: [0, 0, -1.5 * k], re: -0.5 * k, le: -0.5 * k, h: sin(Math.min(1, t / 1.15) * PI) * 7, turn: ease(t / 1.15) * PI * 2, rl: [-0.7 * k, 0, 0], rk: 1.4 * k, ll: [0.1 * k, 0, 0] }; }],
  dance: during(3.4, (t) => { const s = sin(t * 8); const b = Math.abs(Math.cos(t * 8)); return { ...crouch(0.12 + b * 0.24), ra: [-0.8 - s * 0.7, 0.2, 0.2], la: [-0.8 + s * 0.7, -0.2, -0.2], re: -1.4 + s * 0.4, le: -1.4 - s * 0.4, roll: -s * 0.1, yaw: s * 0.3, head: [b * 0.12, -s * 0.2, s * 0.14] }; }, 0.25, 0.35),
  pump: during(2.2, (t) => { const s = Math.abs(sin(t * 6)); return { ...crouch(0.4 * (1 - s)), ra: [-2.5 + (1 - s) * 0.7, 0, 0.15], re: -0.15 - (1 - s) * 1.3, la: [0.1, 0, -0.5], le: -1.5, head: [-0.15 + s * 0.1, 0, 0], h: s * 2.4 }; }, 0.2, 0.3),

  // ===== قعدة ونومة =====
  sit: during(6.5, (t) => ({ ...seat, ra: [0.55, 0, 0.3], la: [0.55, 0, -0.3], re: 0, le: 0, pitch: -0.18, rk: 0.1 + Math.max(0, sin(t * 3)) * 0.25, lk: 0.1 + Math.max(0, -sin(t * 3)) * 0.25, head: [0.12, sin(t * 0.9) * 0.35, sin(t * 1.4) * 0.06] }), 0.5, 0.5),
  'sit-cross': during(6, (t) => ({ ...lotus, y: -9.6, ra: [-0.75, 0.3, 0.12], la: [-0.75, -0.3, -0.12], re: -1.1, le: -1.1, pitch: 0.12 + sin(t * 1.7) * 0.03, head: [0.05, sin(t * 1.1) * 0.25, 0.05] }), 0.5, 0.5),
  'sit-think': during(5.5, (t) => ({ ...seat, rl: [-2.1, 0, 0.12], rk: 1.95, ra: [-1.15, 0.35, 0], re: -1.35, la: [0.45, 0, -0.35], pitch: 0.15, head: [0.1, 0.2 + sin(t * 1.2) * 0.12, 0.1] }), 0.5, 0.5),
  'lie-back': during(6, (t) => ({ tilt: -1.42, y: -11.6, yaw: -0.85, ra: [-2.75, 0, 0.35], la: [-2.75, 0, -0.35], re: -0.9, le: -0.9, rl: [-0.75, 0, 0], rk: 1.5, ll: [-0.95 + sin(t * 4) * 0.06, 0, 0.1], lk: 0.45 + sin(t * 4) * 0.25, head: [0.35, 0, 0], wings: 0.9 }), 0.65, 0.65),
  sleep: during(5.5, (t) => ({ ...seat, pitch: 0.28 + sin(t * 1.6) * 0.05, head: [0.62 + sin(t * 1.6) * 0.1, 0.1, 0.18], ra: [-0.5, 0.3, 0.05], la: [-0.5, -0.3, -0.05], re: -0.5, le: -0.5, wings: 0.1 }), 0.7, 0.35),

  // ===== رياضة وخدع =====
  pushup: during(4.6, (t) => { const s = 5 + (0.5 + 0.5 * Math.cos(t * 5.5)) * 5; const c = (s - 1.5) / 22; const bend = Math.acos(Math.min(1, s / 10)); return { tilt: Math.acos(c), y: 1.5 - 14 + 14 * c, yaw: -0.75, ra: [-1.5 + bend * 0.9, 0, 0.12], la: [-1.5 + bend * 0.9, 0, -0.12], re: -bend * 1.8, le: -bend * 1.8, head: [-0.5, 0, 0], wings: 0.15 }; }, 0.6, 0.6),
  situp: during(4.4, (t) => { const u = 0.5 - 0.5 * Math.cos(t * 4); return { tilt: -1.45, y: -11.6, yaw: -0.85, pitch: u * 1.25, rl: [-0.8, 0, 0.05], ll: [-0.8, 0, -0.05], rk: 1.6, lk: 1.6, ra: [-2.5, 0, 0.5], la: [-2.5, 0, -0.5], re: -1.7, le: -1.7, wings: 0 }; }, 0.6, 0.6),
  jacks: during(3.2, (t) => { const o = 0.5 - 0.5 * Math.cos(t * 9); return { ra: [0, 0, 0.15 + o * 2.6], la: [0, 0, -0.15 - o * 2.6], re: -0.15, le: -0.15, rl: [0, 0, o * 0.42], ll: [0, 0, -o * 0.42], h: Math.abs(sin(t * 9)) * 2.2 }; }, 0.25, 0.3),
  handstand: during(3.8, (t) => ({ flip: PI, y: 4, ra: [-3.1, 0, 0.12], la: [-3.1, 0, -0.12], re: 0, le: 0, rl: [sin(t * 3) * 0.3, 0, 0.12], ll: [-sin(t * 3) * 0.3, 0, -0.12], rk: 0.3, lk: 0.3, head: [-0.45, 0, 0], roll: sin(t * 2.5) * 0.05 }), 0.6, 0.6),
  headspin: during(3.6, (t) => ({ flip: PI, y: 4, turn: ease(t / 3.6) * PI * 8, ra: [-2.3, 0, 0.9], la: [-2.3, 0, -0.9], re: -0.7, le: -0.7, rl: [0, 0, 0.75], ll: [0, 0, -0.75], rk: 0.5, lk: 0.5, wings: 0.7 }), 0.6, 0.6),
  windmill: during(3.6, (t) => ({ tilt: -1.4, y: -10.5, turn: ease(t / 3.6) * PI * 6, rl: [-1.1, 0, 0.7], ll: [-0.5, 0, -0.8], rk: 0.2, lk: 0.2, ra: [0.3, 0, 1], la: [0.3, 0, -1], re: -0.8, le: -0.8, pitch: 0.35, wings: 0.2 }), 0.5, 0.55),
  karate: during(3.4, (t) => { const p = (t * 1.7) % 2; const a = bump(p, 0, 0.5); const b = bump(p, 0.5, 0.5); const k = bump(p, 1.05, 0.85); return { ra: [-0.7 - a * 0.85, 0.3, 0.1], re: -1.9 + a * 1.8, la: [-0.7 - b * 0.85, -0.3, -0.1], le: -1.9 + b * 1.8, yaw: -0.35 + a * 0.35 - b * 0.35, rl: [-0.25 - k * 1.35, 0, 0], rk: 0.35 * (1 - k), ll: [0.25, 0, -0.05], lk: 0.2, y: -0.5, pitch: 0.1 - k * 0.4 }; }, 0.25, 0.35),
  boxing: during(3.4, (t) => { const a = Math.max(0, sin(t * 11)) ** 2; const b = Math.max(0, -sin(t * 11)) ** 2; return { ...crouch(0.18), ra: [-0.95 - a * 0.6, 0.35, 0.05], re: -1.9 + a * 1.75, la: [-0.95 - b * 0.6, -0.35, -0.05], le: -1.9 + b * 1.75, yaw: a * 0.3 - b * 0.3 - 0.1, h: Math.abs(sin(t * 5.5)) * 0.8, head: [0.15, 0, 0] }; }, 0.25, 0.35),
  hover: during(5, (t) => ({ ...ride(t), h: 5 + sin(t * 3) * 1.4, x: -sin((t / 5) * PI * 2) * 8, yaw: 0.35 }), 0.5, 0.5),
  copter: during(3.6, (t) => ({ ra: [0, 0, 1.55], la: [0, 0, -1.55], re: 0, le: 0, turn: ease(t / 3.6) * PI * 10, h: sin((t / 3.6) * PI) * 11, wings: 1, ll: [-0.35, 0, 0], lk: 0.8 }), 0.4, 0.4),

  // ===== رقص =====
  floss: during(4, (t) => { const s = sin(t * 9); const f = sin(t * 4.5) > 0 ? 1 : -1; return { ra: [0.35 * f, 0, s * 0.75], la: [-0.35 * f, 0, s * 0.75], re: 0, le: 0, roll: s * 0.09, rl: [0, 0, s * 0.1], ll: [0, 0, s * 0.1], head: [0, 0, -s * 0.06], x: s * 0.7 }; }, 0.25, 0.3),
  griddy: during(3.8, (t) => { const s = sin(t * 8); return { rl: [-Math.max(0, s) * 0.8, 0, 0], ll: [-Math.max(0, -s) * 0.8, 0, 0], rk: Math.max(0, s) * 0.55, lk: Math.max(0, -s) * 0.55, ra: [sin(t * 16) * 0.55, 0, 0.2], la: [sin(t * 16) * 0.55, 0, -0.2], re: -0.7, le: -0.7, pitch: 0.12, h: Math.abs(Math.cos(t * 8)) * 1.3, head: [0.1, s * 0.15, 0] }; }, 0.25, 0.3),
  gallop: during(4, (t) => { const s = sin(t * 9); return { ra: [-0.95 + s * 0.12, 0.65, 0], la: [-0.95 + s * 0.12, -0.65, 0], re: -0.6, le: -0.6, rl: [-Math.max(0, s) * 0.85, 0, 0.12], ll: [-Math.max(0, -s) * 0.85, 0, -0.12], rk: Math.max(0, s) * 1.2, lk: Math.max(0, -s) * 1.2, h: Math.abs(s) * 2, head: [0, 0, s * 0.08] }; }, 0.25, 0.3),
  lasso: during(3.6, (t) => ({ ra: [-2.5 + sin(t * 10) * 0.25, 0, 0.3 + Math.cos(t * 10) * 0.25], re: -0.5, la: [-0.6, -0.6, 0], le: -1.2, rl: [-Math.max(0, sin(t * 9)) * 0.7, 0, 0.1], rk: Math.max(0, sin(t * 9)), ll: [-Math.max(0, -sin(t * 9)) * 0.7, 0, -0.1], lk: Math.max(0, -sin(t * 9)), h: Math.abs(sin(t * 9)) * 1.8 }), 0.25, 0.3),
  dab: during(2.2, (t) => ({ ra: [-1.95, 0.75, 0], re: -0.9, la: [-0.4, 0, -2.05], le: 0, head: [0.5, 0.35, 0.15], roll: -0.12, pitch: 0.12, rl: [0, 0, 0.15], ll: [0, 0, -0.15], y: -0.1 - Math.abs(sin(t * 5)) * 0.2 }), 0.18, 0.35),
  robot: during(4, (t) => { const n = Math.floor(t * 2.6); const a = [[-1.5, -0.2], [-0.2, -1.5], [-1.5, -1.5], [-0.4, -2.4]][n % 4]; return { ra: [a[0], 0, 0.15], la: [a[1], 0, -0.15], re: n % 2 ? -1.55 : -0.3, le: n % 2 ? -0.3 : -1.55, head: [0, [-0.6, 0, 0.6, 0][n % 4], 0], yaw: [0.25, 0, -0.25, 0][n % 4] }; }, 0.2, 0.3),
  worm: during(4.2, (t) => { const s = sin(t * 6); return { tilt: 1.5, y: -11 + Math.abs(s) * 1.4, yaw: -0.8, pitch: -0.25 - s * 0.35, rl: [0.15 + sin(t * 6 - 1.3) * 0.35, 0, 0.03], ll: [0.15 + sin(t * 6 - 1.3) * 0.35, 0, -0.03], rk: 0.3 + sin(t * 6 - 2) * 0.3, lk: 0.3 + sin(t * 6 - 2) * 0.3, ra: [-1.5, 0, 0.3], la: [-1.5, 0, -0.3], re: -0.9 + s * 0.5, le: -0.9 + s * 0.5, head: [-0.6, 0, 0], x: -sin((t / 4.2) * PI) * 8, wings: 0.1 }; }, 0.6, 0.6),
  guitar: during(4, (t) => ({ ra: [-0.55 + sin(t * 15) * 0.22, 0.45, 0.05], re: -1.1, la: [-0.75, -0.25, -0.5], le: -1.25 + sin(t * 4) * 0.2, pitch: -0.12 + sin(t * 7.5) * 0.12, head: [0.15 + Math.abs(sin(t * 7.5)) * 0.35, 0, 0], rl: [-0.2, 0, 0.18], ll: [0, 0, -0.18], rk: 0.2, roll: 0.05 }), 0.3, 0.35),
  siu: [2.5, (t) => {
    const a = Math.min(1, Math.max(0, (t - 0.35) / 0.75));
    const pose = ease((t - 1.05) / 0.15) * ease((2.5 - t) / 0.35);
    const dip = bump(t, 0, 0.45);
    return { ...mix(breathe(t), { ra: [0.35, 0, 0.75], la: [0.35, 0, -0.75], re: 0, le: 0, rl: [0, 0, 0.32], ll: [0, 0, -0.32], y: -0.6, pitch: -0.12, head: [-0.25, 0, 0], wings: 1 }, pose), ...(t < 1.05 ? { ...crouch(0.6 * dip), ra: [-2.6 * sin(a * PI), 0, 0.2], la: [-2.6 * sin(a * PI), 0, -0.2] } : {}), h: sin(a * PI) * 13, turn: ease(a) * PI * 2 };
  }, 1, { fx: [[1.1, 'dust', 10]], sound: [[0.95, 'jokes/siu']] }],
  // ميسي: إيديه ورا دانه، وبعدين بأشّر للسما
  messi: during(WAWA, (t) => {
    const up = ease((t - 2.75) / 0.35);
    const ears = { ra: [0, -1.35, 1.65], la: [0, 1.35, -1.65], re: -2.25, le: -2.25, yaw: sin(t * 2.4) * 0.35, head: [0.02, sin(t * 2.4) * 0.15, 0], rl: [0, 0, 0.12], ll: [0, 0, -0.12], wings: 0.8 };
    const sky = { ra: [0, 0, 2.6], la: [0, 0, -2.6], re: -0.08, le: -0.08, head: [-0.5, 0, 0], pitch: -0.08, rl: [0, 0, 0.12], ll: [0, 0, -0.12], wings: 1 };
    return mix(ears, sky, up);
  }, 0.3, 0.4, { fx: [[2.95, 'spark', 16]], sound: [[0.1, 'jokes/wawa']] }),

  // ===== تعابير =====
  clap: during(2.6, (t) => { const s = Math.abs(sin(t * 10)); return { ra: [-1.15, 0.1 + s * 0.5, 0], la: [-1.15, -0.1 - s * 0.5, 0], re: -0.6, le: -0.6, head: [-0.05, 0, sin(t * 5) * 0.08], h: s * 0.6 }; }, 0.2, 0.3),
  salute: during(2.2, () => ({ ra: [-1.5, 0.5, 0.75], re: -1.55, la: [0, 0, -0.04], le: 0, head: [-0.08, 0, 0], pitch: -0.05 }), 0.18, 0.3),
  bow: during(2.3, (t) => ({ pitch: 0.95 * hold(t, 2.3, 0.6, 0.6), ra: [-0.6, 0.75, 0], re: -1.2, la: [0.5, 0, -0.45], head: [0.25, 0, 0], ll: [0.2, 0, 0], wings: 1 }), 0.35, 0.45),
  shrug: during(2, () => ({ ra: [-0.35, 0, 0.55], la: [-0.35, 0, -0.55], re: -1.45, le: -1.45, head: [0, 0.1, 0.25], y: 0.4 }), 0.25, 0.35),
  laugh: during(2.8, (t) => { const s = Math.abs(sin(t * 12)); return { ra: [-0.6, 0.7, 0], la: [-0.6, -0.7, 0], re: -1.1, le: -1.1, pitch: -0.12 - s * 0.1, head: [-0.35 + s * 0.12, 0, 0], y: -s * 0.3 }; }, 0.25, 0.3),
  zombie: during(3.4, (t) => ({ ...walk(t, 0.45, 5), ra: [-1.5 + sin(t * 3) * 0.1, 0, 0], la: [-1.4 - sin(t * 3) * 0.1, 0, 0], re: 0, le: 0, head: [0.1, 0, 0.35], roll: sin(t * 5) * 0.09, pitch: 0.12 }), 0.35, 0.35),
  sneeze: during(2.3, (t) => { const a = ease(t / 1) * (1 - ease((t - 1.05) / 0.12)); const b = bump(t, 1.08, 0.7); return { head: [-0.5 * a + 0.75 * b, 0, 0], pitch: -0.18 * a + 0.55 * b, ra: [-0.9 - b * 0.7, 0.55, 0], re: -1.5, la: [-0.2 + b * 0.5, 0, -0.2], h: b * 1.5, wings: 0.5 + b * 0.5 }; }, 0.2, 0.3),
  shiver: during(2.6, (t) => { const s = sin(t * 38); return { ra: [-0.85, 0.75, 0], la: [-0.95, -0.75, 0], re: -1.5, le: -1.5, roll: s * 0.025, head: [0.2, s * 0.05, 0], ...crouch(0.2), wings: 0 }; }, 0.3, 0.35),

  // ===== وهو بيسأل =====
  'talk-point': during(2.4, (t) => ({ ...breathe(t), ra: [-2.2, 0.1, 0.2], re: -0.5 + sin(t * 6) * 0.25, la: [0.1, 0, -0.55], le: -1.5, head: [-0.05 + sin(t * 7) * 0.05, 0.1, -0.06], yaw: 0.1 }), 0.22, 0.35),
  'talk-wide': during(2.4, (t) => ({ ...breathe(t), ra: [-0.5, 0, 0.5 + sin(t * 4) * 0.2], la: [-0.5, 0, -0.5 - sin(t * 4) * 0.2], re: -1.05 + sin(t * 5) * 0.2, le: -1.05 - sin(t * 5) * 0.2, head: [sin(t * 7) * 0.05, sin(t * 3) * 0.12, 0.08], wings: 0.8 }), 0.22, 0.35),
  'talk-sit': during(4.6, (t) => ({ ...lotus, y: -9.6, ra: [-0.6 + sin(t * 5) * 0.2, 0, 0.35], la: [-0.75, -0.3, -0.12], re: -1.2 + sin(t * 5 - 0.6) * 0.3, le: -1.1, head: [-0.12 + sin(t * 7) * 0.05, sin(t * 2.4) * 0.15, 0] }), 0.4, 0.45),
  'talk-lean': during(2.6, (t) => ({ ...breathe(t), pitch: 0.38, ra: [-1.7, 0.35, 0.25], re: -1.5, la: [0.3, 0, -0.4], le: -1.2, head: [-0.28, sin(t * 3) * 0.1, 0.08], yaw: 0.15 }), 0.25, 0.35),

  // ===== زعل =====
  cry: during(2.6, (t) => { const s = sin(t * 9); return { ra: [-1.6, 0.5, 0], la: [-1.6, -0.5, 0], re: -0.95, le: -0.95, head: [0.45, s * 0.1, 0], pitch: 0.2, y: Math.abs(s) * 0.25, wings: 0 }; }, 0.25, 0.4),
  stomp: during(2, (t) => { const s = Math.max(0, sin(t * 12)); return { rl: [-s * 0.8, 0, 0], rk: s * 1.2, ra: [0.1, 0, 0.25], la: [0.1, 0, -0.25], re: -0.6, le: -0.6, head: [0.3, sin(t * 6) * 0.2, 0], pitch: 0.12, wings: 0.8 }; }, 0.2, 0.35),
  faint: during(2.9, (t) => ({ tilt: -1.45 * ease((t - 0.25) / 0.45), y: -11.6 * ease((t - 0.25) / 0.45), yaw: -0.6, ra: [0, 0, 1.3], la: [0, 0, -1.3], re: 0, le: 0, rl: [-0.1, 0, 0.15], ll: [-0.1, 0, -0.15], head: [0.1, 0.3, 0], wings: 1 }), 0.3, 0.6),
};
// قعدة عالأرض والرجلين لقدام، وقعدة تربيعة
const seat = { rl: [-1.5, -0.12, 0], ll: [-1.5, 0.12, 0], rk: 0.1, lk: 0.1, y: -9.9 };
const lotus = { rl: [-0.8, 0, 1.42], ll: [-0.8, 0, -1.42], rk: -1.85, lk: -1.85 };
// واقف عاللوح بالجنب
function ride(t) {
  return { ...crouch(0.3), board: 1, turn: 0, rl: [-0.3, 0, 0.3], ll: [-0.3, 0, -0.3], ra: [0, 0, 1.25 + sin(t * 4) * 0.15], la: [0, 0, -1.25 + sin(t * 4) * 0.15], re: -0.3, le: -0.3, roll: sin(t * 3) * 0.12, head: [0, -0.35, 0], wings: 0.8 };
}
const astride = { rl: [-1.2, 0, 0.45], ll: [-1.2, 0, -0.45], rk: 1.05, lk: 1.05, ra: [-0.95, 0.2, 0.1], la: [-0.95, -0.2, -0.1], re: -0.5, le: -0.5 };
// at: مكان العربية بالمشهد. after: لما يخلص بتروح (leave) أو بتختفي (gone)
// high: من وين بنزل، rise: بتضل طايرة وهو بينط عنها، park: وين بتوقف جنبه [يمين، ورا، لفّة]، after: كيف بتروح
function mount(mate, back, { bounce = 0, ride: pose = () => astride, lift = back - 10.4, float = 0, trail = 'dust', high = 0, rise = 0, park = [5, -15, 0.5], after = 'leave', sound }) {
  const go = (t) => Math.min(1, t / 1.15);
  return [2.1, (t) => {
    const k = ease((t - 1.2) / 0.42);
    const land = bump(t, 1.58, 0.4);
    const sitting = { yaw: -0.8, pitch: 0.06, ...pose(t), y: lift + Math.abs(sin(t * 11)) * bounce * (1 - go(t)) };
    return { ...mix(sitting, { ...breathe(t), ...(land ? crouch(0.45 * land) : {}) }, k), x: 9 + 42 * (1 - go(t)) ** 1.5 - 9 * k, h: high * (1 - go(t)) ** 1.6 + float * Math.abs(sin(t * 4.1)) * (1 - ease((t - 0.9) / 0.3)) + sin(k * PI) * 9 };
  }, 1.75, { mate, after, trail, sound, land: 1.6, fx: [[1.6, 'dust', 6]], at: (t, me) => { const off = ease((t - 1.2) / 0.4); return { x: 9 + 42 * (1 - go(t)) ** 1.5 + off * park[0], y: off ? rise * off : me.h + Math.abs(sin(t * 11)) * bounce * (1 - go(t)), z: park[1] * off, yaw: -1.25 + off * park[2], gait: 1.6 * (1 - go(t)) + 0.15 }; } }];
}
// رجل ثابتة ورجل بتزحط لورا
function moon(t) {
  const s = sin(t * 6);
  return { rl: [s * 0.42, 0, 0], ll: [-s * 0.42, 0, 0], rk: Math.max(0, Math.cos(t * 6)) * 0.85, lk: Math.max(0, -Math.cos(t * 6)) * 0.85, ra: [-s * 0.4, 0, 0.1], la: [s * 0.4, 0, -0.1], re: -0.5, le: -0.5, pitch: 0.12, head: [0.12 + Math.abs(s) * 0.1, 0, 0], y: 0 };
}
// نفس الدخلة بس من اليسار: كل شي معكوس زي المراية
for (const name of ['walk', 'swim', 'moon', 'slide', 'spin', 'board', 'dash', 'cart', 'boat', 'pearl', 'flip', 'shulker', 'dragon', 'strider', 'ghast']) {
  const [long, pose, pace, more] = MOVES[`${name}-in`];
  const flip = (p) => ({ ...p, x: -(p.x ?? 0) * 1.35, yaw: -(p.yaw ?? 0), turn: -(p.turn ?? 0), roll: -(p.roll ?? 0) });
  MOVES[`left-${name}-in`] = [long, (t) => flip(pose(t)), pace, more && { ...more, side: -1, ...(more.at && { at: (t, me) => flip(more.at(t, { ...me, x: -me.x / 1.35 })) }) }];
}
const SIDES = {
  right: ['walk-in', 'fly-in', 'roll-in', 'board-in', 'cart-in'],
  left: ['left-dash-in', 'left-slide-in', 'left-moon-in', 'left-spin-in', 'left-flip-in', 'left-cart-in'],
  top: ['drop-in', 'ceiling-in'],
  corner: ['meteor-in', 'swoop-in', 'rocket-in'],
  bottom: ['launch-in', 'dig-in'],
  middle: ['tnt-in', 'spiral-in', 'close-in', 'portal-in'],
  odd: ['glitch-in', 'bounce-in', 'left-pearl-in'],
};
const sideOf = (move) => Object.keys(SIDES).find((side) => SIDES[side].includes(move)) ?? (move.startsWith('left-') ? 'left' : move.endsWith('-in') ? 'right' : move);
export const SETS = {
  // كل جهة لحالها، والاختيار ما بيعيد نفس الجهة مرتين ورا بعض
  enter: Object.values(SIDES).flat(),
  // دخلات على قد المكان: بحر، نذر، ثلج، إند
  dive: ['swim-in', 'left-swim-in', 'boat-in', 'left-boat-in', 'launch-in', 'spiral-in'],
  heat: ['strider-in', 'left-ghast-in', 'portal-in', 'left-strider-in', 'ghast-in', 'meteor-in', 'rocket-in', 'tnt-in'],
  frost: ['slide-in', 'left-board-in', 'dig-in', 'bounce-in', 'drop-in', 'left-slide-in', 'launch-in', 'glitch-in'],
  end: ['dragon-in', 'left-shulker-in', 'left-dragon-in', 'shulker-in', 'left-pearl-in', 'glitch-in'],
  toss: ['throw', 'lob', 'kick', 'summon'],
  say: ['talk', 'talk-point', 'talk-wide', 'talk-sit', 'talk-lean'],
  idle: ['sit', 'sit-cross', 'sit-think', 'lie-back', 'sleep', 'think', 'look', 'tap', 'stretch', 'wave', 'dig', 'point', 'float', 'fly', 'hover', 'show', 'moonwalk', 'backflip', 'pushup', 'situp', 'jacks', 'handstand', 'karate', 'boxing', 'guitar', 'robot', 'zombie', 'sneeze', 'shiver', 'salute', 'shrug', 'floss'],
  water: ['swim', 'sit', 'float', 'swim', 'look', 'lie-back', 'wave', 'think'],
  sad: ['shake', 'facepalm', 'slump', 'cry', 'stomp', 'faint', 'shrug'],
  happy: ['cheer', 'spin', 'dance', 'pump', 'backflip', 'fly', 'show', 'floss', 'griddy', 'gallop', 'lasso', 'dab', 'siu', 'messi', 'headspin', 'windmill', 'worm', 'guitar', 'copter', 'clap', 'laugh', 'bow', 'robot', 'moonwalk', 'handstand'],
};
// كيس مخلوط لكل مجموعة: ما في حركة بتنعاد قبل ما يخلصوا كلهم، ومحفوظ حتى لو تسكرت الصفحة
const SAVE = 'tripleaxe-moves';
let bags = {};
try { bags = JSON.parse(localStorage.getItem(SAVE)) ?? {}; } catch { /* بدون حفظ */ }
let lastMove = '';
let lastSide = '';
export function choose(set) {
  bags[set] = (Array.isArray(bags[set]) ? bags[set] : []).filter((move) => SETS[set].includes(move));
  if (!bags[set].length) bags[set] = SETS[set].map((move) => [Math.random(), move]).sort((a, b) => a[0] - b[0]).map(([, move]) => move);
  const at = Math.max(0, bags[set].findIndex((move) => move !== lastMove && sideOf(move) !== lastSide));
  [lastMove] = bags[set].splice(at, 1);
  if (lastMove.endsWith('-in')) lastSide = sideOf(lastMove);
  try { localStorage.setItem(SAVE, JSON.stringify(bags)); } catch { /* بدون حفظ */ }
  return lastMove;
}
