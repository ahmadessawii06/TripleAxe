import { ICE, albumOf, cardOf, lootOf, xpOf } from '../album/album';

export const isIce = (id) => cardOf(id)[1] === 'ice';

// بستاهل شاشة لحاله
export const special = ({ id, level, was }) => cardOf(id)[1] === 'legend' || (isIce(id) && level > was);

// شو تغيّر بالألبوم بعد هالصندوق
export function resultOf(owner, progress, chest) {
  const before = albumOf(owner, progress);
  const after = albumOf(owner, { ...progress, opened: [...progress.opened, chest] });
  const loot = lootOf(owner, chest);
  const cardAfter = (id) => ({ id, level: after.levels[id] ?? 0, was: before.levels[id] ?? 0, from: xpOf(before, id), to: xpOf(after, id) });
  const cards = loot.cards.map((id) => cardAfter(id));
  const ice = ICE.map(([id]) => cardAfter(id)).filter(({ level, was }) => level > was);
  // القطعة بمكانها بعد الصندوق، أو آخر قطعة بالكرت اللي كمل
  let piece = null;
  if (loot.shards && before.target) {
    piece = after.shards
      ? { card: after.target, index: after.shards - 1, need: after.need }
      : { card: ice.find(({ id }) => !loot.cards.includes(id))?.id ?? before.target, index: before.need - 1, need: before.need };
  }
  // كل كرت شريط، واللي بستاهل بياخد شاشة لحاله
  const steps = cards.flatMap((card, spin) => (special(card) ? [{ spin }, card] : [{ spin }]));
  if (piece) steps.push({ piece }, { piece, fit: true });
  steps.push(...ice.filter(({ id }) => !loot.cards.includes(id)).map((card) => ({ ...card, built: true })));
  return { cards, piece, steps };
}
