import { useState } from 'react';
import { sfx } from '../shared/sfx';

// ابدأ من المرحلة 1: لازم كبستين
export function ResetButton({ onReset }) {
  const [confirming, setConfirming] = useState(false);
  const [stuck, setStuck] = useState(false);
  return (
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
  );
}
