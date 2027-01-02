// تاج التحدي المستحيل: نفسه فوق راس البطل (hero/heroEngine.js) وبالصفحة الرئيسية (daily/Crown.jsx)
// كل صندوق: [بدايته x, y, z, عرضه، طوله، عمقه]
const R = 4.9;
const EDGE = 0.9;
// حافة وفوقها 5 أسنان على كل جهة: [مكانه, طوله, عرضه]
const TEETH = [[0, 1.7, R * 2], [-R + 0.8, 4.2, 1.6], [0, 4.8, 2], [R - 0.8, 4.2, 1.6], [-2.6, 2.7, 1.8], [2.6, 2.7, 1.8]];
export const CROWN = TEETH.flatMap(([x, tall, wide]) => {
  const from = x - wide / 2;
  return [[from, 0, R - EDGE, wide, tall, EDGE], [from, 0, -R, wide, tall, EDGE], [R - EDGE, 0, from, EDGE, tall, wide], [-R, 0, from, EDGE, tall, wide]];
});
export const RUBIES = [R, -R - 0.3].map((z) => [-0.8, 1.5, z - 0.05, 1.6, 1.6, 0.35]);
export const GOLD = [1, 0.77, 0.16];
export const RUBY = [0.93, 0.2, 0.25];
