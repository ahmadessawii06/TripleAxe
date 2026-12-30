import { useState } from 'react';
import { DEV_AVAILABLE, wantsMotion } from './progress';
import { sfx } from './sfx';

export function SettingsSheet({ progress, dev, onDev, onChange, onReset, onClose }) {
  const [confirming, setConfirming] = useState(false);

  const toggle = (key) => {
    onChange({ [key]: !progress[key] });
    sfx('button');
  };

  return (
    <div className="sheet-back" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <section className="sheet" role="dialog" aria-modal="true" aria-labelledby="settings-title">
        <h2 id="settings-title">الإعدادات</h2>
        <label className="field">
          اسمك باللعبة
          <input value={progress.name} maxLength={16} placeholder="اكتب اسمك" onChange={(e) => onChange({ name: e.target.value })} />
        </label>
        <button className="switch" role="switch" aria-checked={progress.sound} onClick={() => toggle('sound')}>الأصوات<i /></button>
        <button className="switch" role="switch" aria-checked={progress.vibrate} onClick={() => toggle('vibrate')}>الاهتزاز<i /></button>
        <button className="switch" role="switch" aria-checked={wantsMotion(progress)} onClick={() => { onChange({ motion: !wantsMotion(progress) }); sfx('button'); }}>الحركات<i /></button>
        {DEV_AVAILABLE && (
          <button className="switch" role="switch" aria-checked={dev} onClick={() => { onDev(); sfx('button'); }}>مود المطوّر<i /></button>
        )}
        <button
          className="danger"
          onClick={() => {
            sfx(confirming ? 'remove' : 'locked');
            if (confirming) onReset();
            setConfirming(!confirming);
          }}
        >
          {confirming ? 'أكيد؟ اكبس كمان مرة لمسح كل تقدمك' : 'ابدأ من المرحلة 1'}
        </button>
        <button className="btn" onClick={onClose}>تمام</button>
      </section>
    </div>
  );
}
