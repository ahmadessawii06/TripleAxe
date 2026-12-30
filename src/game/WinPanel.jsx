import { useEffect, useState } from 'react';
import { Gem, Icon } from './Icon';
import { CARDS, CARD_EVERY, cardsAt } from './album';
import { LEVELS, artSrc, nameOf } from './levels';
import { sfx } from './sfx';

const BITS = ['#3fa45c', '#ffc531', '#6cc3e0', '#ff8fa3', '#fff'];

export const Confetti = () => (
  <div className="confetti" aria-hidden="true">
    {Array.from({ length: 30 }, (_, i) => (
      <i key={i} style={{ left: `${(i * 37) % 100}%`, background: BITS[i % BITS.length], animationDelay: `${(i % 11) * 0.17}s`, animationDuration: `${2 + (i % 5) * 0.35}s` }} />
    ))}
  </div>
);

export const WinStars = ({ stars }) => (
  <div className="win-stars" role="img" aria-label={`${stars} من 3 نجوم`}>
    {[1, 2, 3].map((n) => <Icon key={n} name="star" className={n > stars ? 'star-off' : 'star-pop'} />)}
  </div>
);

// الفوز بصير بنفس المكان: هاد بس اللي بحل محل الأجوبة
export function WinPanel({ number, result, go, onNext }) {
  const [gems, setGems] = useState(0);
  const card = result.fresh && number % CARD_EVERY === 0 && cardsAt(number + 1) > cardsAt(number) ? CARDS[cardsAt(number)][0] : null;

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
      {result.gems > 0 && <p className="win-gems"><Gem size={30} /><span dir="ltr">+{gems}</span></p>}
      {result.streak > 1 && <p className="win-note"><Icon name="star" size={20} />{result.streak} مراحل ورا بعض بـ3 نجوم!</p>}
      {card && (
        <button className="win-note" onClick={() => go('album')}>
          <img src={artSrc(card)} alt="" /><span>كرت جديد بألبومك: {nameOf(card)}</span>
        </button>
      )}
      <button className="btn" autoFocus onClick={() => (number < LEVELS.length ? onNext() : go('map'))}>{number < LEVELS.length ? 'كمّل' : 'للخريطة'}</button>
    </div>
  );
}
