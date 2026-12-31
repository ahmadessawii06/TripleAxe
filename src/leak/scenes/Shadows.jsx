import { EYES } from '../eyes';
import '../styles/shadows.css';

// ظل لاعب: راس وجسم وإيدين ورجلين، بدون ولا تفصيلة
function Shadow({ awake, color }) {
  return (
    <svg viewBox="0 0 16 32" className={awake ? 'awake' : ''} aria-hidden="true">
      <path d="M4 0h8v8h4v12h-4v12H4V20H0V8h4z" />
      <g fill={color}><rect x="5" y="4" width="2" height="1" /><rect x="9" y="4" width="2" height="1" /></g>
    </svg>
  );
}

export function Shadows({ step }) {
  return (
    <>
      <div className="leak-trio">{EYES.map((color, i) => <Shadow key={color} color={color} awake={step >= i + 2} />)}</div>
      <p key={step}>{step >= 6 ? 'وواحد منهم إنت' : step >= 5 ? 'في مكان بستنى 3' : ''}</p>
    </>
  );
}
