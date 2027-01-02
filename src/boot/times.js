import { LET_GO } from '../hero/heroMoves';
import { LANDED, QUICK_AT, SPLASH_AT, TOSSES } from '../dove/doveScripts';

// ترتيب الافتتاحية، مشهد ورا مشهد (ثواني من أول الشاشة):
//   0     الحروف الثلاثة، وكل حرف مع اسمه          | على ضربات
//   1.4   الفأس                                    | الموسيقى
//   1.98  Triple A Studio                          | (studio.mp3)
//   KING  كرسي الملك
//   SPLASH_AT  الحمامة: عامر بيطعميها، وبعده أكرم
//   PALM  أحمد: يا ربي عليكم!
//   SIGN  بترجع للنص وبتطلّع علينا: طورها الحمامة (4 ثواني)
//   GIFT  الإهداء مكانها، لحد END (3 ثواني)
export const KING = 3.3;
export const KING_LANDS = KING + 0.4;
export const PALM = SPLASH_AT + 6;
export const SIGN = SPLASH_AT + 8.7;
export const GIFT = SIGN + 3.9;
export const END = 20;
// القصيرة (باقي اليوم): الشعار والكل بمكانه، والحمامة بتنزل
export const QUICK_END = 4;
// بعد ما كل واحد يرمي وينزل: صورة راسه بتتعلق عالفأس فوق حرفه
export const HUNG = Object.fromEntries(TOSSES.map(({ who, at }) => [who, SPLASH_AT + at + 0.95]));
// مين بيتحرك ومتى. كل واحد برمي بإيده اللي لعند الحمامة
const FEED = { akram: 'feed-right', amer: 'feed-left' };
export const ACTS = {
  ahmad: [{ at: KING, play: 'king-in' }, { at: PALM, play: 'king-palm' }],
  ...Object.fromEntries(TOSSES.map(({ who, at }) => [who, [{ at: SPLASH_AT + at - LET_GO, play: FEED[who] }]])),
};
// نفس الأوقات لملفات الـ CSS
export const QUICK_TIMES = { '--throne': '0s', '--king': `${QUICK_AT + LANDED}s`, '--dove': `${QUICK_AT}s`, '--sign': `${QUICK_AT + LANDED}s`, '--signed': '2.5s', '--gift': '99s' };
export const CSS_TIMES = { '--throne': `${KING}s`, '--king': `${KING_LANDS}s`, '--dove': `${SPLASH_AT}s`, '--palm': `${PALM}s`, '--sign': `${SIGN}s`, '--signed': `${GIFT - SIGN}s`, '--gift': `${GIFT}s` };
