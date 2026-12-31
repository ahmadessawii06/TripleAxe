import { useState } from 'react';
import { TopBar } from './Bars';
import { Icon } from './Icon';
import { LevelPage } from './LevelPage';
import { EMPTY } from './lab';
import { WORLDS, WORLD_SIZE } from './levels';
import { BANDS, ROWS, average, bandsOf, coverage, familiesIn, kindsIn, reviewOf, share } from './adminStats';
import { sfx } from './sfx';
import './lab.css';
import './admin.css';

const TABS = { all: 'الملخص', kinds: 'الأنواع', hard: 'الصعوبة', levels: 'المراحل' };
const tap = (run) => () => { sfx('button'); run(); };

// الشريط بيقارن الأعداد ببعض، فالأكبر بيعبّي السطر
function Bar({ name, part, max, all, note, icon }) {
  return (
    <>
      <span className="adm-line">{icon && <Icon name={icon} size={18} />}<b>{name}</b><span>{part}</span><em>{share(part, all)}</em></span>
      <i className="adm-bar"><i style={{ width: `${(part / max) * 100}%` }} /></i>
      {note && <small>{note}</small>}
    </>
  );
}

function Stack({ rows }) {
  return (
    <span className="adm-stack">
      {bandsOf(rows).map((many, band) => many > 0 && <i key={band} className={`band-${band}`} style={{ flexGrow: many }}>{many / rows.length > 0.05 && many}</i>)}
    </span>
  );
}

function Numbers({ rows, onOpen }) {
  return <div className="adm-grid">{rows.map(({ n, band, boss }) => <button key={n} className={`band-${band}${boss ? ' adm-boss' : ''}`} aria-label={`المرحلة ${n}، ${BANDS[band]}${boss ? '، زعيم' : ''}`} onClick={() => onOpen(n)}>{n}</button>)}</div>;
}
