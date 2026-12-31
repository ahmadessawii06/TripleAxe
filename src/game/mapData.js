import { SECRETS } from './album';
import { LEVELS, WORLDS, badgeOf } from './levels';

// كل القياسات بالـ"رسمة": رسمة وحدة = 10 مراحل، وطولها على عرضها ثابت
export const RATIO = 2100 / 960;
const STONES = 10;
export const TILES = LEVELS.length / STONES + 0.35;
const LIFT = 0.0091; // الحجر الأول مش بنص مربعه بالزبط
export const up = (tiles) => `${(tiles / TILES) * 100}%`;

// f = مكان على طول الطريق محسوب بالمراحل: 3 يعني بين حجر 3 وحجر 4
export const yOf = (f) => f / STONES + LIFT;
const ground = (f) => f / STONES + 0.018;

export const NODES = LEVELS.map((level, i) => ({
  n: i + 1,
  badge: badgeOf(level),
  boss: level.kind === 'boss',
  hard: Boolean(level.hard),
  x: 0.5 + 0.27 * Math.sin((2 * Math.PI * (i + 0.5)) / STONES),
  y: (i + 0.5) / STONES + LIFT,
}));

// الثلج بغطي الموسم كله
export const ICE_END = LEVELS.length;

// كل منطقة إلها رسمتين بيتكرروا وبيركبوا على بعض. السهول مقسومة لخمس مناطق صغيرة
const PLAINS = ['meadow', 'farm', 'village', 'river', 'tower'];
const FAR = ['forest', 'desert', 'savanna', 'jungle', 'swamp', 'ocean', 'snow', 'cave', 'city'];
export const landOf = (t) => (t < 10 ? PLAINS[Math.floor(t / 2)] : FAR[Math.min(FAR.length, Math.floor(t / 10)) - 1]);
export const LAST_TILE = Math.floor(TILES);
export const BLEND = 0.05; // المنطقة بتدوب بهالقد باللي بعدها

export const AREAS = [
  ...['مرج الورد', 'المزرعة', 'القرية', 'النهر والجسر', 'برج البيلجرز'].map((name, i) => ({ from: i * 20 + 1, name })),
  ...WORLDS.slice(1).map(({ name }, i) => ({ from: (i + 1) * 100 + 1, name })),
];
export const areaOf = (n) => AREAS.findLast(({ from }) => n >= from) ?? AREAS[0];

// فراشات بالنهار ويراعات بالليل
const GREEN = Array.from({ length: 232 }, (_, i) => [0.2 + ((i * 37) % 60) / 100, 21 + i * 2.5]).filter(([, f]) => !['desert', 'savanna'].includes(landOf(Math.floor(f / 10))));
export const FLIERS = [[0.55, 1.6], [0.66, 2.2], [0.28, 6.7], [0.62, 7.8], [0.4, 11.6], [0.3, 13.4], [0.6, 16.4], [0.42, 17.4], [0.24, 18.6], ...GREEN].map(([x, f], i) => ({ x, f, y: ground(f), color: ['#ff9ecb', '#ffd54a', '#8fc7ff'][i % 3] }));

export const HIDDEN = [
  { id: 's1', x: 0.16, f: 5.6, sound: 'voice-m-bee', name: 'خلية نحل' },
  { id: 's2', x: 0.87, f: 14.6, sound: 'hit-common', name: 'جذع شجرة' },
].map((s) => ({ ...s, y: yOf(s.f), after: SECRETS[s.id] }));

// ===== القصة: لافتة كل 10 مراحل =====
// after = بتطلع لحالها أول ما يخلص هاي المرحلة (0 = أول مرة بفتح الخريطة)
export const STORIES = [
  { id: 1, after: 0, x: 0.25, f: 0.75, bg: 'snow', lines: ['عالمنا كان كله أخضر.. لحد ما مر من فوقه التنين الجليدي وجمّد كل إشي!', 'كل مرحلة بتفوز فيها بتذوّب شوي من الثلج. يلا نرجّع الورد لمكانه!'] },
  { id: 2, after: 10, x: 0.24, f: 10.45, bg: 'forest', lines: ['شايف؟ نص المرج ذاب، والورد رجع لمكانه.', 'بس كل شوي بمر خيال كبير من فوقنا.. التنين بعرف إنّا بلّشنا.'] },
  { id: 3, after: 19, x: 0.8, f: 19.2, bg: 'snow', lines: ['هاي بوابة المرج، ووراها لسا كل إشي متجمد.', 'اهزم الزعيم وافتحها.. وخليك جاهز، البرد هناك أقوى!'] },
].map((s) => ({ ...s, y: yOf(s.f) }));

export const isNight = (hour = new Date().getHours()) => hour >= 18 || hour < 6;
