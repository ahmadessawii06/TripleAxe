import './styles/cube.css';

const SIDES = ['front', 'back', 'right', 'left', 'top', 'bottom'];

export function LeakCube({ skin }) {
  return (
    <span className="leak-cube">
      {SIDES.map((side) => <i key={side} className={`leak-${side}`} style={{ backgroundImage: `url(${skin})` }} />)}
    </span>
  );
}
