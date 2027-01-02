import { loadSound, playSound } from '../shared/sfx';

// أصوات المزح عند الغلط. نادرة عن قصد: الإعادة الكثيرة بتصير مزعجة
const DAHOOMI = ['jokes/lqm-1', 'jokes/lqm-2', 'jokes/lqm-3'];
const TRACER = 'jokes/hqood';
const GAP = 40000; // أقل وقت بين مزحة والثانية
const nextIn = (from) => from + Math.floor(Math.random() * 3);

let left = nextIn(2); // كم غلطة ضايل للمزحة الجاية
let last = -GAP;
let bag = [];

export const loadJeers = () => [...DAHOOMI, TRACER].forEach(loadSound);

const say = (name) => {
  last = performance.now();
  left = nextIn(4);
  let hush;
  // بعد صوت الغلط بشوي، عشان ما يطلعوا فوق بعض
  const timer = setTimeout(() => { hush = playSound(name); }, 350);
  return () => {
    clearTimeout(timer);
    hush?.();
  };
};

// كل غلطة بتنده لهون. painful: خسارة بتقهر، زي آخر سؤال عند الزعيم. بترجع دالة بتسكّت الصوت، أو null
export function jeer(painful) {
  left -= 1;
  if (performance.now() - last < GAP) return null;
  if (painful) return say(TRACER);
  if (left > 0) return null;
  if (!bag.length) bag = DAHOOMI.map((name) => [Math.random(), name]).sort((a, b) => a[0] - b[0]).map(([, name]) => name);
  return say(bag.pop());
}
// غرفة التجارب: المزحة الجاية بدون استنى
export const readyJeer = () => { last = -GAP; };
export const tracer = () => playSound(TRACER);
