import { useEffect, useRef, useState } from 'react';
import { HelpButton, Helps } from '../level/HelpButton';
import { Icon } from '../shared/Icon';
import { artSrc, nameOf, sameRecipe, shuffle } from '../data/levels';
import { sfx } from '../shared/sfx';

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
      {pay && list.length > 2 && <Helps><HelpButton icon="trash" cost={30} about="بضل خيارات أقل" disabled={halved} onClick={halve}>احذف جوابين غلط</HelpButton></Helps>}
    </>
  );
}

// صح أو غلط: سلسلة، وأي غلطة بترجعك لأولها
export function TruthBoard({ level, step, setStep, onSolved, onMiss }) {
  const [mark, setMark] = useState(null);
  const later = useLater();
  const total = level.statements.length;
  const look = (value) => (mark?.value === value && !mark.right ? ' is-wrong' : '');

  const answer = (value) => {
    if (mark) return;
    const right = value === level.statements[step].answer;
    setMark({ right, value });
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
        {level.statements.map((s, i) => <i key={s.text} className={i < step || (i === step && mark?.right) ? 'on' : ''} />)}
      </div>
      <div className="truth">
        <button className={`option option-yes${look(true)}`} onClick={() => answer(true)}><Icon name="check" size={30} /><span>صح</span></button>
        <button className={`option option-no${look(false)}`} onClick={() => answer(false)}><Icon name="cross" size={30} /><span>غلط</span></button>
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

// توصيل أزواج
const PAIR_COLORS = ['#4c9c5e', '#3f9cc4', '#e08a35', '#9a6cc9'];
export function MatchBoard({ level, seed, onSolved, onMiss }) {
  const { pairs } = level;
  const named = [0, 1].map((side) => pairs.every((pair) => nameOf(pair[side]))); // يا كلهم بأسماء يا ولا واحد
  const [left] = useState(() => shuffle(pairs.map((__, i) => i), seed));
  const [right] = useState(() => shuffle(pairs.map((__, i) => i), seed + 5));
  const [done, setDone] = useState([]);
  const [sel, setSel] = useState(null); // [العمود, الرقم]
  const [bad, setBad] = useState(null);
  const later = useLater();

  const tap = (side, i) => {
    if (bad || done.includes(i)) return;
    if (!sel || sel[0] === side) {
      sfx('letter', done.length * 2);
      setSel([side, i]);
      return;
    }
    if (sel[1] !== i) {
      setBad([sel, [side, i]]);
      onMiss();
      later(() => {
        setBad(null);
        setSel(null);
      }, 550);
      return;
    }
    const next = [...done, i];
    setDone(next);
    setSel(null);
    if (next.length === pairs.length) onSolved();
    else sfx('good');
  };

  const card = (side) => (i) => {
    const item = pairs[i][side];
    const is = (pair) => pair?.[0] === side && pair[1] === i;
    const state = done.includes(i) ? ' is-done' : bad?.some(is) ? ' is-wrong' : is(sel) ? ' is-picked' : '';
    return (
      <button key={i} className={`match-card${state}`} style={{ '--p': PAIR_COLORS[done.indexOf(i)] }} onClick={() => tap(side, i)}>
        {item.includes(':') ? <><Art id={item} />{named[side] && <span>{nameOf(item)}</span>}</> : <b dir="auto">{item}</b>}
      </button>
    );
  };

  return (
    <div className="match">
      <div>{left.map(card(0))}</div>
      <div>{right.map(card(1))}</div>
    </div>
  );
}

// اختيار أكثر من جواب
export function MultiBoard({ level, seed, onSolved, onMiss }) {
  const { right, wrong } = level;
  const [list] = useState(() => shuffle([...right, ...wrong], seed));
  const [picked, setPicked] = useState([]);
  const [status, setStatus] = useState('idle');
  const later = useLater();

  const tap = (item) => {
    if (status !== 'idle') return;
    const on = picked.includes(item);
    sfx(on ? 'remove' : 'letter', picked.length);
    setPicked(on ? picked.filter((p) => p !== item) : [...picked, item]);
  };

  const check = () => {
    if (status !== 'idle') return;
    if (picked.length === right.length && right.every((r) => picked.includes(r))) {
      setStatus('right');
      onSolved();
      return;
    }
    setStatus('wrong');
    onMiss();
    later(() => setStatus('idle'), 600);
  };

  return (
    <>
      <div className={`pics pics-3${status === 'idle' ? '' : ` all-${status}`}`}>
        {list.map((item) => (
          <button key={item} className={`pic${picked.includes(item) ? ' is-picked' : ''}`} aria-pressed={picked.includes(item)} onClick={() => tap(item)}>
            {picked.includes(item) && <b className="pic-rank"><Icon name="check" size={16} /></b>}
            <Art id={item} /><span>{nameOf(item)}</span>
          </button>
        ))}
      </div>
      <button className="btn" disabled={!picked.length} onClick={check}><span>تأكيد ({picked.length})</span></button>
    </>
  );
}

// طاولة الكرافت
export function CraftBoard({ level, seed, pay, onSolved, onMiss }) {
  const [items] = useState(() => shuffle([...new Set(level.grid.filter(Boolean)), ...level.extra], seed));
  const [grid, setGrid] = useState(() => Array(9).fill(null));
  const [hand, setHand] = useState(items[0]);
  const [fixed, setFixed] = useState([]);
  const [status, setStatus] = useState('idle');
  const later = useLater();

  const tap = (i) => {
    if (status !== 'idle' || fixed.includes(i)) return;
    const same = grid[i] === hand;
    sfx(same ? 'remove' : 'letter', grid.filter(Boolean).length);
    setGrid(grid.map((v, k) => (k === i ? (same ? null : hand) : v)));
  };

  const check = () => {
    if (status !== 'idle') return;
    if (sameRecipe(grid, level.grid, level.free)) {
      setStatus('right');
      onSolved();
      return;
    }
    setStatus('wrong');
    onMiss();
    later(() => setStatus('idle'), 600);
  };

  const reveal = () => {
    const at = level.grid.findIndex((v, i) => !fixed.includes(i) && v !== grid[i]);
    if (status !== 'idle' || at < 0 || !pay(20)) return;
    setFixed([...fixed, at]);
    setGrid(grid.map((v, i) => (i === at ? level.grid[i] : v)));
  };

  return (
    <>
      <div className="craft">
        <div className={`craft-grid${status === 'idle' ? '' : ` all-${status}`}`}>
          {grid.map((item, i) => (
            <button key={i} className={`cell${fixed.includes(i) ? ' cell-fixed' : ''}`} aria-label={`خانة ${i + 1} ${item ? nameOf(item) : 'فاضية'}`} onClick={() => tap(i)}>
              {item && <Art key={item} id={item} />}
            </button>
          ))}
        </div>
        <div className="craft-items">
          {items.map((item) => (
            <button key={item} className={`item${hand === item ? ' is-picked' : ''}${nameOf(item).length > 13 ? ' item-long' : ''}`} aria-pressed={hand === item} onClick={() => { sfx('button'); setHand(item); }}>
              <Art id={item} /><span>{nameOf(item)}</span>
            </button>
          ))}
        </div>
      </div>
      <button className="btn" onClick={check}><span>اصنع!</span></button>
      <Helps>
        <HelpButton icon="search" cost={20} about="غرض صح بمكانه" onClick={reveal}>اكشف خانة</HelpButton>
      </Helps>
    </>
  );
}

// احزر الرقم مع "أكثر" و"أقل"
export function NumberBoard({ level, onSolved, onMiss }) {
  const [value, setValue] = useState('');
  const [hint, setHint] = useState(null);
  const [tries, setTries] = useState(0);
  const [solved, setSolved] = useState(false);

  const press = (key) => {
    if (solved) return;
    if (key === 'del') {
      sfx('remove');
      setValue(value.slice(0, -1));
    } else if (key === 'ok') {
      if (!value) return;
      const n = Number(value);
      if (n === level.answer) {
        setSolved(true);
        onSolved();
        return;
      }
      setHint({ id: tries, up: n < level.answer, n });
      setTries(tries + 1);
      setValue('');
      onMiss(tries >= 2 ? 1 : 0); // أول محاولتين ببلاش
    } else if (value.length < 3) {
      sfx('letter', value.length);
      setValue(value === '0' ? key : value + key);
    }
  };

  return (
    <>
      <div className="number-row">
        <output className={`number${solved ? ' is-right' : ''}`}>{value || '؟'}</output>
        <p className="tip" role="status" key={hint?.id}>
          {hint ? <>الجواب <b className={hint.up ? 'up' : 'down'}>{hint.up ? 'أكبر ▲' : 'أصغر ▼'}</b> من {hint.n}</> : 'أول محاولتين غلط ببلاش'}
        </p>
      </div>
      <div className="keys" dir="ltr">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'].map((k) => (
          <button key={k} className={`tile${k === 'ok' ? ' tile-ok' : ''}`} aria-label={k === 'del' ? 'امسح' : k === 'ok' ? 'تأكيد' : k} onClick={() => press(k)}>
            {k === 'del' ? '⌫' : k === 'ok' ? <Icon name="check" size={26} /> : k}
          </button>
        ))}
      </div>
    </>
  );
}

