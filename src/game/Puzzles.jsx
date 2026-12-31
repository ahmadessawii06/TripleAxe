import { useEffect, useRef, useState } from 'react';
import { TimeBar } from './Games';
import { Icon } from './Icon';
import { artSrc, nameOf, shuffle } from './levels';
import { sfx } from './sfx';
import './puzzles.css';

// ألعاب التفكير: مين أكثر، وين الكذبة، شبكة الريدستون، شيفرة الصندوق. نفس نظام باقي اللوحات

function useLater() {
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return (fn, ms) => timers.current.push(setTimeout(fn, ms));
}

// ===== مين أكثر؟ مواجهات ورا بعض، وأي غلطة بترجعك لأولها =====
// duels: [الأكثر، الأقل، رقم الأول، رقم الثاني]
export function VersusBoard({ level, seed, onSolved, onMiss }) {
  const { duels, unit, seconds } = level;
  const [attempt, setAttempt] = useState(0);
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState(null);
  const later = useLater();

  const duel = shuffle(duels, seed + attempt * 31)[at];
  const [more, less, high, low] = duel;
  const pair = shuffle([more, less], seed + at * 5 + attempt * 17 + 3);

  const choose = (id) => {
    if (picked) return;
    setPicked(id ?? 'late');
    const right = id === more;
    if (right && at === duels.length - 1) return onSolved();
    if (right) sfx('good');
    else onMiss();
    return later(() => {
      setPicked(null);
      setAt(right ? at + 1 : 0);
      if (!right) setAttempt(attempt + 1);
    }, right ? 750 : 1700);
  };

  return (
    <>
      <div className="score-line">
        <b>{at + 1} / {duels.length}</b>
        {seconds ? <TimeBar key={`${attempt}-${at}`} seconds={seconds} running={!picked} onEnd={() => choose(null)} /> : <span>أي غلطة بترجعك للأول</span>}
      </div>
      <div className="duel" key={`${attempt}-${at}`}>
        {pair.map((id) => (
          <button key={id} className={`pic${picked ? (id === more ? ' is-right' : ' is-wrong') : ''}`} onClick={() => choose(id)}>
            <img className="art art-m" src={artSrc(id)} alt="" draggable="false" />
            <span>{nameOf(id)}</span>
            <b>{picked ? <>{id === more ? high : low} <small>{unit}</small></> : '؟'}</b>
          </button>
        ))}
        <i aria-hidden="true">VS</i>
      </div>
    </>
  );
}

// ===== وين الكذبة؟ كل جولة 4 جمل، 3 صح ووحدة كذب (أول وحدة بالقائمة) =====
export function LiarBoard({ level, seed, onSolved, onMiss }) {
  const [round, setRound] = useState(0);
  const [out, setOut] = useState([]);
  const [caught, setCaught] = useState(false);
  const later = useLater();
  const facts = level.rounds[round];

  const choose = (fact) => {
    if (caught || out.includes(fact)) return;
    if (fact !== facts[0]) {
      setOut([...out, fact]);
      onMiss();
      return;
    }
    setCaught(true);
    if (round === level.rounds.length - 1) {
      onSolved();
      return;
    }
    sfx('good');
    later(() => {
      setRound(round + 1);
      setOut([]);
      setCaught(false);
    }, 1100);
  };

  return (
    <>
      <div className="dots">{level.rounds.map((_, i) => <i key={i} className={i < round || (i === round && caught) ? 'on' : ''} />)}</div>
      <div className="options liar" key={round}>
        {shuffle(facts, seed + round * 7).map((fact) => (
          <button key={fact} className={`option${out.includes(fact) ? ' is-true' : ''}${caught && fact === facts[0] ? ' is-lie' : ''}`} onClick={() => choose(fact)}>
            {fact}
            {out.includes(fact) && <Icon name="check" size={20} />}
            {caught && fact === facts[0] && <Icon name="cross" size={20} />}
          </button>
        ))}
      </div>
    </>
  );
}

// ===== شبكة الريدستون: لفّ القطع لحد ما كل اللمبات تضوي =====
const SIDES = [[1, 0, -1, 4], [2, 1, 0, 8], [4, 0, 1, 1], [8, -1, 0, 2]]; // [جهة، س، ص، الجهة المقابلة]
const turned = (mask, times) => {
  let m = mask;
  for (let i = 0; i < times % 4; i++) m = ((m << 1) | (m >> 3)) & 15;
  return m;
};
// شجرة بتوصل كل المربعات بالمصدر اللي بالنص، وبعدها كل قطعة بتنلف عشوائي
function makeNet(size, seed) {
  let s = (seed * 48271 + 11) % 2147483647;
  const roll = (n) => (s = (s * 16807) % 2147483647) % n;
  const start = Math.floor(size / 2) * size + Math.floor(size / 2);
  const masks = Array(size * size).fill(0);
  const seen = new Set([start]);
  const open = [start];
  while (open.length) {
    const i = roll(3) ? open.length - 1 : roll(open.length);
    const cell = open[i];
    const ways = SIDES.filter(([, x, y]) => {
      const cx = (cell % size) + x;
      const cy = Math.floor(cell / size) + y;
      return cx >= 0 && cy >= 0 && cx < size && cy < size && !seen.has(cy * size + cx);
    });
    const arms = SIDES.filter(([bit]) => masks[cell] & bit).length;
    if (!ways.length || arms > 2) {
      open.splice(i, 1);
      continue;
    }
    const [bit, x, y, back] = ways[roll(ways.length)];
    const to = cell + x + y * size;
    masks[cell] |= bit;
    masks[to] |= back;
    seen.add(to);
    open.push(to);
  }
  return { start, masks, turns: masks.map(() => 1 + roll(3)) };
}
function poweredBy({ masks, start }, turns, size) {
  const now = masks.map((mask, i) => turned(mask, turns[i]));
  const lit = new Set([start]);
  const queue = [start];
  while (queue.length) {
    const cell = queue.pop();
    for (const [bit, x, y, back] of SIDES) {
      const cx = (cell % size) + x;
      const cy = Math.floor(cell / size) + y;
      const to = cy * size + cx;
      if (!(now[cell] & bit) || cx < 0 || cy < 0 || cx >= size || cy >= size || lit.has(to) || !(now[to] & back)) continue;
      lit.add(to);
      queue.push(to);
    }
  }
  return lit;
}
