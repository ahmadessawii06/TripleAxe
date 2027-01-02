import { useEffect, useRef } from 'react';
import { createDove } from './doveEngine';
import { sfx } from '../shared/sfx';
import './dove.css';

// الحمامة الحية. script: شو بتعمل بكل ثانية (doveScripts.js)، وnull يعني مش موجودة
export function Dove({ script }) {
  const box = useRef(null);
  const dove = useRef(null);
  useEffect(() => {
    const canvas = document.createElement('canvas');
    box.current.append(canvas);
    dove.current = createDove(canvas, null, sfx);
    return () => {
      dove.current.stop();
      canvas.remove();
    };
  }, []);
  useEffect(() => dove.current.play(script), [script]);
  return <span ref={box} className="dove" aria-hidden="true" />;
}
