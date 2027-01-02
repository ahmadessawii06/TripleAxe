// npm run levels:accept — لما يكون تغيير المراحل مقصود
import { existsSync } from 'node:fs';
import { changedLevels, printsOf, savePrints, savedPrints } from './fingerprints.js';
import { close, load } from './load.js';

const { LEVELS } = await load('data/levels.js');
await close();
const before = existsSync(new URL('./levels.lock.json', import.meta.url)) ? savedPrints() : {};
const now = printsOf(LEVELS);
const changed = changedLevels(before, now);
savePrints(now);
console.log(changed.length ? `انحفظت ${changed.length} مرحلة: ${changed.join('، ')}` : 'ولا مرحلة تغيرت');
