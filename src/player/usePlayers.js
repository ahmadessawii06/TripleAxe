import { useEffect, useRef, useState } from 'react';
import { ask } from './online';

let known = { players: [], dragon: null }; // آخر ترتيب وصلنا، بيبين لحد ما يوصل الجديد

const NOBODY = { players: [], dragon: null };

// اللاعبين الثلاثة وقلوبهم، ومع مين التنين، وبيتحدثوا لحالهم طول ما الشاشة مفتوحة
export function usePlayers(player) {
  const [seen, setSeen] = useState(known);
  const again = useRef(() => {}); // بدنا آخر الأخبار هسا
  useEffect(() => {
    if (!player) return undefined;
    let open = true;
    const look = async () => {
      if (document.hidden) return;
      const answer = await ask();
      if (!open || answer.me !== player) return;
      known = { players: answer.players, dragon: answer.dragon };
      setSeen(known);
    };
    again.current = look;
    look();
    const timer = setInterval(look, 6000);
    document.addEventListener('visibilitychange', look);
    return () => {
      open = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', look);
    };
  }, [player]);
  const [look] = useState(() => () => again.current());
  return { ...(player ? seen : NOBODY), look };
}
