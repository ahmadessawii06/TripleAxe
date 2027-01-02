import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { loadSound, playSound, setSoundEnabled, sfx } from '../shared/sfx';
import { loadGame, settings } from './load';
import { COO, LANDED, QUICK_AT, SPLASH_AT } from '../dove/doveScripts';
import { buildDove } from '../dove/doveModel';
import { BigA } from './BigA';
import { Burst } from './Burst';
import { DoveTale } from './DoveTale';
import { Friend } from './Friend';
import { HANDS } from './hands';
import { ACTS, CSS_TIMES, END, HUNG, KING_LANDS, QUICK_END, QUICK_TIMES, SIGN } from './times';
import { saveOpening, sawOpening } from '../player/progress';
import { onReplay } from './replay';
import { HomeArt } from '../home/HomeArt';
import { Icon } from '../shared/Icon';
import { isNight } from '../shared/daylight';
import { LogoScene } from './LogoScene';
import { Wall } from './Wall';
import { STUDIO, TEAM } from './studio';
import './boot.css';

const TICK = 26; // كل قديش بزيد الشريط 1%
const FULL = 1500; // على قد انفجار التوتيم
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

// المتصفح بمنع الصوت قبل أول لمسة، فبنوخذها هون عشان الشعار يطلع بصوته
const Gate = ({ onStart }) => (
  <button className="boot-gate" autoFocus onClick={onStart}>
    <img src="/images/boot/axe.svg" alt="" draggable="false" />
    <span>المس الشاشة</span>
  </button>
);

const NOTHING = [];
const Face = ({ id, at }) => <i className={`boot-face${id === 'amer' ? ' boot-plain' : ''}`} style={{ '--skin': `url(/images/hero/${id}.png)`, animationDelay: `${at}s` }} />;

