import { homePicture } from '../home/homePicture';
import { isNight } from '../shared/daylight';
import { loadAccount, savedPlayer, wantsMotion } from '../player/progress';

const LATE = 12000; // نت ضعيف: ما بنعلّق اللاعب، والباقي بكمّل تحميل لحاله
const GAME = 6; // كود اللعبة أثقل من صورة

const pictures = []; // بتضل بالذاكرة لحد ما اللعبة تستعملها
const picture = (src) => new Promise((done) => {
  const img = new Image();
  img.onload = img.onerror = done;
  img.src = src;
  pictures.push(img);
});

export function settings() {
  const { progress } = loadAccount(savedPlayer()) ?? loadAccount(null);
  return { level: progress.level, sound: progress.sound, motion: wantsMotion(progress) };
}

// تحميل حقيقي: onStep بتوصلها النسبة من 0 لـ1 كل ما يخلص إشي. بترجع شاشة اللعبة نفسها
export async function loadGame(level, onStep) {
  const home = homePicture(window.matchMedia('(max-height: 760px)').matches, isNight());
  let done = 0;
  let total = GAME + 16;
  const count = (weight) => () => {
    done += weight;
    onStep(Math.min(1, done / total));
  };
  const first = [picture(home).then(count(1)), document.fonts.load("800 20px 'Baloo Bhaijaan 2'", 'أ').catch(() => {}).then(count(1))];
  const [{ default: Root }, { firstPictures }] = await Promise.all([import('../app/Root.jsx'), import('./preload')]);
  const rest = firstPictures(level);
  total = GAME + first.length + rest.length;
  count(GAME)();
  await Promise.race([
    Promise.all([...first, ...rest.map((src) => picture(src).then(count(1)))]),
    new Promise((late) => setTimeout(late, LATE)),
  ]);
  onStep(1);
  return Root;
}
