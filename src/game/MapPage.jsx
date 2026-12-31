import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { ShowCard } from './AlbumCard';
import { Hero } from './Hero';
import { waitingChests } from './album';
import { nameOfHero } from './heroes';
import { Icon, Stars } from './Icon';
import { Dock, TopBar } from './Bars';
import { LEVELS, WORLDS, WORLD_SIZE, badgeOf, worldOf } from './levels';
import { sfx } from './sfx';
import { usePlayers } from './usePlayers';

// رسمة كل عالم (public/game/map-<رقم>.webp) فيها 10 حجار، وبتتكرر فوق بعضها بدون ما يبين الوصل
const RATIO = 2100 / 960; // طول الرسمة على عرضها
const STONES = 10;
const EXTRA = 0.35; // رسمة زيادة فوق آخر مرحلة
const BLEND = 0.05; // تداخل العالمين
const TILES = LEVELS.length / STONES + EXTRA;
const WORLD_TILES = WORLD_SIZE / STONES;
const up = (tiles) => `${(tiles / TILES) * 100}%`;

const nodes = LEVELS.map((level, i) => ({
  n: i + 1,
  badge: badgeOf(level),
  boss: level.kind === 'boss',
  x: 0.5 + 0.27 * Math.sin((2 * Math.PI * (i + 0.5)) / STONES),
  y: (i + 0.5) / STONES + 0.0091,
}));

export function MapPage({ player, progress, dev, hop, onArrive, go }) {
  const scroller = useRef(null);
  const current = useRef(null);
  const others = usePlayers(player).players.filter(({ id, ready }) => ready && id !== player);
  const [toast, setToast] = useState(null);

  useLayoutEffect(() => {
    const box = scroller.current;
    const node = current.current;
    box.scrollTop = node ? node.offsetTop - box.clientHeight * 0.55 : 0;
  }, []);

  // بعد الفوز اللاعب بنط عالحجر اللي بعده، وبعدها بندخل المرحلة
  const target = Math.min(hop ? hop + 1 : progress.level, LEVELS.length);
  const [at, setAt] = useState(hop ?? target);
  const enter = (n) => {
    const box = scroller.current.querySelector(`[data-n="${n}"]`).getBoundingClientRect();
    document.documentElement.style.setProperty('--iris', `${box.x + box.width / 2}px ${box.y + box.height / 2}px`);
    return box;
  };
  const arrive = useEffectEvent(() => {
    enter(target);
    onArrive(target);
  });
  useEffect(() => {
    if (!hop) return undefined;
    const jump = setTimeout(() => {
      setAt(hop + 1);
      sfx('pickup', 3);
    }, 450);
    const done = setTimeout(arrive, 1500);
    return () => { clearTimeout(jump); clearTimeout(done); };
  }, [hop]);

  const open = (n) => {
    if (dev || n <= progress.level) {
      enter(n);
      return go(`level-${n}`);
    }
    sfx('locked');
    setToast({ id: Date.now(), text: `خلّص المرحلة ${progress.level} أول` });
  };

  const here = nodes[at - 1];
  return (
    <main className={`map world-${worldOf(progress.level)}`}>
      <TopBar title={dev ? 'مود المطوّر' : WORLDS[worldOf(progress.level)].name} gems={progress.gems} button="home" buttonLabel="الرئيسية" onButton={() => go('home')} />

      <div className="map-scroll" ref={scroller}>
        <div className="map-world" style={{ aspectRatio: `1 / ${RATIO * TILES}` }}>
          {WORLDS.map(({ name }, w) => {
            const last = w === WORLDS.length - 1;
            return (
              <div
                key={name}
                className="map-land"
                style={{
                  bottom: up(w * WORLD_TILES),
                  height: up(last ? TILES - w * WORLD_TILES : WORLD_TILES + BLEND),
                  backgroundImage: `url(/game/map-${w}.webp)`,
                  maskImage: w ? `linear-gradient(to top, transparent, #000 ${(BLEND / (TILES - w * WORLD_TILES)) * 100}%)` : undefined,
                }}
              />
            );
          })}
          {WORLDS.slice(1).map(({ name }, i) => <b key={name} className="map-gate" style={{ bottom: up((i + 1) * WORLD_TILES) }}>{name}</b>)}

          <span className="map-hero" style={{ left: `${(here.x + (here.x > 0.5 ? -0.17 : 0.17)) * 100}%`, bottom: up(here.y - 0.045) }}>
            <span className={hop && at !== hop ? 'hopping' : ''}><Hero id={player ?? 'ahmad'} tappable={false} yaw={here.x > 0.5 ? 0.5 : -0.5} play={hop ? (at === hop ? 'nod' : 'jump cheer') : 'wave'} cue={at} /></span>
          </span>
          {others.map(({ id, level, show }, i) => {
            const stone = nodes[Math.min(level, LEVELS.length) - 1];
            const twin = i && others[0].level === level;
            return <span key={id} className="map-friend" style={{ left: `${stone.x * 100}%`, bottom: up(stone.y + (twin ? 0.036 : 0)) }}><i style={{ '--skin': `url(/game/skin-${id}.png)` }} />{nameOfHero(id)}{show && <ShowCard show={show} />}</span>;
          })}
          {nodes.map(({ n, badge, boss, x, y }) => {
            const state = n < progress.level ? 'done' : n === progress.level ? 'now' : dev ? 'done' : 'locked';
            return (
              <button
                key={n}
                data-n={n}
                ref={n === (hop ?? target) ? current : undefined}
                className={`node node-${state}${boss ? ' node-boss' : ''}${worldOf(n) ? ' node-ember' : ''}`}
                style={{ left: `${x * 100}%`, top: `${(1 - y / TILES) * 100}%` }}
                aria-label={`المرحلة ${n}، ${badge.label}${state === 'locked' ? '، مقفلة' : ''}`}
                onClick={() => open(n)}
              >
                <span className="node-side" />
                <span className="node-face">{boss ? <Icon name="crown" size={34} /> : n}</span>
                {state === 'done' && n < progress.level && <Stars count={progress.stars[n] ?? 1} size={14} />}
              </button>
            );
          })}
        </div>
      </div>

      {toast && <div key={toast.id} className="toast" role="status">{toast.text}</div>}
      <Dock label={progress.level > LEVELS.length ? 'خلّصتهم كلهم!' : `المرحلة ${progress.level}`} onPlay={() => open(target)} go={go} chests={waitingChests(progress).length} />
    </main>
  );
}
