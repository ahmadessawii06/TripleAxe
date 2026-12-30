import { Hero } from './Hero';
import { Icon } from './Icon';
import { TopBar } from './Bars';
import { HEROES } from './heroes';

export function RankPage({ progress, onBack }) {
  const stars = Object.values(progress.stars).reduce((sum, n) => sum + n, 0);
  return (
    <main className="rank">
      <TopBar title="الترتيب" gems={progress.gems} button="back" buttonLabel="رجوع" onButton={onBack} />
      <div className="rank-body">
        <div className="rank-row">
          <div>
            <b>{progress.name || 'أنت'}</b>
            <span><Icon name="star" size={18} /> {stars} نجمة</span>
          </div>
          <strong><small>المرحلة</small>{progress.level}</strong>
        </div>
        <p>هون رح يظهر ترتيبك مع أصحابك لما نشبك اللعبة أونلاين.</p>
        <h2>فريق الفأس الثلاثي</h2>
        <ul className="squad">
          {HEROES.map(({ id, name }) => <li key={id}><Hero id={id} tappable={false} yaw={0.25} play="wave" />{name}</li>)}
        </ul>
      </div>
    </main>
  );
}
