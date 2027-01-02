import { DRAGON, RARITIES, TOP, cardOf } from './album';
import { artSrc, nameOf } from '../data/levels';
import './album.css';

const FLAKES = Array.from({ length: 9 }, (_, i) => ({ left: `${(i * 41 + 7) % 96}%`, animationDelay: `${-(i * 0.83) % 4}s`, animationDuration: `${3 + (i % 3)}s` }));

export const Pips = ({ level }) => (
  <span className="pips" role="img" aria-label={`مستوى ${level} من ${TOP}`}>{Array.from({ length: TOP }, (_, i) => <i key={i} className={i < level ? 'on' : ''} />)}</span>
);

// الصورة بإطار درجتها. التنين هو الوحيد اللي بتحرك
export function CardArt({ id, level = 1, still = false }) {
  const rarity = cardOf(id)[1];
  return (
    <span className={`card-art art-${rarity}${level >= 3 ? ' art-shine' : ''}${level >= TOP ? ' art-top' : ''}`}>
      <img src={still && id === DRAGON ? '/images/bosses/dragon-still.webp' : artSrc(id)} alt="" loading="lazy" draggable="false" />
      {rarity === 'ice' && !still && <span className="snow" aria-hidden="true">{FLAKES.map((style, i) => <i key={i} style={style} />)}</span>}
    </span>
  );
}

export const NewSign = () => <span className="new-sign"><b>جديد</b></span>;

export const ShardIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M9 1 20 7 22 16 12 23 3 17 2 8Z" fill="#8fdcfa" stroke="#0d2c4b" strokeWidth="2" strokeLinejoin="round" />
    <path d="M9 1 20 7 12 11 2 8Z" fill="#f4fdff" />
    <path d="M12 11 20 7 22 16 12 23Z" fill="#4fb0de" />
  </svg>
);

// شريط التطوير: شارة المستوى، وكل خانة نسخة (أو قطعة ثلج)، وبآخره المستوى الجاي
export function XpBar({ rarity, level, filled, size, up = false, mini = false }) {
  const top = level >= TOP;
  return (
    <span className={`xp xp-${rarity}${top ? ' xp-top' : ''}${mini ? ' xp-mini' : ''}`} role="img" aria-label={`${level ? `مستوى ${level}، ` : ''}${top ? 'أعلى مستوى' : `${filled} من ${size}`}`}>
      {!mini && <b key={level} className={`xp-badge${level ? '' : ' xp-shard'}${up ? ' xp-pop' : ''}`}>{level || <ShardIcon />}</b>}
      <span key={`bar-${level}`} className="xp-track">
        <i className="xp-fill" style={{ width: `${(filled / size) * 100}%` }} />
        {!top && Array.from({ length: size - 1 }, (_, i) => <i key={i} className="xp-tick" style={{ right: `${((i + 1) / size) * 100}%` }} />)}
        <em dir={top ? undefined : 'ltr'}>{top ? 'أعلى مستوى' : `${filled}/${size}`}</em>
      </span>
      {level > 0 && !top && <b className="xp-next">{level + 1}</b>}
    </span>
  );
}

// كرت بالألبوم. level = 0 يعني لسا مش معه
export function AlbumCard({ id, level, note, art, onClick }) {
  const rarity = cardOf(id)[1];
  return (
    <button className={`mob mob-${rarity}${level ? '' : ' mob-locked'}`} aria-label={level ? `${nameOf(id)}، ${RARITIES[rarity].name}` : `كرت ${RARITIES[rarity].name} مقفول`} onClick={onClick}>
      {art || <CardArt id={id} level={level} still={!level} />}
      <span>{level || rarity === 'ice' ? nameOf(id) : '؟'}</span>
      {note ?? (level > 0 && <Pips level={level} />)}
    </button>
  );
}

// الكرت المعروض جنب اسم اللاعب
export const ShowCard = ({ show }) => <span className="show-card" title={nameOf(show.id)}><CardArt id={show.id} level={show.level} /></span>;
