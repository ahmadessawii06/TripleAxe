import { ShowCard } from './AlbumCard';
import { Hero } from './Hero';
import { Icon } from './Icon';
import { TopBar } from './Bars';
import { albumOf, ownerKey, showOf } from './album';
import { HEROES, nameOfHero } from './heroes';
import { starsOf } from './online';
import { usePlayers } from './usePlayers';

const SPOTS = [1, 0, 2]; // الأول بالنص

function chaseText(rows, player) {
  const mine = rows.findIndex(({ id }) => id === player);
  const next = rows.slice(0, mine).findLast((row) => row.place < rows[mine].place);
  if (!next) return rows.some((row) => row.id !== player && row.place === 1) ? 'متعادلين عالقمة! نجمة وحدة بتحسمها' : 'إنت الأول! ضلك قدامهم';
  const gap = next.stars - rows[mine].stars;
  return gap ? `باقيلك ${gap === 1 ? 'نجمة' : gap === 2 ? 'نجمتين' : gap < 11 ? `${gap} نجوم` : `${gap} نجمة`} لتلحق ${nameOfHero(next.id)}` : `نفس نجوم ${nameOfHero(next.id)}، بس هو أبعد بالمراحل`;
}

export function RankPage({ player, epoch, progress, offline, onBack }) {
  const { players: online, dragon } = usePlayers(player);
  const rows = HEROES.map(({ id }) => {
    if (id === player) return { id, ready: true, stars: starsOf(progress.stars), level: progress.level, show: showOf(albumOf(ownerKey(player, epoch), progress).levels, progress.show, dragon?.holder === player) };
    return online.find((p) => p.id === id) ?? { id, ready: false, stars: 0, level: 0 };
  }).sort((a, b) => b.ready - a.ready || b.stars - a.stars || b.level - a.level);
  // نفس النجوم ونفس المرحلة = نفس المركز
  for (const row of rows) row.place = rows.findIndex((r) => r.stars === row.stars && r.level === row.level) + 1;

  return (
    <main className="rank">
      <TopBar title="الترتيب" gems={progress.gems} button="back" buttonLabel="رجوع" onButton={onBack} />
      <div className="rank-body">
        <p role="status">{!player ? 'ادخل بحسابك من الإعدادات عشان تنافس' : offline ? 'ما في نت، هاد آخر ترتيب وصلنا' : chaseText(rows, player)}</p>
        <ol className="podium">
          {rows.map(({ id, ready, place, stars, level, show }, i) => (
            <li key={id} className={`podium-${player ? place : 3}${id === player ? ' podium-me' : ''}`} style={{ order: SPOTS[i] }}>
              <Hero id={id} tappable={false} yaw={0.25} play={ready && place === 1 ? 'cheer' : 'wave'} />
              {player && ready && show && <ShowCard show={show} />}
              <div>
                {player && ready && <strong>{place}</strong>}
                <b>{nameOfHero(id)}</b>
                {ready ? <><span><Icon name="star" size={16} />{stars}</span><small>المرحلة {level}</small></> : player && <small>لسا ما بلّش</small>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
