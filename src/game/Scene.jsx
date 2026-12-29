import { useState } from 'react';
import { Icon } from './Icon';
import { artSrc, badgeOf } from './levels';
import { playClip } from './sfx';

const SMALL = ['craft', 'match', 'multi', 'memory', 'number', 'pics', 'order', 'simon', 'words', 'mine', 'bridge', 'odd', 'catch', 'puzzle', 'peek'];

// مشهد خاص بكل مرحلة: خلفية المكان + الأغراض أو الوحوش اللي بحكي عنها السؤال
export function Scene({ level, art, solved, misses }) {
  const badge = badgeOf(level);
  const [muted, setMuted] = useState(false);
  const [big, setBig] = useState(false);
  const puzzle = level.kind === 'puzzle';
  const shown = (solved && level.solvedArt) || art || level.art || [];
  const zooming = level.zoom && !solved;

  return (
    <div className={`scene${puzzle ? ' scene-puzzle' : ''}${SMALL.includes(level.kind) ? ' scene-small' : ''}`}>
      <img className="scene-art" src={`/art/bg-${level.bg}.webp`} alt="" />
      <span className="chip"><Icon name={badge.icon} size={18} />{badge.label}</span>

      {puzzle && (
        <button className={`target${big ? ' target-big' : ''}`} aria-label={big ? 'صغّر الصورة' : 'كبّر الصورة الأصلية'} onClick={() => setBig(!big)}>
          <img src={level.image} alt="الصورة الأصلية" />
          <Icon name="search" size={20} />
        </button>
      )}
      {zooming && (
        <span className="scene-zoom">
          <img src={artSrc(level.zoom)} alt="" style={{ transform: `scale(${Math.max(1.4, 4.2 - misses * 1.2)})` }} />
        </span>
      )}
      {level.clip && !(solved && level.solvedArt) && (
        <button className="scene-play" aria-label="شغّل الصوت" onClick={() => setMuted(!playClip(level.clip))}><Icon name="sound" size={54} /></button>
      )}
      {level.icon && <span className="scene-props"><Icon name={level.icon} size={104} /></span>}
      {!zooming && shown.length > 0 && (
        <span className={`scene-props count-${shown.length}${level.shadow && !solved ? ' scene-shadow' : ''}`} key={shown.join()}>
          {shown.map((id) => <img key={id} className={`prop prop-${id[0]}`} src={artSrc(id)} alt="" />)}
        </span>
      )}
      {muted && <span className="scene-muted" role="status">الصوت مكتوم من الإعدادات</span>}
    </div>
  );
}
