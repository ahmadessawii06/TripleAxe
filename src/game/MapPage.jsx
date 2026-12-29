import { useLayoutEffect, useRef, useState } from 'react';
import { Icon, Stars } from './Icon';
import { TabBar, TopBar } from './Bars';
import { LEVELS, WORLDS, badgeOf, worldOf } from './levels';
import { sfx } from './sfx';

// قياسات رسمة الخريطة (public/game/map.webp): 8 مراحل بكل قطعة، والقطع فوق بعض
const WIDTH = 941;
const TILE = 1400;
const STEP = 1200;
const SPOTS = [[228, 1280], [272, 1112], [405, 958], [597, 805], [712, 668], [646, 515], [480, 368], [332, 228]];
const TILES = Math.ceil(LEVELS.length / SPOTS.length);

function spot(n) {
  const tile = Math.floor((n - 1) / SPOTS.length);
  const [x, y] = SPOTS[(n - 1) % SPOTS.length];
  return { x: tile % 2 ? WIDTH - x : x, up: tile * STEP + TILE - y };
}

const HEIGHT = spot(LEVELS.length).up + 420;
const nodes = LEVELS.map((level, i) => {
  const { x, up } = spot(i + 1);
  return { n: i + 1, badge: badgeOf(level), boss: level.kind === 'boss', x, y: HEIGHT - up };
});
const line = nodes.map(({ x, y }) => `${x},${y}`).join(' ');

export function MapPage({ progress, dev, go, onSettings }) {
  const scroller = useRef(null);
  const current = useRef(null);
  const [toast, setToast] = useState(null);

  useLayoutEffect(() => {
    const box = scroller.current;
    const node = current.current;
    box.scrollTop = node ? node.offsetTop - box.clientHeight * 0.55 : 0;
  }, []);

  const open = (n) => {
    if (dev || n <= progress.level) return go(`level-${n}`);
    sfx('locked');
    setToast({ id: Date.now(), text: `خلّص المرحلة ${progress.level} أول` });
  };

  return (
    <main className="map">
      <TopBar title={dev ? 'مود المطوّر' : WORLDS[worldOf(progress.level)].name} gems={progress.gems} button="gear" buttonLabel="الإعدادات" onButton={onSettings} />

      <div className="map-scroll" ref={scroller}>
        <div className="map-world" style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}>
          {Array.from({ length: TILES }, (_, t) => (
            <img
              key={t}
              className={`map-tile map-world-${worldOf(t * SPOTS.length + SPOTS.length / 2)}`}
              src="/game/map.webp"
              alt=""
              style={{
                bottom: `${((t * STEP) / HEIGHT) * 100}%`,
                zIndex: t,
                transform: t % 2 ? 'scaleX(-1)' : undefined,
                maskImage: t ? `linear-gradient(to top, transparent, #000 ${((TILE - STEP) / TILE) * 100}%)` : undefined,
              }}
            />
          ))}

          <svg className="map-path" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
            <polyline points={line} stroke="#5b3305" strokeWidth="26" strokeDasharray="30 18" />
            <polyline points={line} stroke="#ffc94d" strokeWidth="17" strokeDasharray="26 22" strokeDashoffset="-2" />
          </svg>

          {nodes.map(({ n, badge, boss, x, y }) => {
            const state = n < progress.level ? 'done' : n === progress.level ? 'now' : dev ? 'done' : 'locked';
            return (
              <button
                key={n}
                ref={state === 'now' || (n === LEVELS.length && progress.level > n) ? current : undefined}
                className={`node node-${state}${boss ? ' node-boss' : ''}`}
                style={{ left: `${(x / WIDTH) * 100}%`, top: `${(y / HEIGHT) * 100}%`, '--c': WORLDS[worldOf(n)].color }}
                aria-label={`المرحلة ${n}، ${badge.label}${state === 'locked' ? '، مقفلة' : ''}`}
                onClick={() => open(n)}
              >
                <span className="node-side" />
                <span className="node-face">{boss ? <Icon name="crown" size={40} /> : n}</span>
                {state === 'now' && !boss && <span className="node-type"><Icon name={badge.icon} size={16} /></span>}
                {state === 'done' && n < progress.level && <Stars count={progress.stars[n] ?? 1} size={18} />}
              </button>
            );
          })}
        </div>
      </div>

      {toast && <div key={toast.id} className="toast" role="status">{toast.text}</div>}
      <TabBar active="map" go={go} />
    </main>
  );
}
