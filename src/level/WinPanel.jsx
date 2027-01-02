import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Gem, Heart, Icon } from '../shared/Icon';
import { ChestOpening } from '../boxes/ChestOpening';
import { Crate } from '../boxes/Crate';
import { chestsText } from '../album/album';
import { LEVELS } from '../data/levels';
import { sfx } from '../shared/sfx';

const BITS = ['#3fa45c', '#ffc531', '#6cc3e0', '#ff8fa3', '#fff'];

export const Confetti = () => (
  <div className="confetti" aria-hidden="true">
    {Array.from({ length: 30 }, (_, i) => (
      <i key={i} style={{ left: `${(i * 37) % 100}%`, background: BITS[i % BITS.length], animationDelay: `${(i % 11) * 0.17}s`, animationDuration: `${2 + (i % 5) * 0.35}s` }} />
    ))}
  </div>
);

const LAYERS = [-4, -3, -2, -1, 0, 1, 2, 3, 4]; // سماكة القلب
export const WinStars = ({ stars }) => (
  <div className="win-stars" role="img" aria-label={`${stars} من 3 قلوب`}>
    {[1, 2, 3].map((n) => <span key={n} className={n > stars ? 'heart-3d heart-gone' : 'heart-3d heart-pop'}><span>{LAYERS.map((z) => <i key={z} style={{ '--z': z }} />)}</span></span>)}
  </div>
);

// الصندوق اللي ربحه بنزل عالأرض جنب اللاعب، وبنفتح بكبسة
export function WinChest({ chests, owner, progress, onOpenChest }) {
  const [opening, setOpening] = useState(null);
  return (
    <>
      {chests.length > 0 && (
        <button className="win-chest" aria-label={`عندك ${chestsText(chests.length)}، افتح`} onClick={() => { sfx('button'); setOpening(chests[0]); }}>
          <b>افتحه!</b>
          <Crate kind={chests[0][0]} unit={4.2} />
          {chests.length > 1 && <span className="badge" dir="ltr">×{chests.length}</span>}
        </button>
      )}
      {opening && createPortal(<ChestOpening owner={owner} progress={progress} chest={opening} onOpened={onOpenChest} onClose={() => setOpening(null)} />, document.querySelector('.app'))}
    </>
  );
}

// الفوز بصير بنفس المكان: هاد بس اللي بحل محل الأجوبة
export function WinPanel({ number, result, go, onNext, onRetry }) {
  const [gems, setGems] = useState(0);
  const next = useRef(null);
  // بدون preventScroll الشاشة القصيرة بتنزل وبتنقص القلوب من فوق
  useEffect(() => next.current.focus({ preventScroll: true }), []);

  useEffect(() => {
    sfx('win');
    const timers = Array.from({ length: result.stars }, (_, i) => setTimeout(() => sfx('star', i), 350 + i * 300));
    if (result.gems) {
      const steps = 10;
      for (let i = 1; i <= steps; i++) timers.push(setTimeout(() => setGems(Math.round((result.gems * i) / steps)), 1250 + i * 45));
      timers.push(setTimeout(() => sfx('gem'), 1300));
    }
    return () => timers.forEach(clearTimeout);
  }, [result]);

  return (
    <div className="win" role="dialog" aria-label="نتيجة المرحلة">
      {(result.gems > 0 || result.streak > 1) && (
        <div className="win-got">
          {result.gems > 0 && <p><Gem size={30} /><span dir="ltr">+{gems}</span></p>}
          {result.streak > 1 && <p className="win-streak" aria-label={`${result.streak} مراحل ورا بعض بـ3 قلوب`}><Heart size={26} />{result.streak} ورا بعض</p>}
        </div>
      )}
      {result.helped && <p className="win-note">استعملت مساعدة، جرّب بكرا لـ3 قلوب</p>}
      <div className="win-go">
        <button ref={next} className="btn" onClick={() => (number < LEVELS.length ? onNext() : go('map'))}>{number < LEVELS.length ? 'المرحلة الجاية' : 'للخريطة'}</button>
        <button className="btn win-retry" onClick={() => { sfx('button'); onRetry(); }}><Icon name="retry" size={24} />إعادة</button>
      </div>
    </div>
  );
}
