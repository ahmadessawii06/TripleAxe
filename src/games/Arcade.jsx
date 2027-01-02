import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Start, TimeBar } from './Games';
import { DEEP, countOptions, dealTubes, pour, sorted } from './gridTools';
import { Icon } from '../shared/Icon';
import { artSrc, nameOf, shuffle } from '../data/levels';
import { playClip, sfx } from '../shared/sfx';
import './arcade.css';

// الألعاب الجديدة: شو بطلع؟ وصّل الأصوات، البرج، كم واحد شفت، الفرز السريع، القوس، رتّب البلوكات

function useLater() {
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return (fn, ms) => timers.current.push(setTimeout(fn, ms));
}
const Pic = ({ id, className = '' }) => <img className={`art art-${id[0]} ${className}`} src={artSrc(id)} alt="" draggable="false" />;

// ===== شو بطلع من الطاولة؟ أول خيار هو الصح =====
export function RecipeBoard({ level, seed, onSolved, onMiss }) {
  const [round, setRound] = useState(0);
  const [wrong, setWrong] = useState([]);
  const [right, setRight] = useState(false);
  const later = useLater();
  const { grid, options } = level.rounds[round];

  const choose = (id) => {
    if (right || wrong.includes(id)) return undefined;
    if (id !== options[0]) {
      setWrong([...wrong, id]);
      return onMiss();
    }
    setRight(true);
    if (round === level.rounds.length - 1) return onSolved();
    sfx('good');
    return later(() => {
      setRound(round + 1);
      setWrong([]);
      setRight(false);
    }, 850);
  };

  return (
    <>
      <div className="table" key={round}>
        <div className="craft-grid">{grid.map((id, i) => <span key={i} className="cell">{id && <Pic id={id} />}</span>)}</div>
        <Icon name="back" size={34} />
        <span className={`table-out${right ? ' is-right' : ''}`}>{right ? <Pic id={options[0]} /> : '؟'}</span>
        {level.rounds.length > 1 && <small dir="ltr">{round + 1} / {level.rounds.length}</small>}
      </div>
      <div className="picks">
        {shuffle(options, seed + round * 11).map((id) => (
          <button key={id} className={`pic${right && id === options[0] ? ' is-right' : ''}${wrong.includes(id) ? ' is-wrong' : ''}`} onClick={() => choose(id)}><Pic id={id} /><span>{nameOf(id)}</span></button>
        ))}
      </div>
    </>
  );
}

// ===== كل صوت لمين؟ sounds: [ملف الصوت، الصورة، الاسم] =====
const EAR_COLORS = ['#e8554e', '#f0a91c', '#3fa45c', '#3f93d4'];
export function EarsBoard({ level, seed, onSolved, onMiss }) {
  const { sounds } = level;
  const [on, setOn] = useState(null);
  const [heard, setHeard] = useState([]);
  const [done, setDone] = useState({}); // الصورة: رقم السماعة
  const [bad, setBad] = useState(null);
  const later = useLater();
  const speakers = shuffle(sounds, seed + 3);
  const cards = shuffle(sounds, seed + 8);

  const listen = (i) => {
    setOn(i);
    if (!heard.includes(i)) setHeard([...heard, i]);
    if (!playClip(speakers[i][0])) sfx('locked');
  };
  const choose = (art) => {
    if (on === null || art in done || Object.values(done).includes(on)) return undefined;
    if (speakers[on][1] !== art) {
      setBad(art);
      later(() => setBad(null), 450);
      return onMiss();
    }
    const next = { ...done, [art]: on };
    setDone(next);
    setOn(null);
    if (Object.keys(next).length === sounds.length) return onSolved();
    return sfx('good');
  };

  return (
    <>
      <div className="ears" dir="ltr">
        {speakers.map(([file], i) => (
          <button key={file} className={`ear${on === i ? ' is-on' : ''}${Object.values(done).includes(i) ? ' is-done' : ''}`} style={{ '--p': EAR_COLORS[i] }} aria-label={`سماعة ${i + 1}`} aria-pressed={on === i} onClick={() => listen(i)}>
            <Icon name="sound" size={34} />
          </button>
        ))}
      </div>
      <p className="tip">{on === null ? 'اكبس سماعة واسمع' : 'هلأ اختار صاحب الصوت'}</p>
      <div className="picks">
        {cards.map(([, art, name]) => (
          <button key={art} className={`pic${art in done ? ' is-done' : ''}${bad === art ? ' is-bad' : ''}`} style={art in done ? { '--p': EAR_COLORS[done[art]] } : undefined} onClick={() => choose(art)}><Pic id={art} /><span>{name}</span></button>
        ))}
      </div>
    </>
  );
}

