import { useEffect, useState } from 'react';
import { sfx } from '../shared/sfx';
import './wall.css';

const WIDE = 6;
const ORES = ['diamond_ore', 'gold_ore', 'emerald_ore', 'redstone_ore', 'iron_ore', 'lapis_ore', 'coal_ore', 'copper_ore'];
const PLAIN = ['stone', 'stone', 'stone', 'andesite', 'cobblestone', 'tuff'];
const DEEP = ['deepslate', 'deepslate', 'cobbled_deepslate', 'tuff'];
const CHIPS = [[-22, -26], [14, -34], [26, -8], [-10, -12], [4, -40]];
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// فوق تراب وعشب، وبعدها حجر، وتحت ديبسليت. وبينهم خامات
function build() {
  const size = Math.min(window.innerWidth, Math.max(480, window.innerHeight * 0.6)) / WIDE;
  const high = Math.ceil(window.innerHeight / size) + 1;
  const blocks = Array.from({ length: WIDE * high }, (_, i) => {
    const x = i % WIDE;
    const y = Math.floor(i / WIDE);
    const soil = y < 2;
    const skin = soil ? pick(['dirt', 'dirt', 'coarse_dirt', 'rooted_dirt']) : Math.random() < 0.2 ? pick(ORES) : pick(y > high * 0.62 ? DEEP : PLAIN);
    // بتنكسر من نص الحيطة (مكان الفأس) لبرا
    const far = Math.hypot((x - (WIDE - 1) / 2) * 1.3, y - high * 0.36);
    return { skin, grass: y === 0, turn: far + Math.random() * 2.2 };
  });
  [...blocks].sort((a, b) => a.turn - b.turn).forEach((block, n) => { block.turn = (n + 1) / blocks.length; });
  return blocks;
}

// حيطة بلوكات قدام الصفحة الرئيسية: كل ما التحميل بزيد بتنكسر بلوكات وببين اللي وراها
export function Wall({ shown }) {
  const [blocks] = useState(build);
  const step = Math.floor(shown / 6);
  useEffect(() => {
    if (step) sfx('crumble', step);
  }, [step]);
  return (
    <div className="wall" aria-hidden="true">
      {blocks.map(({ skin, grass, turn }, i) => (
        <span key={i} className={`wall-block${grass ? ' wall-grass' : ''}${shown >= turn * 100 ? ' wall-gone' : shown >= turn * 100 - 7 ? ' wall-crack' : ''}`} style={{ '--skin': `url(/images/textures/${skin}.png)` }}>
          <i />
          {CHIPS.map(([x, y], n) => <b key={n} style={{ '--x': `${x}px`, '--y': `${y}px` }} />)}
        </span>
      ))}
    </div>
  );
}
