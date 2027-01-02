import { useEffect, useRef, useState } from 'react';
import { AlbumCard, CardArt, ShardIcon } from '../album/AlbumCard';
import { TopBar } from '../shared/Bars';
import { Crate } from './Crate';
import { Icon } from '../shared/Icon';
import { Shade } from '../shared/Shade';
import { CARDS, CHESTS, CHEST_EVERY, ENDER_EVERY, ICE, RARITIES, albumOf, countOf, ownerKey } from '../album/album';
import { playSound, sfx, voiceOf } from '../shared/sfx';
import './boxes.css';

const HOW = { n: `كل ${CHEST_EVERY} مراحل`, g: `${CHEST_EVERY} مراحل كلهم بـ3 قلوب`, e: `كل ${ENDER_EVERY} مراحل` };
const ALL = [...CARDS, ...ICE];
const chanceOf = (kind, rarity) => (rarity === 'ice' ? CHESTS[kind].ice : CHESTS[kind].odds[rarity]);
// كل موبات الصندوق، والخيالات منهم بدون الجليديين
const mobsOf = (kind, want) => ALL.filter(([, rarity]) => chanceOf(kind, rarity) > 0 && (!want || want === rarity)).map(([id]) => id);
const perBox = (make) => Object.fromEntries(Object.keys(CHESTS).map((kind) => [kind, make(kind)]));
const INSIDE = perBox((kind) => mobsOf(kind));
const SHADES = perBox((kind) => INSIDE[kind].filter((id) => !id.startsWith('ice')));
const SPARKS = Array.from({ length: 12 }, (_, i) => ({ left: `${(i * 37 + 9) % 94}%`, animationDelay: `${-((i * 610) % 2600)}ms` }));
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// كرت حقيقي من الصندوق بضل يتبدّل: كل مرة درجة
const TURNS = { n: ['common', 'rare', 'common', 'legend'], g: ['rare', 'common', 'legend'], e: ['legend', 'rare', 'legend'] };
const mobAt = (kind, turn) => pick(mobsOf(kind, TURNS[kind][turn % TURNS[kind].length]));
function Peek({ kind }) {
  const [{ id, turn }, setNow] = useState(() => ({ id: mobAt(kind, 0), turn: 0 }));
  useEffect(() => {
    const timer = setInterval(() => setNow((now) => ({ id: mobAt(kind, now.turn + 1), turn: now.turn + 1 })), 1700);
    return () => clearInterval(timer);
  }, [kind]);
  return <span key={turn} className="loot-peek"><CardArt id={id} /></span>;
}

const Sparks = () => <span className="loot-sparks" aria-hidden="true">{SPARKS.map((style, i) => <i key={i} style={style} />)}</span>;

const Front = ({ kind }) => (
  <span className="loot-box" aria-hidden="true">
    {Array.from({ length: CHESTS[kind].cards }, (_, i) => <span key={i} className="loot-card" style={{ '--at': i - (CHESTS[kind].cards - 1) / 2 }}><Shade ids={SHADES[kind]} every={620 + i * 130} /></span>)}
    <Crate kind={kind} unit={4} />
  </span>
);

const Name = ({ kind }) => (
  <div className="loot-name">
    <h2>{CHESTS[kind].name}</h2>
    <p>{HOW[kind]}</p>
    <b>{countOf(CHESTS[kind].cards, 'كرت واحد', 'كرتين', 'كروت', 'كرت')}</b>
  </div>
);

function Odds({ kind }) {
  const { odds, shard, ice } = CHESTS[kind];
  const inside = Object.entries(odds).filter(([, chance]) => chance > 0);
  return (
    <div className="loot-odds">
      <span className="loot-bar" aria-hidden="true">{inside.map(([rarity, chance]) => <i key={rarity} className={`loot-${rarity}`} style={{ flexGrow: chance }} />)}</span>
      <p>{inside.map(([rarity, chance]) => <span key={rarity}><i className={`loot-${rarity}`} />{RARITIES[rarity].name} <b>{chance}%</b></span>)}</p>
      <p className="loot-ice"><span><ShardIcon />قطعة ثلج <b>{shard === 100 ? 'أكيد' : `${shard}%`}</b></span><span>كرت جليدي <b>{ice}%</b></span></p>
    </div>
  );
}

// كل صندوق بعالمه: الخشب بسيط، والشولكر أقوى، والإندر أفخمهم. كبسة عليه بتفتح كل موباته
export function BoxesPage({ gems, go, onBack }) {
  return (
    <main className="album boxes">
      <TopBar title="شو جوا الصندوق؟" gems={gems} button="back" buttonLabel="رجوع" onButton={onBack} />
      <ul>
        {Object.entries(CHESTS).map(([kind, { name }]) => (
          <li key={kind} className={`loot loot-${kind} box-${kind}`}>
            {kind === 'e' && <Sparks />}
            <Front kind={kind} />
            <Name kind={kind} />
            <span className="loot-all" aria-hidden="true"><Peek kind={kind} /><b>{INSIDE[kind].length} موب<Icon name="back" size={13} /></b></span>
            <Odds kind={kind} />
            <button className="loot-open" aria-label={`كل موبات ${name}`} onClick={() => go(`boxes-${kind}`)} />
          </li>
        ))}
      </ul>
    </main>
  );
}

// كل الموبات اللي ممكن تطلع من صندوق واحد، من الأندر للعادي
export function BoxMobsPage({ kind, player, epoch, progress, onBack }) {
  const [levels] = useState(() => albumOf(ownerKey(player, epoch), progress).levels);
  const voice = useRef(null);
  useEffect(() => () => voice.current?.(), []);
  const have = INSIDE[kind].filter((id) => levels[id]).length;
  const tap = (id) => {
    sfx('flip');
    voice.current?.();
    voice.current = playSound(voiceOf(id), { vol: 0.8 });
  };
  return (
    <main className="album boxes">
      <TopBar title={CHESTS[kind].name} gems={progress.gems} button="back" buttonLabel="رجوع" onButton={onBack} />
      <div className="album-body">
        <section className={`loot loot-${kind} box-${kind}`}>
          {kind === 'e' && <Sparks />}
          <Front kind={kind} />
          <div className="loot-name">
            <h2>{INSIDE[kind].length} موب</h2>
            <p>ممكن يطلعلك أي واحد منهم</p>
            <b>معك {have}</b>
          </div>
        </section>
        {['ice', 'legend', 'rare', 'common'].map((rarity) => {
          const mobs = mobsOf(kind, rarity);
          return mobs.length > 0 && (
            <section key={rarity}>
              <h2 className="album-title"><span>{RARITIES[rarity].plural}</span><small>{chanceOf(kind, rarity)}%</small></h2>
              <div className="cards">{mobs.map((id) => <AlbumCard key={id} id={id} level={1} note={levels[id] ? <small className="loot-mine">معك</small> : <></>} onClick={() => tap(id)} />)}</div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
