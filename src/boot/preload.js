import { NODES, landOf } from '../map/mapData';
import { isNight } from '../shared/daylight';

// الصور اللي اللاعب رح يشوفها أول دقيقة: الشخصيات، والخريطة مكان ما وصل
export function firstPictures(level) {
  const tile = Math.floor((Math.min(level, NODES.length) - 1) / 10);
  const land = `/images/map/${landOf(tile)}-${tile % 2}`;
  const night = isNight() ? '-night' : '';
  return [
    ...['ahmad', 'akram', 'amer'].map((id) => `/images/hero/${id}.png`),
    '/images/hero/mobs.png', '/images/ui/gem.webp', '/images/ui/heart-front.png', '/images/ui/heart-off.png',
    '/images/boxes/wood.png', '/images/boxes/shulker.png', '/images/boxes/ender.png',
    '/images/backgrounds/library.webp', '/images/backgrounds/forest.webp',
    `${land}${night}.webp`, `${land}-ice${night}.webp`,
  ];
}
