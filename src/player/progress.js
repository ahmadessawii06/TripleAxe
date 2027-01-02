import { withAlbum } from '../album/album';

const KEY = 'tripleaxe-progress-v1';
const DEV_KEY = 'tripleaxe-dev-mode';

// أحمد بس بيقدر يفعّله. بدون حساب: بس على جهاز التطوير
export const canUseDev = (player) => (player ? player === 'ahmad' : import.meta.env.DEV);
export function loadDevMode() {
  try {
    return localStorage.getItem(DEV_KEY) === '1';
  } catch {
    return false;
  }
}
export function saveDevMode(on) {
  try {
    localStorage.setItem(DEV_KEY, on ? '1' : '0');
  } catch {
    // التخزين مسكّر، بضل شغال لحد ما تسكّر الصفحة
  }
}

export const FRESH = { level: 1, gems: 60, stars: {}, gift: '', opened: [], legacy: 0, show: '', wins: 0, name: '', sound: true, vibrate: true };
const PLAYER_KEY = 'tripleaxe-player';
export const GUEST = 'guest'; // اختار يلعب بدون حساب. تقدمه بضل بمكانه عالجهاز
const OLD_KEY = 'tripleaxe-progress-before-login'; // نسخة احتياط من التقدم القديم، ما بتنمسح

export const dayOf = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false; // التخزين مسكّر (تصفح خفي مثلاً)، بنكمل بدون حفظ
  }
};
const remove = (key) => {
  try {
    localStorage.removeItem(key);
  } catch {
    // ما في تخزين أصلاً
  }
};

// التقدم اللي عالجهاز بدون حساب
function loadLocal() {
  const old = read(KEY);
  const saved = { ...FRESH, ...(old && withAlbum(old)) };
  // تاريخ الهدية كان ينحفظ كنص طويل
  if (saved.gift && !/^\d{4}-/.test(saved.gift)) saved.gift = dayOf(new Date(saved.gift));
  return saved;
}
export function oldProgress() {
  const old = loadLocal();
  return old.level > 1 || Object.keys(old.stars).length ? old : null;
}

export const savedPlayer = () => read(PLAYER_KEY);
export const savePlayer = (id) => (id ? write(PLAYER_KEY, id) : remove(PLAYER_KEY));

// آخر مرة عرفنا فيها مع مين التنين
export const seenDragon = (player) => read(`tripleaxe-dragon-${player}`);
export const sawDragon = (player, at) => write(`tripleaxe-dragon-${player}`, at);

// شرح أول مرة: بس للي لسا ما لعب ولا مرحلة، وما شافه على هالجهاز
const tourKey = (player) => `tripleaxe-tour-${player ?? 'guest'}`;
export const needsTour = (player, { level, stars }) => level === 1 && !Object.keys(stars).length && !read(tourKey(player));
export const sawTour = (player) => write(tourKey(player), true);

// لافتات القصة اللي قرأها عالخريطة
const storyKey = (player) => `tripleaxe-story-${player ?? 'guest'}`;
export const readStories = (player) => read(storyKey(player)) ?? [];
export const sawStory = (player, id) => write(storyKey(player), [...new Set([...readStories(player), id])]);

// آخر يوم فتح فيه اللعبة، وشو أحمد حكاله
const visitKey = (player) => `tripleaxe-visit-${player ?? 'guest'}`;
// التحدي المستحيل: آخر إشي ما وصل السيرفر لأن النت قطع، بنعيد نبعثه
const dailyKey = (player) => `tripleaxe-daily-${player}`;
// الافتتاحية الكاملة مرة باليوم عالجهاز، وباقي اليوم القصيرة
const OPENING_KEY = 'tripleaxe-opening';
export const sawOpening = () => read(OPENING_KEY) === dayOf(new Date());
export const saveOpening = () => write(OPENING_KEY, dayOf(new Date()));

export const readStep = (player) => read(dailyKey(player));
export const saveStep = (player, step) => (step ? write(dailyKey(player), step) : remove(dailyKey(player)));

export const readVisit = (player) => read(visitKey(player));
export const saveVisit = (player, visit) => write(visitKey(player), visit);

const accountKey = (player) => `${KEY}-${player}`;
export function loadAccount(player) {
  if (!player || player === GUEST) return { progress: loadLocal() };
  const account = read(accountKey(player));
  return account && { ...account, progress: withAlbum(account.progress), base: withAlbum(account.base) };
}
export const saveAccount = (player, account) => (player ? write(accountKey(player), account) : write(KEY, account.progress));

// أول دخول عالجهاز: الإعدادات من الجهاز والتقدم من السيرفر
export function newAccount(state) {
  const { sound, vibrate, motion } = loadLocal();
  return { progress: { ...FRESH, sound, vibrate, motion, ...state }, base: state, outbox: null };
}
// التقدم القديم صار إله صاحب: بننقله للاحتياط عشان ما ينضاف لحساب ثاني
export function retireOld() {
  const old = read(KEY);
  if (write(OLD_KEY, [...(read(OLD_KEY) ?? []), old])) remove(KEY);
}

// المساعدات اللي اندفعت اليوم بكل مرحلة. قلوبها بتضل ناقصة لبكرا، عشان ما حدا يكشف الجواب ويعيد فوراً
export const helpsToday = ({ helped }) => (helped?.day === dayOf(new Date()) ? helped.levels : {});
export const withHelp = (progress, level) => {
  const levels = helpsToday(progress);
  return { ...progress, helped: { day: dayOf(new Date()), levels: { ...levels, [level]: (levels[level] ?? 0) + 1 } } };
};

// الحركات شغالة عند الكل، حتى لو الجهاز مطفيها (توفير البطارية بطفيها لحاله). اللي ما بده بيطفيها من الإعدادات
export const wantsMotion = (progress) => progress.motion ?? true;

export const freshProgress = (keep) => ({ ...FRESH, gift: keep.gift, name: keep.name, sound: keep.sound, vibrate: keep.vibrate, motion: keep.motion });
