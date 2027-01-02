// كل أصوات الواجهة مولّدة بالكود: بتشتغل فوراً وبدون تحميل ملفات
let ctx;
let enabled = true;
let clip;

export const isSoundEnabled = () => enabled;

export function setSoundEnabled(value) {
  enabled = value;
  if (!value) stopClip();
}

function audio() {
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, { at = 0, dur = 0.12, type = 'square', vol = 0.12, to } = {}) {
  const c = audio();
  const t = c.currentTime + at;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

// ضربة خشب قصيرة (زي كسر بلوك)
function knock(vol = 0.25, freq = 900) {
  const c = audio();
  const buffer = c.createBuffer(1, c.sampleRate * 0.05, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
  const src = c.createBufferSource();
  const filter = c.createBiquadFilter();
  const gain = c.createGain();
  src.buffer = buffer;
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(c.destination);
  src.start();
}

const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];

const effects = {
  button: () => { knock(0.5, 700); tone(330, { dur: 0.08, type: 'triangle', vol: 0.2, to: 440 }); },
  // كسر بلوك بشاشة التحميل: كل مرة نبرة
  crumble: (n = 0) => { knock(0.6, 380 + ((n * 137) % 420)); knock(0.35, 1300 + ((n * 211) % 700)); },
  // كل حرف بطلع أعلى من اللي قبله، فالكلمة بتصير لحن
  letter: (index = 0) => { knock(0.4, 1500); tone(SCALE[Math.min(index, SCALE.length - 1)], { dur: 0.16, type: 'triangle', vol: 0.3 }); },
  remove: () => { knock(0.4, 500); tone(420, { dur: 0.12, type: 'triangle', vol: 0.22, to: 240 }); },
  wrong: () => { tone(196, { dur: 0.18, type: 'sawtooth', vol: 0.16, to: 150 }); tone(147, { at: 0.17, dur: 0.32, type: 'sawtooth', vol: 0.18, to: 90 }); },
  correct: () => [659, 784, 988, 1319].forEach((f, i) => tone(f, { at: i * 0.07, dur: 0.22, type: 'triangle', vol: 0.3 })),
  good: () => [784, 1047].forEach((f, i) => tone(f, { at: i * 0.07, dur: 0.18, type: 'triangle', vol: 0.28 })),
  flip: () => { knock(0.5, 1900); tone(700, { dur: 0.06, type: 'triangle', vol: 0.14, to: 980 }); },
  note: (index = 0) => tone([392, 523, 659, 880][index], { dur: 0.42, type: 'triangle', vol: 0.4 }),
  dig: () => { knock(0.8, 1100); tone(1568, { at: 0.03, dur: 0.14, type: 'triangle', vol: 0.2 }); },
  pickup: (score = 0) => tone(784 * 2 ** ((score % 8) / 12), { dur: 0.13, type: 'triangle', vol: 0.3 }),
  boom: () => { knock(1, 160); tone(110, { dur: 0.4, type: 'sawtooth', vol: 0.22, to: 38 }); },
  flap: () => { knock(0.9, 190); tone(95, { dur: 0.2, type: 'sine', vol: 0.3, to: 48 }); },
  peck: () => { knock(0.45, 2100); knock(0.2, 900); },
  step: () => { knock(0.55, 150); },
  pop: () => { knock(0.5, 420); tone(260, { dur: 0.12, type: 'triangle', vol: 0.2, to: 420 }); },
  warp: () => { tone(1250, { dur: 0.28, type: 'sine', vol: 0.18, to: 260 }); tone(620, { at: 0.05, dur: 0.3, type: 'triangle', vol: 0.12, to: 1500 }); },
  win: () => {
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, { at: i * 0.11, dur: 0.22, vol: 0.09 }));
    [523, 659, 784, 1047].forEach((f) => tone(f, { at: 0.68, dur: 0.8, type: 'triangle', vol: 0.14 }));
  },
  star: (index = 0) => tone([988, 1175, 1568][index], { dur: 0.35, type: 'triangle', vol: 0.3 }),
  gem: () => { tone(1319, { dur: 0.09, vol: 0.09 }); tone(1976, { at: 0.08, dur: 0.3, vol: 0.09 }); },
  hint: () => [880, 1109, 1319, 1760].forEach((f, i) => tone(f, { at: i * 0.05, dur: 0.18, type: 'sine', vol: 0.22 })),
  fit: () => [2093, 2637, 3136].forEach((f, i) => tone(f, { at: i * 0.06, dur: 1.2, type: 'sine', vol: 0.18 })),
  xp: (i = 0) => { tone(1175 + i * 130, { dur: 0.09, type: 'sine', vol: 0.2 }); tone(1760 + i * 130, { at: 0.06, dur: 0.22, type: 'sine', vol: 0.2 }); },
  // صوت أحمد وهو بحكي: مقطع قصير لكل كم حرف، ونغمته من الحرف نفسه
  talk: (code = 0) => { const f = 250 + (code % 7) * 22; tone(f, { dur: 0.07, type: 'square', vol: 0.05, to: f * 0.82 }); tone(f * 2, { dur: 0.05, type: 'triangle', vol: 0.1 }); },
  locked: () => { tone(140, { dur: 0.09, vol: 0.12 }); tone(120, { at: 0.11, dur: 0.12, vol: 0.12 }); },
};

