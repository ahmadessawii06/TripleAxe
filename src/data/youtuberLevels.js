// أسئلة اليوتيوبرز، مركونة مؤقتاً: اللعبة ما بتقرأ هالملف
// عشان ترجع مرحلة: انسخها من هون لمكانها (الرقم هو رقم المرحلة) بـ levels.js أو secondWorld.js، ورجّع KINDS تبعون الشارات

export const YOUTUBER_KINDS = {
  tube: { label: 'احزر اليوتيوبر', color: '#f04444', icon: 'face' },
  names: { label: 'لاقي الأسماء', color: '#f04444', icon: 'search' },
};

export const YOUTUBERS = {
  17: { art: ['i:ender_eye', 'i:diamond_sword'], kind: 'letters', badge: 'tube', bg: 'forest', icon: 'face', q: 'وجهه كان سر لسنين، وأصحابه بلاحقوه وهو بحاول يخلّص اللعبة', answer: 'دريم', why: 'صاحب سلسلة Minecraft Manhunt' },
  33: {
    art: ['i:emerald'], kind: 'clips', badge: 'tube', bg: 'forest', icon: 'face',
    steps: [
      { who: 'syrking', q: 'وصف قناته: «اشترك وبتربح غسالة أوتوماتيك» 😂 مين؟', options: ['الملك السوري', 'صهيب', 'سبيد', 'عبادي'] },
      { who: 'mustafa', q: 'عنده سلسلة «انفنتي كرافت»، وقناته فوق الـ13 مليون. مين؟', options: ['مصطفى جيم اوفر', 'ذياب', 'فراس', 'يوري'] },
      { who: 'theyab', q: 'لعب سكاي بلوك مع سبيد، وبدو يوصل مليون مشترك. مين؟', options: ['ذياب', 'أوتاكو', 'رحومي', 'صهيب'] },
    ],
  },
  35: { art: ['i:string', 'i:stick'], kind: 'letters', badge: 'tube', who: 'suhaib', bg: 'desert', icon: 'face', q: 'لعب ماين كرافت والعالم كله عملاق، وعمل «سنارة الغش». مين؟', answer: 'صهيب' },
  41: { art: ['i:painting'], kind: 'letters', badge: 'tube', who: 'otaku', bg: 'forest', icon: 'face', q: '«بحب ماين كرافت وهدفي أرسملك البسمة». مين؟ أول حرفين علينا!', answer: 'أوتاكو', given: 2 },
  54: { art: ['i:diamond'], kind: 'letters', badge: 'tube', who: 'speed', bg: 'forest', icon: 'face', q: '«إنت مو مشترك عادي، إنت أخ وصديق». مين صاحب القناة؟', answer: 'سبيد' },
  61: {
    art: ['i:book'], kind: 'clips', badge: 'tube', bg: 'library', icon: 'face',
    steps: [
      { who: 'abadi', q: 'مين عمل فيديو «كل الأفكار اللي لعبة ماين كرافت رفضتها»؟', options: ['عبادي', 'صهيب', 'رحومي', 'الملك السوري'] },
      { who: 'ury', q: 'وصف قناته: «شخص يفكّر أكثر من اللازم». مين؟', options: ['يوري', 'سبيد', 'أوتاكو', 'ذياب'] },
      { who: 'amouri', q: 'مين قضى 24 ساعة مع «أخطر كائن في ماينكرافت»؟', options: ['عموري', 'فراس', 'يوري', 'عبادي'] },
    ],
  },
  69: { art: ['i:filled_map'], kind: 'words', badge: 'names', bg: 'forest', icon: 'face', q: 'لاقي أسماء اليوتيوبرز', words: [['سبيد'], ['ذياب'], ['رحومي'], ['فراس']] },
  73: { kind: 'letters', badge: 'tube', bg: 'smithy', art: ['m:pig', 'i:golden_helmet'], q: 'خنزير بتاج، أسطورة PvP، وجملته إنه ما بموت أبداً', answer: 'تكنوبليد', why: 'Technoblade never dies' },
  79: { art: ['i:bread','i:cooked_beef'], kind: 'letters', badge: 'tube', who: 'rahumi', bg: 'desert', icon: 'face', q: 'عمل مع أوتاكو تحدي الشاورما وسباق أغنى واحد بالعالم. مين؟', answer: 'رحومي' },
  86: {
    art: ['b:note_block'], kind: 'match', badge: 'tube', bg: 'library', icon: 'face', q: 'كل يوتيوبر شو عمل؟',
    pairs: [['الملك السوري', 'ماين كرافت بأوامر الصوت'], ['باس ستوب', 'تحدي السحب بكلاش رويال'], ['سلار الكركي', 'سلسلة ميمز م.م.م'], ['مرتضى رضاوي', 'أرخص وأغلى مطعم ببغداد']],
  },
};
