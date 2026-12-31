import { useRef, useState } from 'react';
import { AlbumCard, CardArt, XpBar } from './AlbumCard';
import { TopBar } from './Bars';
import { ChestOpening } from './ChestOpening';
import { Crate } from './Crate';
import { IcePane } from './IcePane';
import { Icon } from './Icon';
import { CARDS, CHESTS, CHEST_EVERY, DRAGON, DRAGON_CARD, ENDER_EVERY, ICE, ICE_COST, RARITIES, TOP, albumOf, cardOf, chestsText, countOf, levelGems, nearestShulker, nextCopies, ownerKey, starsText, waitingChests, xpOf } from './album';
import { nameOfHero } from './heroes';
import { nameOf } from './levels';
import { playSound, sfx, voiceOf } from './sfx';
import { helpsToday } from './progress';
import { usePlayers } from './usePlayers';

// أرقام بعيدة، عشان التجربة ما تحرق محتوى الصناديق الحقيقية
const DEMO = ['n901', 'g901', 'e901', 'g902', 'e902'];
// وضع المطور: كل الكروت، وكل واحد بمستوى ومعه نسخه
function demoOf(real) {
  const levels = Object.fromEntries([...CARDS, ...ICE].map(([id], i) => [id, (i % TOP) + 1]));
  const copies = Object.fromEntries(CARDS.map(([id]) => [id, nextCopies(levels[id] - 1)]));
  return { ...real, levels, copies };
}
const KINDS = Object.entries(CHESTS);
const sure = (n) => (n === 100 ? 'أكيد' : `${n}%`);

function dragonText(holder, player) {
  if (!holder) return 'لصاحب أكثر قلوب';
  return holder === player ? 'معك إنت' : `مع ${nameOfHero(holder)}`;
}

function CardSheet({ id, album, holder, player, showing, onShow, onClose }) {
  const [, rarity, fact] = cardOf(id);
  const level = id === DRAGON ? Number(holder === player && Boolean(player)) : album.levels[id] ?? 0;
  const next = rarity !== 'ice' && nextCopies(level);
  let progress = level >= TOP ? 'وصل أعلى مستوى' : next ? `كمان ${countOf(next - album.copies[id], 'نسخة', 'نسختين', 'نسخ', 'نسخة')} للمستوى ${level + 1}، وبتاخد ${levelGems(id, level + 1)} زمردة` : '';
  if (id === DRAGON) progress = dragonText(holder, player);
  else if (rarity === 'ice' && level < TOP) progress = id === album.target ? `معك ${album.shards} من ${album.need} قطع ${level ? 'للمستوى الجاي' : ''}` : 'دوره بعد ما تكمّل اللي قبله';
  const pane = rarity === 'ice' && id !== DRAGON && (!level || (id === album.target && album.shards > 0));
  return (
    <div className="sheet-back mob-back" onClick={onClose}>
      <div className={`mob-big big-${rarity}`} role="dialog" aria-modal="true" aria-label={nameOf(id)} onClick={(e) => e.stopPropagation()}>
        {pane ? <span className="big-pane"><IcePane card={id} have={id === album.target ? album.shards : 0} need={level ? album.need : ICE_COST} /></span> : <CardArt id={id} level={level || 1} />}
        <h2>{nameOf(id)}</h2>
        <b className={`tag tag-${rarity}`}>{RARITIES[rarity].name}</b>
        <p>{fact}</p>
        {level > 0 && id !== DRAGON && <XpBar {...xpOf(album, id)} ice={rarity === 'ice'} />}
        <small>{progress}</small>
        {level > 0 && player && <button className="btn" disabled={showing} onClick={() => onShow(id)}>{showing ? 'معروض جنب اسمك' : 'اعرضه جنب اسمي'}</button>}
        <button className="btn btn-quiet" onClick={onClose}>رجوع</button>
      </div>
    </div>
  );
}

function OddsSheet({ onClose }) {
  return (
    <div className="sheet-back" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <section className="sheet odds" role="dialog" aria-modal="true" aria-labelledby="odds-title">
        <h2 id="odds-title">شو جوا الصندوق؟</h2>
        <table>
          <thead><tr><td />{KINDS.map(([kind]) => <th key={kind}><Crate kind={kind} unit={2.6} /></th>)}</tr></thead>
          <tbody>
            <tr><th>كروت</th>{KINDS.map(([kind, c]) => <td key={kind}>{c.cards}</td>)}</tr>
            {['common', 'rare', 'legend'].map((r) => <tr key={r}><th>{RARITIES[r].name}</th>{KINDS.map(([kind, c]) => <td key={kind}>{c.odds[r]}%</td>)}</tr>)}
            <tr><th>قطعة ثلج</th>{KINDS.map(([kind, c]) => <td key={kind}>{sure(c.shard)}</td>)}</tr>
            <tr><th>جليدي</th>{KINDS.map(([kind, c]) => <td key={kind}>{c.ice}%</td>)}</tr>
          </tbody>
        </table>
        <ul>
          <li><b>صندوق الخشب</b> كل {CHEST_EVERY} مراحل</li>
          <li><b>الشولكر</b> إذا جبتهم كلهم بـ3 قلوب</li>
          <li><b>الإندر تشست</b> كل {ENDER_EVERY} مراحل</li>
        </ul>
        <button className="btn" onClick={onClose}>فهمت</button>
      </section>
    </div>
  );
}

