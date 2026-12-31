import { ALIKE, BANK_NAMES, FACES, RECIPES, SOUNDS } from './bank';
import { ALSO, CLAIMS, FOOD, FUEL, GROUPS, HITS, LASTS, MOBS, NUMBERS, PAIRS, SORTS, TRIVIA, WORDS } from './facts';

// بيبني مراحل الموسم من المعلومات (bank.js و facts.js). نفس المراحل كل مرة وعند كل اللاعبين
// كل نوع إله قائمة، وبنوزّعهم بحيث كل قائمة تنتشر على كل الموسم وما يجي نفس النوع ورا بعض

export const SEASON = 1000;

const random = (seed) => {
  let s = (Math.imul(seed + 11, 2654435761) >>> 0) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};
function mix(list, seed) {
  const roll = random(seed);
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(roll() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
const pick = (list, many, seed) => mix(list, seed).slice(0, many);
const chunk = (list, size) => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));
const times = (many, build) => Array.from({ length: many }, (_, i) => build(i));
const range = (n, from, to) => Math.round(from + (to - from) * Math.min(1, n / SEASON)); // من أول الموسم لآخره

const BGS = ['forest', 'cave', 'library', 'smithy', 'desert', 'snow', 'nether', 'ocean', 'end', 'deepdark'];
const HOME_BG = { النذر: 'nether', 'نذر فورترس': 'nether', باستيون: 'nether', 'إند سيتي': 'end', البحر: 'ocean', 'أوشن مونيومنت': 'ocean', الثلج: 'snow', 'جبال الثلج': 'snow', الصحرا: 'desert', السافانا: 'desert', 'إنشنت سيتي': 'deepdark', الكهوف: 'cave', ماينشافت: 'cave', 'سترونغ هولد': 'cave', 'لش كيف': 'cave', 'ترايل تشامبر': 'cave' };
const FACE_BG = { nether: 'nether', sea: 'ocean', ice: 'snow', dark: 'deepdark', sand: 'desert', ore: 'cave', stone: 'cave', tool: 'smithy', red: 'smithy', metal: 'smithy' };
const bgOf = (seed) => BGS[mix(BGS.map((_, i) => i), seed)[0]];

// الأسماء بتوصلنا من levels.js عشان ما نستورده هون (هو اللي بيستوردنا)
let nameOf = (id) => BANK_NAMES[id] ?? '';
const mobName = (id) => nameOf(id);
