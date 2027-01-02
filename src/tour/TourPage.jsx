import { useEffect, useRef, useState } from 'react';
import { CardArt } from '../album/AlbumCard';
import { ChoiceBoard, CraftBoard } from '../games/Boards';
import { ChestOpening } from '../boxes/ChestOpening';
import { Crate } from '../boxes/Crate';
import { Hero } from '../hero/Hero';
import { HelpSlot } from '../level/helpSlot';
import { LetterBoard } from '../games/LetterBoard';
import { Typed } from '../shared/Typed';
import { WinStars } from '../level/WinPanel';
import { artSrc } from '../data/levels';
import { FRESH } from '../player/progress';
import { sfx } from '../shared/sfx';
import { TOUR_OWNER, tourFor } from './tour';
import { useGround } from '../level/useGround';
import './tour.css';

const BOARDS = { pics: ChoiceBoard, letters: LetterBoard, craft: CraftBoard };

// أول مرة باللعبة: أحمد بشرح، واللاعب بجرّب 3 مراحل وصندوق. ولا إشي من هون بنحفظ
export function TourPage({ player, onSkip, onDone }) {
  const [steps] = useState(() => tourFor(player));
  const [at, setAt] = useState(0);
  const [arrived, setArrived] = useState(false);
  const [said, setSaid] = useState(false); // خلّص حكي
  const [misses, setMisses] = useState(0);
  const [helps, setHelps] = useState(0);
  const [solved, setSolved] = useState(false);
  const [opening, setOpening] = useState(false);
  const [helpSlot, setHelpSlot] = useState(null);
  const page = useRef(null);
  const stage = useRef(null);
  useGround(page, stage);

  // لو تعلّق الرسم لأي سبب، أحمد بحكي لحاله
  useEffect(() => {
    const late = setTimeout(() => setArrived(true), 3000);
    return () => clearTimeout(late);
  }, []);

  const step = steps[at];
  const { level } = step;
  const stars = Math.max(1, 3 - misses - helps);
  const text = solved ? step.done(stars) : misses ? step.oops : step.text;
  const calm = document.documentElement.dataset.motion === 'less';
  const Board = level && BOARDS[level.kind];
  const tries = steps.filter((s) => s.level);

  const next = () => {
    if (at === steps.length - 1) return onDone();
    setAt(at + 1);
    setSaid(false);
    setMisses(0);
    setHelps(0);
    setSolved(false);
    setOpening(false);
    return undefined;
  };
  const answer = () => {
    sfx('button');
    if (step.chest) setOpening(true);
    else next();
  };
  const miss = () => {
    sfx('wrong');
    setMisses(misses + 1);
    setSaid(false);
  };
  const win = () => {
    sfx('correct');
    for (let i = 0; i < stars; i++) setTimeout(() => sfx('star', i), 450 + i * 300);
    setSolved(true);
    setSaid(false);
  };
  // المساعدة هون ببلاش
  const pay = () => {
    sfx('hint');
    setHelps(helps + 1);
    return true;
  };

  return (
    <main ref={page} className="level tour">
      <img className="level-bg" src="/images/backgrounds/forest.webp" alt="" draggable="false" />
      <header className="topbar">
        <div className="topbar-side"><span ref={setHelpSlot} /></div>
        <h1>{level ? `تجربة ${tries.indexOf(step) + 1} من ${tries.length}` : 'شرح اللعبة'}</h1>
        <button className="tour-skip" onClick={onSkip}>تخطّي</button>
      </header>

      <div className={`level-body${level ? ` board-${level.kind}` : ''}`}>
        <section className="stage" ref={stage} onClick={() => arrived && setSaid(true)}>
          {solved && <WinStars key={at} stars={stars} />}
          {arrived && <div className="bubble" key={`${at}-${misses}-${solved}`} role="status"><Typed text={text} all={said || calm} onDone={() => setSaid(true)} /></div>}
          <div className="scene">
            <Hero className="hero-stage" play={solved ? 'cheer' : misses ? 'shake' : at ? 'say' : 'walk-in wave'} cue={`${at}-${misses}`} onArrive={setArrived} />
            <span className="tour-props" key={at} aria-hidden="true">
              {level?.art?.map((id) => <img key={id} className={`prop prop-${id[0]}`} src={artSrc(id)} alt="" />)}
              {step.crate && <Crate kind={step.crate} unit={7} />}
              {step.cards?.map((id) => <CardArt key={id} id={id} level={2} />)}
            </span>
          </div>
        </section>

        <HelpSlot value={level && !solved ? helpSlot : null}>
          <div className="answers" key={`${at}-${solved}`}>
            {level && !solved
              ? <Board level={level} seed={at} pay={level.kind === 'pics' ? undefined : pay} onSolved={win} onMiss={miss} />
              : <button className="btn tour-reply" disabled={!said} onClick={answer}>{step.reply ?? 'افتحه!'}</button>}
          </div>
        </HelpSlot>
      </div>

      {opening && <ChestOpening owner={TOUR_OWNER} progress={FRESH} chest={step.chest} onOpened={() => {}} onClose={next} />}
    </main>
  );
}
