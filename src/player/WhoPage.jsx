import { useEffect, useEffectEvent, useLayoutEffect, useState } from 'react';
import { Hero } from '../hero/Hero';
import { Heart, Icon } from '../shared/Icon';
import { HEROES, nameOfHero } from '../hero/heroes';
import { adopt, ask, isDown, starsOf } from './online';
import { FRESH, loadAccount, newAccount, oldProgress, retireOld, saveAccount, wantsMotion } from './progress';
import { setSoundEnabled, sfx } from '../shared/sfx';

const ENTER = { amer: 'swoop-in', ahmad: 'drop-in', akram: 'left-dash-in' };
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];
const EASY = /^(\d)\1{3}$|^1234$|^4321$|^0123$/;
const TITLES = { pin: 'رقمك السري', code: 'كود التفعيل', fresh: 'اختار رقم سري', again: 'اكتبه كمان مرة' };
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function WhoPage({ onEnter, onGuest }) {
  const [device] = useState(() => ({ ...FRESH, ...oldProgress() }));
  const [ready, setReady] = useState(null); // مين عنده رقم سري. null: لسا ما رد السيرفر
  const [down, setDown] = useState(false);
  const [who, setWho] = useState(null);
  const [step, setStep] = useState('pin');
  const [typed, setTyped] = useState('');
  const [keep, setKeep] = useState({}); // الكود والرقم الجديد لحد ما يخلص التفعيل
  const [note, setNote] = useState('');
  const [wait, setWait] = useState(0);
  const [busy, setBusy] = useState(false);
  const [mood, setMood] = useState({ play: '', cue: 0 });
  const [claim, setClaim] = useState(null); // تقدم قديم عالجهاز، بنسأل إذا إله

  useLayoutEffect(() => {
    document.documentElement.dataset.motion = wantsMotion(device) ? 'full' : 'less';
    setSoundEnabled(device.sound);
  }, [device]);

  // بنسأل كل شوي: ممكن حدا فعّل حسابه من تلفون ثاني، أو السيرفر كان مش واصل
  useEffect(() => {
    let timer;
    const look = () => ask().then(({ players }) => {
      setDown(!players);
      if (players) setReady(players.filter((p) => p.ready).map((p) => p.id));
      timer = setTimeout(look, 5000);
    });
    look();
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!wait) return undefined;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const act = (play) => setMood((m) => ({ play, cue: m.cue + 1 }));
  const to = (next, text = '') => {
    setStep(next);
    setTyped('');
    setNote(text);
  };
  const pick = (id) => {
    if (who || !ready) return;
    sfx('button');
    setWho(id);
    setWait(0);
    setMood((m) => ({ play: 'wave', cue: m.cue + 1 }));
    to(ready.includes(id) ? 'pin' : 'code');
  };
  const back = () => {
    sfx('button');
    setKeep({});
    if (step === 'code' && ready.includes(who)) to('pin');
    else setWho(null);
  };

  const wrong = (text) => {
    sfx('wrong');
    navigator.vibrate?.(60);
    act('shake');
    setTyped('');
    setNote(text);
  };
  const explain = ({ error, left, wait: seconds }) => {
    if (error === 'locked') {
      setWait(seconds);
      return wrong('');
    }
    if (error === 'wrong') return wrong(left ? `مش هاد. ضايل ${left === 1 ? 'محاولة' : left === 2 ? 'محاولتين' : `${left} محاولات`}` : 'مش هاد');
    return wrong(isDown(error) ? 'ما في اتصال، جرّب كمان شوي' : 'صار خطأ، جرّب كمان مرة');
  };

  // داخل: حساب الجهاز (ممكن فيه لعب لسا ما انبعث) أو حساب جديد من السيرفر
  const welcome = ({ state }) => {
    const account = loadAccount(who) ?? newAccount(state);
    saveAccount(who, account);
    sfx('win');
    act('cheer');
    const old = oldProgress();
    setTimeout(() => (old ? setClaim({ account, old }) : onEnter(who)), 900);
  };

  const submit = async (value) => {
    if (step === 'fresh') {
      if (EASY.test(value)) return wrong('سهل كثير، اختار غيره');
      setKeep({ ...keep, pin: value });
      return to('again');
    }
    if (step === 'again' && value !== keep.pin) {
      wrong('');
      return to('fresh', 'ما طلعوا نفس الرقم، اختار من جديد');
    }
    setBusy(true);
    const answer = await ask(step === 'pin' ? { do: 'login', player: who, pin: value } : { do: 'code', player: who, code: keep.code ?? value, pin: keep.pin });
    if (answer.state) return welcome(answer);
    setBusy(false);
    if (answer.ok) {
      setKeep({ code: value });
      sfx('correct');
      act('nod');
      return to('fresh');
    }
    if (step === 'again') {
      setKeep({});
      to('code');
    }
    return explain(answer);
  };

  const size = step === 'code' ? 6 : 4;
  const press = (key) => {
    if (!who || busy || wait || claim) return;
    if (key === 'del') {
      sfx('remove');
      return setTyped(typed.slice(0, -1));
    }
    const value = typed + key;
    if (value.length > size) return;
    sfx('letter', value.length);
    setNote('');
    setTyped(value);
    if (value.length === size) submit(value);
  };
  const onKey = useEffectEvent((e) => {
    if (/^\d$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace') press('del');
    else if (e.key === 'Escape' && who && !busy) back();
  });
  useEffect(() => {
    const listen = (e) => onKey(e);
    window.addEventListener('keydown', listen);
    return () => window.removeEventListener('keydown', listen);
  }, []);

  const answerClaim = (mine) => {
    sfx(mine ? 'gem' : 'button');
    if (mine) {
      saveAccount(who, adopt(claim.account, claim.old, FRESH.gems));
      retireOld();
    }
    onEnter(who);
  };

  return (
    <div className="app">
      <main className={`who${who ? ' who-picked' : ''}`}>
        <header>
          {who && !busy && <button className="icon-btn" onClick={back} aria-label="رجوع"><Icon name="back" size={22} /></button>}
          <h1>{who ? `أهلاً ${nameOfHero(who)}` : 'مين إنت؟'}</h1>
        </header>

        <div className="who-stage">
          {HEROES.map(({ id, name }, i) => (
            <button key={id} className={`who-hero who-${i}${who === id ? ' who-me' : who ? ' who-away' : ''}`} disabled={!ready || Boolean(who)} onClick={() => pick(id)}>
              <Hero id={id} tappable={false} yaw={who === id ? 0 : (i - 1) * -0.35} play={who === id ? mood.play : ENTER[id]} cue={who === id ? mood.cue : 0} />
              <b>{name}</b>
            </button>
          ))}
        </div>

        {!who && (
          <div className={`who-guest${down ? ' who-down' : ''}`}>
            {down && <p role="status">مش قادرين نوصل للسيرفر. بنجرب لحالنا كل شوي.</p>}
            <button className="btn btn-quiet" onClick={() => { sfx('button'); onGuest(); }}>العب بدون حساب</button>
          </div>
        )}

        {who && !claim && (
          <section className="who-pad" aria-label={TITLES[step]}>
            <h2>{TITLES[step]}</h2>
            <div className={`pin${note || wait ? ' pin-bad' : ''}`} dir="ltr" role="img" aria-label={`كتبت ${typed.length} من ${size}`}>
              {Array.from({ length: size }, (_, i) => <i key={i} className={i < typed.length ? 'on' : ''} />)}
            </div>
            <p role="status">{wait ? `محاولات كثيرة. جرّب بعد ${clock(wait)}` : note || (step === 'code' ? 'اطلبه من أحمد، 6 أرقام' : step === 'fresh' ? '4 أرقام بتتذكرهم، وما تعطيهم لحدا' : '')}</p>
            <div className="keys" dir="ltr">
              {KEYS.map((k, i) => (k
                ? <button key={i} className="tile" disabled={busy || wait > 0} aria-label={k === 'del' ? 'امسح' : k} onClick={() => press(k)}>{k === 'del' ? '⌫' : k}</button>
                : <span key={i} />))}
            </div>
            {(step === 'pin' || step === 'code') && (
              <button className="who-forgot" disabled={busy} onClick={() => { sfx('button'); to(step === 'pin' ? 'code' : 'pin'); }}>{step === 'pin' ? 'نسيت رقمي' : 'عندي رقم سري'}</button>
            )}
          </section>
        )}

        {claim && (
          <section className="who-pad who-claim" role="dialog" aria-label="تقدم قديم">
            <h2>هاد التقدم إلك؟</h2>
            <p>لقينا لعب قديم على هالتلفون، قبل ما يصير في حسابات.</p>
            <div>
              <span><Icon name="map" size={22} />المرحلة {claim.old.level}</span>
              <span><Heart size={22} />{starsOf(claim.old.stars)} قلب</span>
            </div>
            <button className="btn" onClick={() => answerClaim(true)}>آه، ضيفه لحسابي</button>
            <button className="btn btn-quiet" onClick={() => answerClaim(false)}>لأ، لغيري</button>
          </section>
        )}
      </main>
    </div>
  );
}