// ===== كم واحد شفت؟ rounds: [شو نعد، كم مرة، باقي الموبات، كم ثانية] =====
const SPOTS = 20;
export function CountBoard({ level, seed, onSolved, onMiss }) {
  const [phase, setPhase] = useState('ready'); // ready | look | ask | done
  const [round, setRound] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [picked, setPicked] = useState(null);
  const later = useLater();
  const [who, many, others, seconds] = level.rounds[round];
  const salt = seed + round * 17 + attempt * 29;
  const crowd = shuffle([...Array(many).fill(who), ...others, ...Array(SPOTS - many - others.length).fill(null)], salt);
  const options = shuffle(countOptions(many, salt), salt + 5);

  const look = () => {
    setPicked(null);
    setPhase('look');
    later(() => setPhase('ask'), seconds * 1000);
  };
  const choose = (n) => {
    if (picked !== null) return undefined;
    setPicked(n);
    const right = n === many;
    if (right && round === level.rounds.length - 1) return onSolved();
    if (right) sfx('good');
    else onMiss();
    return later(() => {
      if (right) setRound(round + 1);
      else setAttempt(attempt + 1);
      look();
    }, right ? 700 : 1100);
  };

  if (phase === 'ready') return <Start onStart={look}>الموبات بتطلع ثواني وبتختفي. عدّهم بسرعة! {level.rounds.length} جولات</Start>;
  return (
    <>
      <div className="score-line"><b>{round + 1} / {level.rounds.length}</b>{phase === 'look' ? <TimeBar key={salt} seconds={seconds} running /> : <span>كم {nameOf(who)} شفت؟</span>}</div>
      <div className="crowd">
        {phase === 'look' ? crowd.map((id, i) => <span key={`${salt}-${i}`} style={{ '--i': i % 7 }}>{id && <Pic id={id} />}</span>) : <span className="crowd-ask"><Pic id={who} /></span>}
      </div>
      <div className="counts" inert={phase === 'look'}>
        {options.map((n) => <button key={n} className={`tile${picked === null || phase === 'look' ? '' : n === many ? ' is-right' : n === picked ? ' is-wrong' : ''}`} onClick={() => choose(n)}>{n}</button>)}
      </div>
    </>
  );
}

// ===== الفرز السريع: يمين ولا شمال؟ غلطة وحدة بترجعك للأول =====
export function SortBoard({ level, seed, onSolved, onMiss }) {
  const { bins, items, goal, seconds } = level;
  const [phase, setPhase] = useState('ready');
  const [at, setAt] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const half = Math.ceil(goal / 2);
  const line = shuffle([0, 1].flatMap((side) => shuffle(items[side], seed + attempt * 7 + side).slice(0, side ? goal - half : half).map((id) => [id, side])), seed + attempt * 13);

  const lose = () => {
    setPhase('lost');
    setAttempt(attempt + 1);
    setAt(0);
    onMiss();
  };
  const choose = (side) => {
    if (phase !== 'play') return;
    if (line[at][1] !== side) {
      lose();
      return;
    }
    if (at === goal - 1) {
      setPhase('done');
      onSolved();
      return;
    }
    sfx('letter', at % 8);
    setAt(at + 1);
  };

  if (phase === 'ready' || phase === 'lost') return <Start again={phase === 'lost'} onStart={() => setPhase('play')}>كل غرض وين مكانه؟ {goal} أغراض بـ{seconds} ثانية، وغلطة وحدة بترجعك للأول!</Start>;
  return (
    <>
      <div className="score-line"><b>{phase === 'done' ? goal : at} / {goal}</b><TimeBar seconds={seconds} running={phase === 'play'} onEnd={lose} /></div>
      <div className="sort-item" key={at}><Pic id={line[at][0]} /></div>
      <div className="sort-bins">{bins.map((name, side) => <button key={name} className={`btn sort-${side}`} onClick={() => choose(side)}><span>{name}</span></button>)}</div>
    </>
  );
}

