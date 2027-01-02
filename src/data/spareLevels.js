// مراحل مش مستعملة هلأ: أسئلة السهول، وأسهل المراحل القديمة. بنرجع إلها لما نحتاج
const _ = null;
const STICK = 'i:stick';
export const STASH = [
  { kind: 'pics', bg: 'forest', art: ['b:white_wool'], q: 'مين فيهم بعطيك صوف؟', options: ['m:sheep', 'm:cow', 'm:pig', 'm:chicken'], why: 'قصّه بالمقص وبضل عايش، وصوفه بيرجع يطلع' },
  { kind: 'letters', badge: 'boss_who', bg: 'forest', art: ['m:chicken'], shadow: true, hints: ['ما بتأذى لو وقعت من فوق', 'كل شوي بنزّل بيضة', 'أحياناً زومبي صغير بركب عضهري'], answer: 'دجاجة' },
  { kind: 'craft', bg: 'forest', art: ['i:bread'], q: 'اصنع الخبز', grid: [_, _, _, 'i:wheat', 'i:wheat', 'i:wheat', _, _, _], extra: ['i:sugar', STICK] },
  { kind: 'choice', bg: 'forest', art: ['m:bee'], q: 'النحلة قرصتك! شو بصير فيها بعدها؟', options: ['بتموت بعد شوي', 'بترجع تقرصك', 'بتصير صاحبتك', 'بتنام بالخلية'], why: 'بتقرص مرة وحدة بس، فلا تعصّبها' },
  {
    kind: 'clips', bg: 'cave', art: ['m:creeper'],
    steps: [
      { film: 'charged', q: 'البرق رح يضرب الكريبر! شو رح يصير فيه؟', options: ['بصير كريبر مشحون', 'بموت', 'بنفجر فوراً', 'بصير زومبي'] },
      { film: 'sunzombie', q: 'طلعت الشمس والزومبي لسا برا! شو رح يصير؟', options: ['بحترق وبموت', 'بنام', 'بصير قروي', 'بصير أسرع'] },
    ],
    why: 'انفجار الكريبر المشحون أقوى بمرتين',
  },
  {
    kind: 'truth', bg: 'forest', q: '3 ورا بعض بدون غلط',
    statements: [
      { text: 'الخروف لازم يأكل عشب عشان يرجع صوفه', answer: true, art: ['m:sheep'] },
      { text: 'فيك تسوق الخنزير بدون سرج', answer: false, art: ['m:pig', 'i:saddle'] },
      { text: 'الأرنب بلحقك إذا ماسك جزرة', answer: true, art: ['m:rabbit', 'i:carrot'] },
    ],
  },
  { kind: 'match', bg: 'forest', art: ['i:wheat'], q: 'مين بعطيك شو؟', pairs: [['m:cow', 'i:milk_bucket'], ['m:sheep', 'b:white_wool'], ['m:chicken', 'i:egg'], ['m:bee', 'i:honeycomb']] },
  { kind: 'number', bg: 'forest', art: ['i:apple'], q: 'كم قلب عندك وإنت كامل الصحة؟', answer: 10, why: 'وكل قلب بنحسب نقطتين صحة' },
  { kind: 'pics', badge: 'sound', bg: 'forest', clip: 'world/dog', q: 'صوت مين هاد؟', options: ['m:wolf', 'm:cat', 'm:fox', 'm:pig'], why: 'أعطيه عظام وبصير كلبك' },
  {
    kind: 'boss', bg: 'forest', art: ['m:cow'],
    rounds: [
      { q: 'مين فيهم بوقّع جلد؟', options: ['البقرة', 'الخنزير', 'الخروف', 'الدجاجة'], art: ['i:leather'] },
      { q: 'كم قمحة بدها الخبزة؟', options: ['3', '1', '2', '4'], art: ['i:bread'] },
      { q: 'شو بتطعم خروفين عشان يجيبوا خروف صغير؟', options: ['قمح', 'جزر', 'بذور', 'تفاح'], art: ['m:sheep'] },
      { q: 'مين بخوّف الكريبر؟', options: ['القطة', 'الذئب', 'الحصان', 'النحلة'], art: ['m:creeper'] },
      { q: 'كم مرة النحلة بتقدر تقرص؟', options: ['مرة وحدة', 'مرتين', '3 مرات', 'قد ما بدها'], art: ['m:bee'] },
    ],
  },
  { kind: 'order', bg: 'forest', art: ['m:villager'], q: 'رتّبهم من الأطول للأقصر', items: ['m:iron_golem', 'm:villager', 'm:sheep', 'm:chicken'], why: 'آيرون غولم طوله تقريباً 3 بلوكات' },
  { kind: 'multi', bg: 'forest', art: ['i:saddle'], q: 'مين فيهم بتحط عليه سرج وبتركبه؟', right: ['m:horse', 'm:donkey', 'm:pig'], wrong: ['m:cow', 'm:sheep', 'm:chicken'] },
  { kind: 'letters', badge: 'boss_who', bg: 'forest', art: ['m:rabbit'], shadow: true, hints: ['بمشي نط، وما بوقف', 'الذئب والثعلب بلحقوني', 'من رجلي بتعمل جرعة نط'], answer: 'أرنب' },
  { kind: 'memory', bg: 'forest', art: ['m:pig', 'm:cow'], q: 'لاقي كل زوجين', cards: ['m:cow', 'm:sheep', 'm:chicken', 'm:pig', 'm:horse', 'm:bee'] },
  {
    kind: 'clips', badge: 'die', bg: 'forest', art: ['i:water_bucket'],
    steps: [
      { film: 'mlg', q: 'نازل من برج عالي ومعه سطل مي. بموت ولا بنجو؟', options: ['بنجو', 'بموت'] },
      { film: 'dig', q: 'بحفر تحت رجليه وما بعرف شو في تحت.. بموت ولا بنجو؟', options: ['بموت', 'بنجو'] },
      { film: 'slime', q: 'نازلة على بلوكات سلايم! بتموت ولا بتنجو؟', options: ['بتنجو', 'بتموت'] },
    ],
    why: 'أول قاعدة بماينكرافت: لا تحفر تحت رجليك!',
  },
  { kind: 'choice', bg: 'forest', art: ['m:horse'], q: 'لقيت حصان بري، كيف بتخليه إلك؟', options: ['بتركبه كذا مرة لحد ما يهدى', 'بتعطيه عظمة', 'بتحط عليه سرج دغري', 'بتربطه بحبل يوم كامل'], why: 'أول كم مرة بوقّعك، ضلك ارجع اركب لحد ما تطلع القلوب' },
  { kind: 'craft', bg: 'forest', art: ['i:bow'], q: 'اصنع القوس', grid: [_, STICK, 'i:string', STICK, _, 'i:string', _, STICK, 'i:string'], extra: ['i:iron_ingot', 'i:slime_ball'] },
  { kind: 'words', bg: 'forest', art: ['m:sheep'], q: 'لاقي أسماء الصور بين الحروف', words: [['خروف', 'm:sheep'], ['بقرة', 'm:cow'], ['نحلة', 'm:bee'], ['حصان', 'm:horse']] },
  { kind: 'number', bg: 'forest', art: ['i:honeycomb', 'm:bee'], q: 'خلية نحل مليانة عسل وقصّيتها بالمقص، كم هوني كومب بطلعلك؟', answer: 3, why: 'حط نار مخيم تحتها أول، الدخان بهدّي النحل' },
  {
    kind: 'boss', bg: 'forest', art: ['m:horse'],
    rounds: [
      { q: 'شو بتطعم الدجاج عشان يجيب صوص؟', options: ['بذور', 'قمح', 'خبز', 'جزر'], art: ['m:chicken'] },
      { q: 'شو بهدّي النحل قبل ما تاخد العسل؟', options: ['دخان الكامب فاير', 'سطل مي', 'فانوس', 'وردة'], art: ['m:bee'] },
      { q: 'كم خيط بدو القوس؟', options: ['3', '2', '1', '4'], art: ['i:bow'] },
      { q: 'الذئب البري بهجم على مين لحاله؟', options: ['الخروف', 'البقرة', 'الخنزير', 'الحصان'], art: ['m:wolf'] },
      { q: 'نازل من مكان عالي، شو بنقذك قبل ما توصل الأرض؟', options: ['سطل مي', 'سيف', 'خبزة', 'مشعل'], art: ['b:dirt'] },
      { q: 'شو بتعطي حصانين عشان يجيبوا مهر؟', options: ['جزر ذهبي', 'جزر عادي', 'قمح', 'سكر'], art: ['m:horse'] },
      { q: 'مين فيهم ما بتركبه؟', options: ['البقرة', 'الخنزير', 'الحصان', 'الحمار'], art: ['i:saddle'] },
    ],
  },
  { kind: 'craft', bg: 'forest', art: ['i:iron_hoe'], q: 'اصنع مجرفة الزرع', grid: ['i:iron_ingot', 'i:iron_ingot', _, _, STICK, _, _, STICK, _], extra: ['i:string', 'i:slime_ball'] },
  {
    kind: 'truth', bg: 'forest', q: '3 ورا بعض بدون غلط',
    statements: [
      { text: 'الاندرمان بتأذى من المي', answer: true, art: ['m:enderman', 'i:water_bucket'] },
      { text: 'فيك تروّض الدب القطبي بالسمك', answer: false, art: ['m:polar_bear'] },
      { text: 'الكريبر بهرب من القطط', answer: true, art: ['m:creeper', 'm:cat'] },
    ],
  },
  { kind: 'pics', badge: 'sound', bg: 'cave', clip: 'world/skeleton', q: 'صوت مين هاد؟', options: ['m:skeleton', 'm:spider', 'm:zombie', 'm:enderman'] },
  { kind: 'number', bg: 'library', art: ['b:bookshelf', 'i:enchanted_book'], q: 'كم رف كتب بدك حول الإنشانتنغ تيبل لأقوى مستوى؟', answer: 15 },
  { kind: 'multi', bg: 'nether', art: ['m:portal'], q: 'مين فيهم بعيش بالنذر؟', right: ['m:ghast', 'm:strider', 'm:piglin', 'm:magma_cube'], wrong: ['m:shulker', 'm:evoker'] },
  { kind: 'craft', bg: 'desert', art: ['b:tnt'], q: 'اصنع الـTNT', grid: ['i:gunpowder', 'b:sand', 'i:gunpowder', 'b:sand', 'i:gunpowder', 'b:sand', 'i:gunpowder', 'b:sand', 'i:gunpowder'], extra: ['i:redstone', 'i:coal'] },
  { kind: 'memory', bg: 'cave', art: ['i:diamond', 'i:emerald', 'i:redstone'], q: 'لاقي كل زوجين', cards: ['i:diamond', 'i:emerald', 'i:redstone', 'i:lapis_lazuli', 'i:quartz', 'i:amethyst_shard'] },
  { kind: 'pics', bg: 'nether', art: ['i:lava_bucket'], q: 'مين فيهم بتركبه وبتمشي فوق اللافا؟', options: ['m:strider', 'm:magma_cube', 'm:blaze', 'm:piglin'] },
  { kind: 'letters', badge: 'boss_who', bg: 'forest', art: ['m:panda'], shadow: true, hints: ['أكلي المفضل البامبو', 'بيتي بالجنغل', 'ابني الصغير بعطس فجأة وبخوّفني'], answer: 'باندا' },
];
