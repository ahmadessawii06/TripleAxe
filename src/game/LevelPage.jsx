import { useEffect, useRef, useState } from 'react';
import { TopBar } from './Bars';
import { ChoiceBoard, CraftBoard, MatchBoard, MemoryBoard, MultiBoard, NumberBoard, OrderBoard, TruthBoard } from './Boards';
import { BridgeBoard, CatchBoard, MineBoard, OddBoard, PeekBoard, PuzzleBoard, SimonBoard, WordsBoard } from './Games';
import { Clip } from './Clip';
import { DevBar } from './DevBar';
import { LetterBoard } from './LetterBoard';
import { Scene } from './Scene';
import { Icon } from './Icon';
import { WinSheet } from './WinSheet';
import { filmOf } from './films';
import { LEVELS, WORLDS, badgeOf, worldOf } from './levels';
import { sfx, stopClip } from './sfx';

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
};

// كم مرحلة ورا بعض بـ3 نجوم لحد هاي
function streakAt(saved, number, stars) {
  if (stars < 3) return 0;
  let n = number - 1;
  while (saved[n] === 3) n--;
  return number - n;
}

export function LevelPage({ number, progress, dev, gems, spend, buzz, go, onComplete }) {
  const level = LEVELS[number - 1];
  const boss = level.kind === 'boss';
  const [faults, setFaults] = useState(0);
  const [misses, setMisses] = useState(0);
  const [step, setStep] = useState(0); // رقم السؤال جوا الزعيم أو سلسلة صح/غلط
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false); // بوقف عداد الزعيم بين الأسئلة
  const [solved, setSolved] = useState(false);
  const [result, setResult] = useState(null);
  const [poor, setPoor] = useState(0);
  const [asked, setAsked] = useState(false); // المقطع وصل لوقت السؤال
  const [answered, setAnswered] = useState(false);
  const timer = useRef();

  useEffect(() => () => {
    clearTimeout(timer.current);
    stopClip();
  }, []);

  const miss = (cost = 1) => {
    sfx('wrong');
    buzz([60, 40, 60]);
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
    sfx('correct');
    buzz(40);
    setBusy(true);
    setSolved(true);
    const stars = Math.max(1, 3 - faults);
    timer.current = setTimeout(() => setResult({ stars, fresh: !dev && number === progress.level, streak: streakAt(progress.stars, number, stars), gems: onComplete(stars) }), level.shadow || level.zoom || level.solvedArt ? 1300 : 750);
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
    if (step === level.steps.length - 1) return win();
    setStep(step + 1);
    setAsked(false);
    setAnswered(false);
  };

  // الزعيم: أي غلطة أو انتهاء الوقت بترجعك لأول سؤال
  const bossMiss = () => {
    if (busy) return;
    miss();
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
  const film = filmOf(scene ?? level);
  const watching = Boolean(film) && !asked; // السؤال والأجوبة بطلعوا بس لما يوقف المقطع
  const question = round?.q ?? scene?.q ?? level.q;

  const stepSolved = () => {
    sfx('good');
    if (film) setAnswered(true);
    else timer.current = setTimeout(nextStep, 800);
  };

  return (
    <main className="level" style={{ '--c': WORLDS[worldOf(number)].color }}>
      <TopBar title={boss ? 'الزعيم' : `المرحلة ${number}`} gems={gems} button="back" buttonLabel="رجوع للمراحل" onButton={() => go('map')} />

      <div className={`level-body board-${level.kind}${watching ? ' watching' : ''}`}>
        <section className={`panel${film ? ' panel-film' : ''}`}>
          {scene && level.steps.length > 1 && <b className="step-count" dir="ltr">{step + 1} / {level.steps.length}</b>}
          {film ? (
            <>
              <div className="clip-head"><span className="chip"><Icon name={badgeOf(level).icon} size={18} />{badgeOf(level).label}</span></div>
              <Clip key={step} film={film} answered={answered} onAsk={() => setAsked(true)} onRevealed={nextStep} />
              {watching && <p className="clip-tip">ركّز منيح... 👀</p>}
            </>
          ) : <Scene level={level} art={round?.art ?? level.statements?.[step].art} solved={solved} misses={misses} />}
          {boss && (
            <div className="boss-bar">
              <span>{step + 1} من {level.rounds.length}</span>
              <div><i key={`${attempt}-${step}`} style={{ animationPlayState: busy ? 'paused' : 'running' }} onAnimationEnd={bossMiss} /></div>
            </div>
          )}
          {!watching && (level.hints
            ? <ul className="hints">{level.hints.map((hint) => <li key={hint}>{hint}</li>)}</ul>
            : <h2 className="question">{question}</h2>)}
        </section>

        {scene ? (
          <div className="answers" inert={watching || answered} key={step}>
            <ChoiceBoard level={scene} seed={number * 10 + step} pay={pay} onSolved={stepSolved} onMiss={miss} />
          </div>
        ) : boss ? (
          <div className="answers">
            <ChoiceBoard key={`${attempt}-${step}`} level={round} seed={number * 10 + step + attempt} onSolved={bossHit} onMiss={bossMiss} />
          </div>
        ) : (
          <div className="answers" inert={watching}>
            <Board level={level} seed={number} step={step} setStep={setStep} pay={pay} onSolved={win} onMiss={miss} onFault={() => setFaults((f) => f + 1)} />
          </div>
        )}
      </div>

      {dev && <DevBar number={number} go={go} onSkip={skip} />}
      {poor > 0 && <div key={poor} className="toast" role="status">معك {gems} زمردة، مش كافي</div>}
      {result && (
        <WinSheet
          number={number}
          level={level}
          result={result}
          go={go}
        />
      )}
    </main>
  );
}