// ذاكرة: كل ما غلطت أكثر من المسموح بتخسر قلب
export function MemoryBoard({ level, seed, onSolved, onMiss }) {
  const [deck] = useState(() => shuffle([...level.cards, ...level.cards], seed));
  const [open, setOpen] = useState([]);
  const [found, setFound] = useState([]);
  const [wrong, setWrong] = useState(0);
  const later = useLater();
  const free = level.cards.length + 2;

  const flip = (i) => {
    if (open.length === 2 || open.includes(i) || found.includes(deck[i])) return;
    sfx('flip');
    if (!open.length) return setOpen([i]);
    setOpen([open[0], i]);
    if (deck[open[0]] === deck[i]) {
      const next = [...found, deck[i]];
      later(() => {
        setFound(next);
        setOpen([]);
        if (next.length === level.cards.length) onSolved();
        else sfx('good');
      }, 350);
      return;
    }
    const count = wrong + 1;
    setWrong(count);
    if (count > free && (count - free) % 4 === 1) later(() => onMiss(), 400);
    later(() => setOpen([]), 850);
  };

  return (
    <>
      <div className="memory">
        {deck.map((id, i) => {
          const up = open.includes(i) || found.includes(id);
          return (
            <button key={i} className={`card${up ? ' card-up' : ''}${found.includes(id) ? ' card-done' : ''}`} aria-label={up ? nameOf(id) || 'مكشوف' : `كرت ${i + 1}`} onClick={() => flip(i)}>
              {up ? <Art id={id} /> : <Icon name="question" size={24} />}
            </button>
          );
        })}
      </div>
      <p className="tip">{wrong <= free ? `باقيلك ${free - wrong} غلطات قبل ما تخسر قلب` : `غلطاتك: ${wrong}`}</p>
    </>
  );
}
