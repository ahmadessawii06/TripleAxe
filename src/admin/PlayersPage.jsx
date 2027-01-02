import { useEffect, useEffectEvent, useState } from 'react';
import { TopBar } from '../shared/Bars';
import { Heart } from '../shared/Icon';
import { nameOfHero } from '../hero/heroes';
import { ask, isDown } from '../player/online';
import { sfx } from '../shared/sfx';
import './lab.css';
import './admin.css';

const stateOf = ({ ready, locked, waiting }) => (locked ? 'مقفول شوي، حدا غلط كثير' : waiting ? 'عنده كود لسا ما استعمله' : ready ? 'عنده رقم سري' : 'لسا ما اختار رقم');

// اللاعبين، لأحمد بس: مين وين وصل، وكود جديد للي نسي رقمه
export default function PlayersPage({ player, gems, onBack }) {
  const [accounts, setAccounts] = useState(null);
  const [codes, setCodes] = useState({}); // الكود بيبين هون بس، ومرة وحدة
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState('');

  const explain = ({ error }) => setNote(isDown(error) ? 'ما في اتصال بالسيرفر، جرّب كمان شوي' : 'لازم تكون داخل بحساب أحمد');
  const show = (answer) => (answer.accounts ? setAccounts(answer.accounts) : explain(answer));
  const first = useEffectEvent(show);
  useEffect(() => { ask({ do: 'accounts', player }).then((answer) => first(answer)); }, [player]);

  const renew = async (who) => {
    sfx('button');
    setBusy(true);
    setNote('');
    const answer = await ask({ do: 'newCode', player, who });
    setBusy(false);
    if (!answer.code) return explain(answer);
    setCodes({ ...codes, [who]: answer });
    setCopied('');
    return show(await ask({ do: 'accounts', player }));
  };
  const copy = (who) => navigator.clipboard.writeText(codes[who].code).then(() => { sfx('good'); setCopied(who); }, () => {});

  return (
    <main className="lab admin">
      <TopBar title="اللاعبين" gems={gems} button="back" buttonLabel="رجوع" onButton={onBack} />
      <div className="lab-body">
        {note && <p className="adm-card" role="status">{note}</p>}
        {accounts?.map((one) => (
          <section key={one.id} className="adm-card adm-player">
            <div className="account">
              <i className="face" style={{ '--skin': `url(/images/hero/${one.id}.png)` }} />
              <p><b>{nameOfHero(one.id)}</b>{one.id === player ? 'إنت' : stateOf(one)}</p>
              <span>المرحلة {one.level}<br /><Heart size={16} /> {one.stars}</span>
            </div>
            {codes[one.id] && (
              <div className="adm-code" role="status">
                <strong dir="ltr">{codes[one.id].code}</strong>
                {navigator.clipboard && <button className="btn btn-quiet" onClick={() => copy(one.id)}>{copied === one.id ? 'انتسخ' : 'انسخ'}</button>}
                <p>ابعته لـ{nameOfHero(one.id)}. بكبس على اسمه، بعدها «نسيت رقمي»، وبكتبه وبختار رقم جديد. بشتغل مرة وحدة، لحد {codes[one.id].days} أيام.</p>
              </div>
            )}
            {one.id !== player && <button className="btn" disabled={busy} onClick={() => renew(one.id)}>{one.ready ? 'إعادة تعيين الرقم' : 'كود تفعيل جديد'}</button>}
          </section>
        ))}
        {accounts && <p className="adm-hint">الرقم السري محفوظ مشفّر وما حدا بقدر يشوفه. إذا حدا نسيه، أعطيه كود. تقدمه ما بتأثر، ورقمه القديم بضل شغال لحد ما يختار الجديد.</p>}
      </div>
    </main>
  );
}
