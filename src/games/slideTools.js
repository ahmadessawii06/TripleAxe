// متاهة الثلج: بتزحلق لحد ما تخبط ببلوكة أو بالحيط، والهدف تمرق عالصندوق
export const WAYS = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };

// الزحلقة من خانة: كم خانة، ووين وقف. الصندوق بوقّفك
export function slide({ size, walls, goal }, from, way) {
  const [dx, dy] = WAYS[way];
  let [x, y, steps] = [from % size, Math.floor(from / size), 0];
  for (;;) {
    const [nx, ny] = [x + dx, y + dy];
    if (nx < 0 || ny < 0 || nx >= size || ny >= size || walls.has(ny * size + nx)) break;
    [x, y, steps] = [nx, ny, steps + 1];
    if (y * size + x === goal) break;
  }
  return { to: y * size + x, steps };
}

// أقصر طريق للصندوق من أي مكان: [اتجاه, ...] أو null
export function route(map, from) {
  const seen = new Map([[from, []]]);
  const queue = [from];
  for (const at of queue) {
    if (at === map.goal) return seen.get(at);
    for (const way of Object.keys(WAYS)) {
      const { to } = slide(map, at, way);
      if (!seen.has(to)) {
        seen.set(to, [...seen.get(at), way]);
        queue.push(to);
      }
    }
  }
  return null;
}
// كل مكان ممكن توصله لسا بقدر يوصل الصندوق، فما حدا بعلق
function safe(map, start) {
  const seen = new Set([start]);
  for (const at of seen) {
    if (at === map.goal) continue;
    if (!route(map, at)) return false;
    for (const way of Object.keys(WAYS)) seen.add(slide(map, at, way).to);
  }
  return true;
}

// بنجرّب خرايط لحد ما تطلع وحدة أقصر حل إلها moves نقلة بالضبط. نفس المرحلة نفس الخريطة دايماً
export function makeMaze({ size, moves }, seed) {
  let s = (seed * 69621 + 29) % 2147483647;
  const roll = (n) => (s = (s * 16807) % 2147483647) % n;
  const cells = size * size;
  let best = null;
  for (let tries = 0; tries < 900; tries++) {
    const many = Math.round(cells * (0.14 + roll(10) / 100));
    const walls = new Set();
    while (walls.size < many) walls.add(roll(cells));
    const [start, goal] = [roll(cells), roll(cells)];
    if (start === goal || walls.has(start) || walls.has(goal)) continue;
    const map = { size, walls, start, goal };
    const long = route(map, start)?.length ?? 0;
    if (long > moves || long <= (best?.long ?? 0) || !safe(map, start)) continue;
    best = { ...map, long };
    if (long === moves) break;
  }
  return best;
}
