import { useEffect, useRef } from 'react';
import { createHero } from './heroEngine';
import { HEROES, nameOfHero } from './heroes';
import { playSound, sfx } from '../shared/sfx';

// الشخصية الحية (أحمد إذا ما حددنا). loop: حالته الدايمة (idle / happy / walk). play: حركة أو أكثر ورا بعض، وبتنعاد كل ما يتغير cue
// onArrive: بتنده لما يوصل مكانه بعد حركة دخول (اسمها بخلص بـ-in)
// onCarry / onRelease: وين إيده وهو ماسك أغراض السؤال، ومتى رماها
// crown: تاج التحدي المستحيل
// yaw: لوين مطلّع. لو كبست عليه بيرد عليك بحركة وبننده onTap
export function Hero({ id = 'ahmad', loop = 'idle', crown = false, play, cue, yaw = -0.45, className = '', tappable = true, onTap, onArrive, onCarry, onRelease }) {
  const box = useRef(null);
  const hero = useRef(null);
  const calls = useRef({});
  const hush = useRef(null); // بسكّت صوت الاحتفال إذا انقطعت الحركة
  useEffect(() => {
    calls.current = { onArrive, onCarry, onRelease, tappable };
  });

  // الـcanvas بننشئه هون عشان كل لاعب يبدأ بواحد نظيف
  useEffect(() => {
    const canvas = document.createElement('canvas');
    const shadow = document.createElement('i');
    box.current.append(shadow, canvas);
    const still = document.documentElement.dataset.motion === 'less';
    hero.current = createHero(canvas, { src: `/images/hero/${id}.png`, still, crown, shadow, onArrive: () => calls.current.onArrive?.(true), onCarry: (...at) => calls.current.onCarry?.(...at), onRelease: (kind) => calls.current.onRelease?.(kind), onSound: (name) => {
        if (!name?.startsWith('jokes/')) return name ? sfx(name) : undefined;
        // شخصيتين مع بعض: بس الرئيسية بتحكي
        if (calls.current.tappable) hush.current = playSound(name, { vol: 0.9 });
      }, onMove: () => hush.current?.(), ...HEROES.find((h) => h.id === id).skin });
    if (!hero.current) (calls.current.onRelease ?? calls.current.onArrive)?.('none');
    return () => {
      hush.current?.();
      hero.current?.stop();
      hero.current = null;
      canvas.remove();
      shadow.remove();
    };
  }, [id, crown]);

  useEffect(() => hero.current?.turn(yaw), [id, crown, yaw]);
  useEffect(() => hero.current?.setLoop(loop), [id, crown, loop]);
  useEffect(() => {
    if (play) hero.current?.play(...play.split(' '));
  }, [id, crown, play, cue]);

  const tap = () => {
    sfx('letter', 4);
    hero.current?.poke();
    onTap?.();
  };
  return tappable
    ? <button ref={box} type="button" className={`hero ${className}`} aria-label={nameOfHero(id)} onClick={tap} />
    : <span ref={box} className={`hero ${className}`} aria-hidden="true" />;
}
