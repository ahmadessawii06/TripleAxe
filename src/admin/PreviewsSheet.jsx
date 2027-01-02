import { ResetButton } from '../player/ResetButton';
import { PREVIEWS } from './previews';
import './previews.css';

// شوف الميزات: كل ميزة بصورتها من اللعبة، ومقسومين حسب وين بتطلع
export const PreviewsSheet = ({ onPick, onAdmin, onPlayers, onReset, onBack, onClose }) => (
  <div className="sheet-back" onClick={(e) => e.target === e.currentTarget && onClose()}>
    <section className="sheet previews" role="dialog" aria-modal="true" aria-labelledby="previews-title">
      <h2 id="previews-title">شوف الميزات</h2>
      <div className="previews-list">
        {PREVIEWS.map(({ place, list }) => (
          <section key={place}>
            <h3>{place}</h3>
            {list.map((one) => (
              <button key={one.id} onClick={() => onPick(one)}>
                <img src={`/images/previews/${one.id}.webp`} alt="" />
                <b>{one.name}</b>
                <small>{one.note}</small>
              </button>
            ))}
          </section>
        ))}
        <section className="previews-tools">
          <h3>أدوات المطوّر</h3>
          <button className="btn btn-quiet" onClick={onAdmin}>لوحة المراحل</button>
          <button className="btn btn-quiet" onClick={onPlayers}>اللاعبين وأرقامهم</button>
          <ResetButton onReset={onReset} />
        </section>
      </div>
      <button className="btn" onClick={onBack}>رجوع</button>
    </section>
  </div>
);
