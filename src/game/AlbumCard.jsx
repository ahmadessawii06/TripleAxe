import { DRAGON, TOP, cardOf } from './album';
import { artSrc } from './levels';
import './album.css';

const FLAKES = Array.from({ length: 9 }, (_, i) => ({ left: `${(i * 41 + 7) % 96}%`, animationDelay: `${-(i * 0.83) % 4}s`, animationDuration: `${3 + (i % 3)}s` }));
// الصورة بإطار درجتها. التنين هو الوحيد اللي بتحرك
export function CardArt({ id, level = 1, still = false }) {
  const rarity = cardOf(id)[1];
  return (
    <span className={`card-art art-${rarity}${level >= 3 ? ' art-shine' : ''}${level >= TOP ? ' art-top' : ''}`}>
      <img src={still && id === DRAGON ? '/art/ice-dragon-still.webp' : artSrc(id)} alt="" loading="lazy" draggable="false" />
      {rarity === 'ice' && !still && <span className="snow" aria-hidden="true">{FLAKES.map((style, i) => <i key={i} style={style} />)}</span>}
    </span>
  );
}

export const NewSign = () => <span className="new-sign"><b>جديد</b></span>;

// شريط خبرة ماينكرافت: كل خانة نسخة، ولما يتعبّى بطلع المستوى
export function XpBar({ level, filled, size, gain = false, ice = false }) {
  return (
    <span className={`xp${ice ? ' xp-ice' : ''}`} role="img" aria-label={level ? `مستوى ${level}، ${filled} من ${size}` : `${filled} من ${size}`} dir="ltr">
      <b key={level ?? filled}>{level ?? `${filled}/${size}`}</b>
      <span>{Array.from({ length: size }, (_, i) => <i key={i} className={i < filled ? `on${gain && i === filled - 1 ? ' xp-gain' : ''}` : ''} />)}</span>
    </span>
  );
}
