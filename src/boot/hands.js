import { TOSSES } from '../dove/doveScripts';

// وين إيد كل واحد هسا، بوحدات رسمته
const hands = {};
export const HANDS = Object.fromEntries(TOSSES.map(({ who }) => [who, (x, y) => { hands[who] = [x, y]; }]));
// نفس المكان عالشاشة. box: مربع الرسمة بدون الجزء اللي تحت الأرض (64 × 56)
export function handOf(id, box) {
  const { left, bottom, width } = box.getBoundingClientRect();
  const [x, y] = hands[id] ?? [0, 24];
  return [left + width / 2 + (x * width) / 64, bottom - (y * width) / 64];
}
