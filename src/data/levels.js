import { BANK_NAMES } from './minecraft';
import { buildSeason } from './season';
import { STASH } from './spareLevels';
import { WORLD2 } from './secondWorld';

// ===== الصور =====
// i: غرض، b: بلوك ثلاثي الأبعاد، m: وحش أو حيوان، t: وجه بلوك (للزوم)
const FOLDERS = { i: 'items', b: 'blocks', m: 'mobs', t: 'textures', ice: 'bosses' };
export const artSrc = (key) => {
  const [kind, name] = key.split(':');
  return `/images/${FOLDERS[kind]}/${name}.${kind === 'i' || kind === 't' ? 'png' : 'webp'}`;
};

const NAMES = {
  'm:chicken': 'دجاجة', 'm:sheep': 'خروف', 'm:rabbit': 'أرنب', 'm:bat': 'خفاش', 'm:squid': 'حبار', 'm:cod': 'كود',
  'm:salmon': 'سلمون', 'm:llama': 'لاما', 'm:donkey': 'حمار', 'm:silverfish': 'سيلفر فيش', 'm:endermite': 'إندرمايت', 'm:cave_spider': 'عنكبوت الكهف',
  'm:zombie_villager': 'قروي زومبي', 'm:tropical_fish': 'سمكة استوائية', 'm:fox': 'ثعلب', 'm:bee': 'نحلة', 'm:frog': 'ضفدع', 'm:dolphin': 'دلفين',
  'm:ocelot': 'أوسيلوت', 'm:mooshroom': 'موشروم', 'm:glow_squid': 'حبار مضيء', 'm:snow_golem': 'سنو غولم', 'm:phantom': 'فانتوم', 'm:hoglin': 'هوجلن',
  'm:zoglin': 'زوجلن', 'm:vindicator': 'فنديكيتر', 'm:vex': 'فيكس', 'm:witch': 'ساحرة', 'm:guardian': 'جارديان', 'm:wandering_trader': 'تاجر متجول',
  'm:pufferfish': 'بفر فيش', 'm:camel': 'جمل', 'm:bogged': 'سكيلتون المستنقع', 'm:armadillo': 'أرماديلو', 'm:skeleton_horse': 'سكيلتون هورس', 'm:copper_golem': 'كوبر غولم',
  'm:iron_golem': 'آيرون غولم', 'm:allay': 'ألاي', 'm:axolotl': 'أكسولوتل', 'm:piglin_brute': 'بيجلن بروت', 'm:elder_guardian': 'إلدر جارديان', 'm:sniffer': 'سنيفر',
  'm:breeze': 'بريز', 'm:creaking': 'كريكينج', 'm:happy_ghast': 'هابي غاست',
  'm:husk': 'هاسك', 'm:zombie': 'زومبي', 'm:skeleton': 'سكيلتون', 'm:stray': 'ستراي', 'm:creeper': 'كريبر', 'm:spider': 'عنكبوت',
  'm:blaze': 'بليز', 'm:ghast': 'غاست', 'm:enderman': 'اندرمان', 'm:slime': 'سلايم', 'm:piglin': 'بيجلن', 'm:strider': 'سترايدر',
  'm:shulker': 'شولكر', 'm:drowned': 'دراوند', 'm:warden': 'واردن', 'm:ravager': 'رافجر', 'm:magma_cube': 'ماغما كيوب', 'm:wolf': 'ذئب',
  'm:cat': 'قطة', 'm:parrot': 'ببغاء', 'm:horse': 'حصان', 'm:panda': 'باندا', 'm:goat': 'ماعز', 'm:polar_bear': 'دب قطبي', 'm:pig': 'خنزير',
  'm:villager': 'قروي', 'm:zpiglin': 'زومبي بيجلن', 'm:wither': 'ويذر', 'm:pillager': 'بيلجر', 'm:evoker': 'إيفوكر', 'm:cow': 'بقرة', 'm:turtle': 'سلحفاة', 'm:wither_skeleton': 'ويذر سكيلتون',
  'i:stick': 'عصا', 'i:string': 'خيط', 'i:gunpowder': 'بارود', 'b:sand': 'رمل', 'b:glass': 'زجاج', 'i:clay_ball': 'طين', 'i:brick': 'طوبة',
  'b:cobblestone': 'كوبلستون', 'b:stone': 'حجر', 'i:raw_iron': 'حديد خام', 'i:iron_ingot': 'حديد', 'i:gold_ingot': 'ذهب', 'i:diamond': 'دايموند',
  'i:emerald': 'زمرد', 'i:redstone': 'ريدستون', 'b:oak_planks': 'خشب', 'b:obsidian': 'أوبسيديان', 'i:nether_star': 'نذر ستار',
  'i:tripwire_hook': 'هوك', 'i:blaze_rod': 'بليز رود', 'i:blaze_powder': 'بليز باودر', 'i:ghast_tear': 'غاست تير', 'i:ender_pearl': 'إندر بيرل',
  'i:slime_ball': 'سلايم بول', 'i:magma_cream': 'ماغما كريم', 'i:glowstone_dust': 'غلوستون داست', 'i:golden_carrot': 'جزرة ذهبية', 'i:carrot': 'جزرة',
  'i:apple': 'تفاحة', 'i:wheat': 'قمح', 'i:sugar': 'سكر', 'i:lava_bucket': 'سطل لافا', 'b:coal_block': 'بلوك فحم', 'i:coal': 'فحم',
  'i:cooked_beef': 'ستيك', 'i:bread': 'خبز', 'i:cookie': 'كوكيز', 'i:book': 'كتاب', 'i:paper': 'ورق', 'i:lapis_lazuli': 'لابس',
  'i:elytra': 'إليترا', 'm:portal': 'نذر بورتال', 'i:bone': 'عظم',
  'b:white_wool': 'صوف', 'i:milk_bucket': 'حليب', 'i:egg': 'بيضة', 'i:honeycomb': 'هوني كومب', 'i:saddle': 'سرج', 'i:leather': 'جلد',
  'b:sculk_catalyst': 'سكالك كاتاليست', 'b:sculk_shrieker': 'سكالك شريكر', 'b:netherrack': 'نذراك', 'b:ancient_debris': 'نذرايت خام', 'b:grass_block': 'بلوك عشب',
  'b:end_portal_frame': 'إند بورتال فريم', 'b:vault': 'فولت', 'i:bell': 'جرس', 'i:iron_hoe': 'مجرفة زرع', 'i:potion': 'جرعة',
};
const ICE_NAMES = { 'ice:warden': 'الواردن الجليدي', 'ice:wither': 'الويذر الجليدي', 'ice:dragon': 'التنين الجليدي' };
export const nameOf = (key) => NAMES[key] ?? ICE_NAMES[key] ?? BANK_NAMES[key] ?? '';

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
  clips: { label: 'شو رح يصير؟', color: '#ff4f6d', icon: 'play' },
  die: { label: 'بموت ولا بنجو؟', color: '#ff7a2e', icon: 'play' },
  build: { label: 'شو بدو يصنع؟', color: '#36c2ff', icon: 'play' },
  peek: { label: 'مين مخبّى؟', color: '#9a7bff', icon: 'eye' },
  versus: { label: 'مين أكثر؟', color: '#ff5d5d', icon: 'rank' },
  liar: { label: 'وين الكذبة؟', color: '#8a5cf0', icon: 'eye' },
  redstone: { label: 'شبكة الريدستون', color: '#e23b2f', icon: 'link' },
  slide: { label: 'زحلقة الثلج', color: '#3aa5e0', icon: 'grid' },
  recipe: { label: 'شو بطلع؟', color: '#b5793a', icon: 'grid' },
  zoom: { label: 'شو هاد البلوك؟', color: '#22b8a6', icon: 'eye' },
  ears: { label: 'كل صوت لمين؟', color: '#b14dff', icon: 'sound' },
  count: { label: 'كم واحد شفت؟', color: '#ff9a2e', icon: 'eye' },
  sort: { label: 'الفرز السريع', color: '#7a48cc', icon: 'order' },
  tower: { label: 'ابنِ البرج', color: '#3f9dff', icon: 'grid' },
  bow: { label: 'صيب التارغت', color: '#e8554e', icon: 'pick' },
  tubes: { label: 'رتّب البلوكات', color: '#22b8a6', icon: 'order' },
  boss: { label: 'الزعيم', color: '#ffc72e', icon: 'crown' },
};

