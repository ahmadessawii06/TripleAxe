import { useEffect, useRef } from 'react';
import { createHero } from '../hero/heroEngine';

// واحد من الثلاثة بجسمه كامل: أكرم وعامر بيطلّوا من ورا حروفهم وبينزلوا، وأحمد ملك قاعد على كرسيه فوق الفأس. لوين مطلّع: نص الشاشة، عند الحمامة
const LOOK = { akram: 0.42, ahmad: 0, amer: -0.42 };
const SKIN = { akram: {}, ahmad: { slim: true, crown: true, throne: true }, amer: { plain: true } };

// acts: [{ at: ثانية, play: حركة }]. onHand(x, y): وين إيده هسا بوحدات الرسمة (64 × 64، والأرض على 8)
export function Friend({ id, acts, onHand }) {
  const box = useRef(null);
  useEffect(() => {
    const canvas = document.createElement('canvas');
    box.current.append(canvas);
    const still = document.documentElement.dataset.motion === 'less';
    const hero = createHero(canvas, { src: `/images/hero/${id}.png`, still, yaw: LOOK[id], onCarry: onHand, ...SKIN[id] });
    hero?.setLoop(id === 'ahmad' ? 'king' : 'hide');
    const timers = still ? [] : acts.map(({ at, play }) => setTimeout(() => hero?.play(play), at * 1000));
    return () => {
      timers.forEach(clearTimeout);
      hero?.stop();
      canvas.remove();
    };
  }, [id, acts, onHand]);
  return <span ref={box} className={`boot-friend boot-friend-${id}`} />;
}
