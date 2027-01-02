import { useState } from 'react';
import { playSound, sfx } from '../shared/sfx';
import { BLEND, FLIERS, HIDDEN, ICE_END, LAST_TILE, RATIO, STORIES, landOf, up, yOf } from './mapData';

const at = ({ x, y }) => ({ left: `${x * 100}%`, bottom: up(y) });

// رسمة وحدة، ومحلها بالنسبة لأول رسمة ظاهرة (كل القياسات بعرض الشاشة)
const tall = (n) => `${n * RATIO * 100}cqw`;

// الرسمة بتزيد 2 بكسل لفوق، عشان ما يبين خط بين رسمة والثانية.
// آخر رسمة بالمنطقة بيطلع فوقها طرف زيادة بدوب باللي بعدها
function Land({ t, base, look }) {
  const name = landOf(t);
  const file = (part) => `url(/images/map/${name}-${part}${look}.webp)`;
  const last = t < LAST_TILE && landOf(t + 1) !== name;
  // رسمة المرج الثانية فيها الطرف الزيادة جاهز
  const drawn = name === 'meadow' && last;
  const edge = `linear-gradient(transparent, #000 ${drawn ? (BLEND / (1 + BLEND)) * 100 : 100}%)`;
  return (
    <>
      <div className="map-land" style={{ bottom: tall(t - base), height: drawn ? tall(1 + BLEND) : `calc(${tall(1)} + 2px)`, backgroundImage: file(t % 2), maskImage: drawn ? edge : undefined }} />
      {last && !drawn && <div className="map-land" style={{ bottom: tall(t + 1 - base), height: tall(BLEND), backgroundImage: file(0), maskImage: edge }} />}
    </>
  );
}

// الأرض، وفوقها نفس الأرض متجمدة لحد خط الثلج. بنرسم بس الرسمات القريبة من الشاشة.
// melting: الخط بيتحرك لحاله لما يتغير line
export function Lands({ line, night, tiles, melting }) {
  const dark = night ? '-night' : '';
  const ice = Math.min(line, ICE_END);
  const base = tiles[0];
  const down = tiles.toReversed(); // اللي تحت بينرسم آخر إشي، عشان طرفه يطلع فوق اللي بعده
  const box = { bottom: up(base), height: tall(tiles.length) };
  return (
    <>
      <div className="map-lands" style={box}>{down.map((t) => <Land key={t} t={t} base={base} look={dark} />)}</div>
      {ice < ICE_END && yOf(ice) < base + tiles.length && (
        <div className={`map-lands map-ice${melting ? ' map-melt' : ''}`} style={{ ...box, '--line': `${((yOf(ice) - base) / tiles.length) * 100}%` }}>
          {down.map((t) => <Land key={t} t={t} base={base} look={`-ice${dark}`} />)}
          {tiles.map((t) => <i key={t} className="map-snow" style={{ bottom: tall(t - base), height: tall(1) }} />)}
        </div>
      )}
    </>
  );
}

export function Rain({ line, tiles }) {
  const top = Math.max(0, yOf(line) - tiles[0]);
  return <div className="map-rain" style={{ bottom: up(tiles[0]), height: tall(Math.min(top, tiles.length)) }}>{tiles.map((t) => <i key={t} style={{ bottom: tall(t - tiles[0]), height: tall(1) }} />)}</div>;
}

const PIECES = [[-30, -46, -80], [26, -58, 60], [-46, -12, 120], [44, -18, -140], [-18, 14, 40], [22, 12, -60]];

// كل إشي عايش عالخريطة. بنرسم بس اللي قريب من الشاشة
export function MapLife({ progress, line, night, tiles, near, read, onStory, onSecret, say }) {
  const [shaken, setShaken] = useState({});

  const search = ({ id, sound }) => {
    setShaken((s) => ({ ...s, [id]: (s[id] ?? 0) + 1 }));
    playSound(sound, { vol: 0.7 });
    if (progress.opened.includes(id)) return;
    sfx('gem');
    onSecret(id);
    say('لقيت سر! +15 زمردة', true);
  };
  const cold = () => say('متجمد! كمّل مراحل ليذوب الثلج');

  return (
    <>
      {STORIES.filter(({ f }) => near(f)).map((story) => {
        const open = story.f <= line + 0.5;
        return (
          <button key={story.id} className="map-sign" style={at(story)} aria-label={`لافتة القصة ${story.id}`} onClick={() => (open ? onStory(story) : cold())}>
            {open && !read.includes(story.id) && <b>!</b>}
          </button>
        );
      })}
      {HIDDEN.filter(({ f, after }) => near(f) && line > after).map((secret) => (
        <button key={secret.id} className="map-secret" style={at(secret)} aria-label={secret.name} onClick={() => search(secret)}>
          {shaken[secret.id] && <span key={shaken[secret.id]} aria-hidden="true">{PIECES.map(([x, y]) => <i key={x} style={{ '--x': `${x}px`, '--y': `${y - 16}px` }} />)}</span>}
        </button>
      ))}
      {FLIERS.filter(({ f }) => near(f) && f < line).map(({ x, y, f, color }) => (
        <span key={f} className={night ? 'firefly' : 'butterfly'} style={{ ...at({ x, y }), '--wing': color, animationDelay: `${-f}s` }} aria-hidden="true"><i /><i /></span>
      ))}
      {tiles.map((t) => <img key={t} className="map-cloud" src="/images/map/cloud.png" alt="" style={{ bottom: up(t + 0.38), animationDelay: `${-13 - t * 23}s` }} />)}
    </>
  );
}
