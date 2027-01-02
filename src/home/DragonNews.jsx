import { useState } from 'react';
import { CardArt } from '../album/AlbumCard';
import { BossWin } from '../boxes/BossWin';
import { DRAGON, starsText } from '../album/album';
import { nameOfHero } from '../hero/heroes';
import { seenDragon, sawDragon } from '../player/progress';
import { tracer } from '../level/jokeSounds';
import { sfx } from '../shared/sfx';

// التنين انتقل من آخر مرة فتح فيها اللاعب اللعبة
export function DragonNews({ player, dragon, stars, players, onSeen, onClose }) {
  const [closed, setClosed] = useState(() => seenDragon(player));
  if (!dragon || (!onClose && dragon.at === closed)) return null;
  const { holder, from } = dragon;
  const gap = (players.find(({ id }) => id === holder)?.stars ?? 0) - stars + 1;
  let title = `التنين الجليدي مع ${nameOfHero(holder)}`;
  let text = `اسبقه بالقلوب وبطير لعندك. باقيلك ${starsText(gap)}`;
  if (holder === player) {
    text = from ? `أخذته من ${nameOfHero(from)}. ضلك قدامهم عشان ما يطير` : 'معك أكثر قلوب. ضلك قدامهم عشان ما يطير';
  } else if (from === player) {
    title = `${nameOfHero(holder)} أخذ منك التنين!`;
    text = `باقيلك ${starsText(gap)} عشان ترجعه`;
  }
  const close = () => {
    sfx('button');
    if (from === player) tracer(); // سرقه منه؟ حقود!
    if (onClose) return onClose(); // تجربة، ما بتنحفظ
    sawDragon(player, dragon.at);
    setClosed(dragon.at);
    onSeen?.();
    return undefined;
  };
  if (holder === player) return <BossWin id={DRAGON} text={text} button="أنا الملك" ask onDone={close} />;
  return (
    <div className="sheet-back mob-back">
      <div className="mob-big big-ice" role="dialog" aria-modal="true" aria-label={title}>
        <CardArt id={DRAGON} />
        <h2>{title}</h2>
        <p>{text}</p>
        <button className="btn" autoFocus onClick={close}>{from === player ? 'برجعه' : 'رح آخذه'}</button>
      </div>
    </div>
  );
}
