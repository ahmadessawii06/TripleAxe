import { NODES, isNight, landOf } from '../game/mapData';

// الصور اللي اللاعب رح يشوفها أول دقيقة: الشخصيات، والخريطة مكان ما وصل
export function firstPictures(level) {
  const tile = Math.floor((Math.min(level, NODES.length) - 1) / 10);
  const land = `/game/map-${landOf(tile)}-${tile % 2}`;
  const night = isNight() ? '-night' : '';
  return [
    ...['ahmad', 'akram', 'amer'].map((id) => `/game/skin-${id}.png`),
    '/game/mobs.png', '/game/gem.webp', '/game/heart-front.png', '/game/heart-off.png',
    '/art/crate-n.png', '/art/crate-g.png', '/art/crate-e.png',
    '/art/bg-library.webp', '/art/bg-forest.webp',
    `${land}${night}.webp`, `${land}-ice${night}.webp`,
  ];
}
