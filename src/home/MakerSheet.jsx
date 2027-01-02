import { Friend } from '../boot/Friend';
import './maker.css';

const SIT = [{ at: 0.35, play: 'king-in' }];

// عن المطوّر: أحمد عالكرسي تبعه، زي بالافتتاحية
export const MakerSheet = ({ onClose }) => (
  <div className="sheet-back" onClick={(e) => e.target === e.currentTarget && onClose()}>
    <section className="sheet maker" role="dialog" aria-modal="true" aria-labelledby="maker-title">
      <div className="maker-king"><Friend id="ahmad" acts={SIT} /></div>
      <h2 id="maker-title">أحمد</h2>
      <b>مطوّر الفأس الثلاثي</b>
      <p>عملت هاللعبة هدية لأكرم وعامر بنهاية المدرسة.</p>
      <p>والحمامة بتحكي إنها هي اللي طورتها. لا تصدقوها!</p>
      <button className="btn" onClick={onClose}>سكّر</button>
    </section>
  </div>
);
