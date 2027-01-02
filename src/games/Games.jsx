import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { HelpButton, Helps } from '../level/HelpButton';
import { Icon } from '../shared/Icon';
import { ChoiceBoard } from './Boards';
import { artSrc, shuffle } from '../data/levels';
import { makePath, makeWordGrid } from './gridTools';
import { sfx } from '../shared/sfx';

// ألعاب صغيرة. نفس نظام اللوحات: onSolved للفوز، onMiss للغلطة (مع صوت)، onFault بتنقص قلب بصمت

export function Start({ children, again, onStart }) {
  return (
    <div className="game-start">
      <p>{again ? 'قريبة! جرّب كمان مرة' : children}</p>
      <button className="btn" onClick={() => { sfx('button'); onStart(); }}>
        <Icon name="play" size={24} /><span>{again ? 'كمان مرة' : 'يلا!'}</span>
      </button>
    </div>
  );
}

export const TimeBar = ({ seconds, running, onEnd }) => (
  <div className="time-bar"><i style={{ animationDuration: `${seconds}s`, animationPlayState: running ? 'running' : 'paused' }} onAnimationEnd={onEnd} /></div>
);

// ===== كرّر اللحن =====
const NOTE_COLORS = ['#e8554e', '#f0a91c', '#3fa45c', '#3f93d4'];
export function SimonBoard({ level, seed, onSolved, onMiss }) {
  const [song] = useState(() => {
    const pool = shuffle([0, 1, 2, 3, 0, 1, 2, 3], seed);
    return pool.slice(0, level.length);
  });
  const [phase, setPhase] = useState('ready'); // ready | listen | play | done
  const [size, setSize] = useState(2);
  const [at, setAt] = useState(0);
  const [lit, setLit] = useState(null);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));

  const perform = (count, delay = 500) => {
    setPhase('listen');
    setAt(0);
    song.slice(0, count).forEach((note, i) => {
      later(() => { setLit(note); sfx('note', note); }, delay + i * 520);
      later(() => setLit(null), delay + i * 520 + 340);
    });
    later(() => setPhase('play'), delay + count * 520);
  };

  const hit = (note) => {
    if (phase !== 'play') return;
    setLit(note);
    later(() => setLit(null), 160);
    if (note !== song[at]) {
      onMiss();
      perform(size, 1000);
      return;
    }
    sfx('note', note);
    if (at + 1 < size) return setAt(at + 1);
    if (size === song.length) {
      setPhase('done');
      later(onSolved, 350);
      return;
    }
    setSize(size + 1);
    perform(size + 1, 900);
  };

  if (phase === 'ready') return <Start onStart={() => perform(2, 300)}>اسمع اللحن وكرّره. كل مرة بزيد نوتة!</Start>;

  return (
    <>
      <div className="dots">{song.map((_, i) => <i key={i} className={i < (phase === 'done' ? size : size - 1) ? 'on' : ''} />)}</div>
      <p className="tip">{phase === 'listen' ? 'اسمع وركّز...' : 'دورك!'}</p>
      <div className="simon">
        {NOTE_COLORS.map((color, i) => (
          <button key={color} className={`note${lit === i ? ' note-lit' : ''}`} style={{ '--n': color }} aria-label={`نوتة ${i + 1}`} disabled={phase === 'listen'} onClick={() => hit(i)}><Icon name="note" size={44} /></button>
        ))}
      </div>
    </>
  );
}

