import { useEffect, useState } from 'react';
import { isNight } from '../shared/daylight';

// بتتبدل لحالها واللعبة مفتوحة. forced: أحمد بده يشوف الليل أو النهار هسا
export function useNight(forced) {
  const [night, setNight] = useState(() => isNight());
  useEffect(() => {
    const look = () => setNight(isNight());
    const clock = setInterval(look, 60000);
    document.addEventListener('visibilitychange', look);
    return () => {
      clearInterval(clock);
      document.removeEventListener('visibilitychange', look);
    };
  }, []);
  return forced ?? night;
}
