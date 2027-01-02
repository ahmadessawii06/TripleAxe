import { CARDS, ICE, lootOf } from '../album/album';
import { resultOf } from '../boxes/loot';

// كل اللي بغرفة التجارب: أسامي الحركات والأصوات، والحالات اللي بدنا نشوفها

export const MOVE_NAMES = {
  siu: 'رونالدو', messi: 'ميسي', cheer: 'بنط من الفرح', spin: 'لفّة', dance: 'رقصة', pump: 'قبضة النصر', backflip: 'شقلبة', fly: 'طيران', show: 'استعراض', floss: 'فلوس', griddy: 'جريدي', gallop: 'رقصة الحصان', lasso: 'رقصة الحبل', dab: 'داب', headspin: 'لفّة عالراس', windmill: 'طاحونة', worm: 'دودة', guitar: 'جيتار', copter: 'هليكوبتر', clap: 'تصفيق', laugh: 'ضحك', bow: 'انحناءة', robot: 'روبوت', moonwalk: 'مون ووك', handstand: 'واقف عإيديه',
  shake: 'بهز راسه', facepalm: 'إيده عوجهه', slump: 'محبط', cry: 'عياط', stomp: 'بدبدب', faint: 'بغمى عليه', shrug: 'ما بعرف',
  sit: 'قاعد', 'sit-cross': 'متربّع', 'sit-think': 'قاعد بفكّر', 'lie-back': 'متمدد', sleep: 'نايم', think: 'بفكّر', look: 'بتطلّع', tap: 'بدق برجله', stretch: 'بتمغّط', wave: 'بسلّم', dig: 'بحفر', point: 'بأشّر', float: 'مربّع بالهوا', hover: 'لوح طاير', pushup: 'ضغط', situp: 'معدة', jacks: 'تمارين', karate: 'كاراتيه', boxing: 'بوكس', zombie: 'زومبي', sneeze: 'عطسة', shiver: 'بردان', salute: 'تحية', swim: 'سباحة',
  'walk-in': 'ماشي', 'fly-in': 'طاير', 'roll-in': 'بتدحرج', 'board-in': 'لوح طاير', 'cart-in': 'عربية', 'left-dash-in': 'بركض', 'left-slide-in': 'بزحط', 'left-moon-in': 'مون ووك', 'left-spin-in': 'إعصار', 'left-flip-in': 'شقلبات', 'left-cart-in': 'عربية من اليسار', 'drop-in': 'من السما', 'ceiling-in': 'عالسقف', 'meteor-in': 'نيزك', 'swoop-in': 'زي التنين', 'rocket-in': 'صاروخ', 'launch-in': 'من تحت', 'dig-in': 'من الأرض', 'tnt-in': 'TNT', 'spiral-in': 'لولب', 'close-in': 'قدام الكاميرا', 'portal-in': 'نذر بورتال', 'glitch-in': 'خربان', 'bounce-in': 'طابة', 'left-pearl-in': 'إندر بيرل', 'swim-in': 'سباحة', 'left-swim-in': 'سباحة من اليسار', 'boat-in': 'قارب', 'left-boat-in': 'قارب من اليسار', 'dash-in': 'بركض من اليمين', 'slide-in': 'بزحط من اليمين', 'left-board-in': 'لوح من اليسار', 'dragon-in': 'على التنين', 'left-dragon-in': 'على التنين من اليسار', 'shulker-in': 'على شولكر', 'left-shulker-in': 'على شولكر من اليسار', 'strider-in': 'على سترايدر', 'left-strider-in': 'على سترايدر من اليسار', 'ghast-in': 'على غاست', 'left-ghast-in': 'على غاست من اليسار',
  throw: 'رمية', lob: 'رمية عالية', kick: 'شوتة', summon: 'سحر', talk: 'بحكي', 'talk-point': 'بحكي وبأشّر', 'talk-wide': 'بشرح', 'talk-sit': 'بحكي وهو قاعد', 'talk-lean': 'بهمس',
};

export const JOKES = [['jokes/siu', 'رونالدو'], ['jokes/wawa', 'ميسي'], ['jokes/lqm-1', 'دحومي 1'], ['jokes/lqm-2', 'دحومي 2'], ['jokes/lqm-3', 'دحومي 3'], ['jokes/hqood', 'تريسر الحقود']];
export const CHEST_SOUNDS = [['boxes/open-wood', 'فتح الخشب'], ['boxes/open-shulker', 'فتح الشولكر'], ['boxes/open-ender', 'فتح الإندر'], ['boxes/music-wood-5', 'موسيقى الخشب'], ['boxes/music-shulker-5', 'موسيقى الشولكر'], ['boxes/music-ender-5', 'موسيقى الإندر'], ['boxes/hit-common', 'كرت عادي'], ['boxes/hit-rare', 'كرت نادر'], ['boxes/hit-legend', 'كرت أسطوري'], ['boxes/hit-ice', 'كرت جليدي'], ['boxes/ice-break', 'تكسير الثلج'], ['boxes/level-up', 'ارتفع مستواه']];
export const UI_SOUNDS = [['correct', 'جواب صح'], ['wrong', 'جواب غلط'], ['win', 'فوز'], ['star', 'قلب'], ['gem', 'زمرد'], ['good', 'خطوة صح'], ['hint', 'مساعدة'], ['button', 'كبسة زر'], ['letter', 'حرف'], ['remove', 'شيل حرف'], ['flip', 'قلب كرت'], ['locked', 'مقفول'], ['dig', 'حفر'], ['pickup', 'التقاط'], ['boom', 'انفجار'], ['fit', 'اللوح كمل'], ['xp', 'خبرة']];
export const QUESTION_SOUNDS = [['world/anvil', 'سندان'], ['world/cat', 'قطة'], ['world/chest-open', 'صندوق'], ['world/creeper', 'كريبر'], ['world/dog', 'كلب'], ['world/door-open', 'باب'], ['world/eat', 'أكل'], ['world/fire', 'نار'], ['world/glass-break', 'زجاج'], ['world/horse', 'حصان'], ['world/llama', 'لاما'], ['world/skeleton', 'سكيلتون'], ['world/spider', 'عنكبوت'], ['world/tnt', 'TNT'], ['world/villager', 'قروي'], ['world/water', 'مي'], ['world/zombie', 'زومبي']];