// quick: القصيرة، الكل بمكانه من الأول
const Splash = ({ quick }) => (
  <div className="boot-splash" style={quick ? QUICK_TIMES : CSS_TIMES} role="img" aria-label={`${STUDIO}: أكرم وأحمد وعامر`}>
    <LogoScene quick={quick}><Friend id="ahmad" acts={quick ? NOTHING : ACTS.ahmad} /></LogoScene>
    <span className="boot-team">
      {TEAM.map((one, i) => (
        <span key={one.id} style={{ '--i': i, '--color': one.color }}>
          <span className="boot-stand">{one.id !== 'ahmad' && <>{!quick && <Friend id={one.id} acts={ACTS[one.id]} onHand={HANDS[one.id]} />}<Face id={one.id} at={quick ? -1 : HUNG[one.id]} /></>}<Letter {...one} /></span>
          <span className="boot-chips" aria-hidden="true">{CHIPS.map((style, n) => <i key={n} style={style} />)}</span>
          <b>{one.name}</b>
        </span>
      ))}
    </span>
    <span className="boot-studio" dir="ltr">{STUDIO.split(' ').map((word) => (word === 'A' ? <BigA key={word} /> : <span key={word}>{word}</span>))}</span>
    <DoveTale quick={quick} />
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

// كل صوت مع مشهده. صوت الحمامة ملف لحاله وأوله سكوت لحد الهديل
const SCORE = [
  [0, 'boot/studio'],
  [KING_LANDS, 'world/mace-smash_ground', { vol: 0.55 }],
  [SPLASH_AT + LANDED - COO, 'boot/dove'],
  ...Object.values(HUNG).map((at) => [at, 'world/item_frame-add_item']),
  [SIGN, 'boot/dove', { from: COO }, 1.8], // هديلة وحدة بس
];
const QUICK_SCORE = [[0, 'boot/studio'], [QUICK_AT + LANDED - COO, 'boot/dove', undefined, 4.4]];
const playLogo = (quick) => {
  const stops = [];
  const timers = (quick ? QUICK_SCORE : SCORE).map(([at, name, how, long]) => setTimeout(() => {
    const stop = playSound(name, how);
    stops.push(stop);
    if (long) timers.push(setTimeout(stop, long * 1000));
  }, at * 1000));
  return () => {
    timers.forEach(clearTimeout);
    stops.forEach((stop) => stop());
  };
};

// أول إشي بشوفه اللاعب: اسم الفريق، وبعده شريط بعبّي على قد ما اللعبة تحمّلت فعلاً
export default function Boot() {
  const [{ level, sound, motion }] = useState(settings);
  const [stage, setStage] = useState(sound ? 'gate' : 'splash'); // gate → splash → load → leave → play
  const [lap, setLap] = useState(0); // «شوف الميزات»: القصة بتعيد حالها لحد ما يكبس رجوع. 0 = الافتتاحية العادية
  const [quick, setQuick] = useState(sawOpening); // شافها كاملة اليوم؟ القصيرة بتكفي
  const hush = useRef(null);
  const [real, setReal] = useState(0);
  const [shown, setShown] = useState(0);
  const [game, setGame] = useState(null); // { Root }
  const [failed, setFailed] = useState(false);

  useLayoutEffect(() => {
    document.documentElement.dataset.motion = motion ? 'full' : 'less';
    setSoundEnabled(sound);
    if (sound) [...SCORE.map(([, name]) => name), 'world/totem-use'].forEach((name) => loadSound(name));
    buildDove();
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

  useEffect(() => {
    if (stage === 'load' && !quick) saveOpening();
  }, [stage, quick]);

  const ready = Boolean(game) && shown >= 100;
  useEffect(() => {
    const long = (quick ? QUICK_END : END) * 1000;
    if (stage === 'splash' && lap) {
      const again = setTimeout(() => {
        hush.current = playLogo(quick);
        setLap(lap + 1);
      }, long);
      return () => clearTimeout(again);
    }
    const [next, wait] = { splash: ['load', long], load: ready ? ['leave', FULL] : [], leave: ['play', FADE] }[stage] ?? [];
    if (!next) return undefined;
    const timer = setTimeout(() => setStage(next), wait);
    return () => clearTimeout(timer);
  }, [stage, ready, lap, quick]);

  // وصل 100%: صوت التوتيم
  useEffect(() => {
    if (ready) playSound('world/totem-use', { vol: 0.8 });
  }, [ready]);

  useEffect(() => onReplay((from) => {
    const tale = from !== 'load';
    setLap(tale ? 1 : 0);
    setQuick(from === 'quick');
    if (!tale) setShown(0);
    setStage(tale ? 'splash' : 'load');
    if (tale) hush.current = playLogo(from === 'quick');
  }), []);

  const started = useRef(false);
  const start = async () => {
    if (started.current) return;
    started.current = true;
    sfx('button'); // لازم صوت مع اللمسة نفسها، وإلا الآيفون بمنع اللي بعده
    await Promise.race([Promise.all(['boot/studio', 'boot/dove'].map(loadSound)), new Promise((late) => setTimeout(late, WAIT))]);
    playLogo(quick);
    setStage('splash');
  };

  const leaveTale = () => {
    hush.current?.();
    sfx('button');
    setLap(0);
    setStage('play');
  };

  const playing = stage === 'leave' || stage === 'play' || lap > 0; // اللعبة بتضل تحت القصة، عشان يرجع لنفس القائمة
  return (
    <>
      {playing && <game.Root />}
      {stage !== 'play' && (
        <div className={`boot boot-at-${stage}`}>
          <div className="app">
            {stage === 'gate' && <Gate onStart={start} />}
            {stage === 'splash' && <Splash key={lap} quick={quick} />}
            {stage === 'splash' && lap > 0 && <button className="icon-btn boot-back" aria-label="رجوع" onClick={leaveTale}><Icon name="back" /></button>}
            {(stage === 'load' || stage === 'leave') && (
              <main className={`home${isNight() ? ' home-night' : ''}`}>
                <HomeArt night={isNight()} />
                <div className="boot-top" />
                <h1>الفأس الثلاثي</h1>
                <Wall shown={shown} />
                {ready && <Burst />}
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
