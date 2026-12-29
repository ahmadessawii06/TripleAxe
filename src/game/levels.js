import { WORLD2 } from './world2';

// ===== الصور =====
// i: غرض، b: بلوك ثلاثي الأبعاد، m: وحش أو حيوان، t: وجه بلوك (للزوم)
export const artSrc = (key) => {
  const [kind, name] = key.split(':');
  return `/art/${kind}-${name}.${kind === 'i' || kind === 't' ? 'png' : 'webp'}`;
};

const NAMES = {
  'm:husk': 'هاسك', 'm:zombie': 'زومبي', 'm:skeleton': 'سكيلتون', 'm:stray': 'ستراي', 'm:creeper': 'كريبر', 'm:spider': 'عنكبوت',
  'm:blaze': 'بليز', 'm:ghast': 'غاست', 'm:enderman': 'اندرمان', 'm:slime': 'سلايم', 'm:piglin': 'بيجلن', 'm:strider': 'سترايدر',
  'm:shulker': 'شولكر', 'm:drowned': 'غريق', 'm:warden': 'واردن', 'm:ravager': 'رافجر', 'm:magma_cube': 'ماغما كيوب', 'm:wolf': 'ذئب',
  'm:cat': 'قطة', 'm:parrot': 'ببغاء', 'm:horse': 'حصان', 'm:panda': 'باندا', 'm:goat': 'ماعز', 'm:polar_bear': 'دب قطبي', 'm:pig': 'خنزير',
  'm:villager': 'قروي', 'm:zpiglin': 'بيجلن زومبي', 'm:wither': 'ويذر', 'm:pillager': 'بيلجر', 'm:evoker': 'إيفوكر', 'm:cow': 'بقرة', 'm:turtle': 'سلحفاة', 'm:wither_skeleton': 'ويذر سكيلتون',
  'i:stick': 'عصا', 'i:string': 'خيط', 'i:gunpowder': 'بارود', 'b:sand': 'رمل', 'b:glass': 'زجاج', 'i:clay_ball': 'طين', 'i:brick': 'طوبة',
  'b:cobblestone': 'كوبلستون', 'b:stone': 'حجر', 'i:raw_iron': 'حديد خام', 'i:iron_ingot': 'حديد', 'i:gold_ingot': 'ذهب', 'i:diamond': 'دايموند',
  'i:emerald': 'زمرد', 'i:redstone': 'ريدستون', 'b:oak_planks': 'خشب', 'b:obsidian': 'أوبسيديان', 'i:nether_star': 'نجمة النذر',
  'i:tripwire_hook': 'خطاف', 'i:blaze_rod': 'عصاية بليز', 'i:blaze_powder': 'بودرة بليز', 'i:ghast_tear': 'دمعة غاست', 'i:ender_pearl': 'لؤلؤة إندر',
  'i:slime_ball': 'كرة سلايم', 'i:magma_cream': 'كريمة ماغما', 'i:glowstone_dust': 'غبار غلوستون', 'i:golden_carrot': 'جزرة ذهبية', 'i:carrot': 'جزرة',
  'i:apple': 'تفاحة', 'i:wheat': 'قمح', 'i:sugar': 'سكر', 'i:lava_bucket': 'سطل لافا', 'b:coal_block': 'بلوك فحم', 'i:coal': 'فحم',
  'i:cooked_beef': 'ستيك', 'i:bread': 'خبز', 'i:cookie': 'كوكيز', 'i:book': 'كتاب', 'i:paper': 'ورق', 'i:lapis_lazuli': 'لابس',
  'i:golden_pickaxe': 'ذهب', 'i:netherite_pickaxe': 'نذرايت', 'i:diamond_pickaxe': 'دايموند', 'i:iron_pickaxe': 'حديد',
};
export const nameOf = (key) => NAMES[key] ?? '';

// ===== أنواع المراحل =====
export const KINDS = {
  letters: { label: 'ركّب الكلمة', color: '#3f9dff', icon: 'question' },
  choice: { label: 'اختار الجواب', color: '#22b8a6', icon: 'question' },
  pics: { label: 'اختار الصورة', color: '#ff9a2e', icon: 'eye' },
  truth: { label: 'صح أو غلط', color: '#46c832', icon: 'check' },
  order: { label: 'رتّبهم', color: '#ff7a3d', icon: 'order' },
  match: { label: 'وصّل كل واحد بصاحبه', color: '#e84fb5', icon: 'link' },
  multi: { label: 'اختار كل الصح', color: '#d4a017', icon: 'check' },
  craft: { label: 'اصنعها', color: '#b5793a', icon: 'grid' },
  number: { label: 'احزر الرقم', color: '#5b7cff', icon: 'number' },
  memory: { label: 'لعبة الذاكرة', color: '#9a4dff', icon: 'grid' },
  sound: { label: 'خمّن الصوت', color: '#b14dff', icon: 'sound' },
  simon: { label: 'كرّر اللحن', color: '#ff5d9e', icon: 'sound' },
  words: { label: 'منجم الكلمات', color: '#ffc72e', icon: 'search' },
  mine: { label: 'كسّر الدايموند', color: '#2fd8ff', icon: 'pick' },
  bridge: { label: 'جسر اللافا', color: '#ff6a2e', icon: 'grid' },
  odd: { label: 'وين المختلف؟', color: '#9fd63a', icon: 'eye' },
  catch: { label: 'جمّع الزمرد', color: '#35d46a', icon: 'crown' },
  puzzle: { label: 'ركّب الصورة', color: '#4fc3f7', icon: 'grid' },
  tube: { label: 'احزر اليوتيوبر', color: '#f04444', icon: 'face' },
  clips: { label: 'شو رح يصير؟', color: '#ff4f6d', icon: 'play' },
  die: { label: 'بموت ولا بنجو؟', color: '#ff7a2e', icon: 'play' },
  build: { label: 'شو بدو يصنع؟', color: '#36c2ff', icon: 'play' },
  peek: { label: 'مين مخبّى؟', color: '#9a7bff', icon: 'eye' },
  names: { label: 'لاقي الأسماء', color: '#f04444', icon: 'search' },
  boss: { label: 'الزعيم', color: '#ffc72e', icon: 'crown' },
};
