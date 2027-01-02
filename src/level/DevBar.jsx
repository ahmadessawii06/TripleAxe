import { useEffect } from 'react';
import { LEVELS, badgeOf } from '../data/levels';

// شريط المطوّر تحت كل مرحلة: تنقّل وتخطّي بدون حل. الأسهم بالكيبورد زي مكان الأزرار: يسار = التالية، يمين = السابقة
export function DevBar({ number, go, onSkip }) {
  useEffect(() => {
    const onKey = (e) => {
      const to = number + ({ ArrowLeft: 1, ArrowRight: -1 }[e.key] ?? 0);
      if (to === number || to < 1 || to > LEVELS.length || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
      e.preventDefault();
      go(`level-${to}`);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [number, go]);

  return (
    <nav className="dev-bar" aria-label="أدوات المطوّر">
      <button disabled={number === 1} onClick={() => go(`level-${number - 1}`)}>السابقة</button>
      <select aria-label="روح لمرحلة" value={number} onChange={(e) => go(`level-${e.target.value}`)}>
        {LEVELS.map((level, i) => <option key={i} value={i + 1}>{i + 1}. {badgeOf(level).label}</option>)}
      </select>
      <button className="dev-skip" onClick={onSkip}>حلّها</button>
      <button disabled={number === LEVELS.length} onClick={() => go(`level-${number + 1}`)}>التالية</button>
    </nav>
  );
}
