import { useEffect, useState } from 'react';
import { CardArt, NewSign, XpBar } from '../album/AlbumCard';
import { BossWin } from './BossWin';
import { Crate } from './Crate';
import { Gem } from '../shared/Icon';
import { IcePane, LoosePiece } from '../album/IcePane';
import { Reel } from './Reel';
import { Shade } from '../shared/Shade';
import { CARDS, CHESTS, ICE_LEVEL_COST, RANKS, RARITIES, TOP, cardOf, countOf, isBoss, isPrize, levelGems } from '../album/album';
import { artSrc, nameOf } from '../data/levels';
import { isIce, resultOf, special } from './loot';
import { loadSound, playSound, sfx, sceneOf, voiceOf } from '../shared/sfx';
import './chest-opening.css';

const RAYS = Array.from({ length: 12 }, (_, i) => ({ rotate: `${i * 30}deg` }));
// الشريط بتعبّى قدامك: من وين كان، لوين صار. wait = متى يبلش
function XpGain({ id, from, to, wait = 500, quiet = false }) {
  const up = to.level > from.level;
  const [stage, setStage] = useState(0); // 0 قبل، 1 تعبّى، 2 المستوى الجديد
  useEffect(() => {
    const fill = setTimeout(() => { setStage(1); if (!quiet) sfx('xp', to.filled); }, wait);
    const rise = up && setTimeout(() => { setStage(2); if (!quiet) playSound('boxes/level-up', { vol: 0.6 }); }, wait + 550);
    return () => {
      clearTimeout(fill);
      clearTimeout(rise);
    };
  }, [up, wait, quiet, to.filled]);
  const now = stage === 0 ? from : up && stage === 1 ? { ...from, filled: from.size } : to;
  const left = to.size - to.filled;
  let text = `ضايل ${countOf(left, 'نسخة', 'نسختين', 'نسخ', 'نسخة')}`;
  if (up) text = <>ارتفع مستواه <span className="xp-gems" dir="ltr"><Gem size={18} />+{levelGems(id, to.level)}</span></>;
  else if (to.level >= TOP) text = '';
  else if (isIce(id)) text = `+${ICE_LEVEL_COST} قطع ثلج`;
  return <><XpBar {...now} rarity={cardOf(id)[1]} up={up && stage === 2} /><small className={up && stage === 2 ? 'xp-up' : ''}>{up && stage < 2 ? '\u00a0' : text}</small></>;
}

function Moment({ id, level, was, from, to, piece, fit }) {
  if (piece && !fit) return <><LoosePiece {...piece} /><h2>قطعة ثلج</h2><p>فيها جزء من {nameOf(piece.card)}</p></>;
  if (piece) {
    const left = piece.need - piece.index - 1;
    return <><span className="prize-pane"><IcePane {...piece} have={piece.index + 1} fresh={piece.index} /></span><h2 dir="ltr">{piece.index + 1}/{piece.need}</h2><p>{left ? `كمان ${countOf(left, 'قطعة', 'قطعتين', 'قطع', 'قطعة')} وبكمل ${nameOf(piece.card)}` : 'اللوح كمل!'}</p></>;
  }
  const rarity = cardOf(id)[1];
  return <><span className="signed"><CardArt id={id} level={level} />{!was && <NewSign />}</span><h2>{nameOf(id)}</h2><b className={`tag tag-${rarity}`}>{RARITIES[rarity].name}</b>{was > 0 && <XpGain id={id} from={from} to={to} wait={1500} />}</>;
}

// قدام: كروت بعدد الصندوق عليها خيالات، هدول اللي إله. وورا: عينة حقيقية من نفس الصندوق
const BEHIND = { n: ['common', 'common'], g: ['common', 'rare', 'legend'], e: ['rare', 'legend', 'legend', 'rare'] };
const shuffle = (list) => list.map((id) => [Math.random(), id]).sort((a, b) => a[0] - b[0]).map(([, id]) => id);
function stuffedOf(kind) {
  const pool = shuffle(CARDS.filter(([, rarity]) => CHESTS[kind].odds[rarity] > 0).map(([id]) => id));
  const behind = [];
  for (const rarity of BEHIND[kind]) behind.push(pool.find((id) => cardOf(id)[1] === rarity && !behind.includes(id)));
  return { behind, shades: pool.filter((id) => !behind.includes(id)).slice(0, 10) };
}
const RISE_AT = 260;
const RISE_GAP = 90;
const FRONT_GAP = 170;
const SPARKS = Array.from({ length: 14 }, (_, i) => ({ left: `${(i * 37 + 9) % 94}%`, animationDelay: `${-((i * 610) % 1500)}ms` }));

