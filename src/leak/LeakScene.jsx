import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Gate } from './scenes/Gate';
import { Photo } from './scenes/Photo';
import { Shadows } from './scenes/Shadows';
import { hum, thud, tone } from './sounds';
import { LEAKS } from './storage';
import './styles/scene.css';

// كل خطوة: بعد كم ثانية من اللي قبلها
const STEPS = {
  1: [1.2, 1.6, 1.3, 1.3, 2.2, 2.6],
  2: [1.2, 2.6, 2.6],
  3: [1.2, 1.4],
};

export function LeakScene({ number, onClose }) {
  const [step, setStep] = useState(0);
  const [opened, setOpened] = useState(false);
  const box = useRef(null);
  const steps = STEPS[number];
  const over = number === 3 ? opened : step >= steps.length;

  useEffect(() => {
    if (step >= steps.length) return;
    const timer = setTimeout(() => {
      setStep(step + 1);
      if (number === 1 && step >= 1 && step <= 3) {
        thud(0.45, 110);
        tone([196, 247, 294][step - 1], 1.6, 0.1, 'triangle');
      } else if (number === 2 && step === 0) tone(70, 1.4, 0.2, 'sawtooth');
    }, steps[step] * 1000);
    return () => clearTimeout(timer);
  }, [step, steps, number]);

  const leave = useEffectEvent((e) => e.key === 'Escape' && onClose());
  useEffect(() => {
    const quiet = hum();
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    box.current.focus();
    const onKey = (e) => leave(e);
    window.addEventListener('keydown', onKey);
    return () => {
      quiet();
      document.body.style.overflow = before;
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  return createPortal(
    <div ref={box} className="leak-scene" role="dialog" aria-modal="true" aria-label={`التسريب ${number}`} tabIndex={-1}>
      <div className="leak-stage">
        {number === 1 && <Shadows step={step} />}
        {number === 2 && <Photo step={step} />}
        {number === 3 && <Gate step={step} onDone={() => setOpened(true)} />}
      </div>
      <footer className={over ? 'over' : ''}>
        {over && <strong>{number < LEAKS ? 'التسريب الجاي بكرا' : 'قريبًا'}</strong>}
        <button type="button" onClick={onClose}>{over ? 'ارجع، ولا كأنك شفت إشي' : 'تخطي'}</button>
      </footer>
    </div>,
    document.body,
  );
}
