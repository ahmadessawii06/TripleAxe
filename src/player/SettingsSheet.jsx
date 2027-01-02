import { useState } from 'react';
import { PreviewsSheet } from '../admin/PreviewsSheet';
import { ResetButton } from './ResetButton';
import { nameOfHero } from '../hero/heroes';
import { canUseDev, wantsMotion } from './progress';
import { sfx } from '../shared/sfx';

// عند أحمد: لوحة المراحل واللاعبين وشرح اللعبة والبداية من جديد جوا «شوف الميزات»
export function SettingsSheet({ player, offline, onSwitch, progress, dev, onDev, onChange, onReset, onClose, onTour, onLab, onAdmin, onPlayers, onPreview }) {
  const [looking, setLooking] = useState(false); // قائمة الميزات

  const toggle = (key) => {
    onChange({ [key]: !progress[key] });
    sfx('button');
  };

  if (looking) return <PreviewsSheet onPick={onPreview} onBack={() => { sfx('button'); setLooking(false); }} onClose={onClose} onAdmin={onAdmin} onPlayers={onPlayers} onReset={onReset} />;

  return (
    <div className="sheet-back" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <section className="sheet" role="dialog" aria-modal="true" aria-labelledby="settings-title">
        <h2 id="settings-title">الإعدادات</h2>
        <div className="account">
          {player && <i className="face" style={{ '--skin': `url(/images/hero/${player}.png)` }} />}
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
        {canUseDev(player) && (
          <button className="btn btn-quiet" onClick={() => { sfx('button'); setLooking(true); }}>شوف الميزات</button>
        )}
        {dev && <button className="btn btn-quiet" onClick={onLab}>غرفة التجارب</button>}
        {!canUseDev(player) && <button className="btn btn-quiet" onClick={onTour}>شرح اللعبة</button>}
        {!canUseDev(player) && <ResetButton onReset={onReset} />}
        <button className="btn" onClick={onClose}>سكّر</button>
      </section>
    </div>
  );
}
