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
