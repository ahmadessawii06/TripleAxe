import { useEffect, useRef } from 'react';
import { Heart, Icon } from '../shared/Icon';
import { sfx } from '../shared/sfx';
import './hearts.css';

export const HEARTS = 3;

// قلوب المرحلة وقت اللعب، تحت العنوان. اللي بروح بكبر وبينطفي
export const LevelHearts = ({ left }) => (
  <div className="level-hearts" role="img" aria-label={`ضايل ${left} من ${HEARTS} قلوب`}>
    {Array.from({ length: HEARTS }, (_, i) => <i key={i} className={i < left ? '' : 'heart-lost'}><Heart off size={19} /><Heart size={19} /></i>)}
  </div>
);

// خلصوا القلوب: بمحل الأجوبة، زي شاشة الفوز
export function LosePanel({ go, onRetry }) {
  const again = useRef(null);
  // بدون preventScroll الشاشة القصيرة بتنزل وبتنقص القلوب من فوق
  useEffect(() => again.current.focus({ preventScroll: true }), []);
  return (
    <div className="win lose" role="dialog" aria-label="خلصوا قلوبك!">
      <div className="win-go">
        <button ref={again} className="btn" onClick={() => { sfx('button'); onRetry(); }}><Icon name="retry" size={24} /><span>جرّب كمان مرة</span></button>
        <button className="btn win-retry" onClick={() => go('map')}>للخريطة</button>
      </div>
    </div>
  );
}
