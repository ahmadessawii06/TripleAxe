import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Crate } from '../boxes/Crate';
import { artSrc } from '../data/levels';
import { Hero } from '../hero/Hero';
import { HEROES, nameOfHero } from '../hero/heroes';
import { Confetti } from '../level/WinPanel';
import { ask, isDown } from '../player/online';
import { usePlayers } from '../player/usePlayers';
import { TopBar } from '../shared/Bars';
import { Gem, Icon } from '../shared/Icon';
import { isSoundEnabled, loadSound, playSound, sfx } from '../shared/sfx';
import { Crown } from './Crown';
import { BuildBoard, GhostBoard, QuickBoard, ShellsBoard, SongBoard } from './RoundBoards';
import { STAGES, makeRound } from './rounds';
import { PRIZE_GEMS, ROUNDS, dayIn, minutesLeft } from './rules';
import { reportStep } from './report';
import './daily.css';

const BOARDS = { song: SongBoard, build: BuildBoard, shells: ShellsBoard, quick: QuickBoard, ghost: GhostBoard };

const trialRun = () => Math.random().toString(16).slice(2, 14).padEnd(12, '7');

// زي خانات الشنطة: كل جائزة بخانتها، والعدد بالزاوية
const Prize = () => (
  <ul className="dare-prize">
    <li><span><Crown /></span>تاج ليوم كامل</li>
    <li><span><Gem size={46} /><b>{PRIZE_GEMS}</b></span>زمردة</li>
    <li><span><Crate kind="e" unit={2.7} /><b>3</b></span>إندر تشست</li>
  </ul>
);

const Steps = ({ now = -1, done = 0 }) => (
  <ol className="dare-steps">
    {STAGES.map(({ icon, name, color }, i) => <li key={name} className={i < done ? 'done' : i === now ? 'now' : ''} style={{ '--c': color }}><i><Icon name={i < done ? 'check' : icon} size={24} /></i><small>{name}</small></li>)}
  </ol>
);

function newsOf({ daily, ready } = {}) {
  if (!ready) return 'لسا ما بلّش';
  if (!daily) return 'لسا ما جرّب';
  if (daily.round >= ROUNDS) return 'كسرها!';
  return daily.over ? `وقع بالجولة ${daily.round + 1}` : 'عم يلعب هسا';
}

function timeLeft() {
  const minutes = minutesLeft();
  const [h, m] = [Math.floor(minutes / 60), minutes % 60];
  return h ? `${h} س و${m} د` : `${m} د`;
}

// جولة: أول إشي الشرح، وبعد «يلا» ما في رجعة
function Round({ n, run, onPass, onFail }) {
  const [round] = useState(() => makeRound(n, run, dayIn()));
  const [ready, setReady] = useState(false);
  const [on, setOn] = useState(false);
  useEffect(() => {
    let open = true;
    const pics = round.pics.map((id) => {
      const image = new Image();
      image.src = artSrc(id);
      return image.decode().catch(() => {});
    });
    Promise.all([...pics, ...round.sounds.map(loadSound)]).then(() => open && setReady(true));
    return () => { open = false; };
  }, [round]);

  const Board = BOARDS[round.board];
  const { icon, name, color } = STAGES[n];
  return (
    <section className="dare-round" style={{ '--c': color }}>
      <Steps now={n} done={n} />
      <div className="dare-board">
        {on ? <Board round={round} onPass={onPass} onFail={onFail} /> : (
          <div className="dare-intro">
            <i><Icon name={icon} size={46} /></i>
            <h2>{n === ROUNDS - 1 ? 'الجولة المستحيلة' : `الجولة ${n + 1}: ${name}`}</h2>
            <p>{round.text}</p>
            <button className="btn" disabled={!ready} onClick={() => { sfx('button'); setOn(true); }}>{ready ? 'يلا!' : 'ثواني...'}</button>
          </div>
        )}
      </div>
    </section>
  );
}

