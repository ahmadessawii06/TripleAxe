import { useState } from 'react';
import { createPortal } from 'react-dom';
import { ChestOpening } from '../boxes/ChestOpening';
import { Crate } from '../boxes/Crate';
import { CHESTS, chestsText, countOf, nextChest, ownerKey, waitingChests } from '../album/album';
import { LEVELS } from '../data/levels';
import { sfx } from '../shared/sfx';
import './next-chest.css';

const TRIAL = Object.keys(CHESTS); // مود المطوّر: صناديق تجربة ما بتخلص، خشب وبعده شولكر وبعده إندر
const trialChest = (kind) => kind + (1000 + Math.floor(Math.random() * 9000)); // بعيد عن أرقام الصناديق الحقيقية

// فوق كبسة الترتيب: الصندوق الجاي وكم ضايله، أو صندوق جاهز بينفتح من هون
export function NextChest({ dev, player, epoch, progress, onOpenChest, go }) {
  const [opening, setOpening] = useState(null);
  const [turn, setTurn] = useState(0);
  const waiting = waitingChests(progress);
  const best = dev ? TRIAL[turn % TRIAL.length] : waiting.at(-1);
  const next = nextChest(progress);
  const kind = best?.[0] ?? next.kind;
  const text = best ? 'افتحه!' : `باقي ${countOf(next.left, 'مرحلة', 'مرحلتين', 'مراحل', 'مرحلة')}`;

  const tap = () => {
    if (!best) return go('album');
    sfx('button');
    if (dev) setTurn(turn + 1);
    return setOpening(dev ? trialChest(best) : best);
  };
  return (
    <>
      {(best || progress.level <= LEVELS.length) && (
        <button className={`next-chest${best ? ' next-ready' : ''}`} onClick={tap} aria-label={dev ? `صندوق تجربة: ${CHESTS[kind].name}` : best ? `عندك ${chestsText(waiting.length)}، افتح ${CHESTS[kind].name}` : `${CHESTS[kind].name}، ${text}`}>
          <Crate kind={kind} unit={2.7} />
          <b>{text}{dev ? <span className="chest-endless">∞</span> : waiting.length > 1 && <span dir="ltr">×{waiting.length}</span>}</b>
        </button>
      )}
      {/* برا عمود الكبسات، عشان تعبّي الشاشة */}
      {opening && createPortal(<ChestOpening owner={ownerKey(player, epoch)} progress={progress} chest={opening} onOpened={dev ? () => {} : onOpenChest} onClose={() => setOpening(null)} />, document.querySelector('.home'))}
    </>
  );
}
