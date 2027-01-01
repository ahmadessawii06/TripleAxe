import { useEffect, useEffectEvent, useState } from 'react';
import { Hero } from './Hero';
import { Typed } from './Typed';
import { ahmadSays } from './greetings';
import './homeHero.css';

const BREAK = 30 * 60 * 1000; // ترك اللعبة مفتوحة وغاب؟ بسلّم عليه من جديد
const PAUSE = 1000;
const STAY = 6500;

let met; // اللاعب اللي أحمد سلّم عليه من وقت ما انفتحت اللعبة

// أحمد بدخل على كبسة اللعب، بسلّم وبحكي كلمة. كبسة عليه: كلمة ثانية
export function HomeHero({ player, progress, players, dragon, gift }) {
  const who = player ?? 'guest';
  const [act, setAct] = useState(() => ({ play: met === who ? undefined : 'enter', cue: 0 }));
  const [talk, setTalk] = useState(null); // { lines, at, said }
  const calm = document.documentElement.dataset.motion === 'less';

  const move = (play) => setAct(({ cue }) => ({ play, cue: cue + 1 }));
  const speak = (hello) => setTalk({ lines: ahmadSays({ player, progress, players, dragon, gift }, hello), at: 0, said: false, id: Date.now() });
  const greet = () => {
    if (talk || met === who) return;
    speak(true);
    move('wave');
  };
  const late = useEffectEvent(greet);
  const comeBack = useEffectEvent(() => {
    met = undefined;
    setTalk(null);
    move('enter');
  });

  // لو تعلّق الرسم لأي سبب، بحكي لحاله
  useEffect(() => {
    const timer = setTimeout(() => late(), 4500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    let left = 0;
    const onSee = () => {
      if (document.hidden) left = Date.now();
      else if (left && Date.now() - left > BREAK) comeBack();
    };
    document.addEventListener('visibilitychange', onSee);
    return () => document.removeEventListener('visibilitychange', onSee);
  }, []);

  const next = () => {
    if (talk.at === talk.lines.length - 1) return setTalk(null);
    move('say');
    return setTalk({ ...talk, at: talk.at + 1, said: false });
  };
  const goOn = useEffectEvent(next);
  const done = talk?.said;
  const last = talk && talk.at === talk.lines.length - 1;
  useEffect(() => {
    if (!done) return undefined;
    if (last) met = who;
    const timer = setTimeout(() => goOn(), last ? STAY : PAUSE);
    return () => clearTimeout(timer);
  }, [done, last, who]);

  const finish = () => setTalk((t) => t && { ...t, said: true });
  return (
    <div className="home-hero">
      {talk && (
        <div className="bubble" key={`${talk.id}-${talk.at}`} role="status" onClick={talk.said ? next : finish}>
          <Typed text={talk.lines[talk.at]} all={talk.said || calm} onDone={finish} />
        </div>
      )}
      <Hero play={act.play} cue={act.cue} onArrive={greet} onTap={() => speak(false)} />
    </div>
  );
}
