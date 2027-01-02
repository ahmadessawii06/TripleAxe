import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { artSrc, nameOf } from '../data/levels';
import { playSound, sfx, voiceOf } from '../shared/sfx';
import { orderText } from './rounds';

// لوحات الجولات. غلطة وحدة أو خلص الوقت: onFail(شو كان الصح). الوقت ماشي حتى لو طلع من اللعبة

const Pic = ({ id }) => <img className={`art art-${id[0]}`} src={artSrc(id)} alt={nameOf(id)} draggable="false" />;

function Clock({ seconds, onEnd }) {
  const end = useEffectEvent(onEnd);
  useEffect(() => {
    const timer = setTimeout(() => end(), seconds * 1000);
    return () => clearTimeout(timer);
  }, [seconds]);
  return <div className="time-bar"><i style={{ animationDuration: `${seconds}s` }} /></div>;
}

// بعد الجواب: لحظة يشوف فيها شو صار
function useVerdict(onPass, onFail) {
  const [verdict, setVerdict] = useState(null);
  const say = useEffectEvent(({ ok, text }) => (ok ? onPass() : onFail(text)));
  useEffect(() => {
    if (!verdict) return undefined;
    const timer = setTimeout(() => say(verdict), verdict.ok ? 900 : 1500);
    return () => clearTimeout(timer);
  }, [verdict]);
  const give = (ok, text) => {
    if (verdict) return;
    sfx(ok ? 'correct' : 'wrong');
    setVerdict({ ok, text });
  };
  return [verdict, give];
}

// ===== بيمرقوا ورا بعض (صوت أو صورة أو الثنين)، وبعدها رتّبهم =====
export function SongBoard({ round, onPass, onFail }) {
  const { beats, gap, answer, choices, seconds } = round;
  const [at, setAt] = useState(-1);
  const [picked, setPicked] = useState([]);
  const [verdict, give] = useVerdict(onPass, onFail);
  const asking = at >= beats.length;

  useEffect(() => {
    if (asking) return undefined;
    const voice = beats[at]?.voice;
    const hush = voice && playSound(voiceOf(voice), { vol: 0.95 });
    if (at >= 0 && !voice) sfx('flip');
    const timer = setTimeout(() => setAt(at + 1), at < 0 ? 900 : gap);
    return () => {
      clearTimeout(timer);
      hush?.();
    };
  }, [at, asking, beats, gap]);

  const pick = (id) => {
    if (verdict || picked.includes(id)) return;
    const next = [...picked, id];
    setPicked(next);
    if (answer[picked.length] !== id) give(false, orderText(answer));
    else if (next.length === answer.length) give(true);
    else sfx('letter', picked.length);
  };
  if (!asking) {
    const beat = beats[at];
    return (
      <div className="dare-stage" role="status" aria-label={`${Math.max(0, at + 1)} من ${beats.length}`}>
        <div key={at} className="dare-beat">{beat && (beat.pic ? <Pic id={beat.pic} /> : <span className="dare-waves"><i /><i /><i /><i /><i /></span>)}</div>
        <div className="dare-dots">{beats.map((_, i) => <i key={i} className={i <= at ? 'on' : ''} />)}</div>
      </div>
    );
  }
  return (
    <>
      {!verdict && <Clock seconds={seconds} onEnd={() => give(false, orderText(answer))} />}
      <div className="dare-slots">{answer.map((_, i) => <span key={i} className={picked[i] ? (picked[i] === answer[i] ? 'good' : 'bad') : ''}>{picked[i] && <Pic id={picked[i]} />}</span>)}</div>
      <div className="dare-grid">{choices.map((id) => <button key={id} className="pic" disabled={picked.includes(id)} onClick={() => pick(id)}><Pic id={id} /><span>{nameOf(id)}</span></button>)}</div>
    </>
  );
}

