import { useState } from 'react';
import { playSound, sfx } from './sfx';
import { BLEND, FLIERS, HIDDEN, ICE_END, LAST_TILE, RATIO, STORIES, landOf, up, yOf } from './mapData';

const at = ({ x, y }) => ({ left: `${x * 100}%`, bottom: up(y) });

// رسمة وحدة، ومحلها بالنسبة لأول رسمة ظاهرة (كل القياسات بعرض الشاشة)
const tall = (n) => `${n * RATIO * 100}cqw`;

// الرسمة بتزيد 2 بكسل لفوق، عشان ما يبين خط بين رسمة والثانية.
// آخر رسمة بالمنطقة بيطلع فوقها طرف زيادة بدوب باللي بعدها
function Land({ t, base, look }) {
  const name = landOf(t);
  const file = (part) => `url(/game/map-${name}-${part}${look}.webp)`;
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
