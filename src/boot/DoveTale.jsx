import { useEffect, useRef } from 'react';
import { Dove } from '../dove/Dove';
import { onScreen } from '../dove/doveEngine';
import { SPLASH_AT, TOSSES, hello, wage } from '../dove/doveScripts';
import { sfx } from '../shared/sfx';
import { handOf } from './hands';
import { TEAM } from './studio';
import './dove-tale.css';

const LINES = ['طعموني!', 'كمان!']; // وحدة مع كل هديل
const COLORS = ['#e6b95c', '#f3d384', '#c98f3c'];

// كل اسم بلون حرفه
const COLORED = Object.fromEntries(TEAM.map(({ id, name, color }) => [id, <span key={id} style={{ color }}>{name}</span>]));

// الحبوب من الإيد لمكانها عالأرض، وهناك لوحة الحمامة بتكمّل فيهم
function fling({ who, long, seeds }, dove) {
  const stage = dove.closest('.boot-splash');
  const canvas = dove.querySelector('canvas').getBoundingClientRect();
  const hand = handOf(who, stage.querySelector(`.boot-friend-${who} canvas`).parentElement);
  const { left, top } = stage.getBoundingClientRect();
  const unit = canvas.width / 100;
  sfx('pop');
  seeds.forEach(([x, z], i) => {
    const [toX, toY] = onScreen(canvas, x, z);
    const seed = document.createElement('i');
    seed.className = 'tale-seed';
    Object.assign(seed.style, { left: `${toX - left}px`, top: `${toY - top}px`, width: `${unit * 2}px`, height: `${unit * 1.3}px`, background: COLORS[i % 3] });
    stage.append(seed);
    const [fromX, fromY] = [hand[0] - toX, hand[1] - toY];
    const up = 34 + (i % 4) * 9;
    const path = Array.from({ length: 9 }, (_, n) => {
      const k = n / 8;
      return { transform: `translate(-50%, -50%) translate(${fromX * (1 - k)}px, ${fromY * (1 - k * k) - up * 4 * k * (1 - k)}px) rotate(${(1 - k) * 400}deg)` };
    });
    seed.animate(path, { duration: long * 1000, delay: i * 35, fill: 'backwards' }).onfinish = () => seed.remove();
  });
}

// الحمامة جوعانة، وعامر وأكرم بيرموا لها حبوب. ولما ترجع للنص وتطلّع علينا، الإهداء بياخد مكان «طورها الحمامة»
export function DoveTale({ quick }) {
  const box = useRef(null);
  useEffect(() => {
    if (quick || document.documentElement.dataset.motion === 'less') return undefined;
    const timers = TOSSES.map((toss) => setTimeout(() => box.current && fling(toss, box.current), (SPLASH_AT + toss.at) * 1000));
    return () => timers.forEach(clearTimeout);
  }, [quick]);
  return (
    <span ref={box} className="boot-dove">
      {!quick && LINES.map((line) => <q key={line} className="boot-says">{line}</q>)}
      <Dove script={quick ? hello : wage} />
      <em>
        <span>طورها الحمامة</span>
        <small>لعبة طوّرها {COLORED.ahmad}<br />هدية لـ{COLORED.akram} و{COLORED.amer} بنهاية المدرسة</small>
      </em>
    </span>
  );
}
