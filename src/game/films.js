// مقاطع اللعبة (public/clips): to وقت ما بوقف الفيديو وبطلع السؤال، وبعد الجواب بكمّل للآخر
const STOP = {
  mlg: 3.2, slime: 3.2, hay: 3.2, totem: 3.2, dig: 4.2, creeper: 4.2, bed: 4, anvil: 3.35, pearl: 3.7,
  obsidian: 3.7, pig: 3.5, charged: 3.5, tntwater: 4.4, sandtorch: 3.2, sunzombie: 4, enderman: 3.6, cat: 3.6,
  portal: 3.5, golem: 3.5, wither: 3.5, snowman: 3.5,
};

// مقاطع اليوتيوبرز: أي ملف mp4 بنحط بمجلد src/clips باسم اليوتيوبر بشتغل لحاله
const added = import.meta.glob('../clips/*.mp4', { eager: true, query: '?url', import: 'default' });

export function filmOf(item) {
  if (item?.film) return { src: `/clips/${item.film}.mp4`, to: STOP[item.film] };
  const own = item?.who && added[`../clips/${item.who}.mp4`];
  return own ? { src: own } : null;
}
