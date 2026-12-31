import { FACES, RECIPES, SOUNDS } from './bank';
import { MOBS } from './facts';
import { LEVELS, WORLDS, WORLD_SIZE, badgeOf, nameOf } from './levels';

// أرقام لوحة المطوّر. كلها محسوبة من المراحل نفسها، فأي تغيير بالمراحل بيبين لحاله

export const BANDS = ['سهل', 'وسط', 'صعب', 'صعب كثير'];

const FAMILIES = {
  معلومات: ['choice', 'pics', 'letters', 'truth', 'multi', 'match', 'order', 'versus', 'liar', 'boss_who'],
  أرقام: ['number', 'count'],
  'بلوكات وصور': ['zoom', 'peek', 'puzzle', 'odd'],
  أصوات: ['sound', 'ears', 'simon'],
  صناعة: ['craft', 'recipe'],
  'سرعة ومهارة': ['mine', 'bridge', 'catch', 'sort', 'tower', 'bow'],
  'تفكير وذاكرة': ['redstone', 'code', 'tubes', 'memory', 'words'],
  فيديوهات: ['clips', 'die', 'build'],
  زعماء: ['boss'],
};
const familyOf = Object.fromEntries(Object.entries(FAMILIES).flatMap(([name, kinds]) => kinds.map((kind) => [kind, name])));
