import { useId } from 'react';
import { artSrc } from '../data/levels';
import { PANE, PIECES } from './shards';
import './shards.css';

// الوحش أكبر من اللوح شوي، عشان كل قطعة يطلع فيها جزء منه
const ART = { x: -7, y: -4, width: PANE.width + 14, height: PANE.height + 8 };

const middle = (piece) => [0, 1].map((axis) => piece.reduce((sum, p) => sum + p[axis], 0) / piece.length);
const shrink = (piece, by) => {
  const [cx, cy] = middle(piece);
  return piece.map(([x, y]) => [cx + (x - cx) * by, cy + (y - cy) * by]);
};
const points = (piece) => piece.map((p) => p.map((n) => n.toFixed(1)).join()).join(' ');

// ضلع مشطوف: بضوي إذا مواجه الضو (فوق شمال)، وبعتم من الجهة الثانية
function Bevel({ outer, inner }) {
  const [cx, cy] = middle(outer);
  return outer.map((a, i) => {
    const j = (i + 1) % outer.length;
    const b = outer[j];
    const [mx, my] = [(a[0] + b[0]) / 2 - cx, (a[1] + b[1]) / 2 - cy];
    const light = (-mx * 0.55 - my * 0.85) / Math.hypot(mx, my);
    return <polygon key={i} points={points([a, b, inner[j], inner[i]])} fill={light > 0 ? '#fff' : '#06223d'} opacity={light > 0 ? 0.25 + light * 0.65 : 0.2 - light * 0.4} />;
  });
}

// قطعة ثلج وحدة، وجواتها الجزء تبعها من صورة الوحش
function Piece({ card, piece, clip, thick = 0 }) {
  const outer = shrink(piece, 0.965);
  const inner = shrink(piece, 0.8);
  return (
    <>
      <clipPath id={clip}><polygon points={points(outer)} /></clipPath>
      {Array.from({ length: thick }, (_, i) => <polygon key={i} points={points(outer)} transform={`translate(${(thick - i) * 0.55} ${(thick - i) * 0.7})`} fill={i ? '#2f8fc4' : '#0c3a5e'} />)}
      <g clipPath={`url(#${clip})`}>
        <rect width={PANE.width} height={PANE.height} fill={`url(#${clip}-ice)`} />
        <image href={artSrc(card)} {...ART} preserveAspectRatio="xMidYMid meet" />
        <path d="M-30 60 L60 -30 L74 -30 L-16 60 Z M20 140 L120 40 L126 40 L26 140 Z" fill="#fff" opacity=".22" />
      </g>
      <Bevel outer={outer} inner={inner} />
      <polygon points={points(outer)} fill="none" stroke="#e9fbff" strokeWidth=".7" strokeLinejoin="round" />
      <radialGradient id={`${clip}-ice`} gradientUnits="userSpaceOnUse" cx="50" cy="45" r="85"><stop stopColor="#5aaede" /><stop offset="1" stopColor="#0f3f69" /></radialGradient>
    </>
  );
}

// اللوح كامل: اللي معك مركّب، والباقي فراغات. fresh = القطعة اللي عم تركب هلأ
export function IcePane({ card, have, need, fresh = -1 }) {
  const id = useId();
  return (
    <svg className={`ice-pane${have >= need ? ' pane-full' : ''}`} viewBox={`-2 -2 ${PANE.width + 4} ${PANE.height + 4}`} role="img" aria-label={`${have} من ${need} قطع`}>
      <rect width={PANE.width} height={PANE.height} rx="5" fill="#0a2239" />
      <image className="pane-ghost" href={artSrc(card)} {...ART} preserveAspectRatio="xMidYMid meet" />
      {PIECES[need].map((piece, i) => (i < have
        ? <g key={i} className={i === fresh ? 'piece-in' : ''}><Piece card={card} piece={piece} clip={`${id}${i}`} /></g>
        : <polygon key={i} points={points(shrink(piece, 0.95))} fill="#2b6d9a" fillOpacity=".2" stroke="#5fa9d6" strokeWidth=".6" strokeDasharray="2.4 1.8" />))}
    </svg>
  );
}

// القطعة لحالها بإيدك، سميكة وبتلمع
export function LoosePiece({ card, index, need }) {
  const id = useId();
  const piece = PIECES[need][index];
  const [xs, ys] = [0, 1].map((axis) => piece.map((p) => p[axis]));
  const box = [Math.min(...xs) - 3, Math.min(...ys) - 3, Math.max(...xs) - Math.min(...xs) + 10, Math.max(...ys) - Math.min(...ys) + 11];
  return (
    <span className="loose-piece">
      <svg viewBox={box.join(' ')} aria-hidden="true"><Piece card={card} piece={piece} clip={id} thick={7} /></svg>
      {[0, 1, 2, 3].map((i) => <i key={i} />)}
    </span>
  );
}
