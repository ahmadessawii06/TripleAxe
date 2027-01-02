// كل ميزة جديدة بتنضاف هون، عشان أحمد يشوفها بكبسة من الإعدادات (شوف الميزات)
// صورتها من اللعبة نفسها: public/images/previews/<id>.webp
// replay: من أي شاشة بالبداية. route: الصفحة اللي فيها الميزة، وsea: مين بنط، وmute: بتنفتح والصوت مطفي
export const PREVIEWS = [
  { place: 'البداية', list: [
    { id: 'wage', name: 'طعموني!', note: 'الكاملة، أول مرة باليوم', replay: 'splash' },
    { id: 'quick', name: 'البداية القصيرة', note: 'باقي اليوم، 4 ثواني', replay: 'quick' },
    { id: 'break', name: 'تكسير البلوكات', note: 'التحميل والتوتيم', replay: 'load' },
  ] },
  { place: 'الصفحة الرئيسية', list: [
    { id: 'day', name: 'النهار', note: 'من الشروق للغروب', route: 'home', night: false },
    { id: 'night', name: 'الليل', note: 'قمر ونجوم', route: 'home', night: true },
    { id: 'dolphin', name: 'نطة الدولفين', note: 'هو وابنه', route: 'home', sea: 'dolphin' },
    { id: 'axolotl', name: 'شقلبة الأكسولوتل', note: 'اكبس عليه وهو بالهوا', route: 'home', sea: 'axolotl' },
    { id: 'bird', name: 'حمامة الفأس', note: 'اكبس عليها وشوف أحمد كيف بسكّر ذانيه', route: 'home' },
    { id: 'maker', name: 'عن المطوّر', note: 'راسك جنب الإعدادات', route: 'home' },
  ] },
  { place: 'اللعب', list: [
    { id: 'hearts', name: 'خلصوا قلوبك!', note: 'اغلط 3 مرات، ومود المطوّر مطفي', route: 'level-1' },
    { id: 'sound', name: 'هاي المرحلة بدها صوت', note: 'بطفّي الصوت، وإنت شغّله من الزر', route: 'level-26', mute: true },
    { id: 'slide', name: 'زحلقة الثلج', note: 'مكان فك الشيفرة', route: 'level-8' },
    { id: 'tour', name: 'شرح اللعبة', note: 'للاعب الجديد أول مرة', route: 'tour' },
    { id: 'crown', name: 'كسر التحدي المستحيل', note: 'شاشة الفوز والتاج والجائزة', route: 'daily' },
  ] },
];
