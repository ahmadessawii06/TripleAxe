import { useEffect, useRef, useState } from 'react';
import { HelpButton, Helps } from '../level/HelpButton';
import { artSrc } from '../data/levels';
import { sfx } from '../shared/sfx';
import { makeMaze, route, slide } from './slideTools';
import './slide.css';

// زحلقة الثلج: اسحب لأي جهة، وبتزحلق لحد ما تخبط. معك عدد نقلات محدود
const PACE = 55; // كل خانة (مللي ثانية)
const TURN = { up: 0, right: 90, down: 180, left: 270 };
const NAMES = { up: 'لفوق', right: 'لليمين', down: 'لتحت', left: 'لليسار' };
const KEYS = { ArrowUp: 'up', ArrowRight: 'right', ArrowDown: 'down', ArrowLeft: 'left' };
const HINT = 20;

export function SlideBoard({ level, seed, player, pay, onSolved, onMiss }) {
  const [maze] = useState(() => makeMaze(level, seed));
  const { size, walls, start, goal, long } = maze;
  const limit = long + level.spare;
  const [at, setAt] = useState(start);
  const [used, setUsed] = useState(0);
  const [time, setTime] = useState(0); // مدة الزحلقة الحالية
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState(null);
  const from = useRef(null); // وين بلشت السحبة
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));

  const go = (way) => {
    if (busy) return;
    const { to, steps } = slide(maze, at, way);
    if (!steps) return sfx('locked');
    const long = steps * PACE;
    sfx('flip');
    setHint(null);
    setTime(long);
    setAt(to);
    setUsed(used + 1);
    setBusy(true);
    return later(() => {
      if (to === goal) return onSolved();
      sfx('step');
      if (used + 1 < limit) return setBusy(false);
      // خلصوا النقلات: من الأول
      onMiss();
      return later(() => {
        setTime(0);
        setAt(start);
        setUsed(0);
        setBusy(false);
      }, 700);
    }, long + 40);
  };

  // سحبة لأي جهة، أو كبسة عالجهة اللي بدك ياها
  const lift = (e) => {
    if (!from.current) return;
    const box = e.currentTarget.getBoundingClientRect();
    const cell = box.width / size;
    let [dx, dy] = [e.clientX - from.current[0], e.clientY - from.current[1]];
    from.current = null;
    if (Math.hypot(dx, dy) < 14) [dx, dy] = [e.clientX - box.left - ((at % size) + 0.5) * cell, e.clientY - box.top - (Math.floor(at / size) + 0.5) * cell];
    if (Math.hypot(dx, dy) < cell * 0.4) return;
    go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
  };

  const place = (cell) => ({ '--x': cell % size, '--y': Math.floor(cell / size) });
  const left = limit - used;
  return (
    <>
      <div className="score-line slide-line"><b>{left}</b><span>{left === 1 ? 'آخر نقلة!' : 'نقلات ضايلة'}</span></div>
      <div
        className="slide"
        style={{ '--size': size }}
        role="application"
        aria-label="متاهة الثلج. حرّك بالأسهم"
        tabIndex={0}
        onPointerDown={(e) => { from.current = [e.clientX, e.clientY]; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerUp={lift}
        onPointerCancel={() => { from.current = null; }}
        onKeyDown={(e) => {
          if (!KEYS[e.key]) return;
          e.preventDefault();
          go(KEYS[e.key]);
        }}
      >
        {[...walls].map((cell) => <i key={cell} className="slide-wall" style={place(cell)} />)}
        <i className="slide-goal" style={{ ...place(goal), backgroundImage: `url(${artSrc('b:chest')})` }} />
        <i className="slide-me" style={{ ...place(at), transitionDuration: `${time}ms` }}>
          <b style={{ '--skin': `url(/images/hero/${player ?? 'akram'}.png)` }} />
          {hint && <em style={{ rotate: `${TURN[hint]}deg` }} aria-label={NAMES[hint]}><svg viewBox="0 0 7 5" shapeRendering="crispEdges"><path d="M3 0h1v1h1v1h1v1h1v2H6V4H5V3H4V2H3v1H2v1H1v1H0V3h1V2h1V1h1z" fill="currentColor" /></svg></em>}
        </i>
      </div>
      <Helps><HelpButton icon="eye" cost={HINT} about="سهم بدلّك عالنقلة الجاي" disabled={busy || Boolean(hint)} onClick={() => pay(HINT) && setHint(route(maze, at)[0])}>وين أروح؟</HelpButton></Helps>
    </>
  );
}
