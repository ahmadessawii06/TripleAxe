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
