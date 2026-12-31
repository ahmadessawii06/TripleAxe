import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Start, TimeBar } from './Games';
import { DEEP, dealTubes, pour, sorted } from './gridTools';
import { Icon } from './Icon';
import { artSrc, nameOf, shuffle } from './levels';
import { playClip, sfx } from './sfx';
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
  const options = shuffle([many, many + 1, many - 1, many + 2], salt + 5);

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