export function sfx(name, arg) {
  // قبل أول لمسة المتصفح بجمّع الأصوات، وبطلّعهم كلهم مرة وحدة
  if (!enabled || navigator.userActivation?.hasBeenActive === false) return;
  try {
    effects[name](arg);
  } catch {
    // الصوت مش مدعوم على هاد المتصفح، اللعبة بتكمل عادي
  }
}

// أصوات فتح الصناديق (public/sounds): بتتحمّل قبل، عشان تشتغل على الثانية
const loaded = {};
let mix;
// بلم الأصوات اللي فوق بعض، عشان ما يخشّن السماعة
function mixer(c) {
  if (!mix) {
    mix = c.createDynamicsCompressor();
    mix.connect(c.destination);
  }
  return mix;
}
export function loadSound(name) {
  loaded[name] ??= fetch(`/sounds/${name}.mp3`)
    .then((file) => file.arrayBuffer())
    .then((data) => audio().decodeAudioData(data))
    .catch(() => {
      delete loaded[name];
      return null;
    });
  return loaded[name];
}
// from = من أي ثانية يبلش. بترجع دالة بتوقفه بنعومة
export function playSound(name, { from = 0, vol = 1, rate = 1 } = {}) {
  if (!enabled) return () => {};
  let stopped = false;
  let playing;
  const asked = performance.now();
  loadSound(name).then((buffer) => {
    // إذا التحميل تأخر بنكمل من مكاننا بالموسيقى
    const start = from + (performance.now() - asked) / 1000;
    if (!buffer || stopped || !enabled || start >= buffer.duration) return;
    const c = audio();
    const src = c.createBufferSource();
    const gain = c.createGain();
    src.buffer = buffer;
    src.playbackRate.value = rate;
    gain.gain.value = vol;
    src.connect(gain).connect(mixer(c));
    src.start(0, start);
    playing = { src, gain };
  });
  return () => {
    stopped = true;
    if (!playing) return;
    const now = ctx.currentTime;
    playing.gain.gain.setTargetAtTime(0, now, 0.03);
    playing.src.stop(now + 0.2);
    playing = null;
  };
}

// اسم ملف الموب: m:pig بصير pig، وice:dragon بصير ice-dragon
const fileOf = (id) => id.replace('m:', '').replace(':', '-');
export const voiceOf = (id) => `mobs/${fileOf(id)}`;
export const sceneOf = (id) => `bosses/${fileOf(id)}`; // موسيقى ظهور الزعيم

export function stopClip() {
  clip?.pause();
  clip = null;
}

// أصوات الأسئلة (public/sounds). بترجع false إذا الصوت مكتوم
export function playClip(name) {
  if (!enabled) return false;
  stopClip();
  clip = new Audio(`/sounds/${name}.mp3`);
  clip.play().catch(() => {});
  return true;
}
