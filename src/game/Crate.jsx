import './crate.css';

const SHAPE = { n: { w: 14, lid: 5, base: 10 }, g: { w: 16, lid: 12, base: 8 }, e: { w: 14, lid: 5, base: 10 } };
const SIDES = ['front', 'back', 'left', 'right'];

// صندوق 3D من نسيج ماينكرافت: n خشب، g شولكر، e إندر
export function Crate({ kind, unit = 5, className = '' }) {
  const { w, lid, base } = SHAPE[kind];
  return (
    <span className={`crate crate-${kind} ${className}`} style={{ '--w': w, '--lid': lid, '--base': base, '--u': `${unit}px`, '--skin': `url(/art/crate-${kind}.png)` }} aria-hidden="true">
      <span className="crate-turn">
        {SIDES.map((side) => <i key={side} className={`base ${side}`} />)}
        <i className="floor" />
        <i className="glow" />
        <span className="crate-lid">
          {SIDES.map((side) => <i key={side} className={`lid ${side}`} />)}
          <i className="roof" />
          <i className="under" />
          {kind !== 'g' && <i className="latch" />}
        </span>
      </span>
    </span>
  );
}
