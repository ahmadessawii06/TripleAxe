import './burst.css';

// جزيئات التوتيم: أخضر وأصفر، بتنفجر من الفأس وبتوقع
const COLORS = ['#3ddc55', '#8cf05a', '#ffe14d', '#fff3a0', '#1fae4b'];
const BITS = Array.from({ length: 54 }, (_, i) => {
  const turn = i * 2.4;
  const far = 70 + ((i * 53) % 150);
  return {
    '--x': `${Math.round(Math.cos(turn) * far)}px`,
    '--y': `${Math.round(Math.sin(turn) * far * 1.15 - 60)}px`,
    '--s': `${6 + ((i * 7) % 9)}px`,
    '--t': `${(1 + ((i * 13) % 7) / 10).toFixed(1)}s`,
    '--c': COLORS[i % COLORS.length],
  };
});

export const Burst = () => (
  <span className="burst" aria-hidden="true">
    <i className="burst-glow" />
    {BITS.map((style, i) => <b key={i} style={style} />)}
  </span>
);
