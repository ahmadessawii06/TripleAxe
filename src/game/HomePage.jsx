import { Icon } from './Icon';
import { LEVELS } from './levels';

export function HomePage({ progress, gift, onGift, go, onSettings }) {
  const finished = progress.level > LEVELS.length;
  const label = finished ? 'المراحل' : progress.level === 1 ? 'ابدأ اللعب' : `المرحلة ${progress.level}`;

  return (
    <main className="home">
      <div className="home-stage">
        <img className="home-art" src="/game/home.webp" alt="" />
        <h1 className="sr-only">منجم الكلمات، لعبة الفأس الثلاثي</h1>
        <button className="neon neon-green home-play" onClick={() => go(finished ? 'map' : `level-${progress.level}`)}>
          <Icon name="play" size={44} />
          <span>{label}</span>
        </button>
        <button className={`home-gift${gift ? ' home-gift-ready' : ''}`} onClick={onGift} aria-label={gift ? 'افتح هدية اليوم' : 'هدية اليوم انفتحت'}>
          <img src="/art/b-chest.webp" alt="" />
          <span>{gift ? 'هديتك!' : 'بكرا هدية'}</span>
        </button>
        <button className="neon neon-blue home-settings" onClick={onSettings}>
          <Icon name="gear" size={38} />
          <span>الإعدادات</span>
        </button>
        <button className="neon neon-purple home-rank" onClick={() => go('rank')}>
          <img src="/game/trophy.webp" alt="" width="42" height="42" />
          <span>التصنيفات</span>
        </button>
      </div>
    </main>
  );
}