function Stuffed({ behind, shades, count }) {
  const frontAt = RISE_AT + behind.length * RISE_GAP + 120;
  useEffect(() => {
    const timers = [
      ...behind.map((_, i) => setTimeout(() => sfx('flip'), RISE_AT + i * RISE_GAP)),
      ...Array.from({ length: count }, (_, i) => setTimeout(() => sfx('note', i + 1), frontAt + i * FRONT_GAP)),
    ];
    return () => timers.forEach(clearTimeout);
  }, [behind, count, frontAt]);
  return (
    <>
      {behind.map((id, i) => (
        <span key={id} className={`stuffed stuffed-behind stuffed-${cardOf(id)[1]}`} style={{ '--at': i - (behind.length - 1) / 2, animationDelay: `${RISE_AT + i * RISE_GAP}ms` }}><CardArt id={id} still /></span>
      ))}
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="stuffed stuffed-front" style={{ '--at': i - (count - 1) / 2, '--i': i, animationDelay: `${frontAt + i * FRONT_GAP}ms` }}><span className="card-art"><Shade ids={shades} every={380 + i * 70} /></span></span>
      ))}
    </>
  );
}

const SOUNDS = ['boxes/hit-common', 'boxes/hit-rare', 'boxes/hit-legend', 'boxes/hit-ice', 'boxes/thud', 'boxes/level-up', 'boxes/ice-break'];

