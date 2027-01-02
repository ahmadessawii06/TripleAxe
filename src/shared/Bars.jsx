import { Gem, Icon } from './Icon';

export const Gems = ({ count }) => <div className="gems" aria-label={`${count} زمردة`}><Gem /><b key={count}>{count}</b></div>;

export function TopBar({ title, gems, button, onButton, buttonLabel, under, children }) {
  return (
    <header className="topbar">
      <div className="topbar-side">
        <button className="icon-btn" onClick={onButton} aria-label={buttonLabel}><Icon name={button} size={22} /></button>
        {children}
      </div>
      {under ? <div className="topbar-title"><h1>{title}</h1>{under}</div> : <h1>{title}</h1>}
      <Gems count={gems} />
    </header>
  );
}

// الكبسة الكبيرة بالنص، والألبوم والتصنيفات على الجوانب
export function Dock({ label, onPlay, go, chests = 0 }) {
  return (
    <nav className="dock">
      <button className="dock-side" onClick={() => go('album')}><Icon name="album" size={26} />الألبوم{chests > 0 && <span className="badge" role="img" aria-label={`${chests} صناديق`}>{chests}</span>}</button>
      <button className="btn" onClick={onPlay}>{label}</button>
      <button className="dock-side" onClick={() => go('rank')}><Icon name="rank" size={26} />الترتيب</button>
    </nav>
  );
}
