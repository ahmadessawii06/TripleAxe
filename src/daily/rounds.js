import { CLAIMS, MOBS, TRIVIA } from '../data/facts';
import { nameOf, shuffle } from '../data/levels';
import { voiceOf } from '../shared/sfx';
import { dayNumber } from './rules';

// الجولات الخمسة. كل لاعب إله ترتيب غير (من رقم محاولته)، بس نفس الصعوبة
export const STAGES = [
  { icon: 'sound', name: 'سمع', color: '#3f9dff' },
  { icon: 'grid', name: 'ذاكرة', color: '#46c832' },
  { icon: 'eye', name: 'عين', color: '#ff9a2e' },
  { icon: 'retry', name: 'سرعة', color: '#e84fb5' },
  { icon: 'crown', name: 'المستحيلة', color: '#8a4fe8' },
];

// موبات صوتها واضح، وما في اثنين بيشبهوا بعض
const SINGERS = ['cow', 'sheep', 'chicken', 'cat', 'creeper', 'skeleton', 'zombie', 'enderman', 'ghast', 'blaze', 'villager', 'witch', 'phantom', 'ravager', 'goat', 'horse', 'warden', 'wither', 'bee', 'polar_bear', 'spider', 'wolf'].map((id) => `m:${id}`);
const BLOCKS = ['diamond_block', 'gold_block', 'redstone_block', 'emerald_block', 'lapis_block', 'coal_block', 'amethyst_block'].map((id) => `t:${id}`);
const names = (ids) => ids.map(nameOf).join('، ');

const ears = (seed) => {
  const song = shuffle(SINGERS, seed).slice(0, 5);
  return { board: 'song', text: '5 أصوات، وبتسمعهم مرة وحدة بس. رتّبهم زي ما سمعتهم', beats: song.map((id) => ({ voice: id })), gap: 1300, answer: song, choices: shuffle(shuffle(SINGERS, seed).slice(0, 9), seed + 77), seconds: 20 };
};
const memory = (seed) => {
  const blocks = shuffle(BLOCKS, seed).slice(0, 3);
  return { board: 'build', text: 'الرسمة بتبين 3 ثواني وبتختفي. ابنيها زي ما كانت', blocks, answer: shuffle(blocks.flatMap((id) => [id, id, id]), seed + 5), show: 3000, seconds: 25 };
};
const eye = (seed) => {
  const swaps = [];
  for (let i = 0; i < 15; i++) {
    const last = swaps.at(-1)?.join();
    const pair = [0, 1, 2, 3].flatMap((a) => [1, 2, 3, 4].filter((b) => b > a).map((b) => [a, b]));
    swaps.push(shuffle(pair.filter((p) => p.join() !== last), seed + i * 13)[0]);
  }
  return { board: 'shells', text: 'الكريبر رح يتخبى بصندوق. لا ترمش!', start: shuffle([0, 1, 2, 3, 4], seed + 2)[0], swaps, seconds: 5 };
};
const speed = (seed) => {
  const short = (ask, options = []) => ask.length <= 34 && options.every((text) => text.length <= 16);
  const trivia = shuffle(TRIVIA.filter(({ q, options }) => short(q, options)), seed).slice(0, 4).map(({ q, options, art }) => ({ ask: q, right: options[0], options, art: art[0] }));
  const claims = shuffle(CLAIMS.filter(({ text }) => short(text)), seed).slice(0, 3).map(({ text, answer, art }) => ({ ask: text, right: answer ? 'صح' : 'غلط', options: ['صح', 'غلط'], art: art[0] }));
  const healthy = shuffle(MOBS.filter(({ hp }) => hp), seed);
  const duels = [0, 1, 2].map((i) => {
    const trio = [];
    for (const mob of healthy.slice(i * 20)) if (trio.length < 3 && trio.every(({ hp }) => hp !== mob.hp)) trio.push(mob);
    return { ask: 'مين صحته أكثر؟', right: trio.reduce((best, mob) => (mob.hp > best.hp ? mob : best)).id, options: trio.map(({ id }) => id), pics: true };
  });
  const asks = shuffle([...trivia, ...claims, ...duels], seed + 9).map((one, i) => ({ ...one, options: one.options.length === 2 ? one.options : shuffle(one.options, seed + i) }));
  return { board: 'quick', text: '10 أسئلة، ولكل سؤال 4 ثواني', asks, seconds: 4 };
};

// الجولة الأخيرة: كل يوم شكل
const LAST = [
  (seed) => {
    const song = shuffle(SINGERS, seed).slice(0, 5);
    const lies = [...song.slice(2), ...song.slice(0, 2)];
    return { board: 'song', text: 'الصور بتكذب! رتّب الأصوات اللي سمعتها، مش الصور', beats: song.map((id, i) => ({ voice: id, pic: lies[i] })), gap: 1250, answer: song, choices: shuffle(shuffle(SINGERS, seed).slice(0, 9), seed + 77), seconds: 20 };
  },
  (seed) => {
    const line = shuffle(SINGERS, seed).slice(0, 6);
    return { board: 'song', text: '6 موبات بيمرقوا بسرعة. رتّبهم بالعكس، من الأخير للأول', beats: line.map((id) => ({ pic: id })), gap: 620, answer: line.toReversed(), choices: shuffle(shuffle(SINGERS, seed).slice(0, 9), seed + 77), seconds: 20 };
  },
  (seed) => ({
    board: 'ghost', text: 'بيمرق 7 موبات بسرعة البرق. مين اللي ما مرق؟ 3 مرات، وكل مرة أسرع', seconds: 6,
    turns: [430, 350, 280].map((gap, i) => {
      const pool = shuffle(SINGERS, seed + i * 31);
      return { gap, line: pool.slice(0, 7), right: pool[7], options: shuffle([pool[7], ...shuffle(pool.slice(0, 7), seed + i).slice(0, 3)], seed + i * 3) };
    }),
  }),
];

export function makeRound(n, run, day) {
  const seed = (parseInt(run.slice(0, 7), 16) % 1e6) + n * 1009;
  const round = [ears, memory, eye, speed, LAST[dayNumber(day) % LAST.length]][n](seed);
  return { ...round, sounds: (round.beats ?? []).flatMap(({ voice }) => (voice ? voiceOf(voice) : [])), pics: picsOf(round) };
}
const picsOf = (round) => [...new Set([
  ...(round.choices ?? []), ...(round.beats ?? []).flatMap(({ pic }) => pic ?? []), ...(round.blocks ?? []),
  ...(round.asks ?? []).flatMap(({ art, pics, options }) => [...(art ? [art] : []), ...(pics ? options : [])]),
  ...(round.turns ?? []).flatMap(({ line, options }) => [...line, ...options]),
  ...(round.swaps ? ['m:creeper', 'b:chest'] : []),
])];
export const orderText = (ids) => `الترتيب الصح: ${names(ids)}`;
