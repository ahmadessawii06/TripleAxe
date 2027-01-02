import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { loadSound, playSound, setSoundEnabled, sfx } from '../game/sfx';
import { loadGame, settings } from './load';
import { Scene } from './Scene';
import { Wall } from './Wall';
import { STUDIO, TEAM } from './studio';
import './boot.css';

const SPLASH = 9200; // على قد صوت الشعار والحمامة (public/sfx)
const TICK = 26; // كل قديش بزيد الشريط 1%
const FULL = 900;
const WAIT = 2000; // أكثر إشي بنستنى ملف الصوت
const FADE = 500;
const TIP = 3000;
const TIPS = [
  'كل مرحلة لعبة شكل. اقرأ السؤال منيح!',
  'بدون ولا غلطة بتاخد 3 قلوب',
  'كل 3 مراحل بطلعلك صندوق خشب',
  '3 مراحل ورا بعض كلهم بـ3 قلوب؟ إلك شولكر',
  'الإندر تشست فيه 3 كروت، وما فيه ولا عادي',
  'علقت؟ اللمبة اللي فوق بتساعدك',
  'الكرت المكرر بيعلّي مستواه، فما في كرت بروح عالفاضي',
];

const LETTER = ['..###..', '.#####.', '##...##', '##...##', '#######', '#######', '##...##', '##...##'];
const CELLS = LETTER.flatMap((row, y) => [...row].flatMap((c, x) => (c === '#' ? { x, y, open: LETTER[y + 1]?.[x] !== '#', top: LETTER[y - 1]?.[x] !== '#' } : [])));

// حرف A من بلوكات، بلون صاحبه
const Letter = ({ color, dark }) => (
  <svg className="boot-letter" viewBox="0 0 7 8.9" shapeRendering="crispEdges" aria-hidden="true">
    {CELLS.map(({ x, y, open }) => open && <rect key={`${x}-${y}`} x={x} y={y + 0.9} width="1.02" height="1" fill={dark} />)}
    {CELLS.map(({ x, y, top }) => (
      <g key={`${x}-${y}`}>
        <rect x={x} y={y} width="1.02" height="1.02" fill={color} />
        {(x * 3 + y * 5) % 4 === 0 && <rect x={x} y={y} width="1.02" height="1.02" fill="#00000017" />}
        {top && <rect x={x} y={y} width="1.02" height=".24" fill="#ffffff8c" />}
      </g>
    ))}
  </svg>
);

const CHIPS = Array.from({ length: 8 }, (_, i) => ({ '--x': `${(i - 3.5) * 17 + ((i * 7) % 5) * 3}px`, '--h': `${-34 - ((i * 23) % 46)}px`, '--s': `${7 + ((i * 5) % 7)}px` }));

const Face = ({ id }) => <i className={`boot-face${id === 'amer' ? ' boot-plain' : ''}`} style={{ '--skin': `url(/game/skin-${id}.png)` }} />;

// المتصفح بمنع الصوت قبل أول لمسة، فبنوخذها هون عشان الشعار يطلع بصوته
const Gate = ({ onStart }) => (
  <button className="boot-gate" autoFocus onClick={onStart}>
    <img src="/game/axe.svg" alt="" draggable="false" />
    <span>المس الشاشة</span>
  </button>
);

// كل اسم بلون حرفه
const COLORED = Object.fromEntries(TEAM.map(({ id, name, color }) => [id, <span key={id} style={{ color }}>{name}</span>]));
const Splash = () => (
  <div className="boot-splash" role="img" aria-label={`${STUDIO}: أكرم وأحمد وعامر`}>
    <Scene />
    <span className="boot-team">
      {TEAM.map((one, i) => (
        <span key={one.id} style={{ '--i': i, '--color': one.color }}>
          <Face id={one.id} />
          <Letter {...one} />
          <span className="boot-chips" aria-hidden="true">{CHIPS.map((style, n) => <i key={n} style={style} />)}</span>
          <b>{one.name}</b>
        </span>
      ))}
    </span>
    <span className="boot-studio" dir="ltr">{STUDIO.split(' ').map((word) => <span key={word} className={word === 'A' ? 'boot-big' : undefined}>{word}</span>)}</span>
    <span className="boot-dove"><i className="dove" /><em>طورها الحمامة</em></span>
    <small>لعبة طوّرها {COLORED.ahmad}{' '}<br />هدية لـ{COLORED.akram} و{COLORED.amer} بنهاية المدرسة</small>
  </div>
);

