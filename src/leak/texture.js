import { CRACKS, HITS, dice } from './cracks';

export const STONE = ['#140e24', '#1c1433', '#271b45', '#35255c', '#4a3580'];

// وجه البلوكة، 16 بكسل، حسب كم ضربة أكلت
export function paint(hits) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 16;
  const pen = canvas.getContext('2d');
  const roll = dice(4242);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    pen.fillStyle = STONE[Math.floor(roll() ** 1.7 * STONE.length)];
    pen.fillRect(x, y, 1, 1);
  }
  const open = Math.ceil((CRACKS.length * (hits + 1)) / (HITS + 1));
  CRACKS.slice(0, open).forEach(([x, y], i) => {
    pen.fillStyle = i < open * 0.35 ? '#fff6d6' : i < open * 0.7 ? '#ffc94d' : '#c9781a';
    pen.fillRect(x, y, 1, 1);
  });
  return canvas.toDataURL();
}
