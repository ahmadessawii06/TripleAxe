import { Icon } from './Icon';
import { TabBar, TopBar } from './Bars';

export function RankPage({ progress, go }) {
  const stars = Object.values(progress.stars).reduce((sum, n) => sum + n, 0);
  return (
    <main className="rank">
      <img className="side side-left" src="/game/side-left.webp" alt="" />
      <img className="side side-right" src="/game/side-right.webp" alt="" />
      <TopBar title="التصنيفات" gems={progress.gems} button="back" buttonLabel="رجوع للرئيسية" onButton={() => go('home')} />
      <div className="rank-body">
        <img className="rank-cup" src="/game/trophy.webp" alt="" />
        <div className="rank-row">
          <div>
            <b>{progress.name || 'أنت'}</b>
            <span><Icon name="star" size={18} /> {stars} نجمة</span>
          </div>
          <strong><small>المرحلة</small>{progress.level}</strong>
        </div>
        <p>هون رح يظهر ترتيبك مع أخوك لما نشبك اللعبة أونلاين.</p>
      </div>
      <TabBar active="rank" go={go} />
    </main>
  );
}
