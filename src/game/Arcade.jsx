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
