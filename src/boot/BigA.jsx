// الـ A اللي بنص الاسم: الشحطة اليسار لون أكرم، واليمين لون عامر، والوسطانية لون أحمد، وبيدوبوا ببعض وين ما بيلتقوا
import { TEAM } from './studio';

const COLOR = Object.fromEntries(TEAM.map(({ id, color }) => [id, color]));
const MEET = '#b98cf2'; // وين الأحمر والسماوي بيلتقوا فوق
const LEFT = 'M19 90 L50 17';
const RIGHT = 'M81 90 L50 17';
const Shape = () => (
  <>
    <path d={LEFT} stroke="url(#big-left)" />
    <path d={RIGHT} stroke="url(#big-right)" />
    <path d="M20 66 H80" stroke="url(#big-bar)" strokeWidth="19" strokeLinecap="butt" clipPath="url(#big-inside)" />
  </>
);
const Fade = ({ id, at: [x1, y1, x2, y2], stops }) => (
  <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}>
    {stops.map(([offset, color, opacity]) => <stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity} />)}
  </linearGradient>
);

export const BigA = () => (
  <span className="boot-big" role="img" aria-label="A">
    <svg viewBox="0 0 100 106" fill="none" strokeWidth="23" strokeLinecap="round" aria-hidden="true">
      <defs>
        <clipPath id="big-inside"><path d="M50 -12 L90 86 H10 Z" /></clipPath>
        <Fade id="big-left" at={[34, 0, 66, 0]} stops={[[0, COLOR.akram], [0.5, MEET], [1, COLOR.amer]]} />
        <Fade id="big-right" at={[46, 0, 66, 0]} stops={[[0, MEET, 0], [0.3, MEET, 1], [1, COLOR.amer, 1]]} />
        <Fade id="big-bar" at={[18, 0, 82, 0]} stops={[[0, COLOR.ahmad, 0], [0.38, COLOR.ahmad, 1], [0.62, COLOR.ahmad, 1], [1, COLOR.ahmad, 0]]} />
      </defs>
      <g className="big-side" transform="translate(0 6)"><Shape /></g>
      <Shape />
    </svg>
  </span>
);