function Bar({ shown, ready }) {
  const [tip, setTip] = useState(() => Math.floor(Math.random() * TIPS.length));
  useEffect(() => {
    const timer = setInterval(() => setTip((n) => (n + 1) % TIPS.length), TIP);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="boot-load">
      <p key={tip} className="boot-tip">{TIPS[tip]}</p>
      <div className={`boot-bar${ready ? ' boot-full' : ''}`} role="progressbar" aria-label="تحميل اللعبة" aria-valuenow={shown} aria-valuemin="0" aria-valuemax="100">
        <i style={{ width: `${shown}%` }} />
        <b dir="ltr">{shown}%</b>
      </div>
    </div>
  );
}

// أول إشي بشوفه اللاعب: اسم الفريق، وبعده شريط بعبّي على قد ما اللعبة تحمّلت فعلاً
export default function Boot() {
  const [{ level, sound, motion }] = useState(settings);
  const [stage, setStage] = useState(sound ? 'gate' : 'splash'); // gate → splash → load → leave → play
  const [real, setReal] = useState(0);
  const [shown, setShown] = useState(0);
  const [game, setGame] = useState(null); // { Root }
  const [failed, setFailed] = useState(false);

  useLayoutEffect(() => {
    document.documentElement.dataset.motion = motion ? 'full' : 'less';
    setSoundEnabled(sound);
    if (sound) ['studio', 'dove'].forEach(loadSound);
    new Image().src = '/game/dove.webp';
  }, [motion, sound]);

  useEffect(() => {
    let open = true;
    loadGame(level, (step) => open && setReal(Math.round(step * 100)))
      .then((Root) => open && setGame({ Root }))
      .catch(() => open && setFailed(true));
    return () => { open = false; };
  }, [level]);

  // الشريط بلحق التحميل الحقيقي بنعومة، وما بسبقه أبداً
  useEffect(() => {
    if (stage !== 'load' || shown >= real) return undefined;
    const timer = setTimeout(() => setShown((n) => Math.min(real, n + 1)), TICK);
    return () => clearTimeout(timer);
  }, [stage, shown, real]);

  const ready = Boolean(game) && shown >= 100;
  useEffect(() => {
    const [next, wait] = { splash: ['load', SPLASH], load: ready ? ['leave', FULL] : [], leave: ['play', FADE] }[stage] ?? [];
    if (!next) return undefined;
    const timer = setTimeout(() => setStage(next), wait);
    return () => clearTimeout(timer);
  }, [stage, ready]);

  const started = useRef(false);
  const start = async () => {
    if (started.current) return;
    started.current = true;
    sfx('button'); // لازم صوت مع اللمسة نفسها، وإلا الآيفون بمنع اللي بعده
    await Promise.race([Promise.all(['studio', 'dove'].map(loadSound)), new Promise((late) => setTimeout(late, WAIT))]);
    // صوت الحمامة ملف لحاله، وفيه سكوت لحد ما تنزل
    playSound('studio');
    playSound('dove');
    setStage('splash');
  };

  const playing = stage === 'leave' || stage === 'play';
  return (
    <>
      {playing && <game.Root />}
      {stage !== 'play' && (
        <div className={`boot boot-at-${stage}`}>
          <div className="app">
            {stage === 'gate' && <Gate onStart={start} />}
            {stage === 'splash' && <Splash />}
            {(stage === 'load' || stage === 'leave') && (
              <main className="home">
                <picture>
                  <source media="(max-height: 760px)" srcSet="/game/home-short.webp" />
                  <img className="home-art" src="/game/home.webp" alt="" draggable="false" />
                </picture>
                <div className="boot-top" />
                <h1>الفأس الثلاثي</h1>
                <Wall shown={shown} />
                {failed
                  ? <div className="boot-load"><p className="boot-tip">ما قدرنا نحمّل اللعبة. تأكد من النت</p><button className="btn" onClick={() => window.location.reload()}>جرّب كمان مرة</button></div>
                  : <Bar shown={shown} ready={ready} />}
              </main>
            )}
          </div>
        </div>
      )}
    </>
  );
}
