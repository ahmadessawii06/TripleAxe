import { useState } from 'react';
import { GameApp } from './GameApp';
import { WhoPage } from '../player/WhoPage';
import { ask } from '../player/online';
import { GUEST, loadAccount, savePlayer, savedPlayer } from '../player/progress';

const remembered = () => {
  const id = savedPlayer();
  return id && loadAccount(id) ? id : null;
};

// مين عم يلعب: لاعب داخل بحسابه، أو ضيف (player = null جوا اللعبة)، أو شاشة «مين إنت؟»
export default function Root() {
  const [who, setWho] = useState(remembered);

  const enter = (id) => {
    savePlayer(id);
    window.location.hash = 'home';
    setWho(id);
  };
  const leave = () => {
    savePlayer(null);
    setWho(null);
  };

  if (!who) return <WhoPage onEnter={enter} onGuest={() => enter(GUEST)} />;
  return (
    <GameApp
      key={who}
      player={who === GUEST ? null : who}
      onSignedOut={leave}
      onSwitch={() => {
        if (who !== GUEST) ask({ do: 'logout', player: who });
        leave();
      }}
    />
  );
}
