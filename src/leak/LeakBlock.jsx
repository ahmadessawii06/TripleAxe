import { useMemo, useState } from 'react';
import { playSound } from '../utils/audio';
import { LeakBits } from './LeakBits';
import { LeakCube } from './LeakCube';
import { LeakScene } from './LeakScene';
import { HITS } from './cracks';
import { thud } from './sounds';
import { isWeak, loadLeaks, saveLeak } from './storage';
import { paint } from './texture';
import { wordsFor } from './words';
import './styles/block.css';

export function LeakBlock() {
  const [leaks, setLeaks] = useState(loadLeaks);
  const [hits, setHits] = useState(0);
  const [refused, setRefused] = useState(0);
  const [broken, setBroken] = useState(false);
  // وقت التطوير بس: ‎#leak-2 بيفتح التسريب الثاني على طول
  const [scene, setScene] = useState(() => (import.meta.env.DEV && Number(window.location.hash.match(/^#leak-([1-3])$/)?.[1])) || 0);

  const weak = isWeak(leaks);
  const skin = useMemo(() => paint(weak ? hits : -1), [weak, hits]);

  const hit = () => {
    if (broken) return;
    if (!weak) {
      thud(0.25, 150);
      setRefused(refused + 1);
      return;
    }
    navigator.vibrate?.(hits + 1 === HITS ? [40, 40, 160] : 18);
    if (hits + 1 < HITS) {
      thud(0.25 + hits * 0.03, 230 + hits * 22);
      setHits(hits + 1);
      return;
    }
    thud(0.6, 120);
    playSound('glassBreak');
    setBroken(true);
    setTimeout(() => setScene(leaks.seen + 1), 900);
  };

  const close = () => {
    if (broken) setLeaks(saveLeak(leaks.seen + 1));
    setBroken(false);
    setHits(0);
    setScene(0);
  };

  const { title, note } = wordsFor({ weak, seen: leaks.seen, hits, refused });

  return (
    <section className={`leak ${weak ? 'leak-weak' : ''} ${broken ? 'leak-broken' : ''}`} style={{ '--glow': weak ? 0.25 + (hits / HITS) * 0.75 : 0.12 }}>
      <button type="button" className="leak-hit" onClick={hit} aria-label="البلوكة الغريبة">
        <span key={`${hits}-${refused}`} className={hits || refused ? 'leak-shake' : ''}>
          <LeakCube skin={skin} />
        </span>
        {broken && <LeakBits />}
      </button>
      <h2 aria-live="polite">{title}</h2>
      <p>{note}</p>
      {!weak && (
        <div className="leak-again">
          {Array.from({ length: leaks.seen }, (_, i) => <button type="button" key={i} onClick={() => setScene(i + 1)}>التسريب {i + 1}</button>)}
        </div>
      )}
      {scene > 0 && <LeakScene key={scene} number={scene} onClose={close} />}
    </section>
  );
}