const PLANK = 'b:oak_planks';
const COBBLE = 'b:cobblestone';
const GLASS = 'b:glass';
const OBSIDIAN = 'b:obsidian';

// كل مرحلة:
//   kind  طريقة الحل        badge  نوع الشارة إذا بتختلف عن طريقة الحل
//   bg    الخلفية (public/images/backgrounds)     art  الصور اللي بالمشهد     shadow  خيال أسود لحد ما ينحل
//   why   معلومة بتظهر بعد الحل
//   film    مقطع من public/videos (أوقاته بـ films.js)
//   hard    مرحلة صعبة كثير: لونها غير بالخريطة وزمردها ضعف
//   steps   كذا سؤال ورا بعض بنفس المرحلة (kind: clips)
// بالخيارات: الجواب الصح دايماً أول واحد، واللعبة بتخلطهم
const WORLD1 = [
  // كل 4 مراحل وحدة صعبة كثير (hard)
  { kind: 'pics', bg: 'desert', art: ['i:sun'], q: 'مين فيهم الشمس ما بتحرقه؟', options: ['m:husk', 'm:zombie', 'm:skeleton', 'm:stray'], why: 'الهاسك زومبي الصحراء، والشمس ما بتأثر عليه' },
  { kind: 'letters', bg: 'library', art: ['m:evoker'], q: 'الإيفوكر بوقّع غرض بنقذك من الموت، شو اسمه؟', answer: 'توتم', why: 'لازم يكون بإيدك لحظة الموت' },
  { kind: 'versus', bg: 'cave', art: ['m:iron_golem'], q: 'مين صحته أكثر؟', unit: 'نقطة', duels: [['m:warden', 'm:iron_golem', 500, 100], ['m:iron_golem', 'm:enderman', 100, 40], ['m:enderman', 'm:creeper', 40, 20], ['m:blaze', 'm:ghast', 20, 10], ['m:zombie', 'm:spider', 20, 16], ['m:cow', 'm:chicken', 10, 4]] },
  { kind: 'redstone', hard: true, bg: 'smithy', art: ['i:redstone'], q: 'لفّ القطع ووصّل الكهربا لكل اللمبات', size: 5, seconds: 60 },
  { kind: 'order', bg: 'cave', art: ['b:diamond_ore'], q: 'رتّب المعاول من الأسرع للأبطأ', items: ['i:golden_pickaxe', 'i:netherite_pickaxe', 'i:diamond_pickaxe', 'i:iron_pickaxe'], why: 'الذهب أسرع معول، بس بنكسر بسرعة!' },
  { kind: 'choice', bg: 'nether', zoom: 't:ancient_debris_side', q: 'قرّبنا الصورة كثير.. شو هاد البلوك؟', options: ['نذرايت', 'خشب بلوط', 'نذراك', 'تراب'], solvedArt: ['b:ancient_debris'], why: 'هيك شكله وهو خام، قبل ما نشويه بالفرن' },
  {
    kind: 'liar', bg: 'library', art: ['m:villager'], q: 'القروي قال 4 أشياء، وين الكذبة؟',
    rounds: [
      ['الاندرمان بقدر يفتح الأبواب', 'الغاست صحته أقل من الزومبي', 'الفانتوم بخاف من القطط', 'الكريبر المشحون بنزّل راس الموب اللي بقتله'],
      ['الأوبسيديان ما بنكسر إلا بنذرايت', 'الذهب أسرع معول باللعبة', 'السلحفاة بترجع تبيض وين انولدت', 'الحليب بشيل السم'],
      ['المي بتطفي الـTNT وهو مولّع', 'السرير بنفجر بالإند', 'اليقطينة عراسك بتحميك من نظرة الاندرمان', 'الواردن ما بشوف أبداً'],
    ],
  },
  { kind: 'slide', hard: true, bg: 'snow', art: ['b:chest'], q: 'الأرض ثلج! اسحب بإصبعك، وبتزحلق لحد ما تخبط. وصّل للصندوق', size: 6, moves: 4, spare: 6 },
  { kind: 'match', bg: 'nether', art: ['i:diamond_sword'], q: 'مين بوقّع شو؟', pairs: [['m:blaze', 'i:blaze_rod'], ['m:ghast', 'i:ghast_tear'], ['m:enderman', 'i:ender_pearl'], ['m:slime', 'i:slime_ball']] },
  {
    kind: 'boss', bg: 'cave', art: ['m:piglin'],
    rounds: [
      { q: 'شو بخاف منه البيجلن؟', options: ['سول فاير', 'اللافا', 'المي', 'المشعل'], art: ['m:piglin'] },
      { q: 'كم خانة بالصندوق الكبير؟', options: ['54', '27', '48', '64'], art: ['b:chest'] },
      { q: 'لكم بلوك بتوصل إشارة الريدستون؟', options: ['15', '16', '12', '10'], art: ['i:redstone'] },
      { q: 'على أي ارتفاع الدايموند أكثر؟', options: ['59-', '0', '16-', '32-'], art: ['b:diamond_ore'] },
      { q: 'مين بوقّع الترايدنت؟', options: ['الدراوند', 'الجارديان', 'الإلدر جارديان', 'الدلفين'], art: ['i:trident'] },
      { q: 'كم ثانية بتولّع الـTNT قبل ما تنفجر؟', options: ['4', '2', '6', '8'], art: ['b:tnt'] },
    ],
  },

  { kind: 'letters', badge: 'boss_who', bg: 'end', art: ['m:shulker'], shadow: true, hints: ['ضربتي بتطيّرك لفوق', 'بتخبى جوا بيتي', 'من صدفتي بتعمل صندوق متنقل'], answer: 'شولكر' },
  { kind: 'versus', hard: true, bg: 'deepdark', art: ['m:elder_guardian'], q: 'مين صحته أكثر؟ بسرعة!', unit: 'نقطة', seconds: 5, duels: [['m:elder_guardian', 'm:piglin_brute', 80, 50], ['m:piglin_brute', 'm:enderman', 50, 40], ['m:witch', 'm:evoker', 26, 24], ['m:camel', 'm:polar_bear', 32, 30], ['m:turtle', 'm:panda', 30, 20], ['m:shulker', 'm:vindicator', 30, 24], ['m:breeze', 'm:witch', 30, 26], ['m:armadillo', 'm:fox', 12, 10], ['m:bat', 'm:snow_golem', 6, 4], ['m:villager', 'm:spider', 20, 16]] },
  { kind: 'choice', bg: 'forest', art: ['m:villager'], q: 'ضربت صاعقة قروي، شو بصير فيه؟', options: ['بصير ساحرة', 'بصير قروي زومبي', 'بصير بيلجر', 'بموت وبس'] },
  { kind: 'order', bg: 'deepdark', art: ['i:golden_apple'], q: 'رتّبهم من الأكثر صحة للأقل', items: ['m:warden', 'm:ravager', 'm:enderman', 'm:creeper'], why: '500 ثم 100 ثم 40 ثم 20' },
  { kind: 'number', bg: 'deepdark', art: ['m:warden'], q: 'كم نقطة صحة عند الواردن؟ (اللاعب عنده 20)', answer: 500, why: 'يعني 250 قلب، أقوى من التنين!' },
  { kind: 'redstone', hard: true, bg: 'deepdark', art: ['i:redstone'], q: 'الشبكة كبرت! ضوّيهم كلهم', size: 6, seconds: 90 },
  {
    kind: 'liar', bg: 'end', art: ['m:evoker'], q: 'هالمرة أصعب.. وين الكذبة؟',
    rounds: [
      ['سهام الستراي بتسمّمك', 'البيجلن بتركك لو لابس قطعة ذهب', 'بيضة التنين بتنتقل إذا ضربتها', 'ضربة الويذر سكيلتون بتأكل من صحتك شوي شوي'],
      ['الأكسولوتل بتلاقيه بالأنهار', 'اللاما بتبصق عليك', 'الفانتوم بطلع إذا ما نمت 3 أيام', 'الدلفين بموت إذا ضل برا المي'],
      ['Fortune بزيد خشب الشجر', 'Mending و Infinity ما بيجوا سوا عالقوس', 'Thorns بتأذي اللي بضربك', 'Silk Touch بخليك تاخد البلوك زي ما هو'],
      ['الشولكر بوكس بفضى إذا كسرته', 'الإليترا بتتصلّح بجلد الفانتوم', 'التوتم بنقذك حتى لو بإيدك الشمال', 'الإندر تشست فيه نفس أغراضك وين ما فتحته'],
    ],
  },
  { kind: 'multi', bg: 'end', art: ['i:ender_eye'], q: 'شو بنحتاج عشان نصنع إندر آي؟', right: ['i:ender_pearl', 'i:blaze_powder'], wrong: ['i:ghast_tear', 'i:glowstone_dust', 'i:slime_ball', 'i:emerald'] },
  { kind: 'letters', bg: 'ocean', zoom: 't:sponge', q: 'هاد البلوك بشفط المي، شو اسمه؟', answer: 'اسفنج', solvedArt: ['b:sponge'], why: 'بتلاقيه بالأوشن مونيومنت' },
  {
    kind: 'boss', hard: true, bg: 'nether', art: ['m:wither'],
    rounds: [
      { q: 'كم دقيقة اليوم الكامل بماينكرافت؟', options: ['20', '10', '24', '30'], art: ['i:clock_00'] },
      { q: 'كم بلوك حديد بدو هرم البيكون الكامل؟', options: ['164', '144', '180', '128'], art: ['b:beacon'] },
      { q: 'من كم بلوك ببلش الوقوع يأذيك؟', options: ['4', '3', '5', '6'], art: ['i:iron_boots'] },
      { q: 'أي بلوك بكتم الصوت عن الواردن؟', options: ['الصوف', 'الطحلب', 'القش', 'السلايم'], art: ['m:warden'] },
      { q: 'مشيت بلوك بالنذر، كم بصير بالعالم العادي؟', options: ['8', '4', '10', '16'], art: ['m:portal'] },
      { q: 'كم قطعة نذرايت بدها السبيكة الوحدة؟ (غير الذهب)', options: ['4', '2', '3', '8'], art: ['b:ancient_debris'] },
      { q: 'شو أول إشي بتحطه بقنينة المي لأغلب الجرعات؟', options: ['نذر وارت', 'بليز باودر', 'غلوستون داست', 'سكر'], art: ['i:brewing_stand'] },
      { q: 'كم خانة بالشولكر بوكس؟', options: ['27', '18', '36', '54'], art: ['m:shulker'] },
    ],
  },

  { kind: 'choice', bg: 'end', art: ['i:elytra'], q: 'وين بتلاقي الإليترا؟', options: ['إند شيب', 'إنشنت سيتي', 'نذر فورترس', 'جنغل تمبل'] },
  { kind: 'craft', bg: 'smithy', art: ['b:piston'], q: 'اصنع البيستون', grid: [PLANK, PLANK, PLANK, COBBLE, 'i:iron_ingot', COBBLE, COBBLE, 'i:redstone', COBBLE], extra: ['i:slime_ball', 'i:gold_ingot'] },
  {
    kind: 'truth', bg: 'nether', q: '3 ورا بعض بدون غلط',
    statements: [
      { text: 'النوم بسرير بالنذر بعمل انفجار', answer: true, art: ['m:portal'] },
      { text: 'المي بتنحط عادي بالنذر من السطل', answer: false, art: ['i:water_bucket'] },
      { text: 'خنزير ضربه برق بصير زومبي بيجلن', answer: true, art: ['m:pig', 'm:zpiglin'] },
    ],
  },
  { kind: 'letters', badge: 'sound', bg: 'cave', clip: 'world/spider', q: 'صوت مين هاد؟', answer: 'عنكبوت', solvedArt: ['m:spider'] },
  { kind: 'match', bg: 'smithy', art: ['b:furnace'], q: 'حطيناهم بالفرن، شو بطلع؟', pairs: [['b:sand', 'b:glass'], ['i:clay_ball', 'i:brick'], ['b:cobblestone', 'b:stone'], ['i:raw_iron', 'i:iron_ingot']] },
  { kind: 'number', bg: 'nether', art: ['m:portal'], q: 'كم أوبسيديان أقل إشي للنذر بورتال؟ (بدون الزوايا)', answer: 10 },
  { kind: 'letters', badge: 'boss_who', bg: 'snow', art: ['m:goat'], shadow: true, hints: ['بنطّ أعلى من كل الحيوانات', 'إذا وقفت قدامي بدفشك', 'من قروني بينعمل بوق'], answer: 'ماعز' },
  { kind: 'pics', bg: 'forest', art: ['m:horse'], q: 'بشو بتخلي حصانين يجيبوا مهر؟', options: ['i:golden_carrot', 'i:carrot', 'i:wheat', 'i:apple'], why: 'أو بتفاحة ذهبية' },
  { kind: 'order', bg: 'smithy', art: ['b:cobblestone'], q: 'رتّب الوقود: مين بضل شغال بالفرن أكثر؟', items: ['i:lava_bucket', 'b:coal_block', 'i:blaze_rod', 'i:coal'], why: 'سطل لافا واحد بشوي 100 غرض' },
  { kind: 'memory', bg: 'deepdark', art: ['m:zombie', 'm:husk'], q: 'لاقي كل زوجين، وانتبه من الشبه!', cards: ['m:zombie', 'm:husk', 'm:drowned', 'm:skeleton', 'm:stray', 'm:wither_skeleton', 'm:evoker', 'm:pillager'] },
  { kind: 'simon', bg: 'smithy', art: ['b:note_block'], q: 'كرّر لحن النوت بلوك', length: 6 },
  {
    kind: 'clips', badge: 'die', bg: 'forest', art: ['i:water_bucket'],
    steps: [
      { film: 'mlg', q: 'نازل من برج عالي ومعه سطل مي. بموت ولا بنجو؟', options: ['بنجو', 'بموت'] },
      { film: 'dig', q: 'بحفر تحت رجليه وما بعرف شو في تحت.. بموت ولا بنجو؟', options: ['بموت', 'بنجو'] },
      { film: 'slime', q: 'نازلة على بلوكات سلايم! بتموت ولا بتنجو؟', options: ['بتنجو', 'بتموت'] },
    ],
    why: 'أول قاعدة بماينكرافت: لا تحفر تحت رجليك!',
  },
  { kind: 'multi', bg: 'cave', art: ['i:bone'], q: 'مين فيهم بوقّع عظام؟', right: ['m:skeleton', 'm:stray', 'm:wither_skeleton'], wrong: ['m:zombie', 'm:spider', 'm:husk'] },
  { kind: 'words', bg: 'library', art: ['i:book'], q: 'لاقي أسماء الصور بين الحروف', words: [['كريبر', 'm:creeper'], ['خنزير', 'm:pig'], ['زمرد', 'i:emerald'], ['قوس', 'i:bow']] },
  { kind: 'order', bg: 'forest', art: ['b:chest'], q: 'رتّب الرحلة من أول يوم لآخر اللعبة', items: ['b:oak_planks', 'i:iron_pickaxe', 'm:portal', 'i:elytra'], why: 'خشب، بعدين حديد، بعدين النذر، والإليترا بالإند' },
  { kind: 'mine', bg: 'cave', art: ['b:diamond_ore', 'i:iron_pickaxe'], q: 'كسّر الدايموند بسرعة!', goal: 18 },
  {
    kind: 'clips', bg: 'nether', art: ['i:lava_bucket'],
    steps: [
      { film: 'obsidian', q: 'كبّ المي على اللافا! شو رح يصير فيها؟', options: ['بتصير أوبسيديان', 'بتصير كوبلستون', 'بتطفي وبتختفي', 'بتنفجر'] },
      { film: 'pig', q: 'الخنزير برا والدنيا برق! إذا ضربه البرق شو بصير؟', options: ['بصير زومبي بيجلن', 'بصير لحمة مشوية', 'بصير خنزير عملاق', 'ما بصيرله إشي'] },
    ],
  },
  {
    kind: 'truth', bg: 'deepdark', q: '4 ورا بعض بدون غلط',
    statements: [
      { text: 'الواردن أعمى وبمشي على الصوت', answer: true, art: ['m:warden'] },
      { text: 'سيف الذهب ضربته أقوى من سيف الحديد', answer: false, art: ['i:gold_ingot', 'i:iron_ingot'] },
      { text: 'البيجلن بتركك إذا لابس قطعة ذهب', answer: true, art: ['m:piglin', 'i:golden_helmet'] },
      { text: 'الشولكر بتلاقيه بالنذر فورترس', answer: false, art: ['m:shulker'] },
    ],
  },
  {
    kind: 'clips', bg: 'cave', art: ['b:tnt'],
    steps: [
      { film: 'tntwater', q: 'TNT جوا المي وجنبه بيت خشب! شو رح يصير؟', options: ['بنفجر وما بنكسر إشي', 'البيت بطير', 'المي بتطفي الـTNT', 'المي بتختفي'] },
      { film: 'sandtorch', q: 'رمل نازل فوق مشعل! شو رح يصير؟', options: ['الرمل بنكسر وبصير غرض', 'المشعل بنكسر', 'الرمل بصير زجاج', 'الرمل بوقف فوق المشعل'] },
    ],
  },
  { kind: 'bridge', bg: 'nether', art: ['i:lava_bucket'], q: 'اعبر بحر اللافا' },
  { kind: 'number', bg: 'ocean', art: ['i:water_bucket'], q: 'كبّيت سطل مي عأرض مستوية، كم بلوك بتمشي المي لقدام؟', answer: 7, why: 'واللافا بالعالم العادي بتمشي 3 بس' },
  { kind: 'craft', bg: 'end', art: ['b:beacon'], q: 'اصنع البيكون', grid: [GLASS, GLASS, GLASS, GLASS, 'i:nether_star', GLASS, OBSIDIAN, OBSIDIAN, OBSIDIAN], extra: ['i:diamond', 'i:emerald'] },
  { kind: 'odd', bg: 'cave', art: ['i:spyglass'], q: 'وين البلوكة المختلفة؟', rounds: [[4, 't:stone_bricks', 't:cracked_stone_bricks'], [5, 't:gold_ore', 't:iron_ore'], [5, 't:sand', 't:sandstone_top'], [6, 't:obsidian', 't:crying_obsidian'], [6, 't:blackstone', 't:cobbled_deepslate']] },
  {
    kind: 'clips', badge: 'die', bg: 'desert', art: ['b:tnt'],
    steps: [
      { film: 'creeper', q: 'لقى دايموند، بس في إشي أخضر وراه.. بموت ولا بنجو؟', options: ['بموت', 'بنجو'] },
      { film: 'hay', q: 'نازل من فوق على بلوكات قش. بموت ولا بنجو؟', options: ['بنجو', 'بموت'] },
      { film: 'bed', q: 'تعبانة وبدها تنام.. بالنذر! بتموت ولا بتنجو؟', options: ['بتموت', 'بتنجو'] },
    ],
    why: 'القش بشيل 80% من ضرر الوقوع، بس السرير بالنذر قنبلة!',
  },
  {
    kind: 'clips', badge: 'build', bg: 'smithy', art: ['b:piston'],
    steps: [
      { film: 'portal', q: 'عم يرصّ أوبسيديان.. شو بدو يصنع؟', options: ['نذر بورتال', 'إند بورتال', 'إنشانتنغ تيبل', 'سجن'] },
      { film: 'golem', q: 'أربع بلوكات حديد على شكل حرف T.. شو بدو يعمل؟', options: ['آيرون غولم', 'بيكون', 'الويذر', 'سندان'] },
    ],
  },
  { kind: 'catch', bg: 'forest', art: ['i:chest_minecart', 'i:emerald'], q: 'جمّع الزمرد وابعد عن الـTNT', goal: 20 },
  { kind: 'puzzle', bg: 'forest', q: 'رجّع الصورة زي ما كانت', image: '/images/puzzles/house.webp', size: 3 },
  {
    kind: 'clips', bg: 'cave', art: ['m:creeper'],
    steps: [
      { film: 'charged', q: 'البرق رح يضرب الكريبر! شو رح يصير فيه؟', options: ['بصير كريبر مشحون', 'بموت', 'بنفجر فوراً', 'بصير زومبي'] },
      { film: 'sunzombie', q: 'طلعت الشمس والزومبي لسا برا! شو رح يصير؟', options: ['بحترق وبموت', 'بنام', 'بصير قروي', 'بصير أسرع'] },
    ],
    why: 'انفجار الكريبر المشحون أقوى بمرتين',
  },
  { kind: 'match', bg: 'library', art: ['i:enchanted_book'], q: 'كل تسحيرة لأي غرض؟', pairs: [['i:diamond_pickaxe', 'Fortune'], ['i:bow', 'Infinity'], ['i:trident', 'Loyalty'], ['i:diamond_boots', 'Feather Falling']] },
  {
    kind: 'boss', bg: 'end', art: ['m:wither'],
    rounds: [
      { q: 'كم راس عند الويذر؟', options: ['3', '2', '4', '1'], art: ['m:wither'] },
      { q: 'كم إند كريستال حوالين التنين بالبداية؟', options: ['10', '8', '12', '6'], art: ['b:obsidian'] },
      { q: 'مين بوقّع جمجمة لبناء الويذر؟', options: ['ويذر سكيلتون', 'سكيلتون', 'ستراي', 'بيجلن'], art: ['m:wither'] },
      { q: 'شو بنعطي البيجلن عشان يبادلنا؟', options: ['ذهب', 'زمرد', 'حديد', 'كوارتز'], art: ['m:piglin'] },
      { q: 'كم إندر آي بتعبّي إند بورتال؟', options: ['12', '10', '9', '16'], art: ['i:ender_eye'] },
      { q: 'شو بتحط مع التفاحة الذهبية لتعالج قروي زومبي؟', options: ['جرعة ضعف', 'جرعة شفاء', 'حليب', 'جرعة قوة'], art: ['i:golden_apple'] },
      { q: 'كم تِك بالثانية باللعبة؟', options: ['20', '60', '30', '10'], art: ['i:clock_00'] },
    ],
  },
];
const HAND = 20; // أول 20 مرحلة مكتوبين بالإيد زي ما هم، وبعدهم الموسم بيتوزع (season.js)
export const LEVELS = [...WORLD1.slice(0, HAND), ...buildSeason([...WORLD1.slice(HAND), ...WORLD2, ...STASH.filter(({ kind }) => !['boss', 'clips'].includes(kind))], HAND + 1, nameOf)];
export const WORLD_SIZE = 100;
// كل 100 مرحلة عالم. العالم للخريطة بس، والأسئلة من كل اللعبة
export const WORLDS = ['السهول', 'الغابة', 'الصحرا', 'السافانا', 'الجنغل', 'المستنقع', 'البحر', 'جبال الثلج', 'الكهوف', 'الإنشنت سيتي'].map((name) => ({ name }));
export const worldOf = (n) => Math.min(WORLDS.length, Math.ceil(n / WORLD_SIZE)) - 1;

