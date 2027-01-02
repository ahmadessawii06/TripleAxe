import { Crown } from './Crown';
import { ROUNDS } from './rules';
import './daily-tile.css';

// فوق الصندوق: باب التحدي المستحيل
export function DailyTile({ me, go }) {
  const daily = me?.daily;
  const won = daily?.round >= ROUNDS;
  const text = won ? 'كسرته!' : daily ? 'ارجع بكرا' : 'التحدي';
  return (
    <button className={`daily-tile${daily ? '' : ' daily-new'}`} onClick={() => go('daily')} aria-label={`التحدي المستحيل، ${won ? 'فزت اليوم' : daily ? 'الجاي بكرا' : 'معك محاولة اليوم'}`}>
      <Crown />
      <b>{text}</b>
    </button>
  );
}
