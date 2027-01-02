import { memo, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { ShowCard } from '../album/AlbumCard';
import { Hero } from '../hero/Hero';
import { waitingChests } from '../album/album';
import { nameOfHero } from '../hero/heroes';
import { Heart, Icon } from '../shared/Icon';
import { Dock, TopBar } from '../shared/Bars';
import { LEVELS, worldOf } from '../data/levels';
import { AREAS, ICE_END, LAST_TILE, NODES, RATIO, STORIES, TILES, areaOf, up } from './mapData';
import { isNight } from '../shared/daylight';
import { Lands, MapLife, Rain } from './MapLife';
import { MapStory } from './MapStory';
import { readStories, sawStory } from '../player/progress';
import { playSound, sfx } from '../shared/sfx';
import { usePlayers } from '../player/usePlayers';
import './map.css';

const SEEN = 9; // كم مرحلة حوالين نص الشاشة بنرسم اللي عايش فيها
const PLACES = [0.205, -0.19, 0.37]; // وين بوقفوا جنب الحجر: أول واحد لجهة النص

// حجار رسمة وحدة (10 مراحل)، عشان ما تنرسم من جديد كل ما نحرّك الشاشة. الكبسة بتوصل للخريطة من data-n
const Road = memo(function Road({ t, level, stars, dev }) {
  return NODES.slice(t * 10, t * 10 + 10).map(({ n, badge, boss, hard, x, y }) => {
    const state = n < level ? 'done' : n === level ? 'now' : 'locked';
    return (
      <button
        key={n}
        data-n={n}
        className={`node node-${state}${boss ? ' node-boss' : hard ? ' node-hard' : ''}`}
        style={{ left: `${x * 100}%`, top: `${(1 - y / TILES) * 100}%` }}
        aria-label={`المرحلة ${n}، ${badge.label}${hard ? '، صعبة' : ''}${state === 'locked' && !dev ? '، مقفلة' : ''}`}
      >
        <span className="node-side" />
        <span className="node-face">{boss ? <Icon name="crown" size={34} /> : n}</span>
        {state === 'done' && (
          <span className="stars" role="img" aria-label={`${stars[n] ?? 1} من 3 قلوب`}>
            {[1, 2, 3].map((s) => <Heart key={s} size={15} off={s > (stars[n] ?? 1)} />)}
          </span>
        )}
      </button>
    );
  });
});

// وين نص حجر المرحلة بالخريطة، بالبكسل. الحجر نفسه ممكن ما يكون مرسوم
const spot = (box, n) => (1 - NODES[n - 1].y / TILES) * box.firstElementChild.offsetHeight;
const showStone = (box, n) => { box.scrollTop = spot(box, n) - box.clientHeight * 0.51; };

// trial: من غرفة التجارب بس، { night, rain, friends }
export function MapPage({ player, progress, dev, hop, onArrive, go, onSecret, trial }) {
  const scroller = useRef(null);
  const known = usePlayers(trial ? null : player).players;
  const others = (trial?.friends ?? known).filter(({ id, ready }) => ready && id !== player);
  const [toast, setToast] = useState(null);
  const [night, setNight] = useState(() => trial?.night ?? isNight());
  const [rain, setRain] = useState(() => trial?.rain ?? (!trial && Math.random() < 0.18));
  const [read, setRead] = useState(() => (trial ? [1, 2, 3] : readStories(player)));

  // بعد الفوز اللاعب بنط عالحجر اللي بعده، وبعدها بندخل المرحلة
  const target = Math.min(hop ? hop + 1 : progress.level, LEVELS.length);
  const [at, setAt] = useState(hop ?? target);
  const [first] = useState(at); // وين بنفتح الخريطة
  const [mid, setMid] = useState(at);
  // أول مرة بفتح الخريطة: القصة لحالها
  const [story, setStory] = useState(() => (!hop && progress.level === 1 && !read.includes(1) ? STORIES[0] : null));

  // الثلج بتراجع لحد حجر اللاعب. لما يفتح مرحلة جديدة: بضل مكانه لحد ما ينط
  const unlocking = hop > 0 && hop + 1 === progress.level && hop < ICE_END;
  const line = unlocking && at === hop ? hop : progress.level;

  useLayoutEffect(() => showStone(scroller.current, first), [first]);
  const look = () => {
    const box = scroller.current;
    setMid(Math.round((1 - (box.scrollTop + box.clientHeight / 2) / box.firstElementChild.offsetHeight) * TILES * 5) * 2);
  };
  const near = (f) => Math.abs(f - mid) < SEEN;
  const tiles = [...new Set([mid - SEEN, mid, mid + SEEN].map((f) => Math.floor(f / 10)))].filter((t) => t >= 0 && t <= LAST_TILE);

  // المطر بخف لحاله، والليل بيجي وإحنا فاتحين
  useEffect(() => {
    if (trial) return undefined;
    const dry = setTimeout(() => setRain(false), 25000);
    const clock = setInterval(() => setNight(isNight()), 60000);
    return () => { clearTimeout(dry); clearInterval(clock); };
  }, [trial]);

  const enter = (n) => {
    const box = scroller.current;
    const { x, y, width } = box.getBoundingClientRect();
    document.documentElement.style.setProperty('--iris', `${x + NODES[n - 1].x * width}px ${y + spot(box, n) - box.scrollTop}px`);
  };
  const arrive = () => {
    enter(target);
    onArrive(target);
  };
  const landed = useEffectEvent(() => {
    const next = STORIES.find(({ after, id }) => after === hop && !read.includes(id));
    if (next) setStory(next);
    else arrive();
  });
  const leap = useEffectEvent(() => {
    setAt(hop + 1);
    sfx('pickup', 3);
    if (!unlocking) return;
    playSound('boxes/ice-break', { vol: 0.7 });
  });
  useEffect(() => {
    if (!hop) return undefined;
    const timers = [setTimeout(leap, 450), setTimeout(landed, unlocking ? 2300 : 1500)];
    return () => timers.forEach(clearTimeout);
  }, [hop, unlocking]);

  const say = (text, good) => setToast((t) => ({ id: (t?.id ?? 0) + 1, text, good }));
  const open = (n) => {
    if (dev || n <= progress.level) {
      enter(n);
      return go(`level-${n}`);
    }
    sfx('locked');
    return say(`خلّص المرحلة ${progress.level} أول`);
  };
  const closeStory = () => {
    if (!trial) sawStory(player, story.id);
    setRead([...read, story.id]);
    setStory(null);
    if (hop) arrive();
  };

  // اللاعبين عند حجارهم: أنا أول واحد، والباقي على الجهة الثانية
  const place = (n, slot) => {
    const { x, y } = NODES[Math.min(n, LEVELS.length) - 1];
    const side = (x > 0.5 ? -1 : 1) * PLACES[slot];
    return { left: `${Math.min(0.92, Math.max(0.08, x + side)) * 100}%`, bottom: up(y - 0.045) };
  };
  const right = NODES[at - 1].x > 0.5;

  return (
    <main className={`map world-${worldOf(progress.level)}${night ? ' map-night' : ''}`}>
      <TopBar title={dev ? 'مود المطوّر' : areaOf(Math.min(progress.level, LEVELS.length)).name} gems={progress.gems} button="home" buttonLabel="الرئيسية" onButton={() => go('home')} />

      <div className="map-scroll" ref={scroller} onScroll={look}>
        <div className="map-world" onClick={(e) => { const stone = e.target.closest('[data-n]'); if (stone) open(Number(stone.dataset.n)); }} style={{ aspectRatio: `1 / ${RATIO * TILES}` }}>
          <Lands line={line} night={night} tiles={tiles} melting={unlocking} />
          {/* بوابة المرج مرسومة، فاسمها بالعنوان فوق بكفي */}
          {AREAS.slice(1).filter(({ from }) => near(from)).map(({ name, from }) => <b key={name} className="map-gate" style={{ bottom: up((from - 1) / 10) }}>{name}</b>)}

          <MapLife progress={progress} line={line} night={night} tiles={tiles} near={near} read={read} onStory={(s) => { sfx('button'); setStory(s); }} onSecret={onSecret} say={say} />

          {rain && !night && <Rain line={line} tiles={tiles} />}

          <span className="map-hero" style={place(at, 0)}>
            <span className={hop && at !== hop ? 'hopping' : ''}><Hero id={player ?? 'ahmad'} crown={known.some((p) => p.id === player && p.crown)} tappable={false} yaw={right ? 0.5 : -0.5} play={hop ? (at === hop ? 'nod' : 'jump cheer') : 'wave'} cue={at} /></span>
          </span>
          {others.filter(({ level }) => near(level)).map(({ id, level, show, crown }) => {
            const stone = Math.min(level, LEVELS.length);
            const before = others.filter((o) => Math.min(o.level, LEVELS.length) === stone).findIndex((o) => o.id === id);
            const passing = hop && Math.abs(at - stone) <= 1;
            return (
              <span key={id} className="map-hero map-friend" style={place(stone, before + (stone === at ? 1 : 0))}>
                <span><Hero id={id} crown={Boolean(crown)} tappable={false} yaw={NODES[stone - 1].x > 0.5 ? -0.4 : 0.4} play="wave" cue={passing ? at : 0} /></span>
                <b>{nameOfHero(id)}{show && <ShowCard show={show} />}</b>
              </span>
            );
          })}

          {tiles.map((t) => <Road key={t} t={t} level={progress.level} stars={progress.stars} dev={dev} />)}
        </div>
        {/* عشب زيادة تحت المرحلة الأولى، عشان ما تتخبى ورا الأزرار */}
        <div className="map-foot" style={{ backgroundImage: `url(/images/map/meadow-foot${night ? '-night' : ''}.webp)` }} />
      </div>
      {progress.level <= ICE_END && <img className="map-dragon" src="/images/bosses/dragon-still.webp" alt="" />}

      {/* بعيد عن مرحلتك؟ كبسة بترجعك إلها */}
      {Math.abs(mid - target) > 8 && !hop && (
        <button className="map-back" onClick={() => { sfx('button'); showStone(scroller.current, target); }} aria-label={`ارجع للمرحلة ${target}`}>
          <i className={mid > target ? 'map-back-down' : ''} aria-hidden="true" />{target}
        </button>
      )}

      {toast && <div key={toast.id} className={`toast${toast.good ? ' toast-gift' : ''}`} role="status">{toast.text}</div>}
      <Dock label={progress.level > LEVELS.length ? 'خلّصتهم كلهم!' : `المرحلة ${progress.level}`} onPlay={() => open(target)} go={go} chests={waitingChests(progress).length} />
      {story && <MapStory key={story.id} story={story} onClose={closeStory} />}
    </main>
  );
}