// ===== البرج: نزّل البلوك فوق اللي تحته بالزبط =====
const TALL = 11; // ارتفاع البلوك % من الملعب
const VISIBLE = 5;
export function TowerBoard({ level, onSolved, onMiss }) {
  const { goal, speed, faces } = level;
  const base = [{ x: 50, w: 46 }];
  const [phase, setPhase] = useState('ready');
  const [stack, setStack] = useState(base);
  const [perfect, setPerfect] = useState(0);
  const swing = useRef(null);
  const spot = useRef(0);
  const top = stack.at(-1);
  const high = stack.length;

  useEffect(() => {
    if (phase !== 'play') return undefined;
    let id;
    let last = performance.now();
    let x = high % 2 ? 0 : 100;
    let way = high % 2 ? 1 : -1;
    const frame = (now) => {
      x += way * (speed + high * 2.6) * Math.min(0.05, (now - last) / 1000);
      last = now;
      if (x > 100 || x < 0) {
        way = x > 100 ? -1 : 1;
        x = Math.min(100, Math.max(0, x));
      }
      spot.current = x;
      if (swing.current) swing.current.style.left = `${x}%`;
      id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [phase, high, speed]);

  const start = () => {
    setStack(base);
    setPhase('play');
  };
  const drop = () => {
    if (phase !== 'play') return;
    const off = spot.current - top.x;
    const good = Math.abs(off) < 2.2;
    const w = good ? top.w : top.w - Math.abs(off);
    if (w <= 2) {
      sfx('boom');
      setPhase('lost');
      onMiss();
      return;
    }
    const next = [...stack, { x: good ? top.x : top.x + off / 2, w }];
    setStack(next);
    if (good) setPerfect(perfect + 1);
    if (next.length > goal) {
      setPhase('done');
      onSolved();
      return;
    }
    sfx(good ? 'good' : 'dig');
  };

  if (phase === 'ready' || phase === 'lost') return <Start again={phase === 'lost'} onStart={start}>اكبس لما يصير البلوك فوق اللي تحته. اللي بطلع برا بنقص! بدنا {goal} طوابق</Start>;
  const lift = Math.max(0, high - VISIBLE) * TALL;
  return (
    <>
      <div className="score-line"><b>{high - 1} / {goal}</b><span key={perfect} className={perfect ? 'tower-good' : ''}>{perfect ? 'بالزبط!' : 'اكبس وين ما كان'}</span></div>
      <button className="tower" aria-label="نزّل البلوك" onPointerDown={drop}>
        <span className="tower-stack" style={{ translate: `0 ${lift}%` }}>
          {stack.map(({ x, w }, i) => <i key={i} style={{ left: `${x}%`, width: `${w}%`, bottom: `${i * TALL}%`, backgroundImage: `url(${artSrc(faces[i % faces.length])})` }} />)}
          {phase === 'play' && <i key={`s${high}`} ref={swing} className="tower-swing" style={{ width: `${top.w}%`, bottom: `${high * TALL}%`, backgroundImage: `url(${artSrc(faces[high % faces.length])})` }} />}
        </span>
      </button>
    </>
  );
}

// ===== القوس: اضرب التارغت وهو ماشي =====
const FLIGHT = 0.32; // كم ثانية بطير السهم
export function BowBoard({ level, onSolved, onMiss }) {
  const { goal, arrows, speed } = level;
  const [phase, setPhase] = useState('ready');
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(arrows);
  const [splash, setSplash] = useState(null);
  const target = useRef(null);
  const arrow = useRef(null);
  const world = useRef({ t: 0, x: 50, shot: null });

  const landed = useEffectEvent((x) => {
    const hit = Math.abs(x - 50) < 10;
    setSplash({ id: left, hit });
    if (hit && score + 1 === goal) {
      setScore(goal);
      setPhase('done');
      onSolved();
    } else if (hit) {
      sfx('good');
      setScore(score + 1);
    } else sfx('thud');
    // ما بقي سهام بتكفي
    if ((hit ? score + 1 : score) + left < goal) {
      setPhase('lost');
      onMiss();
    }
  });

  useEffect(() => {
    if (phase !== 'play') return undefined;
    let id;
    let last = performance.now();
    const me = world.current;
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      me.t += dt * (speed + score * 0.16);
      me.x = 50 + 38 * Math.sin(me.t) * (0.75 + 0.25 * Math.cos(me.t * 0.37));
      if (target.current) target.current.style.left = `${me.x}%`;
      if (me.shot !== null) {
        me.shot += dt / FLIGHT;
        if (arrow.current) arrow.current.style.bottom = `${12 + Math.min(1, me.shot) * 66}%`;
        if (me.shot >= 1) {
          me.shot = null;
          if (arrow.current) arrow.current.style.bottom = '12%';
          landed(me.x);
        }
      }
      id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [phase, speed, score]);

  const start = () => {
    world.current.shot = null;
    setScore(0);
    setLeft(arrows);
    setSplash(null);
    setPhase('play');
  };
  const shoot = () => {
    if (phase !== 'play' || world.current.shot !== null || !left) return;
    world.current.shot = 0;
    sfx('letter', 1);
    setLeft(left - 1);
  };

  if (phase === 'ready' || phase === 'lost') return <Start again={phase === 'lost'} onStart={start}>اكبس لترمي السهم. صيب التارغت {goal} مرات، ومعك {arrows} سهام بس!</Start>;
  return (
    <>
      <div className="score-line"><b>{score} / {goal}</b><span className="quiver"><img src={artSrc('i:arrow')} alt="" />{left}</span></div>
      <button className="range" aria-label="ارمي السهم" onPointerDown={shoot}>
        <span ref={target} className="range-target"><img key={splash?.id} data-hit={splash?.hit || undefined} src={artSrc('b:target')} alt="" draggable="false" /></span>
        {(left > 0 || phase === 'done') && <img ref={arrow} className="range-arrow" src={artSrc('i:arrow')} alt="" draggable="false" />}
        <img className="range-bow" src={artSrc('i:bow')} alt="" draggable="false" />
      </button>
    </>
  );
}

// ===== رتّب البلوكات: كل عمود لون واحد =====
export function TubesBoard({ level, seed, onSolved, onFault }) {
  const { faces } = level;
  const [first] = useState(() => dealTubes(faces.length, seed));
  const [tubes, setTubes] = useState(first);
  const [past, setPast] = useState([]);
  const [hand, setHand] = useState(null);
  const solved = sorted(tubes);

  const tap = (i) => {
    if (solved) return undefined;
    if (hand === null) {
      if (!tubes[i].length) return undefined;
      sfx('letter', i);
      return setHand(i);
    }
    setHand(null);
    if (hand === i) return sfx('remove');
    const next = pour(tubes, hand, i);
    if (!next) {
      if (tubes[i].length) setHand(i);
      return sfx('locked');
    }
    setPast([...past, tubes]);
    setTubes(next);
    if (sorted(next)) return onSolved();
    return sfx('dig');
  };
  const back = () => {
    sfx('remove');
    setHand(null);
    setTubes(past.at(-1));
    setPast(past.slice(0, -1));
  };
  const reset = () => {
    onFault();
    sfx('remove');
    setHand(null);
    setTubes(first);
    setPast([]);
  };

  return (
    <>
      <div className="tubes" style={{ '--many': Math.ceil(tubes.length / 2) }}>
        {tubes.map((tube, i) => (
          <button key={i} className={`tube${hand === i ? ' is-up' : ''}${tube.length === DEEP && new Set(tube).size === 1 ? ' is-full' : ''}`} aria-label={`عمود ${i + 1}`} onClick={() => tap(i)}>
            {tube.map((color, k) => <i key={k} style={{ backgroundImage: `url(${artSrc(faces[color])})` }} />)}
          </button>
        ))}
      </div>
      <div className="tube-tools">
        <button className="btn btn-quiet" disabled={!past.length || solved} onClick={back}><span>رجّع حركة</span></button>
        <button className="btn btn-quiet" disabled={!past.length || solved} onClick={reset}><span>من الأول</span></button>
      </div>
    </>
  );
}
