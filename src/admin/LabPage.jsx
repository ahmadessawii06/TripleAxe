import { useEffect, useRef, useState } from 'react';
import { CardArt } from '../album/AlbumCard';
import { TopBar } from '../shared/Bars';
import { BossWin } from '../boxes/BossWin';
import { ChestOpening } from '../boxes/ChestOpening';
import { Crate } from '../boxes/Crate';
import { DragonNews } from '../home/DragonNews';
import { Hero } from '../hero/Hero';
import { LevelPage } from '../level/LevelPage';
import { MapPage } from '../map/MapPage';
import { MapStory } from '../map/MapStory';
import { CARDS, CHESTS, DRAGON, ICE } from '../album/album';
import { SETS } from '../hero/heroMoves';
import { HEROES } from '../hero/heroes';
import { readyJeer } from '../level/jokeSounds';
import { CASES, CHEST_SOUNDS, EMPTY, JOKES, MOVE_NAMES, OWNER, MAPS, QUESTION_SOUNDS, UI_SOUNDS, WINS, randomChest } from './lab';
import { LEVELS, nameOf } from '../data/levels';
import { STORIES } from '../map/mapData';
import { wantsMotion } from '../player/progress';
import { playSound, sfx, stopClip, voiceOf } from '../shared/sfx';
import './lab.css';

const TABS = { moves: 'الحركات', win: 'الفوز', lose: 'الخسارة', chests: 'الصناديق', big: 'الإنجازات', sounds: 'الأصوات' };
const once = (list) => [...new Set(list)];
const MOVES = [
  ['لما يفوز', ['siu', 'messi', ...SETS.happy.filter((m) => m !== 'siu' && m !== 'messi')]],
  ['لما يغلط', SETS.sad],
  ['الدخلات', once([...SETS.enter, ...SETS.dive, ...SETS.heat, ...SETS.frost, ...SETS.end])],
  ['وهو بيسأل', [...SETS.say, ...SETS.toss]],
  ['وهو بيستنى', once([...SETS.idle, ...SETS.water]).filter((m) => !SETS.happy.includes(m) && !SETS.sad.includes(m))],
];
const BOSSES = [DRAGON, 'ice:warden', 'ice:wither', 'm:warden', 'm:wither'];
const BOSS_LEVEL = LEVELS.findIndex(({ kind }) => kind === 'boss') + 1;
const FRIENDS = [{ id: 'ahmad', stars: 40 }, { id: 'akram', stars: 42 }, { id: 'amer', stars: 45 }];

function Group({ title, note, children }) {
  return <section className="lab-group"><h2>{title}</h2>{note && <p>{note}</p>}<div>{children}</div></section>;
}

