// كل اللي بغرفة التجارب: أسامي الحركات والأصوات، والحالات اللي بدنا نشوفها

export const MOVE_NAMES = {
  siu: 'رونالدو', messi: 'ميسي', cheer: 'بنط من الفرح', spin: 'لفّة', dance: 'رقصة', pump: 'قبضة النصر', backflip: 'شقلبة', fly: 'طيران', show: 'استعراض', floss: 'فلوس', griddy: 'جريدي', gallop: 'رقصة الحصان', lasso: 'رقصة الحبل', dab: 'داب', headspin: 'لفّة عالراس', windmill: 'طاحونة', worm: 'دودة', guitar: 'جيتار', copter: 'هليكوبتر', clap: 'تصفيق', laugh: 'ضحك', bow: 'انحناءة', robot: 'روبوت', moonwalk: 'مون ووك', handstand: 'واقف عإيديه',
  shake: 'بهز راسه', facepalm: 'إيده عوجهه', slump: 'محبط', cry: 'عياط', stomp: 'بدبدب', faint: 'بغمى عليه', shrug: 'ما بعرف',
  sit: 'قاعد', 'sit-cross': 'متربّع', 'sit-think': 'قاعد بفكّر', 'lie-back': 'متمدد', sleep: 'نايم', think: 'بفكّر', look: 'بتطلّع', tap: 'بدق برجله', stretch: 'بتمغّط', wave: 'بسلّم', dig: 'بحفر', point: 'بأشّر', float: 'مربّع بالهوا', hover: 'لوح طاير', pushup: 'ضغط', situp: 'معدة', jacks: 'تمارين', karate: 'كاراتيه', boxing: 'بوكس', zombie: 'زومبي', sneeze: 'عطسة', shiver: 'بردان', salute: 'تحية', swim: 'سباحة',
  'walk-in': 'ماشي', 'fly-in': 'طاير', 'roll-in': 'بتدحرج', 'board-in': 'لوح طاير', 'cart-in': 'عربية', 'left-dash-in': 'بركض', 'left-slide-in': 'بزحط', 'left-moon-in': 'مون ووك', 'left-spin-in': 'إعصار', 'left-flip-in': 'شقلبات', 'left-cart-in': 'عربية من اليسار', 'drop-in': 'من السما', 'ceiling-in': 'عالسقف', 'meteor-in': 'نيزك', 'swoop-in': 'زي التنين', 'rocket-in': 'صاروخ', 'launch-in': 'من تحت', 'dig-in': 'من الأرض', 'tnt-in': 'TNT', 'spiral-in': 'لولب', 'close-in': 'قدام الكاميرا', 'portal-in': 'بوابة النذر', 'glitch-in': 'خربان', 'bounce-in': 'طابة', 'left-pearl-in': 'لؤلؤة إندر', 'swim-in': 'سباحة', 'left-swim-in': 'سباحة من اليسار', 'boat-in': 'قارب', 'left-boat-in': 'قارب من اليسار', 'dash-in': 'بركض من اليمين', 'slide-in': 'بزحط من اليمين', 'left-board-in': 'لوح من اليسار',
  throw: 'رمية', lob: 'رمية عالية', kick: 'شوتة', summon: 'سحر', talk: 'بحكي', 'talk-point': 'بحكي وبأشّر', 'talk-wide': 'بشرح', 'talk-sit': 'بحكي وهو قاعد', 'talk-lean': 'بهمس',
};

export const JOKES = [['meme-siu', 'رونالدو'], ['meme-wawa', 'ميسي'], ['meme-lqm-1', 'دحومي 1'], ['meme-lqm-2', 'دحومي 2'], ['meme-lqm-3', 'دحومي 3'], ['meme-hqood', 'تريسر الحقود']];
export const CHEST_SOUNDS = [['open-n', 'فتح الخشب'], ['open-g', 'فتح الشولكر'], ['open-e', 'فتح الإندر'], ['bed-n-5', 'موسيقى الخشب'], ['bed-g-5', 'موسيقى الشولكر'], ['bed-e-5', 'موسيقى الإندر'], ['hit-common', 'كرت عادي'], ['hit-rare', 'كرت نادر'], ['hit-legend', 'كرت أسطوري'], ['hit-ice', 'كرت جليدي'], ['ice-break', 'تكسير الثلج'], ['levelup', 'ارتفع مستواه']];
export const UI_SOUNDS = [['correct', 'جواب صح'], ['wrong', 'جواب غلط'], ['win', 'فوز'], ['star', 'نجمة'], ['gem', 'زمرد'], ['good', 'خطوة صح'], ['hint', 'مساعدة'], ['button', 'كبسة زر'], ['letter', 'حرف'], ['remove', 'شيل حرف'], ['flip', 'قلب كرت'], ['locked', 'مقفول'], ['dig', 'حفر'], ['pickup', 'التقاط'], ['boom', 'انفجار'], ['fit', 'اللوح كمل'], ['xp', 'خبرة']];
export const QUESTION_SOUNDS = [['anvil', 'سندان'], ['cat', 'قطة'], ['chestOpen', 'صندوق'], ['creeper', 'كريبر'], ['dog', 'كلب'], ['doorOpen', 'باب'], ['eat', 'أكل'], ['fire', 'نار'], ['glassBreak', 'زجاج'], ['horse', 'حصان'], ['llama', 'لاما'], ['skeleton', 'سكيلتون'], ['spider', 'عنكبوت'], ['tnt', 'TNT'], ['villager', 'قروي'], ['water', 'مي'], ['zombie', 'زومبي']];

export const WINS = [
  ['3 نجوم', { stars: 3, gems: 25 }],
  ['نجمتين', { stars: 2, gems: 20 }],
  ['نجمة وحدة', { stars: 1, gems: 15 }],
  ['5 مراحل ورا بعض', { stars: 3, gems: 25, streak: 5 }],
  ['بعد مساعدة', { stars: 2, gems: 0, helped: true }],
  ['ومعه صندوق خشب', { stars: 3, gems: 25, chests: ['n901'] }],
  ['ومعه شولكر', { stars: 3, gems: 25, chests: ['g901'] }],
  ['ومعه إندر تشست', { stars: 3, gems: 25, chests: ['e901'] }],
  ['ومعه 3 صناديق', { stars: 3, gems: 25, chests: ['e902', 'g902', 'n902'] }],
];
