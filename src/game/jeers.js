import { loadSound, playSound } from './sfx';

// أصوات المزح عند الغلط. نادرة عن قصد: الإعادة الكثيرة بتصير مزعجة
const DAHOOMI = ['meme-lqm-1', 'meme-lqm-2', 'meme-lqm-3'];
const GAP = 40000; // أقل وقت بين مزحة والثانية
const nextIn = (from) => from + Math.floor(Math.random() * 3);

let left = nextIn(2); // كم غلطة ضايل للمزحة الجاية
let last = -GAP;
let bag = [];

export const loadJeers = () => DAHOOMI.forEach(loadSound);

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
export function jeer() {
  left -= 1;
  if (performance.now() - last < GAP) return null;
  if (left > 0) return null;
  if (!bag.length) bag = DAHOOMI.map((name) => [Math.random(), name]).sort((a, b) => a[0] - b[0]).map(([, name]) => name);
  return say(bag.pop());
}
