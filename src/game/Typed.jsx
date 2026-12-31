import { useEffect, useEffectEvent, useState } from 'react';
import { sfx } from './sfx';
import './typed.css';

const LETTER_TIME = 34;

// الكلام بينكتب حرف حرف مع صوت أحمد. الباقي موجود بس شفاف، عشان الفقاعة ما تكبر وهو بحكي
export function Typed({ text, all, onDone }) {
  const [count, setCount] = useState(0);
  const done = useEffectEvent(onDone);
  useEffect(() => {
    if (all) {
      done();
      return undefined;
    }
    let n = 0;
    const timer = setInterval(() => {
      n += 1;
      setCount(n);
      if (n % 3 === 1 && text[n] !== ' ') sfx('talk', text.charCodeAt(n));
      if (n < text.length) return;
      clearInterval(timer);
      done();
    }, LETTER_TIME);
    return () => clearInterval(timer);
  }, [text, all]);
  const shown = all ? text.length : count;
  return <h2><span className="said" aria-hidden="true">{text.slice(0, shown)}<i>{text.slice(shown)}</i></span><span className="said-read">{text}</span></h2>;
}