// ===== منجم الكلمات: سحب على الحروف =====
export function WordsBoard({ level, seed, pay, onSolved, onFault }) {
  const [{ cells, cols, places }] = useState(() => makeWordGrid(level.words.map((w) => w[0]), seed));
  const [found, setFound] = useState([]);
  const [drag, setDrag] = useState(null); // [بداية, نهاية]
  const [hinted, setHinted] = useState([]);
  const [wrong, setWrong] = useState(0);

  const lineOf = ([a, b]) => {
    const dc = (b % cols) - (a % cols);
    const dr = Math.floor(b / cols) - Math.floor(a / cols);
    const len = Math.max(Math.abs(dc), Math.abs(dr));
    if (dc && dr && Math.abs(dc) !== Math.abs(dr)) return [a];
    return Array.from({ length: len + 1 }, (_, i) => a + i * (Math.sign(dc) + Math.sign(dr) * cols));
  };
  const cellAt = (e) => {
    const cell = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-cell]');
    return cell ? Number(cell.dataset.cell) : null;
  };

  const down = (e) => {
    const cell = cellAt(e);
    if (cell === null || found.length === places.length) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    sfx('letter', 0);
    setDrag([cell, cell]);
  };
  const move = (e) => {
    const cell = drag && cellAt(e);
    if (cell === null || !drag || cell === drag[1]) return;
    const next = [drag[0], cell];
    sfx('letter', lineOf(next).length - 1);
    setDrag(next);
  };
  const up = () => {
    if (!drag) return;
    const line = lineOf(drag);
    setDrag(null);
    if (line.length < 2) return;
    const key = [...line].sort((a, b) => a - b).join();
    const hit = places.findIndex((p) => [...p].sort((a, b) => a - b).join() === key);
    if (hit >= 0 && !found.includes(hit)) {
      const next = [...found, hit];
      setFound(next);
      if (next.length === places.length) onSolved();
      else sfx('good');
      return;
    }
    sfx('remove');
    setWrong(wrong + 1);
    if ((wrong + 1) % 6 === 0) onFault();
  };

  const hint = () => {
    const next = places.findIndex((_, i) => !found.includes(i) && !hinted.includes(i));
    if (next >= 0 && pay(20)) setHinted([...hinted, next]);
  };

  const active = drag ? lineOf(drag) : [];
  return (
    <>
      <ul className="word-list">
        {level.words.map(([word, art], i) => (
          <li key={word} className={found.includes(i) ? 'on' : ''}>
            {art && <img src={artSrc(art)} alt="" />}{found.includes(i) ? word : `${word.length} حروف`}
          </li>
        ))}
      </ul>
      <div className="word-grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => setDrag(null)}>
        {cells.map((char, i) => {
          const owner = found.find((f) => places[f].includes(i));
          const state = active.includes(i) ? ' on' : owner !== undefined ? ` found-${owner}` : hinted.some((h) => places[h][0] === i) ? ' hint' : '';
          return <span key={i} data-cell={i} className={`letter${state}`}>{char}</span>;
        })}
      </div>
      <Helps><HelpButton icon="search" cost={20} about="بنضوي أول حرف منها" onClick={hint}>اكشف بداية كلمة</HelpButton></Helps>
    </>
  );
}

// ===== كسّر الدايموند =====
const MINE_SECONDS = 25;
export function MineBoard({ level, onSolved, onMiss }) {
  const [phase, setPhase] = useState('ready');
  const [cells, setCells] = useState(() => Array(12).fill(null));
  const [score, setScore] = useState(0);
  const [boom, setBoom] = useState(null);

  useEffect(() => {
    if (phase !== 'play') return undefined;
    let turn = 0;
    const id = setInterval(() => {
      turn += 1;
      const place = Math.floor(Math.random() * 12);
      const second = Math.floor(Math.random() * 12);
      const tnt = Math.random() < 0.35;
      setCells((old) => old.map((c, i) => {
        if (c && turn - c.turn < 3) return c;
        if (i === place) return { type: 'ore', turn };
        if (i === second) return { type: tnt ? 'tnt' : 'ore', turn };
        return null;
      }));
    }, 480);
    return () => clearInterval(id);
  }, [phase]);

  const start = () => {
    setCells(Array(12).fill(null));
    setScore(0);
    setPhase('play');
  };

  const hit = (i) => {
    const cell = cells[i];
    if (phase !== 'play' || !cell) return;
    setCells(cells.map((c, k) => (k === i ? null : c)));
    if (cell.type === 'tnt') {
      sfx('boom');
      setBoom({ i, id: cell.turn });
      setScore(Math.max(0, score - 3));
      return;
    }
    sfx('dig');
    setScore(score + 1);
    if (score + 1 >= level.goal) {
      setPhase('done');
      onSolved();
    }
  };

  const lose = () => {
    setPhase('lost');
    onMiss();
  };

  if (phase === 'ready' || phase === 'lost') {
    return <Start again={phase === 'lost'} onStart={start}>كسّر {level.goal} دايموند قبل ما يخلص الوقت، وانتبه من الـTNT!</Start>;
  }
  return (
    <>
      <div className="score-line"><b>{score} / {level.goal}</b><TimeBar seconds={MINE_SECONDS} running={phase === 'play'} onEnd={lose} /></div>
      <div className="mine" key={boom?.id} data-boom={boom ? '' : undefined}>
        {cells.map((cell, i) => (
          <button key={i} className={`rock${cell ? ` rock-${cell.type}` : ''}`} aria-label={cell ? (cell.type === 'tnt' ? 'TNT' : 'دايموند') : 'حجر'} onPointerDown={() => hit(i)}>
            {cell && <img key={cell.turn} src={artSrc(cell.type === 'tnt' ? 'b:tnt' : 'b:diamond_ore')} alt="" draggable="false" />}
          </button>
        ))}
      </div>
    </>
  );
}

