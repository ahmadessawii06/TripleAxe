import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BowBoard, CountBoard, EarsBoard, RecipeBoard, SortBoard, TowerBoard, TubesBoard } from './Arcade';
import { TopBar } from './Bars';
import { ChoiceBoard, CraftBoard, MatchBoard, MemoryBoard, MultiBoard, NumberBoard, OrderBoard, TruthBoard } from './Boards';
import { BridgeBoard, CatchBoard, MineBoard, OddBoard, PeekBoard, PuzzleBoard, SimonBoard, WordsBoard } from './Games';
import { Clip } from './Clip';
import { DevBar } from './DevBar';
import { HelpSlot } from './helpSlot';
import { jeer, loadJeers } from './jeers';
import { LetterBoard } from './LetterBoard';
import { CodeBoard, LiarBoard, RedstoneBoard, VersusBoard } from './Puzzles';
import { Scene } from './Scene';
import { Confetti, WinChest, WinPanel, WinStars } from './WinPanel';
import { filmOf } from './films';
import { ownerKey, waitingChests } from './album';
import { LEVELS, nameOf, worldOf } from './levels';
import { helpsToday } from './progress';
import { loadSound, sfx, stopClip } from './sfx';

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
  code: CodeBoard,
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
export function LevelPage({ player, epoch, onOpenChest, number, progress, dev, gems, spend, buzz, go, onNext, onRetry, onComplete, trial = {} }) {
  const level = LEVELS[number - 1];
  const boss = level.kind === 'boss';
  const helps = dev ? 0 : helpsToday(progress)[number] ?? 0;
  const [faults, setFaults] = useState(helps); // مساعدات اليوم محسوبة حتى لو طلع من المرحلة ورجع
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
    ['meme-siu', 'meme-wawa'].forEach(loadSound);
  }, []);

  useEffect(() => () => {
    hush.current?.();
    clearTimeout(timer.current);
    stopClip();
  }, []);

  // أرض الخلفية بتمشي مع مكان رجلين اللاعب، مهما كان طول الأجوبة
  const page = useRef(null);
  const stage = useRef(null);
  useLayoutEffect(() => {
    const fit = () => page.current.style.setProperty('--ground', `${stage.current.getBoundingClientRect().bottom - page.current.getBoundingClientRect().top}px`);
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(stage.current);
    watch.observe(page.current);
    return () => watch.disconnect();
  }, []);

  const miss = (cost = 1, painful = misses === 2) => {
    sfx('wrong');
    buzz([60, 40, 60]);
    hush.current = jeer(painful) ?? hush.current;
    setMisses((m) => m + 1);
    setFaults((f) => f + cost);
  };

  const pay = (cost) => {
    if (!spend(cost)) {
      sfx('locked');
      setPoor((n) => n + 1);
      return false;
    }
    sfx('hint');
    setFaults((f) => f + 1);
    return true;
  };

  const win = () => {
    stopClip();
    hush.current?.();
    sfx('correct');
    buzz(40);
    setBusy(true);
    setSolved(true);
    const stars = Math.max(1, 3 - faults);
    timer.current = setTimeout(() => setResult({ stars, fresh: !dev && number === progress.level, streak: streakAt(progress.stars, number, stars), gems: onComplete(stars), helped: helps > 0 && stars < 3 && (progress.stars[number] ?? 0) < 3 }), level.shadow || level.zoom || level.solvedArt ? 1300 : 750);
  };

  const bossHit = () => {
    if (step === level.rounds.length - 1) return win();
    sfx('good');
    setBusy(true);
    timer.current = setTimeout(() => {
      setStep(step + 1);
      setBusy(false);
    }, 450);
  };

  const nextStep = () => {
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

  const Board = BOARDS[level.kind];
  const round = boss ? level.rounds[step] : null;
  const scene = level.steps?.[step];
  const part = round ?? scene;
  const view = part ? { ...level, zoom: null, clip: null, ...part } : level; // المشهد بتغير مع كل سؤال
  const film = filmOf(scene ?? level);
  const watching = Boolean(film) && !asked; // السؤال والأجوبة بطلعوا بس لما يوقف المقطع
  const question = round?.q ?? scene?.q ?? level.statements?.[step].text ?? level.q;

  const stepSolved = () => {
    sfx('good');
    if (film) setAnswered(true);
    else timer.current = setTimeout(nextStep, 800);
  };

  const bubble = result
    ? <><b>{PRAISE[result.stars - 1]}</b>{winWords(level) && <p>{winWords(level)}</p>}</>
    : watching
      ? <h2>ركّز منيح...</h2>
      : level.hints
        ? <ul>{level.hints.map((hint) => <li key={hint}>{hint}</li>)}</ul>
        : <h2>{question}</h2>;

  return (
    <main ref={page} className={`level world-${worldOf(number)}`}>
      <img className="level-bg" src={`/art/bg-${level.bg ?? 'forest'}.webp`} alt="" draggable="false" />
      {result && <Confetti />}
      <TopBar title={<>{boss ? 'الزعيم' : `المرحلة ${number}`}{level.hard && <span className="hard-tag">صعبة</span>}</>} gems={gems} button="back" buttonLabel="رجوع للخريطة" onButton={() => go('map')}><span ref={setHelpSlot} /></TopBar>

      <div className={`level-body board-${level.kind}${watching ? ' watching' : ''}${arrived ? '' : ' arriving'}${result ? ' won' : ''}`}>
        <section className={`stage${film && !result ? ' stage-film' : ''}`} ref={stage}>
          {result && <WinStars stars={result.stars} />}
          {film && !result && <Clip key={step} film={film} answered={answered} onAsk={() => setAsked(true)} onRevealed={nextStep} />}
          <div className="bubble" key={result ? 'win' : `${step}${watching}`}>
            {scene && level.steps.length > 1 && !result && <small className="step-count" dir="ltr">{step + 1} / {level.steps.length}</small>}
            {boss && !result && (
              <div className="boss-bar">
                <span>{step + 1} من {level.rounds.length}</span>
                <div><i key={`${attempt}-${step}`} style={{ animationPlayState: busy || !arrived ? 'paused' : 'running' }} onAnimationEnd={bossMiss} /></div>
              </div>
            )}
            {bubble}
          </div>
          {(!film || result) && <Scene buddy={player} level={level} art={round?.art ?? level.statements?.[step].art} solved={solved} won={Boolean(result)} misses={misses} step={step} enter={ENTER[level.bg] ?? 'enter'} arrived={arrived} onArrive={setArrived} />}
          {result && !dev && <WinChest chests={trial.win ? trial.win.chests ?? [] : waitingChests(progress)} owner={ownerKey(player, epoch)} progress={progress} onOpenChest={onOpenChest} />}
        </section>

        <HelpSlot value={watching || answered || solved || !arrived ? null : helpSlot}>
          {result ? (
            <WinPanel number={number} result={result} go={go} onNext={onNext} onRetry={onRetry} />
          ) : scene ? (
            <div className="answers" inert={watching || answered || !arrived} key={step}>
              <ChoiceBoard level={scene} seed={number * 10 + step} pay={pay} onSolved={stepSolved} onMiss={miss} />
            </div>
          ) : boss ? (
            <div className="answers" inert={!arrived}>
              <ChoiceBoard key={`${attempt}-${step}`} level={round} seed={number * 10 + step + attempt} onSolved={bossHit} onMiss={bossMiss} />
            </div>
          ) : (
            <div className="answers" inert={watching || !arrived}>
              <Board key={String(arrived)} level={level} seed={number} step={step} setStep={setStep} pay={pay} onSolved={win} onMiss={miss} onFault={() => setFaults((f) => f + 1)} />
            </div>
          )}
        </HelpSlot>
      </div>

      {dev && <DevBar number={number} go={go} onSkip={skip} />}
      {poor > 0 && <div key={poor} className="toast" role="status">معك {gems} زمردة، مش كافي</div>}
    </main>
  );
}
