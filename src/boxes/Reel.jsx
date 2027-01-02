import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { CardArt, NewSign } from '../album/AlbumCard';
import { CHESTS, ICE, cardOf, randomCard } from '../album/album';
import { nameOf } from '../data/levels';
import { Shade } from '../shared/Shade';
import { playSound, voiceOf } from '../shared/sfx';

const WIN = 40; // مكان الكرت الفايز بالشريط
// سلم كل صندوق (أنصاف نغمات من لا): بطلع مع الشريط، والضربة بترجع عاللا
const SCALES = { n: [0, 3, 5, 7, 10], g: [0, 4, 6, 7, 11], e: [0, 1, 4, 7, 8] };
const SETTLE = 260;
const ICE_IDS = ICE.map(([id]) => id);
const ease = (t) => 1 - (1 - t) ** 3.2;

// الشريط هو اللي بعزف: كل كرت بمرق نغمة، فالإيقاع ببطّئ معه بالزبط
function playTile(kind, tile, t) {
  const scale = SCALES[kind];
  // آخر كرت دايماً على نفس النغمة (تحت اللا بشوي)، عشان الضربة تيجي مكانها
  const place = scale.length * 3 - 1 - (WIN - tile);
  const octave = Math.floor(place / scale.length);
  const semis = place < 0 ? scale[((place % scale.length) + scale.length) % scale.length] : scale[place % scale.length] + octave * 12;
  playSound(`boxes/note-${CHESTS[kind].file}`, { rate: 2 ** ((semis - 12) / 12), vol: 0.1 + 0.5 * t ** 2 });
  if (t > 0.3) playSound('boxes/thud', { vol: t * 0.55 });
}

const Tile = ({ id, won, isNew }) => {
  const rarity = cardOf(id)[1];
  return (
    <span className={`reel-tile reel-${rarity}${won ? ' reel-won' : ''}`}>
      {/* الجليدي بضل سر لحد ما ينفتح */}
      {rarity === 'ice' ? <span className="reel-secret"><Shade ids={ICE_IDS} /></span> : <CardArt id={id} still />}
      <small>{rarity === 'ice' ? 'جليدي' : nameOf(id)}</small>
      {won && isNew && <NewSign />}
    </span>
  );
};

// شريط بركض وببطّئ لحد ما يوقف على الكرت. اللي بالطريق عشوائي بنفس نسب الصندوق
export function Reel({ kind, card, isNew, last, hurry, voice, boss, onDone }) {
  const [{ tiles, off }] = useState(() => {
    const list = Array.from({ length: WIN + 5 }, () => randomCard(CHESTS[kind]));
    list[WIN] = card;
    return { tiles: list, off: Math.random() * 0.76 - 0.38 };
  });
  const [stopped, setStopped] = useState(false);
  const strip = useRef(null);
  const rush = useRef(false);
  const music = useRef(null);
  const done = useEffectEvent(onDone);

  useEffect(() => {
    rush.current = hurry;
    if (hurry) music.current?.();
  }, [hurry]);

  useEffect(() => {
    const calm = document.documentElement.dataset.motion === 'less';
    const stop = last ? 5600 : 3600;
    const rarity = cardOf(card)[1];
    if (!calm) music.current = playSound(`boxes/music-${CHESTS[kind].file}-${last ? 5 : 3}`, { vol: 1.1 });
    let frame;
    let end;
    let talk;
    let hush;
    let before = performance.now();
    let clock = 0;
    let ticked = 0;
    let seen = 0;
    let landed = false;
    const draw = (now) => {
      clock += Math.min(now - before, 60) * (rush.current ? 9 : calm ? 14 : 1);
      before = now;
      const step = strip.current.firstChild.offsetWidth + 10;
      const at = clock < stop ? (WIN + off) * ease(clock / stop) : WIN + off * (1 - Math.min(1, (clock - stop) / SETTLE)) ** 2;
      strip.current.style.transform = `translateX(${-(at + 0.5) * step + 5}px)`;
      const tile = Math.floor(at + 0.5);
      if (tile !== seen) {
        seen = tile;
        if (now - ticked > 60) {
          ticked = now;
          playTile(kind, tile, clock / stop);
        }
      }
      if (clock >= stop && !landed) {
        landed = true;
        setStopped(true);
        music.current?.();
        // قبل البوس ضربة خفيفة بس، لأن الانفجار جاي بعدها
        playSound(boss ? 'boxes/hit-common' : `boxes/hit-${rarity}`);
        navigator.vibrate?.(rarity === 'legend' || rarity === 'ice' ? [60, 40, 60, 40, 220] : 30);
      }
      if (clock < stop + SETTLE) frame = requestAnimationFrame(draw);
      else {
        // الضربة بتخلص، وبعدها الموب بحكي
        const quick = rush.current || calm;
        if (voice) talk = setTimeout(() => { hush = playSound(voiceOf(card)); }, quick ? 150 : rarity === 'common' ? 450 : 800);
        end = setTimeout(() => done(), (quick ? 450 : 1100) + (voice ? 900 : 0));
      }
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(end);
      clearTimeout(talk);
      hush?.();
      music.current?.();
    };
  }, [card, kind, last, off, voice, boss]);

  return (
    <div className={`reel${stopped ? ` reel-stopped land-${cardOf(card)[1]}` : ''}`} dir="ltr">
      <div className="reel-window"><div ref={strip}>{tiles.map((id, i) => <Tile key={i} id={id} won={i === WIN && stopped} isNew={isNew} />)}</div></div>
      <i className="reel-line" />
    </div>
  );
}
