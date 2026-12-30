import { useEffect, useRef } from 'react';
import { createHero } from './heroEngine';
import { HEROES, nameOfHero } from './heroes';
import { sfx } from './sfx';

// الشخصية الحية (أحمد إذا ما حددنا). loop: حالته الدايمة (idle / happy / walk). play: حركة أو أكثر ورا بعض، وبتنعاد كل ما يتغير cue
// onArrive: بتنده لما يوصل مكانه بعد حركة دخول (اسمها بخلص بـ-in)
// onCarry / onRelease: وين إيده وهو ماسك أغراض السؤال، ومتى رماها
// yaw: لوين مطلّع. لو كبست عليه بيرد عليك بحركة
export function Hero({ id = 'ahmad', loop = 'idle', play, cue, yaw = -0.45, className = '', tappable = true, onArrive, onCarry, onRelease }) {
  const box = useRef(null);
  const hero = useRef(null);
  const calls = useRef({});
  useEffect(() => {
    calls.current = { onArrive, onCarry, onRelease };
  });

  // الـcanvas بننشئه هون عشان كل لاعب يبدأ بواحد نظيف
  useEffect(() => {
    const canvas = document.createElement('canvas');
    const shadow = document.createElement('i');
    box.current.append(shadow, canvas);
    const still = document.documentElement.dataset.motion === 'less';
    hero.current = createHero(canvas, { src: `/game/skin-${id}.png`, still, shadow, onArrive: () => calls.current.onArrive?.(true), onCarry: (...at) => calls.current.onCarry?.(...at), onRelease: (kind) => calls.current.onRelease?.(kind), onSound: sfx, ...HEROES.find((h) => h.id === id).skin });
    if (!hero.current) (calls.current.onRelease ?? calls.current.onArrive)?.('none');
    return () => {
      hero.current?.stop();
      hero.current = null;
      canvas.remove();
      shadow.remove();
    };
  }, [id]);

  useEffect(() => hero.current?.turn(yaw), [id, yaw]);
  useEffect(() => hero.current?.setLoop(loop), [id, loop]);
  useEffect(() => {
    if (play) hero.current?.play(...play.split(' '));
  }, [id, play, cue]);

  const tap = () => {
    sfx('letter', 4);
    hero.current?.poke();
  };
  return tappable
    ? <button ref={box} type="button" className={`hero ${className}`} aria-label={nameOfHero(id)} onClick={tap} />
    : <span ref={box} className={`hero ${className}`} aria-hidden="true" />;
}
