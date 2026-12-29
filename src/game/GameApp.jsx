import { useEffect, useState } from 'react';
import { HomePage } from './HomePage';
import { MapPage } from './MapPage';
import { AlbumPage } from './AlbumPage';
import { LevelPage } from './LevelPage';
import { RankPage } from './RankPage';
import { SettingsSheet } from './SettingsSheet';
import { LEVELS } from './levels';
import { freshProgress, loadDevMode, loadProgress, saveDevMode, saveProgress } from './progress';
import { setSoundEnabled, sfx, stopClip } from './sfx';

const readRoute = () => window.location.hash.slice(1) || 'home';

export default function GameApp() {
  const [progress, setProgress] = useState(() => {
    const saved = loadProgress();
    setSoundEnabled(saved.sound);
    return saved;
  });
  const [dev, setDev] = useState(loadDevMode); // كل المراحل مفتوحة، وولا إشي بنحفظ بالتقدم
  const [route, setRoute] = useState(readRoute);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // الشاشة محفوظة بالرابط، فزر الرجوع بالتلفون بشتغل زي التطبيق
  useEffect(() => {
    const onChange = () => {
      stopClip();
      setRoute(readRoute());
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  useEffect(() => saveProgress(progress), [progress]);

  const go = (to) => {
    sfx('button');
    window.location.hash = to;
  };

  const update = (changes) => {
    if ('sound' in changes) setSoundEnabled(changes.sound);
    setProgress((p) => ({ ...p, ...changes }));
  };

  const buzz = (pattern) => progress.vibrate && navigator.vibrate?.(pattern);

  const spend = (cost) => {
    if (dev) return true;
    if (progress.gems < cost) return false;
    setProgress((p) => ({ ...p, gems: p.gems - cost }));
    return true;
  };

  const rewardFor = (level, stars) => {
    const before = progress.stars[level] ?? 0;
    return (before ? 0 : 10) + Math.max(0, stars - before) * 5;
  };

  const completeLevel = (level, stars) => {
    const gems = rewardFor(level, stars);
    if (dev) return gems;
    setProgress((p) => ({
      ...p,
      gems: p.gems + gems,
      stars: { ...p.stars, [level]: Math.max(stars, p.stars[level] ?? 0) },
      level: Math.max(p.level, level + 1),
    }));
    return gems;
  };

  // هدية يومية: ما في عقاب إذا نسيها يوم
  const today = new Date().toDateString();
  const [gotGift, setGotGift] = useState(0);
  const openGift = () => {
    if (progress.gift === today) return sfx('locked');
    sfx('win');
    setGotGift(Date.now());
    setProgress((p) => ({ ...p, gift: today, gems: p.gems + 30 }));
  };

  const openSettings = () => {
    sfx('button');
    setSettingsOpen(true);
  };

  const wanted = Number(route.match(/^level-(\d+)$/)?.[1]);
  const level = wanted >= 1 && wanted <= (dev ? LEVELS.length : Math.min(progress.level, LEVELS.length)) ? wanted : null;

  let page;
  if (level) {
    page = (
      <LevelPage
        key={level}
        progress={progress}
        number={level}
        dev={dev}
        gems={progress.gems}
        spend={spend}
        buzz={buzz}
        go={go}
        onComplete={(stars) => completeLevel(level, stars)}
      />
    );
  } else if (route === 'map' || wanted) {
    page = <MapPage progress={progress} dev={dev} go={go} onSettings={openSettings} />;
  } else if (route === 'album') {
    page = <AlbumPage progress={progress} dev={dev} go={go} onSettings={openSettings} />;
  } else if (route === 'rank') {
    page = <RankPage progress={progress} go={go} />;
  } else {
    page = <HomePage progress={progress} gift={progress.gift !== today} onGift={openGift} go={go} onSettings={openSettings} />;
  }

  return (
    <div className="app">
      {page}
      {gotGift > 0 && route === 'home' && <div key={gotGift} className="toast toast-gift" role="status">+30 زمردة هدية اليوم 🎁</div>}
      {settingsOpen && (
        <SettingsSheet
          progress={progress}
          onChange={update}
          dev={dev}
          onDev={() => {
            saveDevMode(!dev);
            setDev(!dev);
          }}
          onReset={() => setProgress((p) => freshProgress(p))}
          onClose={() => {
            sfx('button');
            setSettingsOpen(false);
          }}
        />
      )}
    </div>
  );
}
