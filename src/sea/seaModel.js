import { ball, pack, palette, voxels } from '../shared/voxels';

// الدولفين والأكسولوتل، الوجه z+
const C = palette({
  back: '#6f8aa6', side: '#8fa8bf', belly: '#e6eef4', fin: '#5b7591', eye: '#14161c', shine: '#ffffff', smile: '#5a7188',
  pink: '#f7b3d0', rose: '#ef94bb', pale: '#fcd3e4', gill: '#c8447f', gillTip: '#e26a9d', web: '#f9c6dc', cheek: '#f17fae',
  foam: '#f2fbff', drop: '#a9dcf2',
});

const dolphin = (x, y, z) => {
  const ax = Math.abs(x);
  // الخطم
  if (z > 11) return ax <= 2 - (z > 16 ? 1 : 0) && y <= 0 && y >= -2 && z <= 17 ? (y === -1 && ax === 2 ? C.smile : y < -1 ? C.belly : C.side) : null;
  // زعنفة الظهر، مايلة لورا
  if (x === 0 && y >= 5 && y <= 10 && z <= 2 - (y - 5) && z >= -4 - (y - 5) * 0.55) return C.fin;
  const long = z > 2 ? (z - 2) / 11 : (z - 2) / 17;
  if (Math.abs(long) >= 1) return null;
  const fat = Math.sqrt(1 - long * long);
  if ((x / (5.4 * fat)) ** 2 + (y / (6 * fat)) ** 2 > 1) return null;
  if (z === 8 && y === 1 && (x / (5.4 * fat)) ** 2 + ((y + 1) / (6 * fat)) ** 2 + 0.18 > 0.75 && ax >= 3) return C.eye;
  return y > 1 ? C.back : y > -2 ? C.side : C.belly;
};
const fluke = (x, y, z) => {
  const ax = Math.abs(x);
  if (z > -7) return ax <= 2 && Math.abs(y) <= 2 && ax + Math.abs(y) <= 3 ? (y < 0 ? C.side : C.back) : null;
  return y === 0 && ax <= 9 && z <= -6 - ax * 0.45 && z >= -11 - ax * 0.3 + (ax < 2 ? 2 : 0) ? C.fin : null;
};
const flipper = (side) => (x, y, z) => {
  const out = x * side;
  return y === 0 && out >= 0 && out <= 7 && z <= 2 - out * 0.7 && z >= -2 - out * 0.5 ? C.fin : null;
};

const axolotl = (x, y, z) => {
  const ax = Math.abs(x);
  if (x === 0 && y >= 3 && y <= 5 && z <= 2 && z >= -10) return C.web;
  if (!ball(4, 3.6, 10)(x, y, z)) return null;
  return y < -1 ? C.pale : (ax * 3 + z * 5 + 70) % 11 === 0 ? C.rose : C.pink;
};
const axolotlHead = (x, y, z) => {
  const ax = Math.abs(x);
  if (Math.abs(y) > 4 || z < -4 || z > 5) return null;
  if ((x / 7.4) ** 4 + (y / 4.4) ** 4 + (z / 5.4) ** 4 > 1) return null;
  if (z >= 4 && y === 1 && (ax === 4 || ax === 5)) return C.eye;
  if (z >= 4 && y === -1 && ax <= 2) return C.gill;
  if (z >= 4 && y === 0 && ax === 3) return C.gill;
  if (z >= 4 && y === -1 && ax === 5) return C.cheek;
  return y < -2 ? C.pale : C.pink;
};
// ثلاث ريشات عكل جهة
const gills = (side) => (x, y, z) => {
  const out = x * side;
  if (out < 0 || out > 6 || z > 1 || z < 0) return null;
  for (const slope of [0.95, 0.1, -0.75]) if (Math.abs(y - out * slope) <= (out > 1 && out < 6 ? 0.9 : 0.5)) return out > 3 ? C.gillTip : C.gill;
  return null;
};
const axolotlTail = (x, y, z) => {
  if (z > 0 || z < -15) return null;
  const tall = 4.6 - Math.max(0, -z - 7) * 0.5;
  if (x === 0 && Math.abs(y) <= tall) return Math.abs(y) <= 1 ? C.rose : C.web;
  return Math.abs(x) <= 1 && Math.abs(y) <= 1 && z > -9 ? C.pink : null;
};

let built;
export function buildSea() {
  built ??= pack({
    dolphin: voxels([-6, 6], [-7, 10], [-15, 17], dolphin), fluke: voxels([-9, 9], [-2, 2], [-15, 2], fluke),
    flipL: voxels([0, 7], [0, 0], [-6, 2], flipper(1)), flipR: voxels([-7, 0], [0, 0], [-6, 2], flipper(-1)),
    axolotl: voxels([-4, 4], [-4, 5], [-10, 10], axolotl), axoHead: voxels([-7, 7], [-4, 4], [-5, 5], axolotlHead), axoTail: voxels([-1, 1], [-5, 5], [-15, 0], axolotlTail),
    gillL: voxels([0, 6], [-6, 7], [0, 1], gills(1)), gillR: voxels([-6, 0], [-6, 7], [0, 1], gills(-1)),
    leg: voxels([-1, 1], [-4, 0], [-1, 1], (x, y, z) => (Math.abs(x) + Math.abs(z) < 2 || y === -4 ? (y === -4 ? C.rose : C.pink) : null)),
    foam: voxels([0, 0], [0, 0], [0, 0], () => C.foam), drop: voxels([0, 0], [0, 0], [0, 0], () => C.drop),
  });
  return built;
}
