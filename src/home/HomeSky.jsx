import { useEffect, useMemo, useState } from 'react';
import { Dove } from '../dove/Dove';
import { COO, STAY, arriving, calling, leaving, perching, resting } from '../dove/doveScripts';
import { Sea } from '../sea/Sea';
import { playSound, sfx } from '../shared/sfx';
import './home-sky.css';

const CLOUDS = [
  { at: '4cqw', top: '11%', size: '88px', time: '95s', late: '-20s' },
  { at: '72cqw', top: '15.5%', size: '64px', time: '70s', late: '-52s' },
  { at: '40cqw', top: '7%', size: '52px', time: '120s', late: '-84s' },
];
const Cloud = ({ at, top, size, time, late }) => (
  <svg className="cloud" viewBox="0 0 11 4" shapeRendering="crispEdges" style={{ '--at': at, top, width: size, animationDuration: time, animationDelay: late }}>
    <path d="M3 0h4v1h2v1h2v1H0V2h1V1h2z" fill="#f4f8f8" />
    <path d="M0 3h11v1H0z" fill="#c9d8dc" />
  </svg>
);

// الحمامة: بتيجي، بتوقف على شفرة، وبتروح. وكل مرة على شفرة غير
const NEXT = { away: 'in', in: 'sit', sit: 'out', coo: 'out', out: 'away' };
const TIME = { away: 8000, in: 2200, sit: STAY * 1000, coo: 1500, out: 1900 };
const OTHER = { left: 'right', right: 'left' };

const SCRIPTS = { away: () => null, in: (way) => arriving(way, TIME.in / 1000), sit: perching, coo: calling, out: leaving };

function Bird({ hurry, onCoo }) {
  const calm = document.documentElement.dataset.motion === 'less';
  const [{ step, side }, setBird] = useState({ step: calm ? 'sit' : hurry ? 'in' : 'away', side: 'left' });

  const script = useMemo(() => (calm ? resting : SCRIPTS[step])(side === 'left' ? 1 : -1), [calm, step, side]);

  useEffect(() => {
    if (calm && step === 'sit') return undefined;
    const timer = setTimeout(() => setBird({
      step: calm ? 'sit' : NEXT[step],
      side: step === 'out' ? OTHER[side] : side,
    }), TIME[step]);
    return () => clearTimeout(timer);
  }, [calm, step, side]);

  const tap = () => {
    if (step !== 'sit') return;
    sfx('flap');
    playSound('boot/dove', { from: COO });
    setBird({ step: 'coo', side });
    onCoo(side);
  };
  return <button className={`home-dove dove-${step} dove-${side}`} onClick={tap} tabIndex={step === 'sit' ? 0 : -1} aria-label="الحمامة"><Dove script={script} /></button>;
}

const GEMS = ['green', 'cyan', 'red'];

// السما والبحر وضو الأحجار والحمامة، كلهم بنفس قياس الصورة بالضبط
// onCoo(side): انكبس عالحمامة وهدلت. show: أحمد بده يشوف حمامة أو دولفين أو أكسولوتل هسا { id, sea, n }
export function HomeSky({ show, night, onCoo }) {
  const calm = document.documentElement.dataset.motion === 'less';
  return (
    <>
      {calm || <Sea key={show?.sea && show.n} show={show?.sea} night={night} />}
      <div className="home-clouds" aria-hidden="true">{CLOUDS.map((cloud) => <Cloud key={cloud.at} {...cloud} />)}</div>
      <div className="home-sky home-gems" aria-hidden="true">{GEMS.map((gem) => <i key={gem} className={`gem-${gem}`} />)}</div>
      <div className="home-sky"><Bird key={show?.id === 'bird' && show.n} hurry={show?.id === 'bird'} onCoo={onCoo} /></div>
    </>
  );
}
