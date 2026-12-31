import { useEffect, useRef, useState } from 'react';
import { playSound } from '../../utils/audio';
import { EYES } from '../eyes';
import { thud, tone } from '../sounds';
import '../styles/gate.css';

// البوابة بتقبل اثنين، والثالث لازم يكون حدا معك
export function Gate({ step, onDone }) {
  const [lit, setLit] = useState([]);
  const [failed, setFailed] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const press = (i) => {
    if (failed || lit.includes(i)) return;
    const now = [...lit, i];
    setLit(now);
    if (now.length < 3) {
      thud(0.35, 200);
      tone(220 * now.length, 1.1, 0.12, 'triangle');
      return;
    }
    tone(660, 0.5, 0.12, 'triangle');
    navigator.vibrate?.([30, 60, 200]);
    timer.current = setTimeout(() => {
      thud(0.7, 90);
      playSound('fizz');
      setLit([]);
      setFailed(true);
      timer.current = setTimeout(onDone, 1800);
    }, 550);
  };

  return (
    <>
      <div className={`leak-gate ${step >= 1 ? 'on' : ''} ${failed ? 'failed' : ''}`} style={{ '--lit': lit.length }}>
        <span className="leak-seam" />
        {EYES.map((color, i) => (
          <button type="button" key={color} className={lit.includes(i) ? 'lit' : ''} style={{ '--c': color }} disabled={step < 2 || failed} aria-label={`قفل ${i + 1}`} onClick={() => press(i)} />
        ))}
      </div>
      <p key={failed}>{failed ? 'مش لحالك. بتفتح لما تكونوا 3' : step >= 2 ? 'افتحها' : ''}</p>
    </>
  );
}