// ===== جسر اللافا: احفظ الطريق =====
const BRIDGE_COLS = 5;
const BRIDGE_ROWS = 6;
export function BridgeBoard({ level, seed, onSolved, onMiss }) {
  const [path] = useState(() => makePath(BRIDGE_COLS, BRIDGE_ROWS, seed, level.length));
  const [phase, setPhase] = useState('ready'); // ready | show | play | burn | done
  const [step, setStep] = useState(0);
  const [burnt, setBurnt] = useState(null);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));

  const show = () => {
    setPhase('show');
    setStep(0);
    setBurnt(null);
    later(() => setPhase('play'), (level.seconds ?? 2.6) * 1000);
  };

  const tap = (cell) => {
    if (phase !== 'play') return;
    if (path[step] === cell) {
      sfx('letter', step);
      setStep(step + 1);
      if (step + 1 === path.length) {
        setPhase('done');
        onSolved();
      }
      return;
    }
    if (path.slice(0, step).includes(cell)) return;
    setBurnt(cell);
    setPhase('burn');
    onMiss();
    later(show, 900);
  };

  if (phase === 'ready') return <Start onStart={show}>احفظ الطريق الآمن، وبعدها امشي عليه من تحت لفوق بدون ما توقع باللافا</Start>;
  return (
    <>
      <p className="tip">{phase === 'show' ? 'احفظ الطريق...' : phase === 'burn' ? 'وقعت باللافا!' : 'امشي! ابدأ من تحت'}</p>
      <div className="bridge" style={{ gridTemplateColumns: `repeat(${BRIDGE_COLS}, 1fr)` }}>
        {Array.from({ length: BRIDGE_COLS * BRIDGE_ROWS }, (_, i) => {
          const at = path.indexOf(i);
          const safe = at >= 0 && (phase === 'show' || at < step);
          return <button key={i} className={`plank${safe ? ' plank-safe' : ''}${burnt === i ? ' plank-burnt' : ''}`} style={phase === 'show' && at >= 0 ? { animationDelay: `${at * 90}ms` } : undefined} aria-label={`بلوكة ${i + 1}`} onClick={() => tap(i)} />;
        })}
      </div>
    </>
  );
}

// ===== وين المختلف؟ =====
export function OddBoard({ level, seed, onSolved, onMiss }) {
  const [phase, setPhase] = useState('ready');
  const [round, setRound] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [pause, setPause] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  const [size, common, odd] = level.rounds[round];
  const target = shuffle(Array.from({ length: size * size }, (_, i) => i), seed + round * 7 + attempt * 13)[0];

  const seconds = level.seconds ?? 4.4;
  const turned = odd === 'turned'; // نفس البلوكة بس مقلوبة
  const next = (to, delay) => {
    setPause(true);
    timer.current = setTimeout(() => {
      setRound(to);
      setAttempt((a) => a + 1);
      setPause(false);
    }, delay);
  };
  const miss = () => {
    if (pause) return;
    onMiss();
    next(Math.max(0, round - 1), 900); // الغلطة بترجعك جولة
  };
  const tap = (i) => {
    if (pause) return;
    if (i !== target) return miss();
    if (round === level.rounds.length - 1) {
      setPause(true);
      onSolved();
      return;
    }
    sfx('good');
    next(round + 1, 350);
  };

  if (phase === 'ready') return <Start onStart={() => setPhase('play')}>في بلوكة وحدة مختلفة أو مقلوبة. معك {seconds.toFixed(1)} ثانية بس! {level.rounds.length} جولات</Start>;
  return (
    <>
      <div className="score-line"><b>{round + 1} / {level.rounds.length}</b><TimeBar key={attempt} seconds={seconds} running={!pause} onEnd={miss} /></div>
      <div className={`odd${pause ? ' odd-show' : ''}`} style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
        {Array.from({ length: size * size }, (_, i) => (
          <button key={i} className={i === target ? 'odd-one' : ''} data-odd={i === target || undefined} aria-label={`بلوكة ${i + 1}`} style={{ backgroundImage: `url(${artSrc(i === target && !turned ? odd : common)})`, rotate: i === target && turned ? '180deg' : undefined }} onClick={() => tap(i)} />
        ))}
      </div>
    </>
  );
}

