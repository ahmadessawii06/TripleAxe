import { LEVELS, badgeOf } from './levels';

// شريط المطوّر تحت كل مرحلة: تنقّل وتخطّي بدون حل
export function DevBar({ number, go, onSkip }) {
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
