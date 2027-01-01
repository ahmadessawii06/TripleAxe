import { useState } from 'react';
import { Dock, Gems } from './Bars';
import { DragonNews } from './DragonNews';
import { HomeHero } from './HomeHero';
import { Icon } from './Icon';
import { waitingChests } from './album';
import { starsOf } from './online';
import { seenDragon } from './progress';
import { usePlayers } from './usePlayers';

export function HomePage({ player, progress, gift, onGift, go, onSettings }) {
  const { players, dragon } = usePlayers(player);
  const [seen, setSeen] = useState(() => seenDragon(player));
  const news = Boolean(player && dragon && dragon.at !== seen); // خبر التنين أول، وبعده أحمد بسلّم
  return (
    <main className="home">
      <picture>
        <source media="(max-height: 760px)" srcSet="/game/home-short.webp" />
        <img className="home-art" src="/game/home.webp" alt="" draggable="false" />
      </picture>
      <header className="home-top">
        <button className="icon-btn" onClick={onSettings} aria-label="الإعدادات"><Icon name="settings" size={22} /></button>
        <div>
          {gift && <button className="icon-btn home-gift" onClick={onGift} aria-label="افتح هدية اليوم"><Icon name="gift" size={22} /></button>}
          <Gems count={progress.gems} />
        </div>
      </header>
      <h1>الفأس الثلاثي</h1>
      <Dock label={progress.level === 1 ? 'ابدأ' : 'العب'} onPlay={() => go('map')} go={go} chests={waitingChests(progress).length} />
      {!news && <HomeHero player={player} progress={progress} players={players} dragon={dragon} gift={gift} />}
      {news && <DragonNews player={player} dragon={dragon} players={players} stars={starsOf(progress.stars)} onSeen={() => setSeen(dragon.at)} />}
    </main>
  );
}
