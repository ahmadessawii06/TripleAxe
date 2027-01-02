import { useEffect, useRef, useState } from 'react';
import { HelpButton, Helps } from '../level/HelpButton';
import { makeTiles } from '../data/levels';
import { sfx } from '../shared/sfx';

const REVEAL_COST = 20;
const REMOVE_COST = 30;

export function LetterBoard({ level, seed, pay, onSolved, onMiss }) {
  const { answer } = level;
  const [tiles] = useState(() => makeTiles(answer, seed));
  // given: أول كم حرف هدية من البداية
  const [slots, setSlots] = useState(() => {
    const start = Array(answer.length).fill(null);
    for (let i = 0; i < (level.given ?? 0); i++) start[i] = tiles.find((t) => t.char === answer[i] && !start.includes(t.id)).id;
    return start;
  });
  const [fixed, setFixed] = useState(() => Array.from({ length: level.given ?? 0 }, (_, i) => i));
  const [removed, setRemoved] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | wrong | right
  const timer = useRef();

  useEffect(() => () => clearTimeout(timer.current), []);

  const settle = (next, keep) => {
    setSlots(next);
    if (next.includes(null)) return;
    if (next.map((id) => tiles[id].char).join('') === answer) {
      setStatus('right');
      onSolved();
      return;
    }
    setStatus('wrong');
    onMiss();
    timer.current = setTimeout(() => {
      setSlots(next.map((id, i) => (keep.includes(i) ? id : null)));
      setStatus('idle');
    }, 550);
  };

  const add = (id) => {
    const at = slots.indexOf(null);
    if (status !== 'idle' || at < 0) return;
    sfx('letter', slots.filter((s) => s !== null).length);
    settle(slots.map((s, i) => (i === at ? id : s)), fixed);
  };

  const take = (at) => {
    if (status !== 'idle' || slots[at] === null || fixed.includes(at)) return;
    sfx('remove');
    setSlots(slots.map((s, i) => (i === at ? null : s)));
  };

  const reveal = () => {
    if (status !== 'idle' || !pay(REVEAL_COST)) return;
    const at = slots.findIndex((_, i) => !fixed.includes(i));
    const locked = fixed.map((i) => slots[i]);
    const tile = tiles.find((t) => t.char === answer[at] && !locked.includes(t.id));
    const keep = [...fixed, at];
    setFixed(keep);
    settle(slots.map((s, i) => (i === at ? tile.id : s === tile.id ? null : s)), keep);
  };

  const removeExtras = () => {
    if (status !== 'idle' || removed || !pay(REMOVE_COST)) return;
    setRemoved(true);
    setSlots(slots.map((id) => (id !== null && tiles[id].extra ? null : id)));
  };

  return (
    <>
      <div className={`slots slots-${status}`}>
        {slots.map((id, i) => (
          <button key={i} className={`slot${fixed.includes(i) ? ' slot-fixed' : ''}`} onClick={() => take(i)} aria-label={id === null ? `خانة ${i + 1} فاضية` : `شيل حرف ${tiles[id].char}`}>
            {id !== null && <span key={id}>{tiles[id].char}</span>}
          </button>
        ))}
      </div>
      <div className="tiles">
        {tiles.map((tile) => (
          <button key={tile.id} className="tile" disabled={slots.includes(tile.id) || (removed && tile.extra)} onClick={() => add(tile.id)}>
            {tile.char}
          </button>
        ))}
      </div>
      <Helps>
        <HelpButton icon="search" cost={REVEAL_COST} about="حرف صح بمكانه" onClick={reveal}>اكشف حرف</HelpButton>
        <HelpButton icon="trash" cost={REMOVE_COST} about="بنشيل الحروف الزايدة" onClick={removeExtras} disabled={removed}>احذف حروف غلط</HelpButton>
      </Helps>
    </>
  );
}
