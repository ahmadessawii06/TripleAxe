import { useEffect, useRef, useState } from 'react';
import { CardArt } from '../album/AlbumCard';
import { DRAGON, RARITIES, cardOf } from '../album/album';
import { artSrc, nameOf } from '../data/levels';
import { loadSound, playSound, sceneOf } from '../shared/sfx';
import './boss.css';

const HIT = 2200; // الزئير بملف الصوت، والومضة لازم تيجي معه
const CHIPS = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2 + (i % 3) * 0.2;
  const far = 34 + (i % 4) * 9;
  return { '--x': `${Math.round(Math.cos(angle) * far)}cqh`, '--y': `${Math.round(Math.sin(angle) * far)}cqh`, '--r': `${(i * 137) % 720}deg`, '--size': `${18 + (i % 5) * 9}px` };
});

// لحظة إنجاز: عتمة وتشويق، بعدها زئير وومضة والبوس بطلع.
// ask = بنستنى كبسة أول، لأن المتصفح ما بشغّل صوت قبل ما اللاعب يكبس
export function BossWin({ id, text, button = 'كمّل', ask = false, onDone }) {
  const [stage, setStage] = useState(ask ? 'ask' : 'run'); // ask, run, ready
  const quiet = useRef(null);
  const [, rarity] = cardOf(id);

  useEffect(() => { loadSound(sceneOf(id)); }, [id]);
  useEffect(() => {
    if (stage !== 'run') return undefined;
    const calm = document.documentElement.dataset.motion === 'less';
    quiet.current?.();
    quiet.current = playSound(sceneOf(id), { from: calm ? HIT / 1000 : 0 });
    const roar = setTimeout(() => navigator.vibrate?.([350, 60, 120, 60, 400]), calm ? 0 : HIT);
    const ready = setTimeout(() => setStage('ready'), calm ? 300 : HIT + 1900);
    return () => {
      clearTimeout(roar);
      clearTimeout(ready);
    };
  }, [stage, id]);
  useEffect(() => () => quiet.current?.(), []);

  return (
    <div className={`boss boss-${rarity}${id === DRAGON ? ' boss-dragon' : ''}${stage === 'ask' ? ' boss-ask' : ''}`} role="dialog" aria-modal="true" aria-label={nameOf(id)}>
      {stage === 'ask' ? (
        <button className="boss-start" autoFocus onClick={() => setStage('run')}>
          <img src={id === DRAGON ? '/images/bosses/dragon-still.webp' : artSrc(id)} alt="" />
          <b>في إشي جاي لعندك...</b>
          <small>اكبس عشان تشوف</small>
        </button>
      ) : (
        <div className="boss-stage">
          <span className="boss-rays" aria-hidden="true" />
          <span className="boss-chips" aria-hidden="true">{CHIPS.map((style, i) => <i key={i} style={style} />)}</span>
          <span className="boss-art"><CardArt id={id} level={1} /></span>
          <div className="boss-words">
            <small>إنجاز {RARITIES[rarity].name}</small>
            <h2>{nameOf(id)}</h2>
            <p>{text}</p>
          </div>
          <button className="btn" disabled={stage !== 'ready'} onClick={onDone}>{button}</button>
          <span className="boss-flash" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}
