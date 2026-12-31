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
export function RedstoneBoard({ level, seed, onSolved, onFault }) {
  const { size, seconds } = level;
  const [net] = useState(() => makeNet(size, seed));
  const [turns, setTurns] = useState(net.turns);
  const [lost, setLost] = useState(0); // قلوب راحت مع الوقت
  const [done, setDone] = useState(false);
  const lit = poweredBy(net, turns, size);
  const all = size * size;

  const turn = (i) => {
    if (done) return;
    const next = turns.map((t, k) => (k === i ? t + 1 : t));
    setTurns(next);
    const now = poweredBy(net, next, size).size;
    if (now === all) {
      setDone(true);
      onSolved();
    } else sfx(now > lit.size ? 'pickup' : 'flip', now);
  };
  const late = () => {
    sfx('locked');
    setLost(lost + 1);
    onFault();
  };

  return (
    <>
      <div className="score-line">
        <b>{lit.size} / {all}</b>
        {lost < 2 ? <TimeBar key={lost} seconds={seconds} running={!done} onEnd={late} /> : <span>خذ راحتك، بس وصّلهم كلهم</span>}
      </div>
      <div className="wires" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
        {net.masks.map((mask, i) => {
          const arms = SIDES.filter(([bit]) => mask & bit);
          return (
            <button key={i} className={lit.has(i) ? 'wire-on' : ''} aria-label={`قطعة ${i + 1}${lit.has(i) ? '، واصلها كهربا' : ''}`} onClick={() => turn(i)}>
              <svg viewBox="0 0 60 60" style={{ rotate: `${turns[i] * 90}deg` }} shapeRendering="crispEdges" aria-hidden="true">
                {arms.map(([bit, x, y]) => <rect key={bit} className="wire" x={x > 0 ? 25 : x < 0 ? 0 : 25} y={y > 0 ? 25 : y < 0 ? 0 : 25} width={x ? 35 : 10} height={y ? 35 : 10} />)}
                {i === net.start ? <><rect className="wire-source" x="13" y="13" width="34" height="34" /><rect className="wire-core" x="22" y="22" width="16" height="16" /></> : arms.length === 1 && <><rect className="wire-lamp" x="14" y="14" width="32" height="32" /><rect className="wire-glow" x="21" y="21" width="18" height="18" /></>}
              </svg>
            </button>
          );
        })}
      </div>
    </>
  );
}

// ===== شيفرة الصندوق: خمّن ترتيب الخامات. أخضر = بمكانه، أصفر = موجود بس مكانه غلط =====
const ORES = ['i:diamond', 'i:emerald', 'i:redstone', 'i:lapis_lazuli', 'i:gold_ingot', 'i:coal'];
const TRIES = 8;
const FREE = 6; // لحد المحاولة السادسة معك 3 قلوب
export function CodeBoard({ level, seed, onSolved, onMiss, onFault }) {
  const [attempt, setAttempt] = useState(0);
  const [pick, setPick] = useState([]);
  const [tries, setTries] = useState([]);
  const [open, setOpen] = useState(false);
  const code = shuffle(ORES, seed + attempt * 23 + 5).slice(0, level.length);

  const add = (ore) => {
    if (open || pick.length === level.length || pick.includes(ore)) return;
    sfx('letter', pick.length);
    setPick([...pick, ore]);
  };
  const drop = (ore) => {
    sfx('remove');
    setPick(pick.filter((o) => o !== ore));
  };
  const check = () => {
    const right = pick.filter((ore, i) => code[i] === ore).length;
    const near = pick.filter((ore) => code.includes(ore)).length - right;
    const next = [...tries, { pick, right, near }];
    setTries(next);
    if (right === level.length) {
      setOpen(true);
      onSolved();
      return;
    }
    setPick([]);
    if (next.length === TRIES) {
      onMiss();
      setTries([]);
      setAttempt(attempt + 1);
      return;
    }
    if (next.length >= FREE) onFault();
    sfx(right ? 'good' : 'flip');
  };

  return (
    <>
      <div className="code-log">
        {tries.length === 0 && <p>{attempt ? 'الشيفرة تغيّرت! جرّب من جديد' : <><i className="peg" /> بمكانه الصح<i className="peg peg-near" /> موجود بس مكانه غلط</>}</p>}
        {tries.map((row, i) => (
          <span key={i}>
            {row.pick.map((ore) => <img key={ore} src={artSrc(ore)} alt={nameOf(ore)} />)}
            <em role="img" aria-label={`${row.right} بمكانهم، ${row.near} مكانهم غلط`}>{Array.from({ length: level.length }, (_, k) => <i key={k} className={`peg${k < row.right ? '' : k < row.right + row.near ? ' peg-near' : ' peg-none'}`} />)}</em>
          </span>
        ))}
      </div>
      <div className="code-pick">
        {Array.from({ length: level.length }, (_, i) => <button key={i} disabled={!pick[i] || open} aria-label={pick[i] ? `شيل ${nameOf(pick[i])}` : `خانة ${i + 1}`} onClick={() => drop(pick[i])}>{(pick[i] || open) && <img src={artSrc(open ? code[i] : pick[i])} alt="" />}</button>)}
      </div>
      <div className="code-ores">{ORES.map((ore) => <button key={ore} className="item" disabled={pick.includes(ore)} aria-label={nameOf(ore)} onClick={() => add(ore)}><img src={artSrc(ore)} alt="" /></button>)}</div>
      <button className="btn" disabled={pick.length < level.length || open} onClick={check}>{pick.length < level.length ? `ضايل ${TRIES - tries.length} محاولات` : 'جرّب الشيفرة'}</button>
    </>
  );
}
