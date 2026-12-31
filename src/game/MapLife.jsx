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