// ===== شوف الرسمة وابنيها =====
export function BuildBoard({ round, onPass, onFail }) {
  const { blocks, answer, show, seconds } = round;
  const [seen, setSeen] = useState(false);
  const [hand, setHand] = useState(blocks[0]);
  const [cells, setCells] = useState(() => answer.map(() => null));
  const [verdict, give] = useVerdict(onPass, onFail);

  useEffect(() => {
    const timer = setTimeout(() => setSeen(true), show);
    return () => clearTimeout(timer);
  }, [show]);

  const check = () => give(answer.every((id, i) => cells[i] === id), 'الرسمة ما طلعت زيها');
  const put = (i) => {
    if (!seen || verdict) return;
    sfx('dig');
    setCells(cells.map((id, n) => (n === i ? hand : id)));
  };
  const wall = seen && !(verdict && !verdict.ok) ? cells : answer;
  return (
    <>
      {seen ? !verdict && <Clock seconds={seconds} onEnd={check} /> : <div className="time-bar"><i style={{ animationDuration: `${show}ms` }} /></div>}
      <div className={`dare-wall${seen ? '' : ' showing'}`}>
        {wall.map((id, i) => <button key={i} className={verdict ? (cells[i] === answer[i] ? 'good' : 'bad') : ''} style={id ? { backgroundImage: `url(${artSrc(id)})` } : undefined} aria-label={`خانة ${i + 1}${id ? `: ${nameOf(id)}` : ''}`} onClick={() => put(i)} />)}
      </div>
      <div className={`dare-hand${seen ? '' : ' off'}`}>
        {blocks.map((id) => <button key={id} className={hand === id ? 'on' : ''} aria-label={nameOf(id)} aria-pressed={hand === id} disabled={!seen} style={{ backgroundImage: `url(${artSrc(id)})` }} onClick={() => { sfx('button'); setHand(id); }} />)}
      </div>
      <button className={`btn dare-done${seen ? '' : ' off'}`} disabled={!seen || Boolean(verdict) || cells.includes(null)} onClick={check}>خلّصت</button>
    </>
  );
}

// ===== وين الكريبر؟ =====
const SLOW = 400;
const FAST = 225;
export function ShellsBoard({ round, onPass, onFail }) {
  const { start, swaps, seconds } = round;
  const [spots, setSpots] = useState([0, 1, 2, 3, 4]); // مكان كل صندوق
  const [at, setAt] = useState(-2); // -2 الكريبر باين، -1 تخبى
  const [picked, setPicked] = useState(null);
  const [verdict, give] = useVerdict(onPass, onFail);
  const boxes = useRef([]);
  const time = SLOW - ((SLOW - FAST) * Math.max(0, at)) / swaps.length;
  const asking = at >= swaps.length;

  useEffect(() => {
    if (asking) return undefined;
    const timer = setTimeout(() => {
      const swap = swaps[at + 1];
      if (at >= -1 && swap) setSpots((all) => all.map((spot) => (spot === swap[0] ? swap[1] : spot === swap[1] ? swap[0] : spot)));
      if (at === -2) sfx('pop');
      else if (swap) sfx('flip');
      setAt(at + 1);
    }, at === -2 ? 1500 : at === -1 ? 500 : time + 35);
    return () => clearTimeout(timer);
  }, [at, asking, swaps, time]);

  // واحد بيمرق من فوق والثاني من تحت
  const before = useRef(spots);
  useLayoutEffect(() => {
    spots.forEach((spot, i) => {
      const from = before.current[i];
      if (from === spot) return;
      const up = from < spot ? -42 : 42;
      boxes.current[i].animate([{ transform: `translate(${(from - spot) * 100}%, 0)` }, { transform: `translate(${(from - spot) * 50}%, ${up}%)` }, { transform: 'translate(0, 0)' }], { duration: time, easing: 'ease-in-out' });
    });
    before.current = spots;
  }, [spots, time]);

  const pick = (i) => {
    if (!asking || verdict) return;
    setPicked(i);
    give(i === start, 'الكريبر كان بصندوق ثاني');
  };
  const open = at === -2 || verdict;
  return (
    <>
      {asking && !verdict ? <Clock seconds={seconds} onEnd={() => give(false, 'خلص الوقت')} /> : <div className="dare-gap" />}
      <div className="dare-shells" dir="ltr">
        {spots.map((spot, i) => (
          <button key={i} ref={(box) => { boxes.current[i] = box; }} style={{ left: `${spot * 20}%` }} className={picked === i ? (i === start ? 'good' : 'bad') : ''} disabled={!asking || Boolean(verdict)} aria-label={`صندوق ${spot + 1}`} onClick={() => pick(i)}>
            {i === start && <span className={open ? 'up' : ''}><Pic id="m:creeper" /></span>}
            <Pic id="b:chest" />
          </button>
        ))}
      </div>
      <p className="dare-hint">{asking ? 'وينه؟' : at < 0 ? 'هيو!' : 'ركّز...'}</p>
    </>
  );
}

