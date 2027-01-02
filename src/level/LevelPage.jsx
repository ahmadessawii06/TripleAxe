import { useEffect, useRef, useState } from 'react';
import { BowBoard, CountBoard, EarsBoard, RecipeBoard, SortBoard, TowerBoard, TubesBoard } from '../games/Arcade';
import { TopBar } from '../shared/Bars';
import { ChoiceBoard, CraftBoard, MatchBoard, MemoryBoard, MultiBoard, NumberBoard, OrderBoard, TruthBoard } from '../games/Boards';
import { BridgeBoard, CatchBoard, MineBoard, OddBoard, PeekBoard, PuzzleBoard, SimonBoard, WordsBoard } from '../games/Games';
import { Clip } from './Clip';
import { DevBar } from './DevBar';
import { HEARTS, LevelHearts, LosePanel } from './Hearts';
import { HelpSlot } from './helpSlot';
import { jeer, loadJeers } from './jokeSounds';
import { LetterBoard } from '../games/LetterBoard';
import { LiarBoard, RedstoneBoard, VersusBoard } from '../games/Puzzles';
import { Scene } from './Scene';
import { Confetti, WinChest, WinPanel, WinStars } from './WinPanel';
import { filmOf } from './films';
import { SlideBoard } from '../games/Slide';
import { ownerKey, waitingChests } from '../album/album';
import { LEVELS, nameOf, worldOf } from '../data/levels';
import { helpsToday } from '../player/progress';
import { loadSound, sfx, stopClip } from '../shared/sfx';
import { useGround } from './useGround';
import { Icon } from '../shared/Icon';

// اللي بيحكيه اللاعب بعد الفوز
function winWords(level) {
  const answer = level.kind === 'pics' ? nameOf(level.options[0]) : level.answer ?? (level.kind === 'choice' || level.kind === 'peek' ? level.options[0] : null);
  return [answer, level.why].filter(Boolean).join('. ');
}

const PRAISE = ['نجحت!', 'ممتاز!', 'أسطورة!'];

// بالبحر والنذر والثلج والإند إله دخلات خاصة
const ENTER = { ocean: 'dive', nether: 'heat', snow: 'frost', end: 'end' };

const BOARDS = {
  letters: LetterBoard,
  choice: ChoiceBoard,
  pics: ChoiceBoard,
  truth: TruthBoard,
  order: OrderBoard,
  match: MatchBoard,
  multi: MultiBoard,
  craft: CraftBoard,
  number: NumberBoard,
  memory: MemoryBoard,
  simon: SimonBoard,
  words: WordsBoard,
  mine: MineBoard,
  bridge: BridgeBoard,
  odd: OddBoard,
  catch: CatchBoard,
  puzzle: PuzzleBoard,
  peek: PeekBoard,
  versus: VersusBoard,
  liar: LiarBoard,
  redstone: RedstoneBoard,
  slide: SlideBoard,
  recipe: RecipeBoard,
  ears: EarsBoard,
  count: CountBoard,
  sort: SortBoard,
  tower: TowerBoard,
  bow: BowBoard,
  tubes: TubesBoard,
};

// كم مرحلة ورا بعض بـ3 قلوب لحد هاي
function streakAt(saved, number, stars) {
  if (stars < 3) return 0;
  let n = number - 1;
  while (saved[n] === 3) n--;
  return number - n;
}

