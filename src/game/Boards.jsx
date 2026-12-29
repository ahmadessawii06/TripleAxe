import { useEffect, useRef, useState } from 'react';
import { HelpButton } from './HelpButton';
import { Icon } from './Icon';
import { artSrc, nameOf, sameRecipe, shuffle } from './levels';
import { sfx } from './sfx';

// كل لوحة بتاخد: level, seed, pay(cost), onSolved(), onMiss()
const Art = ({ id }) => <img className={`art art-${id[0]}`} src={artSrc(id)} alt="" draggable="false" />;

function useLater() {
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return (fn, ms) => timers.current.push(setTimeout(fn, ms));
}

// اختيار جواب: كلام أو صور
export function ChoiceBoard({ level, seed, pay, onSolved, onMiss }) {
  const { options } = level;
  const pics = level.kind === 'pics';
  const [list] = useState(() => shuffle(options, seed));
  const [out, setOut] = useState([]);
  const [halved, setHalved] = useState(false);
  const [solved, setSolved] = useState(false);

  const choose = (option) => {
    if (solved || out.includes(option)) return;
    if (option === options[0]) {
      setSolved(true);
      onSolved();
    } else {
      setOut([...out, option]);
      onMiss();
    }
  };

  const halve = () => {
    const left = list.filter((o) => o !== options[0] && !out.includes(o));
    if (solved || halved || left.length < 2 || !pay(30)) return;
    setHalved(true);
    setOut([...out, ...left.slice(0, 2)]);
  };

  return (
    <>
      <div className={pics ? 'pics' : 'options'}>
        {list.map((option) => (
          <button
            key={option}
            className={`${pics ? 'pic' : 'option'}${out.includes(option) ? ' is-wrong' : ''}${solved && option === options[0] ? ' is-right' : ''}`}
            onClick={() => choose(option)}
          >
            {pics ? <><Art id={option} /><span>{nameOf(option)}</span></> : option}
          </button>
        ))}
      </div>
      {pay && list.length > 2 && <div className="helps"><HelpButton icon="trash" label="احذف 2" cost={30} disabled={halved} onClick={halve}>احذف خيارين غلط</HelpButton></div>}
    </>
  );
}
