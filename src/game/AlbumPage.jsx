import { useState } from 'react';
import { TabBar, TopBar } from './Bars';
import { CARDS, CARD_EVERY, cardsAt } from './album';
import { artSrc, nameOf } from './levels';
import { sfx } from './sfx';

export function AlbumPage({ progress, dev, go, onSettings }) {
  const have = dev ? CARDS.length : cardsAt(progress.level);
  const [open, setOpen] = useState(null);
  const left = CARD_EVERY - ((progress.level - 1) % CARD_EVERY);

  const tap = (i) => {
    sfx(i < have ? 'flip' : 'locked');
    if (i < have) setOpen(i);
  };

  return (
    <main className="album">
      <TopBar title="الألبوم" gems={progress.gems} button="gear" buttonLabel="الإعدادات" onButton={onSettings} />
      <div className="album-body">
        <div className="album-count">
          <b>{have} من {CARDS.length}</b>
          <div className="bar"><i style={{ width: `${(have / CARDS.length) * 100}%` }} /></div>
          <small>{have === CARDS.length ? 'جمّعتهم كلهم، أسطورة!' : left === 1 ? 'مرحلة وحدة وبطلعلك كرت جديد' : `كمان ${left} مراحل وبطلعلك كرت جديد`}</small>
        </div>
        <div className="cards">
          {CARDS.map(([id], i) => (
            <button key={id} className={`mob${i < have ? '' : ' mob-locked'}`} aria-label={i < have ? nameOf(id) : 'كرت مقفول'} onClick={() => tap(i)}>
              <img src={artSrc(id)} alt="" loading="lazy" />
              <span>{i < have ? nameOf(id) : '؟'}</span>
            </button>
          ))}
        </div>
      </div>
      {open !== null && (
        <div className="sheet-back mob-back" onClick={() => setOpen(null)}>
          <div className="mob-big" role="dialog" aria-modal="true" aria-label={nameOf(CARDS[open][0])}>
            <img src={artSrc(CARDS[open][0])} alt="" />
            <h2>{nameOf(CARDS[open][0])}</h2>
            <p>{CARDS[open][1]}</p>
          </div>
        </div>
      )}
      <TabBar active="album" go={go} />
    </main>
  );
}