export function AlbumPage({ player, epoch, progress, dev, onOpenChest, onShow, onLevel, onBack }) {
  const owner = ownerKey(player, epoch);
  const { dragon } = usePlayers(player);
  const real = albumOf(owner, progress);
  const album = dev ? demoOf(real) : real;
  const waiting = dev ? DEMO : waitingChests(progress);
  const gold = nearestShulker(progress, helpsToday(progress));
  const left = CHEST_EVERY - ((progress.level - 1) % CHEST_EVERY);
  const [open, setOpen] = useState(null);
  const voice = useRef(null);
  const [odds, setOdds] = useState(false);
  const [opening, setOpening] = useState(null);

  const holder = dragon?.holder;
  const levelOf = (id) => (id === DRAGON ? Number(dev || (Boolean(player) && holder === player)) : album.levels[id] ?? 0);
  const have = CARDS.filter(([id]) => levelOf(id)).length;
  const tap = (id) => {
    const seen = levelOf(id) || cardOf(id)[1] === 'ice';
    sfx(seen ? 'flip' : 'locked');
    if (levelOf(id)) voice.current = playSound(voiceOf(id), { vol: 0.8 });
    if (seen) setOpen(id);
  };
  const close = () => {
    sfx('button');
    voice.current?.();
    setOpen(null);
    setOdds(false);
  };

  return (
    <main className="album">
      <TopBar title="الألبوم" gems={progress.gems} button="back" buttonLabel="رجوع" onButton={onBack} />
      <div className="album-body">
        <section className={`chest-box${waiting.length ? ' chest-ready' : ''}`}>
          {waiting.length > 0 ? (
            <div>
              <h2>عندك {chestsText(waiting.length)}{waiting.length > 1 ? '، أي واحد بتفتح؟' : '! افتحه'}</h2>
              <div className="chest-shelf">
                {KINDS.map(([kind, { name }]) => {
                  const mine = waiting.filter((id) => id[0] === kind);
                  return mine.length > 0 && <button key={kind} onClick={() => { sfx('button'); setOpening(mine[0]); }}><Crate kind={kind} unit={3.9} /><b>{name}</b>{mine.length > 1 && <span className="badge" dir="ltr">×{mine.length}</span>}</button>;
                })}
              </div>
            </div>
          ) : (
            <>
              <Crate kind="n" unit={4.4} />
              <div>
                <h2>كمان {countOf(left, 'مرحلة', 'مرحلتين', 'مراحل', 'مرحلة')} وبطلعلك صندوق</h2>
                {gold && <button className="chest-hint" onClick={() => onLevel(gold.level)}>ناقصك {starsText(gold.missing)} لشولكر. ارجع للمرحلة {gold.level}</button>}
              </div>
            </>
          )}
          <button className="chest-odds" aria-label="شو جوا الصندوق؟" onClick={() => { sfx('button'); setOdds(true); }}><Icon name="question" size={18} /></button>
        </section>

        <h2 className="album-title"><span>{RARITIES.ice.plural}</span><small>3 كروت بس باللعبة</small></h2>
        <div className="cards cards-ice">
          {[ICE[0], DRAGON_CARD, ICE[1]].map(([id]) => (
            <AlbumCard
              key={id}
              id={id}
              level={levelOf(id)}
              onClick={() => tap(id)}
              art={id !== DRAGON && !levelOf(id) && <span className="mob-pane"><IcePane card={id} have={id === album.target ? album.shards : 0} need={ICE_COST} /></span>}
              note={id === DRAGON ? <small>{dragonText(holder, player)}</small> : id === album.target ? <small dir="ltr">{album.shards}/{album.need}</small> : undefined}
            />
          ))}
        </div>

        {['legend', 'rare', 'common'].map((rarity) => {
          const cards = CARDS.filter(([, r]) => r === rarity);
          return (
            <section key={rarity}>
              <h2 className="album-title"><span>{RARITIES[rarity].plural}</span><small>{cards.filter(([id]) => levelOf(id)).length} من {cards.length}</small></h2>
              <div className="cards">{cards.map(([id]) => <AlbumCard key={id} id={id} level={levelOf(id)} onClick={() => tap(id)} />)}</div>
            </section>
          );
        })}
        {have === CARDS.length && <p className="album-done">جمّعتهم كلهم! ضايل المستويات والجليديين</p>}
      </div>
      {open && <CardSheet id={open} album={album} holder={holder} player={player} showing={progress.show === open} onShow={(id) => { sfx('good'); onShow(id); }} onClose={close} />}
      {odds && <OddsSheet onClose={close} />}
      {opening && <ChestOpening owner={owner} progress={progress} chest={opening} onOpened={dev ? () => {} : onOpenChest} onClose={() => setOpening(null)} />}
    </main>
  );
}
