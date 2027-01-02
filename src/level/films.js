// مقاطع اللعبة (public/videos): to وقت ما بوقف الفيديو وبطلع السؤال، وبعد الجواب بكمّل للآخر
const STOP = {
  mlg: 3.2, slime: 3.2, hay: 3.2, totem: 3.2, dig: 4.2, creeper: 4.2, bed: 4, anvil: 3.35, pearl: 3.7,
  obsidian: 3.7, pig: 3.5, charged: 3.5, tntwater: 4.4, sandtorch: 3.2, sunzombie: 4, enderman: 3.6, cat: 3.6,
  portal: 3.5, golem: 3.5, wither: 3.5, snowman: 3.5,
};

export const filmOf = (item) => (item?.film ? { src: `/videos/${item.film}.mp4`, to: STOP[item.film] } : null);
