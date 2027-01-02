// كلام اللعبة مع السيرفر، ودمج التقدم. الدمج دايماً بياخد الأحسن، فما بتضيع قلب

export async function ask(body) {
  try {
    const answer = await fetch('/api/game', body
      ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true, signal: AbortSignal.timeout(12000) }
      : { signal: AbortSignal.timeout(9000) });
    return await answer.json();
  } catch {
    return { error: 'offline' };
  }
}

export const isDown = (error) => ['offline', 'down', 'setup'].includes(error);
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) => n.toString(16).padStart(2, '0')).join('');
const latest = (a = '', b = '') => (a > b ? a : b);

export const starsOf = (stars) => Object.values(stars).reduce((sum, n) => sum + n, 0);
export function bestStars(a, b) {
  const best = { ...a };
  for (const [n, count] of Object.entries(b)) best[n] = Math.max(count, best[n] ?? 0);
  return best;
}

// حساب اللاعب عالجهاز:
//   progress  اللي بيشوفه اللاعب     base  آخر إشي أكّده السيرفر
//   outbox    زمرد مبعوث وما وصل تأكيده. بنعيد نفس العملية، والسيرفر بيحسبها مرة وحدة
export const hasNews = ({ progress, base }) =>
  progress.gems !== base.gems || progress.level > base.level || latest(progress.gift, base.gift) !== latest(base.gift) ||
  progress.show !== base.show || progress.legacy > base.legacy || progress.opened.some((id) => !base.opened.includes(id)) ||
  Object.entries(progress.stars).some(([n, count]) => count > (base.stars[n] ?? 0));

export function pack(account) {
  const { progress, base, outbox } = account;
  return outbox || progress.gems === base.gems ? account : { ...account, outbox: { op: newId(), gems: progress.gems - base.gems } };
}

export function syncBody(player, { progress, base, outbox }) {
  const { level, stars, gift, opened, legacy, show } = progress;
  return { do: 'sync', player, epoch: base.epoch, level, stars, gift, opened, legacy, show, ...outbox };
}

// رد السيرفر فوق اللي لعبه اللاعب بين ما وصل الرد
export function settle(account, sent, state, shown) {
  const { progress, base, outbox } = account;
  if (state.epoch < base.epoch) return account;
  if (state.epoch > base.epoch) return { progress: { ...progress, ...state, helped: undefined }, base: state, outbox: null };
  return {
    progress: {
      ...progress,
      level: Math.max(progress.level, state.level),
      stars: bestStars(progress.stars, state.stars),
      gift: latest(progress.gift, state.gift),
      opened: [...new Set([...state.opened, ...progress.opened])],
      legacy: Math.max(progress.legacy, state.legacy),
      wins: Math.max(progress.wins ?? 0, state.wins ?? 0),
      show: progress.show === base.show || progress.show === shown ? state.show : progress.show,
      gems: Math.max(0, progress.gems - base.gems - (sent?.gems ?? 0) + state.gems),
    },
    base: state,
    outbox: outbox && outbox.op !== sent?.op ? outbox : null,
  };
}

// تقدم قديم على الجهاز من قبل الحسابات، بينضاف على حساب صاحبه
export function adopt(account, old, startGems) {
  const { progress } = account;
  const isNew = progress.level === 1 && !starsOf(progress.stars);
  const gems = old.gems - startGems;
  return {
    ...account,
    progress: {
      ...progress,
      level: Math.max(progress.level, old.level),
      stars: bestStars(progress.stars, old.stars),
      gift: latest(progress.gift, old.gift),
      opened: [...new Set([...progress.opened, ...old.opened])],
      legacy: Math.max(progress.legacy, old.legacy),
      gems: Math.max(0, progress.gems + (isNew ? gems : Math.max(0, gems))),
    },
  };
}
