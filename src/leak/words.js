import { LEAKS } from './storage';

// شو مكتوب تحت البلوكة
export function wordsFor({ weak, seen, hits, refused }) {
  let title = 'هاي البلوكة ما كانت هون';
  let note = 'اكسرها، إذا بتقدر';
  if (!weak) {
    title = seen >= LEAKS ? 'قريبًا' : 'سكّرت لحالها';
    note = seen >= LEAKS ? 'خلصت التسريبات، والباقي رح تشوفوه بعيونكم' : refused ? 'مش اليوم. ارجع بكرا' : 'بكرا بترجع تضعف';
  } else if (hits > 5) {
    title = 'لا توقف';
    note = 'في إشي بده يطلع';
  } else if (hits > 1) {
    title = 'في ضو من جوا';
    note = 'كمّل';
  } else if (seen) {
    title = 'رجعت تتشقق';
    note = 'في إشي جديد جواتها';
  }
  return { title, note };
}
