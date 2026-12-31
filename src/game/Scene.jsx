import { useRef, useState } from 'react';
import { Hero } from './Hero';
import { Icon } from './Icon';
import { artSrc } from './levels';
import { playClip, sfx } from './sfx';

// كيف بتطير الأغراض: [ارتفاع القوس, لفّات, مدتها]
const FLIGHT = { throw: [45, 1, 360], lob: [110, -1, 440], kick: [80, 2, 460], summon: [150, 0, 480] };

// المشهد: أحمد بيدخل وبإيده أغراض السؤال، بيرميها وبتثبت بمكانها، وبعدها بيسأل. جنبه الأغراض أو الوحوش اللي بحكي عنها السؤال
export function Scene({ level, buddy, art, solved, won, misses, enter, arrived, onArrive, step = 0 }) {
  const [muted, setMuted] = useState(false);
  const [big, setBig] = useState(false);
  const shown = (solved && level.solvedArt) || art || level.art || [];
  const zooming = level.zoom && !solved;
  // قديش مقرّبين ووين. كل غلطة بتبعّد شوي، إلا لما يكونوا كذا سؤال ورا بعض
  const close = level.close;
  const scale = Math.max(1.4, (close === undefined ? 4.2 : 4.6) - (level.steps || level.rounds ? 0 : misses * 1.2));
  const focus = close === undefined ? undefined : `${18 + ((close * 37) % 64)}% ${18 + ((close * 53) % 64)}%`;

  const hasItems = zooming || level.kind === 'puzzle' || Boolean(level.clip) || shown.length > 0;

  const stage = useRef(null);
  const items = () => [...stage.current.querySelectorAll('[data-item]')];
  // مكان الغرض الأصلي بالمشهد، بدون الحركة اللي عليه
  const home = (el) => {
    let [x, y] = [el.offsetWidth / 2, el.offsetHeight / 2];
    for (let at = el; at && at !== stage.current; at = at.offsetParent) {
      x += at.offsetLeft;
      y += at.offsetTop;
    }
    return [x, y];
  };
  const carry = (x, y, grow) => {
    const hero = stage.current?.querySelector('.hero');
    if (!hero) return;
    const [middle, waist] = home(hero);
    const unit = hero.offsetHeight / 33;
    items().forEach((el, i) => {
      if (!el.offsetHeight) return;
      const [left, top] = home(el);
      const size = Math.min(0.8, (13 * unit) / Math.max(el.offsetHeight, el.offsetWidth));
      const dx = middle + (x - i * 3.5) * unit - left;
      const dy = waist + hero.offsetHeight / 2 - (y + 4 + i * 2) * unit - top;
      el.style.transform = `translate(${dx}px, ${dy}px) scale(${size * grow})`;
      el.style.visibility = 'visible';
    });
  };
  const release = (kind) => {
    const all = stage.current ? items() : [];
    const [arc, spins, time] = FLIGHT[kind] ?? [];
    if (!time || !all.length) return onArrive?.(true);
    const hero = stage.current.querySelector('.hero');
    const floor = home(hero)[1] + hero.offsetHeight / 2;
    const flights = all.map((el, i) => {
      const from = el.style.transform || 'scale(0)';
      const [x, y] = (from.match(/-?[\d.]+(?=px)/g) ?? [0, 0]).map(Number);
      const size = Number(from.match(/scale\(([\d.]+)/)?.[1] ?? 1);
      el.style.transform = '';
      el.style.visibility = 'visible';
      // بعض الصور إلها تكبير ثابت من التصميم
      const own = getComputedStyle(el).transform;
      const rest = own === 'none' ? '' : own;
      // بالشوتة: الغرض بيوقع عند رجله أول، وبعدها بيطير
      const fall = kind === 'kick' ? 0.28 : 0;
      const foot = floor - home(el)[1] - (el.offsetHeight * size) / 2;
      const steps = Array.from({ length: 13 }, (_, n) => {
        const k = n / 12;
        const go = Math.max(0, (k - fall) / (1 - fall));
        const start = fall ? y + (foot - y) * Math.min(1, k / fall) ** 2 : y;
        return { transform: `translate(${x * (1 - go)}px, ${start * (1 - go) - Math.sin(go * Math.PI) * arc}px) rotate(${-spins * 360 * go}deg) scale(${size + (1 - size) * go})`, offset: k * 0.74 };
      });
      return el.animate([...steps, { transform: rest || 'none', offset: 0.74 }, { transform: 'translateY(6%) scale(1.12, .84) ' + rest, offset: 0.83 }, { transform: 'translateY(-4%) scale(.96, 1.05) ' + rest, offset: 0.92 }, { transform: rest || 'none' }], { duration: time / 0.74, delay: i * 70, fill: 'backwards', easing: 'linear' });
    });
    // السؤال بيطلع لحظة ما ينزل آخر غرض
    setTimeout(() => {
      sfx('button');
      onArrive?.(true);
    }, time + (flights.length - 1) * 70);
  };

  return (
    <div ref={stage} className={`scene${arrived ? '' : ' scene-wait'}`}>
      <Hero className="hero-stage" loop={solved ? 'happy' : level.bg === 'ocean' ? 'water' : 'idle'} play={solved ? 'happy' : misses ? 'sad' : step ? 'nod say' : `${enter}${hasItems ? ' toss' : ''} say`} cue={`${misses}-${step}`} onArrive={onArrive} onCarry={carry} onRelease={release} />
      {solved && buddy && buddy !== 'ahmad' && <Hero id={buddy} className="scene-buddy" tappable={false} yaw={-0.2} loop="happy" play="cheer" />}
      {level.kind === 'puzzle' && !solved && (
        <button data-item className={`target${big ? ' target-big' : ''}`} aria-label={big ? 'صغّر الصورة' : 'كبّر الصورة الأصلية'} onClick={() => setBig(!big)}>
          <img src={level.image} alt="الصورة الأصلية" />
        </button>
      )}
      {zooming && (
        <span data-item className="scene-zoom">
          <img src={artSrc(level.zoom)} alt="" key={level.zoom} style={{ transform: `scale(${scale})`, transformOrigin: focus }} />
        </span>
      )}
      {level.clip && !solved && (
        <button data-item className="scene-play" aria-label="شغّل الصوت" onClick={() => setMuted(!playClip(level.clip))}><Icon name="sound" size={48} /></button>
      )}
      {!won && !zooming && !(level.clip && !solved) && shown.length > 0 && (
        <span className={`scene-props${solved || step ? ' scene-swap' : ''} count-${shown.length}${level.shadow && !solved ? ' scene-shadow' : ''}`} key={shown.join()}>
          {shown.map((id) => <img key={id} data-item className={`prop prop-${id[0]}`} src={artSrc(id)} alt="" />)}
        </span>
      )}
      {level.love && !won && <span className="hearts" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <img key={i} src={artSrc('i:heart')} alt="" style={{ '--i': i, '--x': `${(i * 37) % 100}%` }} />)}</span>}
      {muted && <span className="scene-muted" role="status">الصوت مكتوم من الإعدادات</span>}
    </div>
  );
}
