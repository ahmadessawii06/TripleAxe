import { useLayoutEffect, useRef } from 'react';
import { CHESTS } from '../album/album';
import './crate.css';

const SHAPE = { n: { w: 14, lid: 5, base: 10 }, g: { w: 16, lid: 12, base: 8 }, e: { w: 14, lid: 5, base: 10 } };
const SIDES = ['front', 'back', 'left', 'right'];

// صندوق 3D من نسيج ماينكرافت بلف حوالين حاله: n خشب، g شولكر، e إندر
export function Crate({ kind, unit = 5, className = '', children }) {
  const { w, lid, base } = SHAPE[kind];
  const open = className.includes('crate-open');
  const turn = useRef(null);

  // لما ينفتح: بكمّل لفّته بسرعة من مكانه لحد ما يصير وجهه إلنا
  useLayoutEffect(() => {
    const [spin] = open ? turn.current.getAnimations() : [];
    if (!spin) return;
    const angle = (36 + 360 * (spin.effect.getComputedTiming().progress ?? 0)) % 360;
    spin.cancel();
    turn.current.animate([{ transform: `rotateX(-27deg) rotateY(${angle}deg)` }, { transform: 'rotateX(-27deg) rotateY(360deg)' }], { duration: 450, easing: 'cubic-bezier(.2, .8, .3, 1)' });
  }, [open]);

  return (
    <span className={`crate crate-${kind} ${className}`} style={{ '--w': w, '--lid': lid, '--base': base, '--u': `${unit}px`, '--skin': `url(/images/boxes/${CHESTS[kind].file}.png)` }} aria-hidden="true">
      <span ref={turn} className="crate-turn">
        {SIDES.map((side) => <i key={side} className={`base ${side}`} />)}
        <i className="floor" />
        <i className="glow" />
        <span className="crate-lid">
          {SIDES.map((side) => <i key={side} className={`lid ${side}`} />)}
          <i className="roof" />
          <i className="under" />
          {kind !== 'g' && <i className="latch" />}
        </span>
        {children}
      </span>
    </span>
  );
}