// صندوق واحد: بنفتح، وبعدها كل كرت لحاله، والأفخم بالآخر
export function ChestOpening({ owner, progress, chest, onOpened, onClose }) {
  const kind = chest[0];
  const [{ cards, piece, steps }] = useState(() => resultOf(owner, progress, chest));
  const [stuffed] = useState(() => stuffedOf(kind));
  const [phase, setPhase] = useState('closed'); // closed, lid (بنفتح), inside (طلع اللي جواه), leave, وبعدها رقم الخطوة، وآخرها end
  const [hurry, setHurry] = useState(false);
  const step = typeof phase === 'number' ? steps[phase] : null;
  const moment = step && step.spin === undefined ? step : null;
  const top = cards.reduce((best, { id }) => (RANKS.indexOf(cardOf(id)[1]) > RANKS.indexOf(best) ? cardOf(id)[1] : best), 'common');
  const got = phase === 'end' ? cards.length : typeof phase === 'number' ? steps.slice(0, phase).filter(({ spin }) => spin !== undefined).length : 0;

  useEffect(() => { [...stuffed.behind, ...stuffed.shades].forEach((id) => { new Image().src = artSrc(id); }); }, [stuffed]);
  useEffect(() => { [`boxes/open-${CHESTS[kind].file}`, `boxes/music-${CHESTS[kind].file}-3`, `boxes/music-${CHESTS[kind].file}-5`, `boxes/note-${CHESTS[kind].file}`, ...SOUNDS, ...steps.flatMap(({ id }) => (id ? voiceOf(id) : [])), ...cards.map(({ id }) => voiceOf(id)), ...steps.flatMap(({ id, was }) => (id && !was && isBoss(id) ? sceneOf(id) : []))].forEach(loadSound); }, [kind, cards, steps]);

  useEffect(() => {
    const [after, wait] = { lid: ['inside', 800], inside: ['leave', 3000], leave: [0, 380] }[phase] ?? [];
    if (!wait) return undefined;
    const timer = setTimeout(() => setPhase(after), wait);
    return () => clearTimeout(timer);
  }, [phase]);

  const boss = moment?.id && isBoss(moment.id) && !moment.was;

  useEffect(() => {
    if (!moment || boss) return undefined;
    if (moment.fit) {
      const timer = setTimeout(() => {
        // ركبت باللوح: نفس صوت الثلج بس أنعم، وإذا كمل اللوح بصوت كامل ورنّة
        const full = moment.piece.index + 1 === moment.piece.need;
        playSound('boxes/ice-break', full ? {} : { rate: 1.5, vol: 0.55 });
        if (full) sfx('fit');
      }, 1250);
      return () => clearTimeout(timer);
    }
    if (moment.piece) playSound('boxes/ice-break');
    if (moment.piece) return undefined;
    // اللي طلع من الشريط ضربته بلشت من هناك، بس اللي كمل من القطع بدها ضربة إله
    const quiet = moment.built && playSound('boxes/hit-ice');
    let hush;
    const talk = setTimeout(() => { hush = playSound(voiceOf(moment.id)); }, moment.built ? 1300 : 500);
    return () => {
      clearTimeout(talk);
      hush?.();
      if (quiet) quiet();
    };
  }, [moment, boss]);

  const next = () => {
    setHurry(false);
    setPhase((now) => (now + 1 < steps.length ? now + 1 : 'end'));
  };
  const tap = () => {
    if (phase === 'closed') {
      playSound(`boxes/open-${CHESTS[kind].file}`);
      onOpened(chest);
      setPhase('lid');
    } else if (phase === 'inside') setPhase('leave');
    else if (moment) next();
    else setHurry(true);
  };

  const opened = phase === 'lid' || phase === 'inside' || phase === 'leave';
  const mood = moment ? (moment.id ? cardOf(moment.id)[1] : 'ice') : phase === 'end' ? top : `crate-${kind}`;
  return (
    <div className={`opening opening-${mood}`} role="dialog" aria-modal="true" aria-label={CHESTS[kind].name}>
      {phase !== 'end' && !boss && <button className="opening-tap" onClick={tap} disabled={phase === 'lid' || phase === 'leave'} aria-label={phase === 'closed' ? 'افتح الصندوق' : moment || opened ? 'كمّل' : 'أسرع'} autoFocus />}

      {(phase === 'closed' || opened) && (
        <div className={`opening-crate box-${kind}${opened ? ' opening-lid' : ''}${phase === 'leave' ? ' opening-leave' : ''}`}>
          <span className="opening-beam" />
          <Crate kind={kind} unit={kind === 'g' ? 9.5 : 11} className={opened ? 'crate-open' : ''}>{opened && <Stuffed {...stuffed} count={cards.length} />}</Crate>
          {opened && kind === 'e' && <span className="ender-sparks" aria-hidden="true">{SPARKS.map((style, i) => <i key={i} style={style} />)}</span>}
          <h2>{CHESTS[kind].name}</h2>
          <p>{countOf(cards.length, 'كرت واحد', 'كرتين', 'كروت', 'كرت')}{CHESTS[kind].shard === 100 && !isPrize(chest) && ' وقطعة ثلج'}</p>
        </div>
      )}
      {step && !moment && (
        <>
          <h2 className="reel-title">{cards.length === 1 ? 'شو طلعلك؟' : `الكرت ${step.spin + 1} من ${cards.length}`}</h2>
          <Reel key={phase} kind={kind} card={cards[step.spin].id} isNew={!cards[step.spin].was} last={step.spin === cards.length - 1} hurry={hurry} voice={!special(cards[step.spin])} boss={isBoss(cards[step.spin].id) && !cards[step.spin].was} onDone={next} />
          {cards.length > 1 && <div className="reel-got">{cards.map(({ id }, i) => (i < got ? <CardArt key={i} id={id} still /> : <span key={i} className={i === got ? 'got-now' : ''}><Shade ids={stuffed.shades} every={380 + i * 70} /></span>))}</div>}
        </>
      )}
      {boss && <BossWin key={phase} id={moment.id} text="كرت جديد بألبومك" onDone={next} />}
      {moment && !boss && (
        <div key={phase} className="prize">
          <span className="rays" aria-hidden="true">{RAYS.map((style, i) => <i key={i} style={style} />)}</span>
          <Moment {...moment} />
        </div>
      )}
      {phase !== 'end' && phase !== 'lid' && phase !== 'leave' && !boss && <small className="opening-more">{phase === 'closed' ? 'اكبس عشان تفتحه' : moment || opened ? 'اكبس عشان تكمّل' : 'اكبس للتسريع'}</small>}

      {phase === 'end' && (
        <div className="opening-end">
          <div>
            {cards.map((card, i) => <span key={card.id} className="end-card"><span className="signed"><CardArt id={card.id} level={card.level} />{!card.was && <NewSign />}</span><b>{nameOf(card.id)}</b>{card.was > 0 && <XpGain id={card.id} from={card.from} to={card.to} wait={600 + i * 350} quiet={special(card)} />}</span>)}
            {piece && <span className="end-card"><span className="end-pane"><IcePane {...piece} have={piece.index + 1} /></span><b>قطعة ثلج</b><XpBar rarity="ice" filled={piece.index + 1} size={piece.need} /></span>}
          </div>
          <button className="btn" autoFocus onClick={() => { sfx('button'); onClose(); }}>{cards.length === 1 && !piece ? 'خذه' : 'خذهم'}</button>
        </div>
      )}
    </div>
  );
}
