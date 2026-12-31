import { useState } from 'react';
import { nameOfHero } from './heroes';
import { canUseDev, wantsMotion } from './progress';
import { sfx } from './sfx';

export function SettingsSheet({ player, offline, onSwitch, progress, dev, onDev, onChange, onReset, onClose, onTour, onLab, onAdmin }) {
  const [confirming, setConfirming] = useState(false);
  const [stuck, setStuck] = useState(false);

  const toggle = (key) => {
    onChange({ [key]: !progress[key] });
    sfx('button');
  };

  return (
    <div className="sheet-back" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <section className="sheet" role="dialog" aria-modal="true" aria-labelledby="settings-title">
        <h2 id="settings-title">الإعدادات</h2>
        <div className="account">
          {player && <i className="face" style={{ '--skin': `url(/game/skin-${player}.png)` }} />}
          <p>
            <b>{player ? nameOfHero(player) : 'بدون حساب'}</b>
            {player ? (offline ? 'بدون نت، بنحفظ لما يرجع' : 'تقدمك محفوظ أونلاين') : 'محفوظ على هالتلفون بس'}
          </p>
          <button className="btn btn-quiet" onClick={() => { sfx('button'); onSwitch(); }}>{player ? 'بدّل اللاعب' : 'ادخل'}</button>
        </div>
        <button className="switch" role="switch" aria-checked={progress.sound} onClick={() => toggle('sound')}>الأصوات<i /></button>
        <button className="switch" role="switch" aria-checked={progress.vibrate} onClick={() => toggle('vibrate')}>الاهتزاز<i /></button>
        <button className="switch" role="switch" aria-checked={wantsMotion(progress)} onClick={() => { onChange({ motion: !wantsMotion(progress) }); sfx('button'); }}>الحركات<i /></button>
        {canUseDev(player) ? (
          <button className="switch" role="switch" aria-checked={dev} onClick={() => { onDev(); sfx('button'); }}>مود المطوّر<i /></button>
        ) : player && (
          <button className="switch switch-locked" role="switch" aria-checked={false} aria-disabled="true" onClick={() => sfx('locked')}><span>مود المطوّر <small>لأحمد بس</small></span><i /></button>
        )}
        {canUseDev(player) && <button className="btn btn-quiet" onClick={onAdmin}>لوحة المراحل</button>}
        <div className="sheet-row">
          <button className="btn btn-quiet" onClick={onTour}>شرح اللعبة</button>
          {dev && <button className="btn btn-quiet" onClick={onLab}>غرفة التجارب</button>}
        </div>
        <button
          className="danger"
          onClick={async () => {
            sfx(confirming ? 'remove' : 'locked');
            setConfirming(!confirming);
            setStuck(confirming && (await onReset()) === false);
          }}
        >
          {stuck ? 'لازم نت عشان تبدأ من جديد' : confirming ? 'أكيد؟ اكبس كمان مرة لمسح كل تقدمك' : 'ابدأ من المرحلة 1'}
        </button>
        <button className="btn" onClick={onClose}>سكّر</button>
      </section>
    </div>
  );
}
