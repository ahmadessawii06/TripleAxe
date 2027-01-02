import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { close, load } from './load.js';

after(close);
const { LEVELS, shuffle } = await load('data/levels.js');
const { countOptions, dealTubes, makePath, makeWordGrid, pour, sorted } = await load('games/gridTools.js');
const { WAYS, makeMaze, slide } = await load('games/slideTools.js');

// اللوحة بتاخد رقم المرحلة seed، فبنبني نفس اللي بشوفه اللاعب بالزبط
const levelsOf = (kind) => {
  const found = LEVELS.flatMap((level, i) => (level.kind === kind ? [{ n: i + 1, level }] : []));
  assert.ok(found.length, `ما في مراحل ${kind}`);
  return found;
};

test('count: الخيارات سليمة، ومكان الصح موزع', () => {
  const byValue = [0, 0, 0, 0]; // الأصغر للأكبر
  const byButton = [0, 0, 0, 0]; // مكانه عالشاشة
  for (const { n, level } of levelsOf('count')) {
    level.rounds.forEach(([, many], round) => {
      for (let attempt = 0; attempt < 3; attempt++) {
        const salt = n + round * 17 + attempt * 29; // زي CountBoard بـ Arcade.jsx
        const options = countOptions(many, salt);
        const where = `مرحلة ${n} جولة ${round + 1}: ${options}`;
        assert.equal(options.length, 4, where);
        assert.ok(options.includes(many), `الصح (${many}) مش موجود، ${where}`);
        assert.ok(options.every((option) => Number.isInteger(option) && option >= 1), `خيار أقل من 1، ${where}`);
        assert.equal(new Set(options).size, 4, `خيار مكرر، ${where}`);
        if (attempt) continue;
        byValue[[...options].sort((a, b) => a - b).indexOf(many)] += 1;
        byButton[shuffle(options, salt + 5).indexOf(many)] += 1;
      }
    });
  }
  // التوزيع المثالي ربع لكل مكان. بنقبل من 15% لـ 40%
  for (const [name, places] of Object.entries({ 'حسب الرقم': byValue, 'عالشاشة': byButton })) {
    const all = places.reduce((a, b) => a + b);
    assert.ok(places.every((many) => many >= all * 0.15 && many <= all * 0.4), `مكان الصح ${name} مش موزع: ${places}`);
  }
});

test('bridge: كل طريق بوصل من تحت لفوق بدون قطع', () => {
  const [cols, rows] = [5, 6]; // زي BridgeBoard بـ Games.jsx
  for (const { n, level } of levelsOf('bridge')) {
    const path = makePath(cols, rows, n, level.length);
    const at = path.map((cell) => [cell % cols, Math.floor(cell / cols)]);
    const where = `مرحلة ${n}: ${path}`;
    assert.ok(path.every((cell) => cell >= 0 && cell < cols * rows), `برا الشبكة، ${where}`);
    assert.equal(at[0][1], rows - 1, `ما ببلش من تحت، ${where}`);
    assert.equal(at.at(-1)[1], 0, `ما بوصل لفوق، ${where}`);
    assert.ok(at.every(([x, y], i) => !i || Math.abs(x - at[i - 1][0]) + Math.abs(y - at[i - 1][1]) === 1), `الطريق مقطوع، ${where}`);
    assert.equal(new Set(path).size, path.length, `بمر عنفس البلوكة مرتين، ${where}`);
    if (level.length) assert.equal(path.length, level.length, `طوله غلط، ${where}`);
  }
});

// بندوّر على حل كامل، وبنرجّع النقلات عشان نلعبهم من الأول
function solveTubes(start) {
  const seen = new Set();
  const open = [[start, null]];
  while (open.length && seen.size < 50000) {
    const [tubes, came] = open.pop();
    if (sorted(tubes)) {
      const moves = [];
      for (let step = came; step; step = step.before) moves.unshift(step.move);
      return moves;
    }
    const key = tubes.map((tube) => tube.join('')).sort().join('|');
    if (seen.has(key)) continue;
    seen.add(key);
    tubes.forEach((_, from) => tubes.forEach((__, to) => {
      const next = pour(tubes, from, to);
      if (next) open.push([next, { move: [from, to], before: came }]);
    }));
  }
  return null;
}

test('tubes: كل مرحلة إلها حل', () => {
  for (const { n, level } of levelsOf('tubes')) {
    const colors = level.faces.length;
    const start = dealTubes(colors, n);
    const counts = Array.from({ length: colors }, (_, color) => start.flat().filter((c) => c === color).length);
    assert.ok(counts.every((many) => many === 4) && start.flat().length === colors * 4, `مرحلة ${n}: البلوكات ناقصة أو زايدة (${counts})`);
    assert.equal(new Set(level.faces).size, colors, `مرحلة ${n}: نفس البلوك مرتين`);
    const moves = solveTubes(start);
    assert.ok(moves, `مرحلة ${n} ما إلها حل`);
    const end = moves.reduce((tubes, [from, to]) => pour(tubes, from, to), start);
    assert.ok(end.every((tube) => !tube.length || (tube.length === 4 && tube.every((color) => color === tube[0]))), `مرحلة ${n}: الحل ما زبط`);
  }
});

test('slide: كل مرحلة إلها حل بعدد النقلات المسموح', () => {
  for (const { n, level } of levelsOf('slide')) {
    const maze = makeMaze(level, n);
    assert.ok(maze, `مرحلة ${n}: ما طلعت خريطة`);
    const moves = new Map([[maze.start, 0]]);
    for (const [at, used] of moves) {
      if (at === maze.goal) break;
      for (const way of Object.keys(WAYS)) {
        const { to } = slide(maze, at, way);
        if (!moves.has(to)) moves.set(to, used + 1);
      }
    }
    const best = moves.get(maze.goal);
    assert.ok(best > 0, `مرحلة ${n} ما إلها حل`);
    assert.ok(best <= maze.long + level.spare, `مرحلة ${n}: بدها ${best} نقلة والمسموح ${maze.long + level.spare}`);
  }
});

test('words: كل الكلمات موجودة بالشبكة', () => {
  for (const { n, level } of levelsOf('words')) {
    const words = level.words.map(([word]) => word);
    const { cells, cols, places } = makeWordGrid(words, n);
    assert.equal(cells.length, cols * cols, `مرحلة ${n}: الشبكة ناقصة`);
    assert.ok(cells.every((char) => char?.length === 1), `مرحلة ${n}: خانة فاضية`);
    words.forEach((word, w) => {
      const line = places[w];
      assert.equal(line.map((cell) => cells[cell]).join(''), word, `مرحلة ${n}: «${word}» مش بالشبكة`);
      // على خط واحد بدون ما تلف من طرف الشبكة، عشان الإصبع يقدر يسحبها
      const steps = line.slice(1).map((cell, i) => [(cell % cols) - (line[i] % cols), Math.floor(cell / cols) - Math.floor(line[i] / cols)]);
      assert.ok(steps.every(([x, y]) => x === steps[0][0] && y === steps[0][1] && Math.max(Math.abs(x), Math.abs(y)) === 1), `مرحلة ${n}: «${word}» مش على خط واحد`);
    });
  }
});
