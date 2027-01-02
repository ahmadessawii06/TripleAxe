import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Icon } from '../shared/Icon';
import { isSoundEnabled, sfx } from '../shared/sfx';

// مقطع فيديو: بشتغل لحاله، بوقف عند to (أو بالآخر) وقت السؤال، وبعد الجواب بكمّل ويورجي شو صار
// stopped: خلصوا القلوب، فبوقف مكانه
// onAsk: صار وقت السؤال     onRevealed: خلص عرض اللي صار
export function Clip({ film, answered, stopped, onAsk, onRevealed }) {
  const [stage, setStage] = useState('play'); // play | tap (المتصفح بدو كبسة) | ask | reveal | done | broken
  const video = useRef(null);
  const asked = useRef(false);
  const moved = useRef({ time: -1, at: 0 });

  const run = () => {
    const v = video.current;
    v.muted = !isSoundEnabled();
    v.play().catch((e) => e.name === 'NotAllowedError' && setStage('tap'));
  };

  const ask = (next) => {
    setStage(next);
    if (asked.current) return;
    asked.current = true;
    sfx('hint');
    onAsk();
  };

  const begin = useEffectEvent(run);
  useEffect(() => {
    const v = video.current;
    begin();
    return () => v.pause();
  }, []);

  useEffect(() => {
    if (stopped) video.current.pause();
  }, [stopped]);

  const watch = useEffectEvent((now) => {
    const v = video.current;
    // علّق أكثر من 9 ثواني (نت بطيء): بنسأل بدون ما نستنى
    if (v.currentTime !== moved.current.time) moved.current = { time: v.currentTime, at: now };
    else if (now - moved.current.at > 9000) return ask('broken');
    if (stage === 'play' && film.to && v.currentTime >= film.to) {
      v.pause();
      ask('ask');
    }
  });
  useEffect(() => {
    if (stage !== 'play' || stopped) return undefined;
    let id = requestAnimationFrame(function frame(now) {
      watch(now);
      id = requestAnimationFrame(frame);
    });
    return () => cancelAnimationFrame(id);
  }, [stage, stopped]);

  const reveal = useEffectEvent(() => {
    if (!film.to || stage === 'broken') return setStage('done');
    setStage('reveal');
    video.current.currentTime = film.to;
    run();
  });
  useEffect(() => {
    if (answered) reveal();
  }, [answered]);

  // لحظة عشان يشوف النتيجة قبل ما ننتقل
  const finish = useEffectEvent(onRevealed);
  useEffect(() => {
    if (stage !== 'done') return undefined;
    const id = setTimeout(finish, 700);
    return () => clearTimeout(id);
  }, [stage]);

  const again = () => {
    sfx('button');
    moved.current = { time: -1, at: 0 };
    video.current.currentTime = 0;
    setStage('play');
    run();
  };

  return (
    <div className="clip" data-stage={stage}>
      <video
        ref={video}
        src={film.src}
        playsInline
        preload="auto"
        disablePictureInPicture
        onEnded={() => (stage === 'reveal' ? setStage('done') : stage === 'play' && ask('ask'))}
        onError={() => (answered ? setStage('done') : ask('broken'))}
      />
      {stage === 'tap' && !stopped && (
        <button className="scene-play" aria-label="شغّل المقطع" onClick={() => { setStage(answered ? 'reveal' : 'play'); run(); }}><Icon name="play" size={54} /></button>
      )}
      {stage === 'ask' && !answered && !stopped && <button className="clip-again" onClick={again}><Icon name="play" size={18} />كمان مرة</button>}
      {stage === 'broken' && <p className="clip-broken">المقطع مش راضي يشتغل، جاوب من راسك!</p>}
    </div>
  );
}
