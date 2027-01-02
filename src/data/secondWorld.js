// العالم الثاني: المراحل 51 إلى 100 (نفس شكل البيانات الموجود بـ levels.js)
const _ = null;
const STICK = 'i:stick';
const PLANK = 'b:oak_planks';
const COBBLE = 'b:cobblestone';
const pic = (name) => `/images/puzzles/${name}.webp`;

export const WORLD2 = [
  { kind: 'puzzle', bg: 'forest', q: 'ركّب مزرعة الحيوانات', image: pic('animals'), size: 3 },
  { kind: 'choice', bg: 'cave', art: ['b:diamond_ore', 'i:iron_pickaxe'], q: 'على أي ارتفاع Y بتلاقي أكثر دايموند؟', options: ['\u200e-59', '\u200e12', '\u200e0', '\u200e45'], why: 'من تحديث 1.18 صار الأكثر تحت قريب البدروك' },
  {
    kind: 'clips', badge: 'die', bg: 'forest', art: ['i:golden_apple'],
    steps: [
      { film: 'totem', q: 'نازل عالحجر، بس ماسك توتم بإيده! بموت ولا بنجو؟', options: ['بنجو', 'بموت'] },
      { film: 'anvil', q: 'سندان نازل على راسه! بموت ولا بنجو؟', options: ['بموت', 'بنجو'] },
    ],
    why: 'التوتم بنقذك بس إذا كان بإيدك',
  },
  { kind: 'letters', bg: 'ocean', art: ['m:zombie', 'i:water_bucket'], q: 'زومبي ضل تحت المي كثير، شو بصير اسمه؟', answer: 'دراوند', solvedArt: ['m:drowned'], why: 'وممكن يكون ماسك ترايدنت!' },
  { art: ['i:spyglass'], kind: 'peek', icon: 'question', bg: 'nether', q: 'مين مخبّى ورا البلوكات؟', image: '/images/mobs/strider.webp', options: ['سترايدر', 'ماغما كيوب', 'بيجلن', 'غاست'] },
  { kind: 'number', bg: 'smithy', art: ['i:iron_helmet', 'i:iron_chestplate', 'i:iron_leggings', 'i:iron_boots'], q: 'كم سبيكة حديد بدك لدرع كامل؟', answer: 24, why: '5 + 8 + 7 + 4' },
  { kind: 'choice', bg: 'end', zoom: 't:end_stone', q: 'قرّبنا الصورة كثير.. شو هاد البلوك؟', options: ['إند ستون', 'رمل', 'حجر رملي', 'إسفنج'], solvedArt: ['b:end_stone'] },
  { kind: 'puzzle', spin: true, bg: 'cave', q: 'كل قطعة ملفوفة، رجّعها لوضعها', image: pic('icons'), size: 4 },
  { kind: 'letters', bg: 'end', art: ['i:nether_star'], q: 'الويذر وقّع نذر ستار، شو بتصنع منها؟', answer: 'بيكون', solvedArt: ['b:beacon'] },
  { kind: 'mine', bg: 'cave', art: ['b:diamond_ore', 'i:diamond_pickaxe'], q: 'كسّر الدايموند، أسرع هالمرة!', goal: 22 },

  { kind: 'match', bg: 'forest', art: ['i:wheat'], q: 'كل واحد شو بحب؟', pairs: [['m:wolf', 'i:bone'], ['m:pig', 'i:carrot'], ['m:cow', 'i:wheat'], ['m:piglin', 'i:gold_ingot']] },
  { kind: 'order', bg: 'library', art: ['i:golden_carrot'], q: 'رتّب الأكل من الأكثر إشباع للأقل', items: ['i:cooked_beef', 'i:bread', 'i:apple', 'i:cookie'], why: '8 ثم 5 ثم 4 ثم 2' },
  {
    kind: 'clips', badge: 'build', bg: 'snow', art: ['b:obsidian'],
    steps: [
      { film: 'snowman', q: 'بلوكتين ثلج فوق بعض.. شو بدو يعمل؟', options: ['سنو غولم', 'آيرون غولم', 'بيت ثلج', 'عمود إنارة'] },
      { film: 'wither', q: 'سول ساند وجماجم! شو عم يستدعي؟', options: ['الويذر', 'الواردن', 'التنين', 'غاست'] },
    ],
    why: 'الويذر بنعمل من 4 سول ساند و3 جماجم',
  },
  { kind: 'letters', badge: 'sound', bg: 'smithy', clip: 'world/anvil', q: 'شو البلوك اللي سمعته؟', answer: 'سندان', solvedArt: ['i:anvil_face'] },
  { kind: 'puzzle', bg: 'forest', q: 'ركّب صورة المطوّرين: نوتش وجيب!', image: pic('devs'), size: 3, why: 'نوتش اخترع ماينكرافت، وجيب استلمها من بعده' },
  { kind: 'number', bg: 'forest', art: ['b:dirt', 'i:filled_map'], q: 'كم بلوك عرض الـChunk الواحد؟', answer: 16 },
  { kind: 'simon', bg: 'smithy', art: ['b:note_block'], q: 'لحن أطول.. ركّز!', length: 7 },
  { kind: 'craft', bg: 'library', art: ['i:crossbow_standby'], q: 'اصنع الكروس بو', grid: [STICK, 'i:iron_ingot', STICK, 'i:string', 'i:tripwire_hook', 'i:string', _, STICK, _], extra: ['i:redstone', PLANK] },
  { kind: 'words', bg: 'cave', art: ['i:coal'], q: 'لاقي أسماء الصور بين الحروف', words: [['اسفنج', 'b:sponge'], ['فحم', 'i:coal'], ['عظم', 'i:bone'], ['كتاب', 'i:book']] },
  { kind: 'multi', bg: 'forest', love: true, art: ['i:heart'], q: 'مين فيهم فيك تروّضه ويصير إلك؟', right: ['m:wolf', 'm:cat', 'm:parrot', 'm:horse'], wrong: ['m:panda', 'm:polar_bear'] },

  { art: ['i:spyglass'], kind: 'peek', icon: 'question', bg: 'snow', q: 'مين مخبّى ورا البلوكات؟', image: '/images/mobs/goat.webp', options: ['ماعز', 'دب قطبي', 'حصان', 'ذئب'] },
  {
    kind: 'clips', bg: 'forest', art: ['m:cat'],
    steps: [
      { film: 'cat', q: 'الكريبر هاجم، وفجأة إجت قطة! شو رح يصير؟', options: ['الكريبر بهرب', 'الكريبر بنفجر', 'القطة بتهرب', 'بصيروا أصحاب'] },
      { film: 'enderman', q: 'بلّشت تشتي على الاندرمان. شو رح يعمل؟', options: ['بختفي وبهرب', 'برقص', 'بهجم على ستيف', 'ولا إشي'] },
    ],
  },
  { kind: 'letters', bg: 'nether', art: ['i:glowstone_dust'], q: 'بلوك مضوي معلّق بسقف النذر، وبنكسر لغبار. شو اسمه؟', answer: 'غلوستون', solvedArt: ['b:glowstone'] },
  { kind: 'puzzle', bg: 'nether', q: 'ركّب عالم النذر', image: pic('netherworld'), size: 3 },
  { kind: 'pics', badge: 'sound', bg: 'library', clip: 'world/villager', q: 'صوت مين هاد؟', options: ['m:villager', 'm:pillager', 'm:piglin', 'm:evoker'] },
  { kind: 'match', bg: 'nether', art: ['i:brewing_stand'], q: 'كل مكوّن شو بعمل بالجرعة؟', pairs: [['i:sugar', 'سرعة'], ['i:magma_cream', 'ضد النار'], ['i:golden_carrot', 'رؤية ليلية'], ['i:blaze_powder', 'قوة']] },
  { kind: 'bridge', bg: 'nether', art: ['i:lava_bucket'], q: 'جسر جديد، طريق جديد!' },
  { kind: 'letters', badge: 'boss_who', bg: 'nether', art: ['m:ghast'], shadow: true, hints: ['صوتي زي بكاء القطط', 'فيك ترجّع ضربتي عليّ', 'دمعتي بتنفع للجرعات'], answer: 'غاست' },
  { kind: 'pics', bg: 'desert', art: ['m:skeleton'], q: 'السكيلتون بهرب من واحد فيهم، مين؟', options: ['m:wolf', 'm:cat', 'm:parrot', 'm:panda'], why: 'الذئاب بتلحق السكيلتون عشان العظام' },
  { kind: 'puzzle', bg: 'end', q: 'ركّب عالم الإند', image: pic('endworld'), size: 4 },

  { kind: 'multi', bg: 'library', art: ['i:enchanted_book'], q: 'شو بنحتاج عشان نصنع إنشانتنغ تيبل؟', right: ['i:book', 'i:diamond', 'b:obsidian'], wrong: ['i:lapis_lazuli', 'i:emerald', 'i:paper'] },
  {
    kind: 'truth', bg: 'forest', q: '4 ورا بعض بدون غلط',
    statements: [
      { text: 'السلحفاة الصغيرة لما تكبر بتوقّع صدفة', answer: true, art: ['m:turtle'] },
      { text: 'الببغاء بحب الكوكيز وبصير أقوى لما ياكلها', answer: false, art: ['m:parrot', 'i:cookie'] },
      { text: 'المعول الحديد بكسر الدايموند', answer: true, art: ['i:iron_pickaxe', 'b:diamond_ore'] },
      { text: 'البقرة بتعطيك حليب بسطل فاضي', answer: true, art: ['m:cow'] },
    ],
    why: 'الكوكيز بتقتل الببغاء، لا تعطيه منها!',
  },
  { kind: 'odd', bg: 'cave', art: ['i:spyglass'], q: 'وين البلوكة المختلفة؟', rounds: [[5, 't:sand', 't:end_stone'], [5, 't:stone', 't:stone_bricks'], [6, 't:cobbled_deepslate', 't:blackstone'], [6, 't:sandstone_top', 't:sand'], [6, 't:iron_ore', 't:gold_ore']] },
  { kind: 'choice', bg: 'end', art: ['m:enderman'], q: 'شو بتلبس عشان تطلع بعيون الاندرمان وما يهاجمك؟', options: ['يقطينة محفورة', 'خوذة نذرايت', 'راس كريبر', 'خوذة سلحفاة'] },
  { kind: 'puzzle', spin: true, bg: 'ocean', q: 'رجّع كل قطعة لوضعها', image: pic('ocean'), size: 4 },
  { kind: 'match', bg: 'library', art: ['i:spyglass'], q: 'كل واحد وين بيته؟', pairs: [['m:shulker', 'إند سيتي'], ['m:strider', 'بحر اللافا'], ['m:warden', 'إنشنت سيتي'], ['m:polar_bear', 'الثلج']] },
  { kind: 'craft', bg: 'library', art: ['b:bookshelf'], q: 'اصنع رف الكتب', grid: [PLANK, PLANK, PLANK, 'i:book', 'i:book', 'i:book', PLANK, PLANK, PLANK], extra: ['i:paper', STICK] },
  { kind: 'choice', bg: 'deepdark', zoom: 't:sculk', q: 'قرّبنا الصورة كثير.. وين بتلاقي هاد البلوك؟', options: ['بالإنشنت سيتي', 'بالإند سيتي', 'بالأوشن مونيومنت', 'بالنذر فورترس'], solvedArt: ['b:sculk'], why: 'هاد السكالك، بيته الـDeep Dark' },
  { kind: 'catch', bg: 'forest', art: ['i:chest_minecart', 'i:emerald'], q: 'زمرد أكثر، وTNT أكثر!', goal: 26 },
  { art: ['i:spyglass'], kind: 'peek', icon: 'question', bg: 'deepdark', q: 'مين مخبّى ورا البلوكات؟', image: '/images/mobs/warden.webp', options: ['واردن', 'ويذر سكيلتون', 'دراوند', 'اندرمان'] },

  { kind: 'clips', badge: 'die', bg: 'nether', art: ['i:ender_pearl'], steps: [{ film: 'pearl', q: 'رمى إندر بيرل ونطّ فوق اللافا! بموت ولا بنجو؟', options: ['بنجو', 'بموت'] }], why: 'وصلت البيرل قبل ما يوقع، فنقلته معها' },
  { kind: 'puzzle', bg: 'snow', q: 'ركّب عالم الثلج', image: pic('snow'), size: 4 },
  { kind: 'number', bg: 'cave', art: ['i:gold_ingot', 'i:apple'], q: 'كم سبيكة ذهب بدك لتفاحة ذهبية وحدة؟', answer: 8 },
  { kind: 'craft', bg: 'smithy', art: ['b:furnace'], q: 'اصنع الفرن (هدية سهلة!)', grid: [COBBLE, COBBLE, COBBLE, COBBLE, _, COBBLE, COBBLE, COBBLE, COBBLE], extra: ['i:coal', PLANK] },
  { kind: 'puzzle', bg: 'cave', q: 'ركّب جبل البلوكات. هاي صعبة!', image: pic('blocks'), size: 4 },
  { kind: 'memory', bg: 'deepdark', art: ['i:nether_star'], q: 'لاقي كل زوجين', cards: ['i:ender_pearl', 'i:ender_eye', 'i:slime_ball', 'i:magma_cream', 'i:blaze_powder', 'i:glowstone_dust', 'i:gold_ingot', 'i:raw_iron'] },
  { kind: 'puzzle', spin: true, bg: 'forest', q: 'لفّ القطع ورجّع جيش الوحوش', image: pic('monsters'), size: 4 },
  { kind: 'words', bg: 'nether', art: ['m:wither'], q: 'لاقي أسماء الصور بين الحروف', words: [['واردن', 'm:warden'], ['بيجلن', 'm:piglin'], ['غاست', 'm:ghast'], ['سلايم', 'm:slime']] },
  { kind: 'puzzle', bg: 'forest', q: 'آخر صورة: أبطال القرية', image: pic('heroes'), size: 3 },
  {
    kind: 'boss', bg: 'nether', art: ['m:warden'],
    rounds: [
      { q: 'شو بنزل من الواردن لما يموت؟', options: ['سكالك كاتاليست', 'نذر ستار', 'توتم', 'دايموند'], art: ['m:warden'] },
      { q: 'كم بلوك حديد بنحتاج للآيرون غولم؟', options: ['4', '5', '3', '6'], art: ['i:iron_ingot'] },
      { q: 'مين من هدول مش زومبي؟', options: ['ستراي', 'هاسك', 'دراوند', 'زومبي قروي'], art: ['m:husk', 'm:drowned'] },
      { q: 'شو بتحط بالبروينغ ستاند كوقود؟', options: ['بليز باودر', 'فحم', 'ريدستون', 'لافا'], art: ['i:brewing_stand'] },
      { q: 'كم دايموند بدك لدرع الصدر؟', options: ['8', '7', '5', '9'], art: ['i:diamond'] },
      { q: 'شو بنخلط مع النذرايت سكراب عشان تطلع السبيكة؟', options: ['ذهب', 'حديد', 'دايموند', 'كوارتز'], art: ['b:ancient_debris'] },
      { q: 'مين بخاف من القطط غير الكريبر؟', options: ['الفانتوم', 'الزومبي', 'العنكبوت', 'السكيلتون'], art: ['m:cat'] },
      { q: 'كم فتحة بالصندوق الواحد؟', options: ['27', '54', '36', '18'], art: ['b:chest'] },
    ],
  },
];
