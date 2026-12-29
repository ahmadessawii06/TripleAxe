import { Gem, Icon } from './Icon';

export function TopBar({ title, gems, button, onButton, buttonLabel }) {
  return (
    <header className="topbar">
      <button className="icon-btn" onClick={onButton} aria-label={buttonLabel}><Icon name={button} size={24} /></button>
      <div className="title-wrap">
        <img src="/game/axes.webp" alt="" />
        <h1>{title}</h1>
        <img src="/game/axes.webp" alt="" />
      </div>
      <div className="gems" aria-label={`${gems} زمردة`}><Gem /><b key={gems}>{gems}</b></div>
    </header>
  );
}

const TABS = [['home', 'home', 'الرئيسية'], ['map', 'map', 'المراحل'], ['album', 'face', 'الألبوم'], ['rank', null, 'التصنيفات']];

export function TabBar({ active, go }) {
  return (
    <nav className="tabs">
      {TABS.map(([id, icon, label]) => (
        <button key={id} className="tab" aria-current={active === id ? 'page' : undefined} onClick={() => active !== id && go(id)}>
          {icon ? <Icon name={icon} size={26} /> : <img src="/game/trophy.webp" alt="" width="26" height="26" />}
          {label}
        </button>
      ))}
    </nav>
  );
}
