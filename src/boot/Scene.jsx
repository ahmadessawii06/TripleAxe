import './scene.css';

// ورا الفريق: الفأس بلف وبطير، وبعدها بنزل عملاق ورا الحروف.
// الأوقات على قد الصوت (public/sfx/studio.mp3): اللفّة 0، الضربات 0.6 و0.92 و1.24، والكبيرة 1.72
const SPARKS = Array.from({ length: 26 }, (_, i) => {
  const turn = (i / 26) * Math.PI * 2 + (i % 3) * 0.13;
  const far = 120 + ((i * 47) % 130);
  return { '--x': `${Math.round(Math.cos(turn) * far)}px`, '--y': `${Math.round(Math.sin(turn) * far - 40)}px`, '--s': `${5 + ((i * 5) % 8)}px`, animationDelay: `${1.72 + (i % 4) * 0.02}s` };
});

export const Scene = () => (
  <span className="scene-back" aria-hidden="true">
    <i className="scene-ember" />
    <img className="scene-axe" src="/game/axe.svg" alt="" />
    <span className="scene-sparks">{SPARKS.map((style, i) => <i key={i} style={style} />)}</span>
    <img className="scene-spin" src="/game/axe.svg" alt="" />
  </span>
);
