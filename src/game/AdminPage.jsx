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

function Review({ row, onClose, onPlay, onMove }) {
  const { n, level, band, score, world } = row;
  const [kind] = kindsIn([row]);
  return (
    <div className="sheet-back" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <section className="sheet adm-review" role="dialog" aria-modal="true" aria-labelledby="review-title">
        <h2 id="review-title">المرحلة {n}</h2>
        <p>{kind.label}، منطقة {WORLDS[world].name}. <b className={`adm-chip band-${band}`}>{BANDS[band]} {score}/10</b></p>
        {level.q && <h3>{level.q}</h3>}
        <dl>{reviewOf(level).map(([q, answer], i) => <div key={i}><dt>{q}</dt><dd>{answer}</dd></div>)}</dl>
        <div className="sheet-row">
          <button className="btn btn-quiet" disabled={n === 1} onClick={() => onMove(n - 1)}>السابقة</button>
          <button className="btn" onClick={onPlay}>جرّبها</button>
          <button className="btn btn-quiet" disabled={n === ROWS.length} onClick={() => onMove(n + 1)}>التالية</button>
        </div>
        <button className="btn btn-quiet" onClick={onClose}>سكّر</button>
      </section>
    </div>
  );
}
