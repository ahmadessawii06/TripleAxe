import { useEffect, useRef, useState } from 'react';
import { createSea } from './seaEngine';
import { homePicture } from '../home/homePicture';
import { playSound, voiceOf } from '../shared/sfx';
import './sea.css';

const SHORT = '(max-height: 760px)';
const NAMES = { dolphin: 'الدولفين', axolotl: 'الأكسولوتل' };

// show: أحمد بده يشوف واحد فيهم هسا
export function Sea({ show, night }) {
  const box = useRef(null);
  const [up, setUp] = useState(null); // مين بالهوا
  const [short, setShort] = useState(() => window.matchMedia(SHORT).matches);

  useEffect(() => {
    const media = window.matchMedia(SHORT);
    const change = () => setShort(media.matches);
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);

  useEffect(() => {
    const canvas = document.createElement('canvas');
    let timer;
    box.current.append(canvas);
    const sea = createSea(canvas, short ? 'axe-short' : 'axe', {
      src: homePicture(short, night),
      night,
      show,
      onReady: () => canvas.classList.add('sea-ready'),
      onLeap: (who, long) => {
        setUp(who);
        clearTimeout(timer);
        timer = setTimeout(() => setUp(null), long * 1000);
      },
    });
    return () => {
      clearTimeout(timer);
      sea.stop();
      canvas.remove();
    };
  }, [short, night, show]);

  return (
    <>
      <div ref={box} className="home-sky home-sea" aria-hidden="true" />
      {up && <button className="sea-catch" tabIndex={-1} aria-label={NAMES[up]} onClick={() => playSound(voiceOf(`m:${up}`))} />}
    </>
  );
}
