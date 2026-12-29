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

// صح أو غلط: سلسلة، وأي غلطة بترجعك لأولها
export function TruthBoard({ level, step, setStep, onSolved, onMiss }) {
  const [mark, setMark] = useState(null);
  const later = useLater();
  const total = level.statements.length;

  const answer = (value) => {
    if (mark) return;
    const right = value === level.statements[step].answer;
    setMark(right ? 'right' : 'wrong');
    if (right && step === total - 1) return onSolved();
    if (right) sfx('good');
    else onMiss();
    later(() => {
      setStep(right ? step + 1 : 0);
      setMark(null);
    }, 650);
  };

  return (
    <>
      <div className="dots" aria-label={`${step} من ${total}`}>
        {level.statements.map((s, i) => <i key={s.text} className={i < step || (i === step && mark === 'right') ? 'on' : ''} />)}
      </div>
      <p className={`statement${mark ? ` is-${mark}` : ''}`} key={step}>{level.statements[step].text}</p>
      <div className="truth">
        <button className="option option-yes" onClick={() => answer(true)}><Icon name="check" size={30} /><span>صح</span></button>
        <button className="option option-no" onClick={() => answer(false)}><Icon name="cross" size={30} /><span>غلط</span></button>
      </div>
    </>
  );
}

// ترتيب: اكبسهم بالدور
export function OrderBoard({ level, seed, onSolved, onMiss }) {
  const { items } = level;
  const [list] = useState(() => {
    const mixed = shuffle(items, seed);
    return mixed.every((v, i) => v === items[i]) ? [...items].reverse() : mixed;
  });
  const [picked, setPicked] = useState([]);
  const [status, setStatus] = useState('idle');
  const later = useLater();

  const tap = (item) => {
    if (status !== 'idle') return;
    if (picked.includes(item)) {
      sfx('remove');
      setPicked(picked.filter((p) => p !== item));
      return;
    }
    const next = [...picked, item];
    sfx('letter', picked.length);
    setPicked(next);
    if (next.length < items.length) return;
    if (next.every((v, i) => v === items[i])) {
      setStatus('right');
      onSolved();
    } else {
      setStatus('wrong');
      onMiss();
      later(() => {
        setPicked([]);
        setStatus('idle');
      }, 700);
    }
  };

  return (
    <>
      <p className="tip">اكبس عليهم بالترتيب، من الأول للأخير</p>
      <div className={`pics${status === 'idle' ? '' : ` all-${status}`}`}>
        {list.map((item) => {
          const at = picked.indexOf(item);
          return (
            <button key={item} className={`pic${at >= 0 ? ' is-picked' : ''}`} onClick={() => tap(item)}>
              {at >= 0 && <b className="pic-rank">{at + 1}</b>}
              <Art id={item} /><span>{nameOf(item)}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}