// ===== جمّع الزمرد =====
const CART = 17; // عرض العربة %
function stepWorld(world, dt, cart, pace = 1) {
  const items = [];
  let { score, lives, spawn, nextId } = world;
  const events = [];
  const speed = (34 + score * 1.6) * pace;
  for (const item of world.items) {
    const y = item.y + speed * item.fast * dt;
    if (y > 82 && y < 95 && Math.abs(item.x - cart) < CART * 0.72) {
      if (item.tnt) lives -= 1;
      else score += 1;
      events.push(item.tnt ? 'boom' : 'pickup');
    } else if (y < 108) {
      items.push({ ...item, y });
    }
  }
  spawn -= dt;
  if (spawn <= 0) {
    items.push({ id: nextId, x: 8 + Math.random() * 84, y: -8, fast: 0.85 + Math.random() * 0.5, tnt: Math.random() < 0.36 });
    nextId += 1;
    spawn = Math.max(0.34, 0.75 - score * 0.02);
  }
  return [{ items, score, lives, spawn, nextId }, events];
}
const NEW_WORLD = { items: [], score: 0, lives: 3, spawn: 0.2, nextId: 0 };

export function CatchBoard({ level, onSolved, onMiss }) {
  const [phase, setPhase] = useState('ready');
  const [world, setWorld] = useState(NEW_WORLD);
  const [cart, setCart] = useState(50);
  const cartNow = useRef(50);

  const finish = useEffectEvent((won) => {
    setPhase(won ? 'done' : 'lost');
    if (won) onSolved();
    else onMiss();
  });

  useEffect(() => {
    if (phase !== 'play') return undefined;
    let current = NEW_WORLD;
    let last = performance.now();
    let id;
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const [next, events] = stepWorld(current, dt, cartNow.current, level.speed);
      current = next;
      events.forEach((e) => sfx(e, next.score));
      setWorld(next);
      if (next.score >= level.goal) finish(true);
      else if (next.lives <= 0) finish(false);
      else id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [phase, level.goal, level.speed]);

  const steer = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = Math.min(92, Math.max(8, ((e.clientX - box.left) / box.width) * 100));
    cartNow.current = x;
    setCart(x);
  };

  if (phase === 'ready' || phase === 'lost') {
    return <Start again={phase === 'lost'} onStart={() => setPhase('play')}>حرّك العربة بإصبعك وجمّع {level.goal} زمردة. 3 TNT وبتخسر!</Start>;
  }
  return (
    <>
      <div className="score-line"><b>{world.score} / {level.goal}</b><span className="lives" aria-label={`باقي ${world.lives} محاولات`}>{Array.from({ length: Math.max(0, world.lives) }, (_, i) => <img key={i} src={artSrc('b:tnt')} alt="" width="26" height="26" />)}</span></div>
      <div className="catch" onPointerDown={steer} onPointerMove={steer}>
        {world.items.map((item) => (
          <img key={item.id} className="falling" data-tnt={item.tnt || undefined} src={item.tnt ? artSrc('b:tnt') : '/images/ui/gem.webp'} alt="" draggable="false" style={{ left: `${item.x}%`, top: `${item.y}%` }} />
        ))}
        <img className="cart" src={artSrc('i:chest_minecart')} alt="" draggable="false" style={{ left: `${cart}%` }} />
      </div>
    </>
  );
}

