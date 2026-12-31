// التسريبات: كل يوم واحد، ومحفوظ عالجهاز شو انشاف
export const LEAKS = 3;
const KEY = 'tripleaxe-leaks';

const today = () => new Date().toDateString();

export function loadLeaks() {
  try {
    const { seen = 0, day = '' } = JSON.parse(localStorage.getItem(KEY)) ?? {};
    return { seen, day };
  } catch {
    return { seen: 0, day: '' };
  }
}
export function saveLeak(seen) {
  const leaks = { seen, day: today() };
  try {
    localStorage.setItem(KEY, JSON.stringify(leaks));
  } catch {
    // التخزين مسكّر، بضل لحد ما تسكّر الصفحة
  }
  return leaks;
}
export const isWeak = ({ seen, day }) => seen < LEAKS && day !== today();
