import { useState } from 'react';
import { Dock, Gems } from '../shared/Bars';
import { DailyTile } from '../daily/DailyTile';
import { DragonNews } from './DragonNews';
import { HomeArt } from './HomeArt';
import { HomeHero } from './HomeHero';
import { HomeSky } from './HomeSky';
import { NextChest } from './NextChest';
import { Heart, Icon } from '../shared/Icon';
import { starsText, waitingChests } from '../album/album';
import { starsOf } from '../player/online';
import { seenDragon } from '../player/progress';
import { usePlayers } from '../player/usePlayers';
import { useNight } from './useNight';
import './maker.css';

export function HomePage({ dev, preview, player, epoch, progress, onOpenChest, gift, onGift, go, onSettings, onMaker }) {
  const night = useNight(preview?.night);
  const { players, dragon } = usePlayers(player);
  const [coo, setCoo] = useState(null); // الحمامة هدلت: من أي شفرة
  const [seen, setSeen] = useState(() => seenDragon(player));
  const news = Boolean(player && dragon && dragon.at !== seen); // خبر التنين أول، وبعده أحمد بسلّم
  const hearts = starsOf(progress.stars);
  return (
    <main className={`home${night ? ' home-night' : ''}`}>
      <HomeArt night={night} />
      <HomeSky show={preview} night={night} onCoo={(side) => setCoo({ side })} />
      <header className="home-top">
        <div>
          <button className="icon-btn" onClick={onSettings} aria-label="الإعدادات"><Icon name="settings" size={22} /></button>
          <button className="icon-btn home-maker" onClick={onMaker} aria-label="عن المطوّر"><i className="face" style={{ '--skin': 'url(/images/hero/ahmad.png)' }} /></button>
        </div>
        <button className="gems" onClick={() => go('rank')} aria-label={`معك ${starsText(hearts)}، افتح الترتيب`}><Heart /><b>{hearts}</b></button>
        <div>
          {gift && <button className="icon-btn home-gift" onClick={onGift} aria-label="افتح هدية اليوم"><Icon name="gift" size={22} /></button>}
          <Gems count={progress.gems} />
        </div>
      </header>
      <h1>الفأس الثلاثي</h1>
      <Dock label={progress.level === 1 ? 'ابدأ' : 'العب'} onPlay={() => go('map')} go={go} chests={waitingChests(progress).length} />
      <div className="home-tiles">
        <DailyTile me={players.find(({ id }) => id === player)} go={go} />
        <NextChest dev={dev} player={player} epoch={epoch} progress={progress} onOpenChest={onOpenChest} go={go} />
      </div>
      {!news && <HomeHero coo={coo} player={player} progress={progress} players={players} dragon={dragon} gift={gift} />}
      {news && <DragonNews player={player} dragon={dragon} players={players} stars={hearts} onSeen={() => setSeen(dragon.at)} />}
    </main>
  );
}
