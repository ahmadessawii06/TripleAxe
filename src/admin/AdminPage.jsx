import { useState } from 'react';
import { TopBar } from '../shared/Bars';
import { Icon } from '../shared/Icon';
import { LevelPage } from '../level/LevelPage';
import { EMPTY } from './lab';
import { WORLDS, WORLD_SIZE } from '../data/levels';
import { BANDS, ROWS, average, bandsOf, coverage, familiesIn, kindsIn, reviewOf, share } from './adminStats';
import { sfx } from '../shared/sfx';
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

// لوحة أحمد: كيف المراحل موزعة. ولا إشي من هون بنحفظ
export default function AdminPage({ progress, onSound, onBack }) {
  const [tab, setTab] = useState('all');
  const [world, setWorld] = useState(-1); // -1 = الموسم كله
  const [open, setOpen] = useState(''); // النوع المفتوح
  const [only, setOnly] = useState(-1); // صعوبة وحدة بس، بصفحة المراحل
  const [review, setReview] = useState(null);
  const [playing, setPlaying] = useState(0); // كل تجربة إلها رقم، عشان الإعادة تبدأ من الأول

  if (playing) {
    const stop = () => setPlaying(0);
    return (
      <LevelPage
        key={playing}
        player="ahmad"
        epoch={0}
        number={review}
        progress={EMPTY}
        gems={progress.gems}
        spend={() => true}
        buzz={(pattern) => progress.vibrate && navigator.vibrate?.(pattern)}
        sound={progress.sound}
        onSound={onSound}
        go={stop}
        onNext={stop}
        onRetry={() => setPlaying(playing + 1)}
        onOpenChest={() => {}}
        onComplete={() => 25}
      />
    );
  }

  const rows = world < 0 ? ROWS : ROWS.filter((row) => row.world === world);
  const count = (test) => rows.filter(test).length;
  const bands = bandsOf(rows);
  const kinds = kindsIn(rows);
  const families = familiesIn(rows);
  const byHard = kinds.map((kind) => ({ ...kind, mean: average(kind.rows) })).sort((a, b) => b.mean - a.mean);
  const look = (n) => { sfx('button'); setReview(n); };

  return (
    <main className="lab admin">
      <TopBar title="لوحة المراحل" gems={progress.gems} button="back" buttonLabel="رجوع" onButton={onBack} />
      <nav className="lab-tabs">
        {Object.entries(TABS).map(([id, name]) => <button key={id} aria-pressed={tab === id} onClick={tap(() => setTab(id))}>{name}</button>)}
      </nav>
      <label className="adm-where">
        المنطقة
        <select value={world} onChange={(e) => { sfx('button'); setWorld(Number(e.target.value)); }}>
          <option value={-1}>الموسم كله، {ROWS.length} مرحلة</option>
          {WORLDS.map(({ name }, i) => <option key={name} value={i}>{name}، من {i * WORLD_SIZE + 1} لـ {(i + 1) * WORLD_SIZE}</option>)}
        </select>
      </label>

      <div className="lab-body" key={tab}>
        {tab === 'all' && (
          <>
            <div className="adm-tiles">
              <p><b>{rows.length}</b>مرحلة</p>
              <p><b>{rows.reduce((sum, { asks }) => sum + asks, 0)}</b>سؤال وجولة</p>
              <p><b>{kinds.length}</b>نوع مختلف</p>
              <p><b>{average(rows)}</b>صعوبة من 10</p>
            </div>
            <section className="adm-card">
              <h2>عادي ولا صعب؟</h2>
              <ul>
                {[['مراحل عادية', (r) => !r.hard && !r.boss], ['معلّمة صعبة', (r) => r.hard && !r.boss], ['زعيم', (r) => r.boss && !r.hard], ['زعيم صعب', (r) => r.boss && r.hard]].map(([name, test]) => (
                  <li key={name}><Bar name={name} part={count(test)} max={rows.length} all={rows.length} /></li>
                ))}
              </ul>
            </section>
            <section className="adm-card">
              <h2>شو بيلعب اللاعب؟</h2>
              <ul>{families.map(({ id, rows: some }) => <li key={id}><Bar name={id} part={some.length} max={families[0].rows.length} all={rows.length} /></li>)}</ul>
            </section>
            <section className="adm-card">
              <h2>كم من ماينكرافت بيطلع هون؟</h2>
              <ul>{coverage(rows).map(({ name, seen, all }) => <li key={name}><Bar name={name} part={seen} max={all} all={all} note={seen === all ? `كلهم، ${all}` : `ناقص ${all - seen} من ${all}`} /></li>)}</ul>
            </section>
          </>
        )}

        {tab === 'kinds' && (
          <section className="adm-card">
            <h2>{kinds.length} نوع</h2>
            <p>اكبس على نوع عشان تشوف أرقام مراحله</p>
            <ul>
              {kinds.map(({ id, label, icon, rows: some }) => (
                <li key={id}>
                  <button className="adm-kind" aria-expanded={open === id} onClick={tap(() => setOpen(open === id ? '' : id))}>
                    <Bar name={label} icon={icon} part={some.length} max={kinds[0].rows.length} all={rows.length} note={`وحدة كل ${Math.round(rows.length / some.length)} مراحل تقريباً. الصعبة منهم: ${some.filter(({ hard }) => hard).length}`} />
                  </button>
                  {open === id && <Numbers rows={some} onOpen={look} />}
                </li>
              ))}
            </ul>
          </section>
        )}

        {tab === 'hard' && (
          <>
            <section className="adm-card">
              <h2>توزيع الصعوبة</h2>
              <Stack rows={rows} />
              <div className="adm-legend">{BANDS.map((name, band) => <p key={name}><i className={`band-${band}`} />{name}<b>{bands[band]}</b><em>{share(bands[band], rows.length)}</em></p>)}</div>
              <p>هاد تقدير من نوع المرحلة والوقت والحجم، مش من نتايج اللاعبين</p>
            </section>
            <section className="adm-card">
              <h2>منطقة منطقة</h2>
              <p>الرقم على اليسار هو معدل الصعوبة من 10</p>
              <ul>
                {WORLDS.map(({ name }, i) => {
                  const some = ROWS.filter((row) => row.world === i);
                  return <li key={name} className={world === i ? 'adm-here' : ''}><span className="adm-line"><b>{name}</b><span>{average(some)}</span></span><Stack rows={some} /></li>;
                })}
              </ul>
            </section>
            <section className="adm-card">
              <h2>من الأصعب للأسهل</h2>
              <ul>{byHard.map(({ id, label, mean }) => <li key={id}><span className="adm-line"><b>{label}</b><span>{mean}</span></span><i className="adm-bar"><i style={{ width: `${mean * 10}%` }} /></i></li>)}</ul>
            </section>
          </>
        )}

        {tab === 'levels' && (
          <section className="adm-card">
            <h2>{only < 0 ? rows.length : bands[only]} مرحلة</h2>
            <p>اكبس على رقم عشان تشوف السؤال والجواب. الإطار الأحمر زعيم</p>
            <div className="adm-bands">
              <button aria-pressed={only < 0} onClick={tap(() => setOnly(-1))}>الكل</button>
              {BANDS.map((name, band) => <button key={name} aria-pressed={only === band} onClick={tap(() => setOnly(band))}><i className={`band-${band}`} />{name}</button>)}
            </div>
            <Numbers rows={only < 0 ? rows : rows.filter(({ band }) => band === only)} onOpen={look} />
          </section>
        )}
      </div>

      {review && <Review row={ROWS[review - 1]} onClose={tap(() => setReview(null))} onPlay={tap(() => setPlaying(1))} onMove={look} />}
    </main>
  );
}
