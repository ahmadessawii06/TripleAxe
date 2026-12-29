import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { HelpButton } from './HelpButton';
import { Icon } from './Icon';
import { ChoiceBoard } from './Boards';
import { artSrc, shuffle } from './levels';
import { makePath, makeWordGrid } from './gridTools';
import { sfx } from './sfx';

// ألعاب صغيرة. نفس نظام اللوحات: onSolved للفوز، onMiss للغلطة (مع صوت)، onFault بتنقص نجمة بصمت

function Start({ children, again, onStart }) {
  return (
    <div className="game-start">
      <p>{again ? 'قريبة! جرّب كمان مرة' : children}</p>
      <button className="neon neon-green neon-small" onClick={() => { sfx('button'); onStart(); }}>
        <Icon name="play" size={24} /><span>{again ? 'كمان مرة' : 'يلا!'}</span>
      </button>
    </div>
  );
}

const TimeBar = ({ seconds, running, onEnd }) => (
  <div className="time-bar"><i style={{ animationDuration: `${seconds}s`, animationPlayState: running ? 'running' : 'paused' }} onAnimationEnd={onEnd} /></div>
);

// ===== كرّر اللحن =====
const NOTE_COLORS = ['#ff5d5d', '#ffc72e', '#46c832', '#3f9dff'];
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
          <button key={color} className={`note${lit === i ? ' note-lit' : ''}`} style={{ '--n': color }} aria-label={`نوتة ${i + 1}`} disabled={phase === 'listen'} onClick={() => hit(i)}>♪</button>
        ))}
      </div>
    </>
  );
}