// كل إشي ممكن يطلع للاعب، بكبسة. ولا إشي من هون بنحفظ
export default function LabPage({ progress, onSound, onBack }) {
  const [tab, setTab] = useState('moves');
  const [hero, setHero] = useState('ahmad');
  const [act, setAct] = useState({ play: 'wave', cue: 0 });
  const [on, setOn] = useState(''); // آخر زر انكبس
  const [show, setShow] = useState(null); // { chest } أو { level } أو { map } أو { story } أو { boss } أو { dragon }
  const [toast, setToast] = useState(null);
  const [cue, setCue] = useState(0);
  const quiet = useRef(null);

  const hush = () => {
    quiet.current?.();
    stopClip();
  };
  useEffect(() => () => {
    quiet.current?.();
    stopClip();
  }, []);

  const move = (play) => {
    hush();
    setAct((a) => ({ play, cue: a.cue + 1 }));
  };
  const sound = (name) => {
    hush();
    quiet.current = playSound(name);
  };
  const open = (what) => {
    hush();
    sfx('button');
    readyJeer();
    setCue(cue + 1);
    setShow(what);
  };
  const close = () => setShow(null);
  const pop = (text, className, name) => {
    hush();
    sfx(name);
    setToast((t) => ({ text, className, id: (t?.id ?? 0) + 1 }));
  };
  const wrong = (joke) => {
    move('sad');
    sfx('wrong');
    if (!joke) return;
    const timer = setTimeout(() => { quiet.current = playSound(joke); }, 350);
    quiet.current = () => clearTimeout(timer);
  };
  const button = (key, label, onClick, art) => (
    <button key={key} className={on === key ? 'on' : ''} onClick={() => { setOn(key); onClick(); }}>{art}{label}</button>
  );
  const sounds = (list, prefix = '') => list.map(([name, label]) => button(`s-${prefix}${name}`, label, () => sound(prefix + name)));

  if (show?.level) {
    return (
      <LevelPage
        key={cue}
        player={hero}
        epoch={0}
        number={show.level}
        trial={show.trial}
        progress={EMPTY}
        gems={progress.gems}
        spend={() => true}
        buzz={(pattern) => progress.vibrate && navigator.vibrate?.(pattern)}
        sound={progress.sound}
        onSound={onSound}
        go={close}
        onNext={close}
        onRetry={() => setCue(cue + 1)}
        onOpenChest={() => {}}
        onComplete={() => 25}
      />
    );
  }

  if (show?.map) {
    const { level, hop = null, opened = [], ...trial } = show.map;
    return <MapPage key={cue} player={hero} progress={{ ...EMPTY, gems: progress.gems, level, opened }} hop={hop} trial={trial} go={close} onArrive={close} onSecret={() => {}} />;
  }

  const off = [!progress.sound && 'الأصوات', !wantsMotion(progress) && 'الحركات'].filter(Boolean);
  return (
    <main className="lab">
      <TopBar title="غرفة التجارب" gems={progress.gems} button="back" buttonLabel="رجوع" onButton={onBack} />
      <nav className="lab-tabs">
        {Object.entries(TABS).map(([id, name]) => <button key={id} aria-pressed={tab === id} onClick={() => { hush(); sfx('button'); setTab(id); }}>{name}</button>)}
      </nav>
      {off.length > 0 && <p className="lab-off">{off.join(' و')} مطفية من الإعدادات</p>}

      {(tab === 'moves' || tab === 'lose') && (
        <div className="lab-stage">
          <div className="lab-heroes">
            {HEROES.map(({ id, name }) => <button key={id} aria-label={name} aria-pressed={hero === id} onClick={() => { sfx('button'); setHero(id); }}><i className="face" style={{ '--skin': `url(/images/hero/${id}.png)` }} /></button>)}
          </div>
          <Hero key={hero} id={hero} yaw={-0.2} play={act.play} cue={act.cue} />
        </div>
      )}

      <div className="lab-body" key={tab}>
        {tab === 'moves' && MOVES.map(([title, list]) => (
          <Group key={title} title={title}>{list.map((name) => button(`${title}-${name}`, MOVE_NAMES[name] ?? name, () => move(name)))}</Group>
        ))}

        {tab === 'win' && (
          <Group title="شاشة الفوز" note="نفس اللي بشوفها اللاعب بالزبط">
            {WINS.map(([label, win]) => button(label, label, () => open({ level: 1, trial: { win } })))}
          </Group>
        )}

        {tab === 'lose' && (
          <>
            <Group title="صوت الغلط">
              {button('w', 'غلطة عادية', () => wrong())}
              {JOKES.slice(2).map(([name, label]) => button(`w-${name}`, label, () => wrong(name)))}
              {button('poor', 'زمرده مش كافي', () => pop('معك 5 زمردة، مش كافي', '', 'locked'))}
            </Group>
            <Group title="جرّبها باللعب" note="بتبدأ قبل اللحظة بشوي. جاوب غلط وشوف">
              {button('third', 'ثالث غلطة بالمرحلة', () => open({ level: 1, trial: { misses: 2 } }))}
              {button('last', 'آخر سؤال عند الزعيم', () => open({ level: BOSS_LEVEL, trial: { step: LEVELS[BOSS_LEVEL - 1].rounds.length - 1 } }))}
            </Group>
          </>
        )}

        {tab === 'chests' && (
          <>
            <Group title="افتح قد ما بدك" note="كل مرة محتوى جديد، بنفس حظ اللاعبين">
              {Object.entries(CHESTS).map(([kind, { name }]) => button(kind, name, () => open(randomChest(kind)), <Crate kind={kind} unit={3.6} />))}
            </Group>
            <Group title="حالات معينة">
              {CASES.map(([label, make]) => button(label, label, () => open(make())))}
            </Group>
          </>
        )}

        {tab === 'big' && (
          <>
            <Group title="الخريطة" note="كبسة البيت أو أي مرحلة بترجّعك لهون">
              {MAPS.map(([label, map]) => button(label, label, () => open({ map })))}
            </Group>
            <Group title="القصة">
              {STORIES.map((story) => button(`story-${story.id}`, `لافتة ${story.id}`, () => open({ story })))}
            </Group>
            <Group title="لحظات الإنجاز">
              {BOSSES.map((id) => button(id, nameOf(id), () => open({ boss: id }), <CardArt id={id} still />))}
            </Group>
            <Group title="أخبار التنين" note="بتطلع أول ما يفتح اللعبة">
              {button('d1', 'إنت أخذته من أكرم', () => open({ dragon: { holder: 'ahmad', from: 'akram', at: 1 } }))}
              {button('d2', 'أكرم سرقه منك', () => open({ dragon: { holder: 'akram', from: 'ahmad', at: 1 } }))}
              {button('d3', 'صار مع عامر', () => open({ dragon: { holder: 'amer', from: 'akram', at: 1 } }))}
            </Group>
            <Group title="كل يوم">{button('gift', 'هدية اليوم', () => pop('+30 زمردة هدية اليوم', 'toast-gift', 'win'))}</Group>
          </>
        )}

        {tab === 'sounds' && (
          <>
            <Group title="المزح والاحتفالات">{sounds(JOKES)}</Group>
            <Group title="الإنجازات">{sounds(BOSSES.map((id) => [id.replace(':', '-'), nameOf(id)]), 'bosses/')}</Group>
            <Group title="الصناديق">{sounds(CHEST_SOUNDS)}</Group>
            <Group title="اللعب">{UI_SOUNDS.map(([name, label]) => button(`u-${name}`, label, () => { hush(); sfx(name); }))}</Group>
            <Group title="أصوات الأسئلة">{sounds(QUESTION_SOUNDS)}</Group>
            <Group title="الموبات">{[...ICE, ...CARDS].map(([id]) => button(`v-${id}`, nameOf(id), () => sound(voiceOf(id)), <CardArt id={id} still />))}</Group>
          </>
        )}
      </div>

      {toast && <div key={toast.id} className={`toast ${toast.className}`} role="status">{toast.text}</div>}
      {show?.chest && <ChestOpening key={cue} owner={OWNER} progress={show.progress ?? EMPTY} chest={show.chest} onOpened={() => {}} onClose={close} />}
      {show?.story && <MapStory key={cue} story={show.story} onClose={close} />}
      {show?.boss && <BossWin key={cue} id={show.boss} ask={show.boss === DRAGON} text={show.boss === DRAGON ? 'معك أكثر قلوب. ضلك قدامهم عشان ما يطير' : 'كرت جديد بألبومك'} button={show.boss === DRAGON ? 'أنا الملك' : 'كمّل'} onDone={close} />}
      {show?.dragon && <DragonNews key={cue} player="ahmad" dragon={show.dragon} stars={40} players={FRIENDS} onClose={close} />}
    </main>
  );
}