// ===== ركّب الصورة: بدّل القطع، أو لفّها (spin) =====
export function PuzzleBoard({ level, seed, onSolved, onFault }) {
  const { size, spin } = level;
  const total = size ** 2;
  const [tiles, setTiles] = useState(() => {
    if (spin) return shuffle(Array.from({ length: total }, (_, i) => (i % 3) + 1), seed); // كم ربع لفة
    const mixed = shuffle(Array.from({ length: total }, (_, i) => i), seed);
    return mixed.map((_, i) => mixed[(i + 1) % total]);
  });
  const [free] = useState(() => (spin ? tiles.reduce((sum, r) => sum + 4 - r, 0) : total) + 4);
  const [look, setLook] = useState(true); // بالأول بنورجيه الصورة كاملة
  const [sel, setSel] = useState(null);
  const [moves, setMoves] = useState(0);
  const [done, setDone] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => {
      sfx('flip');
      setLook(false);
    }, 2400);
    return () => clearTimeout(id);
  }, []);

  const tap = (i) => {
    if (done || look) return;
    let next;
    if (spin) {
      next = tiles.map((r, k) => (k === i ? r + 1 : r));
    } else {
      if (sel === null || sel === i) {
        sfx('button');
        setSel(sel === i ? null : i);
        return;
      }
      next = [...tiles];
      [next[sel], next[i]] = [next[i], next[sel]];
      setSel(null);
    }
    sfx('flip');
    setTiles(next);
    setMoves(moves + 1);
    if (moves === free || moves === free + 6) onFault();
    if (next.every((v, k) => (spin ? v % 4 === 0 : v === k))) {
      setDone(true);
      onSolved();
    }
  };

  const max = size - 1;
  const how = spin ? 'اكبس على القطعة لتلفها' : 'اكبس على قطعتين لتبدّلهم';
  return (
    <>
      <p className="tip">{look ? 'احفظ الصورة...' : moves === 0 ? how : moves <= free ? `باقيلك ${free - moves} حركة للـ3 قلوب` : `حركاتك: ${moves}`}</p>
      <div className={`puzzle${done || look ? ' puzzle-done' : ''}`} dir="ltr" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
        {tiles.map((value, i) => {
          const tile = spin || look ? i : value;
          return (
            <button
              key={i}
              data-tile={value}
              className={sel === i ? 'on' : ''}
              aria-label={`قطعة ${tile + 1} بمكان ${i + 1}`}
              style={{
                backgroundImage: `url(${level.image})`,
                backgroundSize: `${size * 100}%`,
                backgroundPosition: `${((tile % size) / max) * 100}% ${(Math.floor(tile / size) / max) * 100}%`,
                rotate: spin && !look ? `${value * 90}deg` : undefined,
              }}
              onClick={() => tap(i)}
            />
          );
        })}
      </div>
    </>
  );
}

// ===== مين مخبّى؟ كل بلوكة بتكسرها بتكشف جزء =====
const COVERS = 16;
export function PeekBoard({ level, seed, onSolved, onMiss, onFault }) {
  const [open, setOpen] = useState([]);
  const [done, setDone] = useState(false);

  const dig = (i) => {
    if (done || open.includes(i)) return;
    sfx('dig');
    setOpen([...open, i]);
    if (open.length === 5 || open.length === 9) onFault();
  };

  return (
    <>
      <p className="tip">{open.length < 6 ? `اكسر بلوكات واحزر. باقيلك ${5 - open.length} للـ3 قلوب` : 'كل ما كسرت أقل، قلوبك أكثر'}</p>
      <div className="peek" dir="ltr">
        <img className="peek-bg" src={`/images/backgrounds/${level.bg}.webp`} alt="" />
        <img className="peek-art" src={level.image} alt="" draggable="false" />
        <div className="peek-covers">
          {Array.from({ length: COVERS }, (_, i) => (
            <button key={i} className={done || open.includes(i) ? 'gone' : ''} aria-label={`بلوكة ${i + 1}`} onClick={() => dig(i)} />
          ))}
        </div>
      </div>
      <ChoiceBoard level={level} seed={seed} onSolved={() => { setDone(true); onSolved(); }} onMiss={onMiss} />
    </>
  );
}
