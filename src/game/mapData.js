import { SECRETS } from './album';
import { LEVELS, WORLDS, badgeOf } from './levels';

// كل القياسات بالـ"رسمة": رسمة وحدة = 10 مراحل، وطولها على عرضها ثابت
export const RATIO = 2100 / 960;
const STONES = 10;
export const TILES = LEVELS.length / STONES + 0.35;
const LIFT = 0.0091; // الحجر الأول مش بنص مربعه بالزبط
export const up = (tiles) => `${(tiles / TILES) * 100}%`;
