const COLORS = { w: '#fff', k: '#0a1210', y: '#ffd23f', Y: '#d9921a', c: '#5cecf0', C: '#23a6b5', b: '#a06a35', B: '#6b431d', r: '#ff5a5a', g: '#6fdc4a', G: '#2f8f37', n: '#3f9dff', s: '#d5dedb' };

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
  home: ['....ss....', '...ssss...', '..ssssss..', '.ssssssss.', 'ssssssssss', '.ssssssss.', '.sss..sss.', '.sss..sss.', '.sss..sss.'],
  map: ['gggggyyggg', 'gngggyyggg', 'nnngggyggg', 'gnngyyyggg', 'ggggyggggg', 'gyyyyggnng', 'gyggggnnng', 'GGGGGGGGGG'],
  trash: ['...wwww...', '.wwwwwwww.', '..........', '.wwwwwwww.', '.w.w..w.w.', '.w.w..w.w.', '.w.w..w.w.', '.w.w..w.w.', '.wwwwwwww.'],
  search: ['..wwww....', '.w....w...', 'w......w..', 'w......w..', 'w......w..', '.w....w...', '..wwwwww..', '......www.', '.......www', '........ww'],
  back: ['...ww.....', '...www....', '....www...', '.....www..', '......www.', '.....www..', '....www...', '...www....', '...ww.....'],
};

// أيقونات بأشكال مايلة، ما بتزبط على شبكة البكسل
const SHAPES = {
  play: <><path d="M2 1 9 5 2 9Z" fill="#ffd21f" stroke="#ffd21f" strokeLinejoin="round" /><path d="M2 5h7L2 9Z" fill="#e8a300" /></>,
  gear: (
    <g fill="none" stroke="#fff">
      <circle cx="5" cy="5" r="2.5" strokeWidth="1.9" />
      {[0, 45, 90, 135].map((a) => <path key={a} d="M5 .3v1.6M5 8.1v1.6" strokeWidth="1.9" transform={`rotate(${a} 5 5)`} />)}
    </g>
  ),
};

export function Icon({ name, size = 24, className = '' }) {
  if (SHAPES[name]) {
    return <svg className={className} width={size} height={size} viewBox="0 0 10 10" aria-hidden="true">{SHAPES[name]}</svg>;
  }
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
