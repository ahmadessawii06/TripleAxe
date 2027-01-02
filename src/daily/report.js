import { ask } from '../player/online';
import { readStep, saveStep } from '../player/progress';

const AGAIN = 4000;
const TRIES = 5;

// بنحفظ وين وصل قبل ما نبعث، فلو قطع النت ما بيضيع فوز
export async function reportStep(player, step) {
  saveStep(player, step);
  for (let i = 0; i < TRIES; i++) {
    const answer = await ask({ do: 'dailyStep', player, ...step });
    const last = readStep(player);
    const newer = last && (last.run !== step.run || last.round > step.round || (last.over && !step.over));
    if (answer.state || ['used', 'bad'].includes(answer.error)) {
      if (!newer) saveStep(player, null);
      return answer.state ?? null;
    }
    if (newer || answer.error === 'login') return null;
    await new Promise((wait) => setTimeout(wait, AGAIN));
  }
  return null;
}
// أول ما تفتح اللعبة: إذا ضل إشي ما انبعث
export const reportLate = (player) => {
  const step = player && readStep(player);
  return step ? reportStep(player, step) : Promise.resolve(null);
};
