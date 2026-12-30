// عشوائية ثابتة: نفس البلوكة عند الكل
export const dice = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

export const HITS = 9;

// الشقوق بتطلع من النص وبتتفرع، وكل ضربة بتكشف جزء منها
export const CRACKS = (() => {
  const roll = dice(77);
  const arms = [[1, 0.4], [-1, 0.5], [0.3, -1], [-0.5, -1], [-0.4, 1], [0.8, 1]].map(([dx, dy]) => {
    let [x, y] = [7.5, 7.5];
    const arm = [];
    while (x >= 0 && x < 16 && y >= 0 && y < 16) {
      arm.push([Math.floor(x), Math.floor(y)]);
      if (roll() < 0.5) x += Math.sign(dx) * (roll() < Math.abs(dx) ? 1 : 0);
      else y += Math.sign(dy) * (roll() < Math.abs(dy) ? 1 : 0);
    }
    return [...new Map(arm.map((p) => [p.join(), p])).values()];
  });
  const all = [];
  for (let i = 0; i < 40; i++) arms.forEach((arm) => arm[i] && all.push(arm[i]));
  return [...new Map(all.map((p) => [p.join(), p])).values()];
})();