const WHO = { label: 'من أنا؟', color: '#9a4dff', icon: 'eye' };
export const badgeOf = (level) => (level.badge === 'boss_who' ? WHO : KINDS[level.badge ?? level.kind]);

const LETTERS = 'ابتجحدرسعفقكلمنهوي';

// أرقام عشوائية ثابتة لكل مرحلة، عشان الترتيب ما يتغير لما ترجع لها
export function shuffle(list, seed) {
  let s = (seed * 7919 + 17) % 2147483647;
  const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  random();
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function makeTiles(answer, seed) {
  const extra = shuffle([...LETTERS].filter((c) => !answer.includes(c)), seed + 99).slice(0, 12 - answer.length);
  const tiles = [...answer].map((char) => ({ char, extra: false })).concat(extra.map((char) => ({ char, extra: true })));
  return shuffle(tiles, seed).map((tile, id) => ({ ...tile, id }));
}

// مقارنة الصنعة: مكانها بالطاولة مش مهم، وكمان المقلوبة يمين/شمال مقبولة
function trimGrid(grid) {
  const used = grid.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
  if (!used.length) return '';
  const rows = used.map((i) => Math.floor(i / 3));
  const cols = used.map((i) => i % 3);
  const out = [];
  for (let r = Math.min(...rows); r <= Math.max(...rows); r++) {
    out.push(Array.from({ length: Math.max(...cols) - Math.min(...cols) + 1 }, (__, c) => grid[r * 3 + Math.min(...cols) + c] ?? '-').join());
  }
  return out.join('/');
}
export function sameRecipe(grid, recipe, free) {
  // الوصفات اللي ترتيبها مش مهم
  if (free) return [...grid].filter(Boolean).sort().join() === [...recipe].filter(Boolean).sort().join();
  const mirrored = recipe.map((__, i) => recipe[Math.floor(i / 3) * 3 + 2 - (i % 3)]);
  return [trimGrid(recipe), trimGrid(mirrored)].includes(trimGrid(grid));
}