// أشكال الخريطة: وين واصل، وليل ولا نهار
export const MAPS = [
  ['البداية متجمدة', { level: 1, night: false }],
  ['نص المرج', { level: 11, night: false }],
  ['المرج كله', { level: 21, night: false }],
  ['بالليل', { level: 16, night: true }],
  ['وهي بتمطر', { level: 14, night: false, rain: true }],
  ['الثلج بذوب', { level: 8, hop: 7, night: false }],
  ['بتمرق عن أكرم وعامر', { level: 13, hop: 12, night: false, friends: [{ id: 'akram', ready: true, level: 13 }, { id: 'amer', ready: true, level: 11 }] }],
];

export const WINS = [
  ['3 قلوب', { stars: 3, gems: 25 }],
  ['قلبين', { stars: 2, gems: 20 }],
  ['قلب واحد', { stars: 1, gems: 15 }],
  ['5 مراحل ورا بعض', { stars: 3, gems: 25, streak: 5 }],
  ['بعد مساعدة', { stars: 2, gems: 0, helped: true }],
  ['ومعه صندوق خشب', { stars: 3, gems: 25, chests: ['n901'] }],
  ['ومعه شولكر', { stars: 3, gems: 25, chests: ['g901'] }],
  ['ومعه إندر تشست', { stars: 3, gems: 25, chests: ['e901'] }],
  ['ومعه 3 صناديق', { stars: 3, gems: 25, chests: ['e902', 'g902', 'n902'] }],
];

// ===== الصناديق: محتوى كل صندوق ثابت من رقمه، فبندوّر على رقم بطلّع الحالة المطلوبة =====
export const OWNER = 'lab-0';
export const EMPTY = { level: 1, gems: 0, stars: {}, opened: [], legacy: 0, show: '' };
const FIRST = 1000; // بعيد عن أرقام الصناديق الحقيقية
const MAX = 9999;
const isIce = (id) => ICE.some(([ice]) => ice === id);

function find(kind, wanted, skip = []) {
  for (let n = FIRST; n <= MAX; n++) if (!skip.includes(kind + n) && wanted(lootOf(OWNER, kind + n))) return kind + n;
  return null;
}
// صناديق كل واحد فيه قطعة ثلج وبدون كرت جليدي
function shards(count, skip = []) {
  const list = [...skip];
  while (list.length < count + skip.length) list.push(find('e', ({ cards }) => !cards.some(isIce), list));
  return list;
}
const withCard = (card) => (kind) => ({ chest: find(kind, ({ cards, shards: ice }) => cards.includes(card) && (kind === 'e' || !ice)) });
const rarityOf = Object.fromEntries(CARDS.map(([id, rarity]) => [id, rarity]));
const bosses = ['m:warden', 'm:wither'];

// بعد ما فتح opened: أول صندوق نتيجته بتزبط مع الشرط
function after(opened, kind, wanted) {
  const progress = { ...EMPTY, opened };
  for (let n = FIRST; n <= MAX; n++) {
    const chest = kind + n;
    if (!opened.includes(chest) && wanted(resultOf(OWNER, progress, chest))) return { chest, progress };
  }
  return { chest: null, progress };
}
const wood = (count) => Array.from({ length: count }, (_, i) => `n${MAX - i}`);
const iceOwned = () => ICE.map(([card]) => find('e', ({ cards }) => cards.includes(card)));

export const CASES = [
  ['كرت عادي جديد', () => ({ chest: find('n', ({ cards, shards: ice }) => rarityOf[cards[0]] === 'common' && !ice) })],
  ['كرت نادر', () => ({ chest: find('n', ({ cards, shards: ice }) => rarityOf[cards[0]] === 'rare' && !ice) })],
  ['كرت أسطوري', () => ({ chest: find('n', ({ cards, shards: ice }) => rarityOf[cards[0]] === 'legend' && !bosses.includes(cards[0]) && !ice) })],
  ['طلعلك الواردن', () => withCard('m:warden')('n')],
  ['طلعلك الويذر', () => withCard('m:wither')('n')],
  ['كرت مكرر', () => after(wood(40), 'n', ({ cards: [card], piece }) => card.was > 0 && card.level === card.was && !piece)],
  ['مكرر ورفع مستواه', () => after(wood(40), 'n', ({ cards: [card], piece }) => card.was > 0 && card.level > card.was && !piece)],
  ['قطعة ثلج', () => ({ chest: find('n', ({ shards: ice }) => ice) })],
  ['آخر قطعة باللوح', () => after(shards(9), 'e', ({ cards, piece }) => piece && piece.index + 1 === piece.need && !cards.some(({ id }) => isIce(id)))],
  ['الواردن الجليدي', () => withCard('ice:warden')('e')],
  ['الويذر الجليدي', () => withCard('ice:wither')('e')],
  ['الجليدي رفع مستواه', () => after(iceOwned(), 'e', ({ cards }) => cards.some(({ id, was, level }) => isIce(id) && was > 0 && level > was))],
];
export const randomChest = (kind) => ({ chest: kind + (FIRST + Math.floor(Math.random() * (MAX - FIRST))) });
