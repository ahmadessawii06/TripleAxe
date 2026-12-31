const COLORS = { w: 'currentColor', y: '#ffc531', Y: '#d08f1c', c: '#5cecf0', C: '#23a6b5', b: '#a06a35', B: '#6b431d', r: '#ff5a5a', g: '#6fdc4a', G: '#2f8f37', n: '#3f9dff', s: '#d5dedb' };

const ART = {
  question: ['..wwwwww..', '.ww....ww.', '.......ww.', '......ww..', '....www...', '....ww....', '..........', '....ww....', '....ww....'],
  sound: ['....ww....', '...www..w.', 'wwwwww.w.w', 'wwwwww.w.w', 'wwwwww.w.w', 'wwwwww.w.w', '...www..w.', '....ww....'],
  pick: ['..ccccc...', '.cCCCCcc..', '.....bCcc.', '....bBbCc.', '...bB..Cc.', '..bB...Cc.', '.bB....Cc.', 'bB.....C..', 'B.........'],
  eye: ['...wwww...', '.wwwwwwww.', 'wwwkkkkwww', 'wwkkwwkkww', 'wwkkwkkkww', 'wwwkkkkwww', '.wwwwwwww.', '...wwww...'],
  face: ['..wwwwww..', '.wwwwwwww.', 'wwkwwwwkww', 'wwkwwwwkww', 'wwwwwwwwww', 'wkwwwwwwkw', 'wwkkkkkkww', '.wwwwwwww.', '..wwwwww..'],
  crown: ['y...yy...y', 'yy..yy..yy', 'yyyyyyyyyy', 'yyyyrryyyy', 'yyyyyyyyyy', 'YYYYYYYYYY'],
  check: ['..........', '.........w', '........ww', '.......ww.', 'w.....ww..', 'ww...ww...', '.ww.ww....', '..www.....', '...w......'],
  cross: ['ww......ww', 'www....www', '.www..www.', '..wwwwww..', '...wwww...', '..wwwwww..', '.www..www.', 'www....www', 'ww......ww'],
  order: ['w.wwwwwwww', '..........', '..........', 'w.wwwwww..', '..........', '..........', 'w.wwww....'],
  link: ['.www......', 'w...w.....', 'w...ww....', 'w...www...', '.www.ww...', '...ww.www.', '...www...w', '....ww...w', '.....w...w', '......www.'],
  grid: ['www.ww.www', 'www.ww.www', 'www.ww.www', '..........', 'www.ww.www', 'www.ww.www', '..........', 'www.ww.www', 'www.ww.www', 'www.ww.www'],
  number: ['..ww..ww..', '..ww..ww..', 'wwwwwwwwww', '..ww..ww..', '..ww..ww..', 'wwwwwwwwww', '..ww..ww..', '..ww..ww..'],
  star: ['....yy....', '....yy....', '...yyyy...', 'yyyyyyyyyy', '.yyyyyyyy.', '..yyyyyy..', '..yyyyyy..', '.yyy..yyy.', '.yy....yy.'],
  home: ['....ww....', '...wwww...', '..wwwwww..', '.wwwwwwww.', 'wwwwwwwwww', '.wwwwwwww.', '.www..www.', '.www..www.', '.www..www.'],
  map: ['.ww.......', '.wwwwwww..', '.wwwwwwwww', '.wwwwwwwww', '.wwwwwww..', '.ww.......', '.ww.......', '.ww.......', 'wwww......'],
  album: ['..wwwwwwww', '..w......w', 'wwwwwwww.w', 'wwwwwwww.w', 'ww.ww.ww.w', 'wwwwwwww.w', 'w......w.w', 'ww....wwww', 'wwwwwwww..'],
  rank: ['...wwww...', '...wwww...', '...wwww...', 'wwwwwww...', 'wwwwwww...', 'wwwwwwwwww', 'wwwwwwwwww', 'wwwwwwwwww', 'wwwwwwwwww'],
  gift: ['.www..www.', '.w.wwww.w.', 'wwwwwwwwww', 'wwwwwwwwww', '..........', 'wwww..wwww', 'wwww..wwww', 'wwww..wwww', 'wwww..wwww'],
  settings: ['..ww......', 'wwwwwwwwww', '..ww......', '......ww..', 'wwwwwwwwww', '......ww..', '...ww.....', 'wwwwwwwwww', '...ww.....'],
  heart: ['.ww....ww.', 'wwww..wwww', 'wwwwwwwwww', 'wwwwwwwwww', '.wwwwwwww.', '..wwwwww..', '...wwww...', '....ww....'],
  note: ['...wwwwwww', '...wwwwwww', '...ww...ww', '...ww...ww', '...ww...ww', '.wwww.wwww', 'wwwwwwwwww', 'wwww.wwww.', '.ww...ww..'],
  play: ['.www......', '.wwwww....', '.wwwwwww..', '.wwwwwwwww', '.wwwwwwwww', '.wwwwwww..', '.wwwww....', '.www......'],
  trash: ['...wwww...', '.wwwwwwww.', '..........', '.wwwwwwww.', '.w.w..w.w.', '.w.w..w.w.', '.w.w..w.w.', '.w.w..w.w.', '.wwwwwwww.'],
  search: ['..wwww....', '.w....w...', 'w......w..', 'w......w..', 'w......w..', '.w....w...', '..wwwwww..', '......www.', '.......www', '........ww'],
  retry: ['...www..ww', '.wwwwwwwww', '.ww...wwww', 'ww....wwww', 'ww........', 'ww......ww', '.ww....ww.', '.wwwwwwww.', '...wwww...'],
  lamp: ['...wwww...', '..wwwwww..', '.wwww..ww.', '.wwwww.ww.', '.wwwwwwww.', '..wwwwww..', '...wwww...', '..........', '...wwww...', '....ww....'],
  back: ['...ww.....', '...www....', '....www...', '.....www..', '......www.', '.....www..', '....www...', '...www....', '...ww.....'],
};

export function Icon({ name, size = 24, className = '' }) {
  const rows = ART[name];
  return (
    <svg className={className} width={size} height={size} viewBox={`0 ${(rows.length - 10) / 2} 10 10`} shapeRendering="crispEdges" aria-hidden="true">
      {rows.flatMap((row, y) =>
        [...row].map((c, x) => (COLORS[c] ? <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill={COLORS[c]} /> : null)),
      )}
    </svg>
  );
}

export const Gem = ({ size = 22 }) => <img src="/game/gem.webp" alt="زمرد" width={size} height={size} />;

export function Stars({ count, size }) {
  return (
    <span className="stars" role="img" aria-label={`${count} من 3 نجوم`}>
      {[1, 2, 3].map((n) => <Icon key={n} name="star" size={size} className={n > count ? 'star-off' : ''} />)}
    </span>
  );
}
export const Heart = ({ size = 22, off }) => <img src={`/game/heart-${off ? 'off' : 'front'}.png`} alt="" width={size} height={(size * 12) / 13} />;
