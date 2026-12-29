import { useEffect, useState } from 'react';
import { Gem, Icon } from './Icon';
import { CARDS, CARD_EVERY, cardsAt } from './album';
import { LEVELS, WORLD_SIZE, artSrc, nameOf } from './levels';
import { sfx } from './sfx';

const PRAISE = ['نجحت!', 'ممتاز!', 'أسطورة!'];
const BITS = ['#6fdc4a', '#ffd23f', '#5cecf0', '#ff5d9e', '#b14dff'];

// الوحش أو الغرض اللي بيحتفل مع ستيف
function heroOf(level) {
  if (level.kind === 'pics') return level.options[0];
  if (level.kind === 'peek') return `m:${level.image.match(/m-(\w+)/)[1]}`;
  return (level.solvedArt ?? level.art)?.[0] ?? 'm:creeper';
}

export function WinSheet({ number, level, result, go }) {
  const [gems, setGems] = useState(0);
  const last = number === LEVELS.length;
  const hero = heroOf(level);
  const worldEnd = number % WORLD_SIZE === 0;
  const card = result.fresh && number % CARD_EVERY === 0 && cardsAt(number + 1) > cardsAt(number) ? CARDS[cardsAt(number)][0] : null;
  const answer = level.kind === 'pics' ? nameOf(level.options[0]) : level.answer ?? (level.kind === 'choice' || level.kind === 'peek' ? level.options[0] : null);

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
    <div className="win" role="dialog" aria-modal="true" aria-label="نتيجة المرحلة">
      <div className="win-rays" aria-hidden="true" />
      <div className="confetti" aria-hidden="true">
        {Array.from({ length: 34 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 37) % 100}%`, background: BITS[i % BITS.length], animationDelay: `${(i % 11) * 0.17}s`, animationDuration: `${2 + (i % 5) * 0.35}s` }} />
        ))}
      </div>

      <div className="win-wrap">
        <div className="win-card">
          <div className="win-stars" role="img" aria-label={`${result.stars} من 3 نجوم`}>
            {[1, 2, 3].map((n) => <img key={n} src="/game/star.webp" alt="" className={n > result.stars ? 'star-off' : 'star-pop'} />)}
          </div>
          <img className="win-art" src="/game/win.webp" alt="" />
          <h2>{PRAISE[result.stars - 1]}</h2>

          <img className={`win-hero win-hero-${hero[0]}`} src={artSrc(hero)} alt="" />
          <div className="win-info">
            <small>{answer ? 'الجواب الصحيح:' : worldEnd ? 'مبروك!' : 'خلّصت'}</small>
            <b className="win-answer">{answer ?? (worldEnd ? 'ختمت العالم!' : `المرحلة ${number}`)}</b>
            <span className={`win-gems${result.gems ? '' : ' win-gems-none'}`}>
              {result.gems ? <><Gem size={34} /><span dir="ltr">+{gems}</span></> : 'أخدتهم قبل'}
            </span>
          </div>

          <div className="win-actions">
            {!last && (
              <button className="neon neon-green" autoFocus onClick={() => go(`level-${number + 1}`)}><Icon name="play" size={28} /><span>المرحلة {number + 1}</span></button>
            )}
            <button className="neon neon-blue" onClick={() => go('map')}><Icon name="order" size={26} /><span>المراحل</span></button>
          </div>
        </div>
        {result.streak > 1 && <p className="win-streak">🔥 {result.streak} مراحل ورا بعض بـ3 نجوم!</p>}
        {card && (
          <button className="win-card-new" onClick={() => go('album')}>
            <img src={artSrc(card)} alt="" /><span>كرت جديد بألبومك: <b>{nameOf(card)}</b></span>
          </button>
        )}
        {level.why && <p className="win-why">{level.why}</p>}
      </div>
    </div>
  );
}
