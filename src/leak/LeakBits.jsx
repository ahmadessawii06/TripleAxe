import { dice } from './cracks';
import { STONE } from './texture';
import './styles/bits.css';

const roll = dice(99);
const BITS = Array.from({ length: 28 }, () => {
  const angle = roll() * Math.PI * 2;
  const far = 90 + roll() * 190;
  return { '--x': `${Math.cos(angle) * far}px`, '--y': `${Math.sin(angle) * far + 60}px`, '--s': `${8 + roll() * 20}px`, '--r': `${roll() * 540 - 270}deg` };
});

// قطع البلوكة لما تنفجر
export function LeakBits() {
  return BITS.map((bit, i) => <b key={i} style={{ ...bit, backgroundColor: i % 4 ? STONE[2 + (i % 3)] : '#ffc94d' }} />);
}
