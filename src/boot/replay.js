const EVENT = 'tripleaxe-replay';

// بعيد الافتتاحية من الإعدادات. from: splash (الكاملة) أو quick (القصيرة) أو load (تكسير البلوكات)
export const replay = (from) => window.dispatchEvent(new CustomEvent(EVENT, { detail: from }));

export function onReplay(run) {
  const listen = ({ detail }) => run(detail);
  window.addEventListener(EVENT, listen);
  return () => window.removeEventListener(EVENT, listen);
}
