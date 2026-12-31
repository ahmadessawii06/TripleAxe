import { useEffect, useRef, useState } from 'react';
import { TimeBar } from './Games';
import { Icon } from './Icon';
import { artSrc, nameOf, shuffle } from './levels';
import { sfx } from './sfx';
import './puzzles.css';

// ألعاب التفكير: مين أكثر، وين الكذبة، شبكة الريدستون، شيفرة الصندوق. نفس نظام باقي اللوحات

function useLater() {
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return (fn, ms) => timers.current.push(setTimeout(fn, ms));
}