// won: أحمد بشوف شاشة الفوز من الإعدادات
export function DailyPage({ won, player, progress, dev, onState, go, onBack }) {
  const { players, look } = usePlayers(player);
  const me = players.find(({ id }) => id === player);
  const [stage, setStage] = useState(won ? { kind: 'won', trial: true } : { kind: 'hall' }); // hall, sure, play, lost, won
  const [trouble, setTrouble] = useState('');
  const playing = useRef(null); // المحاولة المفتوحة، عشان لو طلع بالنص تنحسب
  const used = Boolean(me?.daily);

  const report = (step) => reportStep(player, step).then((state) => {
    if (state) onState(state);
    look();
  });
  const leave = useEffectEvent(() => {
    if (playing.current) report({ ...playing.current, over: true });
    playing.current = null;
  });
  useEffect(() => () => leave(), []);

  const start = async () => {
    sfx('button');
    setStage({ kind: 'sure', busy: true });
    const { run, error } = await ask({ do: 'daily', player });
    if (run) {
      playing.current = { run, round: 0 };
      return setStage({ kind: 'play', run, n: 0 });
    }
    setTrouble(isDown(error) ? 'التحدي بدّه نت. جرّب كمان شوي' : error === 'used' ? 'محاولة اليوم راحت. بكرا في تحدي جديد' : 'ادخل بحسابك من جديد');
    look();
    return setStage({ kind: 'hall' });
  };
  const test = (n) => {
    sfx('button');
    setStage({ kind: 'play', run: trialRun(), n, trial: true });
  };

  const pass = () => {
    const round = stage.n + 1;
    if (playing.current) {
      playing.current = { ...playing.current, round };
      report(playing.current);
    }
    if (round < ROUNDS) return setStage({ ...stage, n: round });
    playing.current = null;
    sfx('win');
    playSound('world/totem-use', { vol: 0.7 });
    return setStage({ ...stage, kind: 'won' });
  };
  const fail = (truth) => {
    if (playing.current) report({ ...playing.current, over: true });
    playing.current = null;
    setStage({ ...stage, kind: 'lost', truth });
  };
  const home = () => {
    sfx('button');
    setStage({ kind: 'hall' });
  };

  if (stage.kind === 'play') {
    return <main className="dare dare-playing"><Round key={stage.n} n={stage.n} run={stage.run} onPass={pass} onFail={fail} /></main>;
  }
  if (stage.kind === 'lost') {
    return (
      <main className="dare dare-end">
        <Hero id={player ?? 'ahmad'} play="sad" />
        <h2>وقعت بالجولة {stage.n + 1}</h2>
        {stage.truth && <p>{stage.truth}</p>}
        <Steps now={stage.n} done={stage.n} />
        <p className="dare-clock">{stage.trial ? 'هاي تجربة، ما انحسبت' : `بكرا في تحدي جديد. باقي ${timeLeft()}`}</p>
        <button className="btn" onClick={home}>تمام</button>
      </main>
    );
  }
  if (stage.kind === 'won') {
    return (
      <main className="dare dare-end dare-won">
        <Confetti />
        <Hero id={player ?? 'ahmad'} play="cheer" loop="happy" crown />
        <h2>كسرت المستحيل!</h2>
        <p>{stage.trial ? 'هاي تجربة، الجائزة ما انحسبت' : 'التاج على راسك ليوم كامل، والصناديق بالألبوم'}</p>
        <Prize />
        <button className="btn" onClick={() => (stage.trial ? home() : go('album'))}>{stage.trial ? 'تمام' : 'افتح الصناديق'}</button>
      </main>
    );
  }

  const silent = !isSoundEnabled();
  return (
    <main className="dare">
      <TopBar title="التحدي المستحيل" gems={progress.gems} button="back" buttonLabel="رجوع" onButton={onBack} />
      <div className="dare-hall">
        <p className="dare-rule">5 جولات ورا بعض، ومحاولة وحدة باليوم. غلطة وحدة وبتستنى لبكرا</p>
        <Steps done={me?.daily?.round ?? 0} />
        <Prize />
        <ul className="dare-friends">
          {HEROES.map(({ id }) => {
            const one = players.find((p) => p.id === id);
            return <li key={id}><Hero id={id} tappable={false} yaw={0.2} crown={Boolean(one?.crown)} /><b>{nameOfHero(id)}</b>{player && <small className={one?.daily?.round >= ROUNDS ? 'won' : ''}>{one ? newsOf(one) : '...'}</small>}</li>;
          })}
        </ul>
        {dev && <div className="dare-test"><small>جرّب من الجولة:</small>{STAGES.map(({ name }, i) => <button key={name} onClick={() => test(i)}>{i + 1}</button>)}</div>}
        {trouble && <p className="dare-rule" role="alert">{trouble}</p>}
        {!player ? <button className="btn" disabled>ادخل بحسابك أول</button>
          : used ? <button className="btn" disabled>الجاي بعد {timeLeft()}</button>
            : <button className="btn" onClick={() => { sfx('button'); setTrouble(''); setStage({ kind: 'sure' }); }}>أنا قدها</button>}
      </div>
      {stage.kind === 'sure' && (
        <div className="sheet-back" onClick={() => !stage.busy && home()}>
          <div className="sheet" role="dialog" aria-modal="true" aria-label="متأكد؟" onClick={(e) => e.stopPropagation()}>
            <h2>جاهز؟</h2>
            <p className="dare-warn">معك محاولة وحدة. لو طلعت من التحدي أو سكّرت اللعبة بتروح عليك.</p>
            {silent ? <p className="dare-warn"><b>الصوت مطفي.</b> شغّله من الإعدادات، لأن في جولات كلها أصوات.</p>
              : <button className="btn btn-quiet" onClick={() => playSound('mobs/cow')}><Icon name="sound" size={22} />جرّب الصوت، سامع البقرة؟</button>}
            <button className="btn" disabled={silent || stage.busy} onClick={start}>{stage.busy ? 'ثواني...' : 'ابدأ التحدي'}</button>
            <button className="btn btn-quiet" disabled={stage.busy} onClick={home}>مش هسا</button>
          </div>
        </div>
      )}
    </main>
  );
}
