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
