import { Suspense, lazy, useEffect, useEffectEvent, useLayoutEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { HomePage } from '../home/HomePage';
import { DailyPage } from '../daily/DailyPage';
import { reportLate } from '../daily/report';
import { MapPage } from '../map/MapPage';
import { AlbumPage } from '../album/AlbumPage';
import { BoxMobsPage, BoxesPage } from '../boxes/BoxesPage';
import { SECRET_GEMS, gemsOf, ownerKey } from '../album/album';
import { LevelPage } from '../level/LevelPage';
import { RankPage } from '../player/RankPage';
import { MakerSheet } from '../home/MakerSheet';
import { SettingsSheet } from '../player/SettingsSheet';
import { TourPage } from '../tour/TourPage';
import { LEVELS } from '../data/levels';
import { canUseDev, dayOf, freshProgress, loadDevMode, needsTour, saveDevMode, sawTour, wantsMotion, withHelp } from '../player/progress';
import { useAccount } from '../player/useAccount';
import { replay } from '../boot/replay';
import { playSound, setSoundEnabled, sfx, stopClip } from '../shared/sfx';

const LabPage = lazy(() => import('../admin/LabPage')); // لأحمد بس، فما بتتحمّل عند الباقي

const AdminPage = lazy(() => import('../admin/AdminPage'));
const PlayersPage = lazy(() => import('../admin/PlayersPage'));

const readRoute = () => window.location.hash.slice(1) || 'home';

export function GameApp({ player, onSignedOut, onSwitch }) {
  const { progress, epoch, setProgress, reset, send, take, offline } = useAccount(player, onSignedOut);
  const [dev, setDev] = useState(() => canUseDev(player) && loadDevMode()); // كل المراحل مفتوحة، وولا إشي بنحفظ بالتقدم
  const [route, setRoute] = useState(readRoute);
  const [hub, setHub] = useState('home'); // لوين بنرجع من الألبوم والترتيب
  const [hop, setHop] = useState(null); // المرحلة اللي اللاعب بنط منها
  const [round, setRound] = useState(0); // كل إعادة للمرحلة بتبدأ من الأول
  const [fresh, setFresh] = useState(() => needsTour(player, progress)); // أول مرة باللعبة: أحمد بشرح أول
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [makerOpen, setMakerOpen] = useState(false); // عن المطوّر
  const [preview, setPreview] = useState(null); // ميزة أحمد بده يشوفها هسا { id, n }

  // الشاشة محفوظة بالرابط، فزر الرجوع بالتلفون بشتغل زي التطبيق
  useEffect(() => {
    const onChange = () => {
      stopClip();
      setRoute(readRoute());
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  // جولة من التحدي ما وصلت السيرفر المرة الماضية
  const late = useEffectEvent((state) => state && take(state));
  useEffect(() => { reportLate(player).then((state) => late(state)); }, [player]);

  useEffect(() => setSoundEnabled(progress.sound), [progress.sound]);

  // قبل ما أحمد يظهر، عشان يعرف يتحرك أو يضل واقف
  const motion = wantsMotion(progress);
  useLayoutEffect(() => {
    document.documentElement.dataset.motion = motion ? 'full' : 'less';
  }, [motion]);

  // الانتقال: المرحلة بتنفتح من حجرها على الخريطة، والباقي بيدوب ببعضه
  const show = (to) => {
    const change = () => {
      stopClip();
      window.location.hash = to;
      flushSync(() => setRoute(to));
    };
    document.documentElement.dataset.move = to.startsWith('level') ? 'enter' : 'fade';
    // كبسات ورا بعض بتلغي الانتقال اللي قبل، وهاد عادي
    if (document.startViewTransition) document.startViewTransition(change).ready.catch(() => {});
    else change();
  };
  const go = (to) => {
    sfx('button');
    setHop(null);
    setPreview(null);
    if (route === 'home' || route === 'map') setHub(route);
    show(to);
  };

  const update = (changes) => {
    if ('sound' in changes) setSoundEnabled(changes.sound);
    setProgress((p) => ({ ...p, ...changes }));
  };

  const buzz = (pattern) => progress.vibrate && navigator.vibrate?.(pattern);

  const spend = (cost) => {
    if (dev) return true;
    if (progress.gems < cost) return false;
    setProgress((p) => withHelp({ ...p, gems: p.gems - cost }, level));
    return true;
  };

  const rewardFor = (level, stars) => {
    const before = progress.stars[level] ?? 0;
    return ((before ? 0 : 10) + Math.max(0, stars - before) * 5) * (LEVELS[level - 1].hard ? 2 : 1);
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

  const openChest = (id) => setProgress((p) => (p.opened.includes(id) ? p : { ...p, opened: [...p.opened, id], gems: p.gems + gemsOf(ownerKey(player, epoch), p, id) }));

  const findSecret = (id) => setProgress((p) => (p.opened.includes(id) ? p : { ...p, opened: [...p.opened, id], gems: p.gems + SECRET_GEMS }));

  // هدية يومية: ما في عقاب إذا نسيها يوم
  const today = dayOf(new Date());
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

  const look = ({ id, sea, night, mute, replay: from, route: to }) => {
    if (from) return replay(from);
    if (mute) update({ sound: false });
    setSettingsOpen(false);
    go(to);
    setMakerOpen(id === 'maker');
    if (id === 'crown') {
      sfx('win');
      playSound('world/totem-use', { vol: 0.7 });
    }
    return setPreview({ id, sea, night, n: Date.now() });
  };

  const wanted = Number(route.match(/^level-(\d+)$/)?.[1]);
  const level = wanted >= 1 && wanted <= (dev ? LEVELS.length : Math.min(progress.level, LEVELS.length)) ? wanted : null;

  const touring = route === 'tour' || (fresh && route === 'home');
  const endTour = (to) => {
    sfx('button');
    sawTour(player);
    setFresh(false);
    show(to);
  };

  let page;
  if (touring) {
    page = <TourPage player={player} onSkip={() => endTour('home')} onDone={() => endTour('map')} />;
  } else if (level) {
    page = (
      <LevelPage
        key={`${level}-${round}`}
        player={player}
        epoch={epoch}
        onOpenChest={openChest}
        progress={progress}
        number={level}
        dev={dev}
        gems={progress.gems}
        spend={spend}
        buzz={buzz}
        sound={progress.sound}
        onSound={() => update({ sound: true })}
        go={go}
        onNext={() => {
          setHop(level);
          show('map');
        }}
        onRetry={() => setRound((n) => n + 1)}
        onComplete={(stars) => completeLevel(level, stars)}
      />
    );
  } else if (route === 'map' || wanted) {
    page = <MapPage player={player} progress={progress} dev={dev} hop={hop} go={go} onSecret={findSecret} onArrive={(n) => { setHop(null); show(`level-${n}`); }} />;
  } else if (route === 'album') {
    page = <AlbumPage player={player} epoch={epoch} progress={progress} dev={dev} onOpenChest={openChest} onShow={(id) => update({ show: id })} onLevel={(n) => go(`level-${n}`)} onBoxes={() => go('boxes')} onBack={() => go(hub)} />;
  } else if (route === 'boxes') {
    page = <BoxesPage gems={progress.gems} go={go} onBack={() => go('album')} />;
  } else if (/^boxes-[nge]$/.test(route)) {
    page = <BoxMobsPage kind={route.at(-1)} player={player} epoch={epoch} progress={progress} onBack={() => go('boxes')} />;
  } else if (route === 'lab' && dev) {
    page = <Suspense fallback={null}><LabPage progress={progress} onSound={() => update({ sound: true })} onBack={() => go('home')} /></Suspense>;
  } else if (route === 'admin' && canUseDev(player)) {
    page = <Suspense fallback={null}><AdminPage progress={progress} onSound={() => update({ sound: true })} onBack={() => go('home')} /></Suspense>;
  } else if (route === 'players' && canUseDev(player)) {
    page = <Suspense fallback={null}><PlayersPage player={player} gems={progress.gems} onBack={() => go('home')} /></Suspense>;
  } else if (route === 'daily') {
    page = <DailyPage won={preview?.id === 'crown'} player={player} progress={progress} dev={dev} onState={take} go={go} onBack={() => go('home')} />;
  } else if (route === 'rank') {
    page = <RankPage player={player} epoch={epoch} progress={progress} offline={offline} onBack={() => go(hub)} />;
  } else {
    page = <HomePage dev={dev} preview={preview} player={player} epoch={epoch} onOpenChest={openChest} progress={progress} gift={progress.gift !== today} onGift={openGift} go={go} onSettings={openSettings} onMaker={() => { sfx('button'); setMakerOpen(true); }} />;
  }

  return (
    <div className="app">
      {page}
      {gotGift > 0 && route === 'home' && <div key={gotGift} className="toast toast-gift" role="status">+30 زمردة هدية اليوم</div>}
      {makerOpen && route === 'home' && <MakerSheet onClose={() => { sfx('button'); setMakerOpen(false); }} />}
      {settingsOpen && (
        <SettingsSheet
          player={player}
          offline={offline}
          onSwitch={async () => {
            await send();
            onSwitch();
          }}
          progress={progress}
          onChange={update}
          dev={dev}
          onDev={() => {
            if (!canUseDev(player)) return;
            saveDevMode(!dev);
            setDev(!dev);
          }}
          onTour={() => {
            setSettingsOpen(false);
            go('tour');
          }}
          onLab={() => {
            setSettingsOpen(false);
            go('lab');
          }}
          onAdmin={() => {
            setSettingsOpen(false);
            go('admin');
          }}
          onPlayers={() => {
            setSettingsOpen(false);
            go('players');
          }}
          onPreview={look}
          onReset={() => (player ? reset() : setProgress((p) => freshProgress(p)))}
          onClose={() => {
            sfx('button');
            setSettingsOpen(false);
          }}
        />
      )}
    </div>
  );
}
