import { useEffect, useState } from 'react';
import { ask } from './online';

let known = []; // آخر ترتيب وصلنا، بيبين لحد ما يوصل الجديد

// اللاعبين الثلاثة ونجومهم، وبيتحدثوا لحالهم طول ما الشاشة مفتوحة
export function usePlayers(player) {
  const [players, setPlayers] = useState(known);
  useEffect(() => {
    if (!player) return undefined;
    let open = true;
    const look = async () => {
      if (document.hidden) return;
      const answer = await ask();
      if (!open || answer.me !== player) return;
      known = answer.players;
      setPlayers(known);
    };
    look();
    const timer = setInterval(look, 6000);
    document.addEventListener('visibilitychange', look);
    return () => {
      open = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', look);
    };
  }, [player]);
  return player ? players : [];
}