// trial: غرفة التجارب بتبدأ المرحلة من حالة معينة (misses, step)، أو من شاشة الفوز (win)
export function LevelPage({ player, epoch, onOpenChest, number, progress, dev, gems, spend, buzz, sound, onSound, go, onNext, onRetry, onComplete, trial = {} }) {
  const level = LEVELS[number - 1];
  const boss = level.kind === 'boss';
  const helps = dev ? 0 : helpsToday(progress)[number] ?? 0;
  // مساعدات اليوم محسوبة حتى لو طلع من المرحلة ورجع، بس بضل معه قلب يلعب فيه
  const [faults, setFaults] = useState(() => Math.min(HEARTS - 1, helps + (trial.misses ?? 0)));
  const faultsNow = useRef(faults); // اللوحات بتنده من setTimeout، فبدنا الرقم الحالي مش القديم
  const over = useRef(Boolean(trial.win)); // فاز أو خسر: بعدها ولا إشي بنحسب
  const [lost, setLost] = useState(null); // null | stop (كل إشي واقف) | panel
  const [misses, setMisses] = useState(trial.misses ?? 0);
  const [step, setStep] = useState(trial.step ?? 0); // رقم السؤال جوا الزعيم أو سلسلة صح/غلط
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false); // بوقف عداد الزعيم بين الأسئلة
  const [solved, setSolved] = useState(Boolean(trial.win));
  const [result, setResult] = useState(trial.win ?? null);
  const [poor, setPoor] = useState(0);
  const [asked, setAsked] = useState(false); // المقطع وصل لوقت السؤال
  const [answered, setAnswered] = useState(false);
  const [arrived, setArrived] = useState(() => Boolean(trial.win || trial.misses || trial.step || filmOf(level.steps?.[0] ?? level))); // السؤال بطلع لما يوصل اللاعب مكانه
  const [helpSlot, setHelpSlot] = useState(null);
  const timer = useRef();
  const hush = useRef(null); // بسكّت المزحة

  // لو تعلّق الرسم لأي سبب، السؤال بطلع لحاله
  useEffect(() => {
    const late = setTimeout(() => setArrived(true), 4500);
    return () => clearTimeout(late);
  }, []);

  useEffect(() => {
    loadJeers();
    ['jokes/siu', 'jokes/wawa'].forEach(loadSound);
  }, []);

  useEffect(() => () => {
    hush.current?.();
    clearTimeout(timer.current);
    stopClip();
  }, []);

  const page = useRef(null);
  const stage = useRef(null);
  useGround(page, stage);

  const charge = (total) => {
    faultsNow.current = total;
    setFaults(total);
  };
  // المساعدة والوقت والحركات: بينقصوا قلب، بس ما بياخدوا آخر واحد
  const fault = () => {
    if (!over.current) charge(Math.max(faultsNow.current, Math.min(HEARTS - 1, faultsNow.current + 1)));
  };

  // الغلط بس هو اللي بخسّر
  const miss = (cost = 1, painful = misses === 2) => {
    if (over.current) return;
    const total = faultsNow.current + cost;
    const last = !dev && cost > 0 && total >= HEARTS;
    sfx('wrong');
    buzz([60, 40, 60]);
    hush.current = jeer(painful || last) ?? hush.current;
    setMisses((m) => m + 1);
    charge(total);
    if (!last) return;
    over.current = true;
    stopClip();
    setLost('stop');
    timer.current = setTimeout(() => setLost('panel'), 800);
  };

  const pay = (cost) => {
    if (over.current) return false;
    if (!spend(cost)) {
      sfx('locked');
      setPoor((n) => n + 1);
      return false;
    }
    sfx('hint');
    fault();
    return true;
  };

  const win = () => {
    if (over.current) return;
    over.current = true;
    stopClip();
    hush.current?.();
    sfx('correct');
    buzz(40);
    setBusy(true);
    setSolved(true);
    const stars = Math.max(1, HEARTS - faultsNow.current);
    timer.current = setTimeout(() => setResult({ stars, fresh: !dev && number === progress.level, streak: streakAt(progress.stars, number, stars), gems: onComplete(stars), helped: helps > 0 && stars < 3 && (progress.stars[number] ?? 0) < 3 }), level.shadow || level.zoom || level.solvedArt ? 1300 : 750);
  };

  const bossHit = () => {
    if (over.current) return;
    if (step === level.rounds.length - 1) return win();
    sfx('good');
    setBusy(true);
    timer.current = setTimeout(() => {
      setStep(step + 1);
      setBusy(false);
    }, 450);
  };

  const nextStep = () => {
    if (over.current) return;
    stopClip();
    if (step === level.steps.length - 1) return win();
    setStep(step + 1);
    setAsked(false);
    setAnswered(false);
  };

  // الزعيم: أي غلطة أو انتهاء الوقت بترجعك لأول سؤال
  const bossMiss = () => {
    if (busy) return;
    miss(1, step > 0 && step === level.rounds.length - 1);
    setBusy(true);
    if (over.current) return; // خلصوا القلوب
    timer.current = setTimeout(() => {
      setStep(0);
      setAttempt((a) => a + 1);
      setBusy(false);
    }, 500);
  };

  // مود المطوّر: خطوة لقدام بالمراحل اللي فيها كذا سؤال، وبالآخر شاشة الفوز
  const skip = () => {
    if (solved || (boss && busy)) return;
    if (level.steps) nextStep();
    else if (boss) bossHit();
    else if (level.statements && step < level.statements.length - 1) setStep(step + 1);
    else win();
  };

  // بدها سمع والصوت مطفي: ما في أجوبة ولا مساعدات لحد ما يشغّله
  const quiet = !sound && !solved && !lost && (level.kind === 'ears' || Boolean(level.clip) || Boolean(level.steps?.some(({ clip }) => clip)));

  const Board = BOARDS[level.kind];
  const playing = !result && lost !== 'panel';
  const round = boss ? level.rounds[step] : null;
  const scene = level.steps?.[step];
  const part = round ?? scene;
  const view = part ? { ...level, zoom: null, clip: null, ...part } : level; // المشهد بتغير مع كل سؤال
  const film = filmOf(scene ?? level);
  const watching = Boolean(film) && !asked; // السؤال والأجوبة بطلعوا بس لما يوقف المقطع
  const question = round?.q ?? scene?.q ?? level.statements?.[step].text ?? level.q;

  // لوحة صح/غلط بتغيّر السؤال بعد لحظة
  const moveTo = (next) => over.current || setStep(next);

  const stepSolved = () => {
    sfx('good');
    if (film) setAnswered(true);
    else timer.current = setTimeout(nextStep, 800);
  };

  const bubble = result
    ? <><b>{PRAISE[result.stars - 1]}</b>{winWords(level) && <p>{winWords(level)}</p>}</>
    : lost === 'panel'
      ? <><b>خلصوا قلوبك!</b><p>ولا يهمك، ما ضاع إشي من تقدمك</p></>
      : quiet
      ? <h2>هاي المرحلة بدها صوت</h2>
      : watching
      ? <h2>ركّز منيح...</h2>
      : level.hints
        ? <ul>{level.hints.map((hint) => <li key={hint}>{hint}</li>)}</ul>
        : <h2>{question}</h2>;

  return (
    <main ref={page} className={`level world-${worldOf(number)}`}>
      <img className="level-bg" src={`/images/backgrounds/${level.bg ?? 'forest'}.webp`} alt="" draggable="false" />
      {result && <Confetti />}
      <TopBar title={boss ? 'الزعيم' : `المرحلة ${number}`} gems={gems} button="back" buttonLabel="رجوع للخريطة" onButton={() => go('map')} under={(level.hard || playing) && <div className="level-row">{level.hard && <span className="hard-tag">صعبة</span>}{playing && <LevelHearts left={lost ? 0 : Math.max(1, HEARTS - faults)} />}</div>}><span ref={setHelpSlot} /></TopBar>

      <div className={`level-body board-${level.kind}${watching ? ' watching' : ''}${arrived ? '' : ' arriving'}${result ? ' won' : ''}${lost ? ' lost' : ''}`}>
        <section className={`stage${film && !result ? ' stage-film' : ''}`} ref={stage} inert={Boolean(lost)}>
          {(result || lost === 'panel') && <WinStars stars={result?.stars ?? 0} />}
          {film && !result && <Clip key={step} film={film} answered={answered} stopped={Boolean(lost)} onAsk={() => setAsked(true)} onRevealed={nextStep} />}
          <div className="bubble" key={result ? 'win' : lost === 'panel' ? 'lost' : `${step}${watching}${quiet}`}>
            {scene && level.steps.length > 1 && !quiet && !result && lost !== 'panel' && <small className="step-count" dir="ltr">{step + 1} / {level.steps.length}</small>}
            {boss && !result && lost !== 'panel' && (
              <div className="boss-bar">
                <span>{step + 1} من {level.rounds.length}</span>
                <div><i key={`${attempt}-${step}`} style={{ animationPlayState: busy || !arrived ? 'paused' : 'running' }} onAnimationEnd={bossMiss} /></div>
              </div>
            )}
            {bubble}
          </div>
          {(!film || result) && <Scene level={view} art={round?.art ?? level.statements?.[step].art} solved={solved} won={Boolean(result)} misses={misses} quiet={quiet} step={step} enter={ENTER[level.bg] ?? 'enter'} arrived={arrived} onArrive={setArrived} />}
          {result && !dev && <WinChest chests={trial.win ? trial.win.chests ?? [] : waitingChests(progress)} owner={ownerKey(player, epoch)} progress={progress} onOpenChest={onOpenChest} />}
        </section>

        <HelpSlot value={watching || answered || solved || lost || !arrived ? null : helpSlot}>
          {result ? (
            <WinPanel number={number} result={result} go={go} onNext={onNext} onRetry={onRetry} />
          ) : lost === 'panel' ? (
            <LosePanel go={go} onRetry={onRetry} />
          ) : quiet ? (
            <div className="answers" inert={!arrived}>
              <button className="btn" onClick={() => { onSound(); sfx('button'); }}><Icon name="sound" size={26} /><span>شغّل الصوت</span></button>
            </div>
          ) : scene ? (
            <div className="answers" inert={watching || answered || Boolean(lost) || !arrived} key={step}>
              <ChoiceBoard level={scene} seed={number * 10 + step} pay={pay} onSolved={stepSolved} onMiss={miss} />
            </div>
          ) : boss ? (
            <div className="answers" inert={Boolean(lost) || !arrived}>
              <ChoiceBoard key={`${attempt}-${step}`} level={round} seed={number * 10 + step + attempt} onSolved={bossHit} onMiss={bossMiss} />
            </div>
          ) : (
            <div className="answers" inert={watching || Boolean(lost) || !arrived}>
              <Board key={String(arrived)} level={level} seed={number} player={player} step={step} setStep={moveTo} pay={pay} onSolved={win} onMiss={miss} onFault={fault} />
            </div>
          )}
        </HelpSlot>
      </div>

      {dev && <DevBar number={number} go={go} onSkip={skip} />}
      {poor > 0 && <div key={poor} className="toast" role="status">معك {gems} زمردة، مش كافي</div>}
    </main>
  );
}