// ===== أسئلة ورا بعض =====
export function QuickBoard({ round, onPass, onFail }) {
  const { asks, seconds } = round;
  const [n, setN] = useState(0);
  const [picked, setPicked] = useState(null);
  const [verdict, give] = useVerdict(onPass, onFail);
  const { ask, right, options, pics, art } = asks[n];
  const truth = `${ask} ${pics ? nameOf(right) : right}`;

  useEffect(() => {
    if (picked === null || verdict) return undefined;
    const timer = setTimeout(() => {
      setPicked(null);
      setN(n + 1);
    }, 260);
    return () => clearTimeout(timer);
  }, [picked, verdict, n]);

  const pick = (option) => {
    if (picked !== null || verdict) return;
    setPicked(option);
    if (option !== right) give(false, truth);
    else if (n === asks.length - 1) give(true);
    else sfx('letter', n);
  };
  const look = (option) => (picked === null && !verdict ? '' : option === right ? ' is-right' : option === picked ? ' is-wrong' : '');
  return (
    <>
      {picked === null && !verdict ? <Clock key={n} seconds={seconds} onEnd={() => give(false, truth)} /> : <div className="dare-gap" />}
      <div className="dare-ask" key={`ask-${n}`}>{art && <Pic id={art} />}<h2>{ask}</h2><small dir="ltr">{n + 1} / {asks.length}</small></div>
      <div className={pics ? 'dare-grid' : 'dare-options'}>
        {options.map((option) => (pics
          ? <button key={option} className={`pic${look(option)}`} onClick={() => pick(option)}><Pic id={option} /><span>{nameOf(option)}</span></button>
          : <button key={option} className={`option${look(option)}`} onClick={() => pick(option)}>{option}</button>))}
      </div>
    </>
  );
}

// ===== مين ما مرق؟ =====
export function GhostBoard({ round, onPass, onFail }) {
  const { turns, seconds } = round;
  const [n, setN] = useState(0);
  const [at, setAt] = useState(-1);
  const [picked, setPicked] = useState(null);
  const [verdict, give] = useVerdict(onPass, onFail);
  const { gap, line, right, options } = turns[n];
  const asking = at >= line.length;

  useEffect(() => {
    if (asking) return undefined;
    if (at >= 0) sfx('flip');
    const timer = setTimeout(() => setAt(at + 1), at < 0 ? 900 : gap);
    return () => clearTimeout(timer);
  }, [at, asking, gap]);
  useEffect(() => {
    if (picked === null || verdict) return undefined;
    const timer = setTimeout(() => {
      setPicked(null);
      setAt(-1);
      setN(n + 1);
    }, 700);
    return () => clearTimeout(timer);
  }, [picked, verdict, n]);

  const truth = `اللي ما مرق: ${nameOf(right)}`;
  const pick = (id) => {
    if (picked !== null || verdict) return;
    setPicked(id);
    if (id !== right) give(false, truth);
    else if (n === turns.length - 1) give(true);
    else sfx('good');
  };
  if (!asking) {
    return (
      <div className="dare-stage">
        <div key={at} className="dare-beat">{at >= 0 && <Pic id={line[at]} />}</div>
        <div className="dare-dots">{turns.map((_, i) => <i key={i} className={i <= n ? 'on' : ''} />)}</div>
      </div>
    );
  }
  return (
    <>
      {picked === null && !verdict ? <Clock seconds={seconds} onEnd={() => give(false, truth)} /> : <div className="dare-gap" />}
      <p className="dare-hint">مين ما مرق؟</p>
      <div className="dare-grid dare-pairs">{options.map((id) => <button key={id} className={`pic${picked !== null || verdict ? (id === right ? ' is-right' : id === picked ? ' is-wrong' : '') : ''}`} onClick={() => pick(id)}><Pic id={id} /><span>{nameOf(id)}</span></button>)}</div>
    </>
  );
}
