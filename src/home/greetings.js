import { CHEST_EVERY, ENDER_EVERY, chestsText, countOf, nearestShulker, starsText, waitingChests } from '../album/album';
import { nameOfHero } from '../hero/heroes';
import { LEVELS } from '../data/levels';
import { dayOf, helpsToday, readVisit, saveVisit } from '../player/progress';
import { starsOf } from '../player/online';

// كلام أحمد بالصفحة الرئيسية: سلام على حسب الوقت، وبعده جملة على حسب وضع اللاعب. كل جملة إلها رقم عشان ما تنعاد قريب
const REMEMBER = 14;
const pick = (list) => list[Math.floor(Math.random() * list.length)];
// بقلبين، بـ5 قلوب
const byStars = (n) => (n > 2 ? `بـ${starsText(n)}` : `ب${starsText(n)}`);
const levelsText = (n) => countOf(n, 'مرحلة', 'مرحلتين', 'مراحل', 'مرحلة');

function helloOf({ player, name, hour, away, first }) {
  if (player === 'ahmad' && Math.random() < 0.5) return pick(['أهلين يا أنا!', 'مين هالحلو؟ آه، هاد أنا!', 'أحمد بسلّم على أحمد!', 'لحظة، في اثنين مني؟']);
  if (away > 1) return pick([`${name}! وينك؟ صارلك ${countOf(away, 'يوم', 'يومين', 'أيام', 'يوم')} غايب`, `وأخيراً ${name} رجع!`, `اشتقنالك يا ${name}!`]);
  if (!first) return pick([`رجعت يا ${name}! كنت عارف`, `${name} مرة ثانية! حبيت`, 'ما قدرت تبعد، صح؟', `أهلين برجعتك يا ${name}!`, 'هيك إجيت! كنت بستناك']);
  if (hour < 5) return pick([`لسا صاحي يا ${name}؟`, `${name}! الدنيا ليل، والكريبر برا`]);
  if (hour < 12) return pick([`صباح الخير يا ${name}!`, `صباحو يا ${name}! فطرت؟`]);
  if (hour < 18) return pick([`أهلين ${name}!`, `مرحبا يا ${name}!`, `${name} وصل! وسّعوا الطريق`]);
  return pick([`مسا الخير يا ${name}!`, `مسا النور ${name}!`, `أهلين ${name}! جاهز لسهرة؟`]);
}

// جمل من وضع اللاعب هلا
function newsOf({ player, progress, players, dragon, gift }) {
  const { level } = progress;
  const list = [];
  const add = (key, ...texts) => list.push([key, pick(texts)]);
  const chests = waitingChests(progress).length;
  const toChest = CHEST_EVERY - ((level - 1) % CHEST_EVERY);
  const toEnder = ENDER_EVERY - ((level - 1) % ENDER_EVERY);
  const shulker = nearestShulker(progress, helpsToday(progress));
  if (level === 1) add('start', 'أول مرحلة سهلة، وبعدها بتحلو. يلا!');
  if (gift) add('gift', 'هديتك اليومية فوق. 30 زمردة ببلاش!', 'شايف الهدية اللي فوق؟ إلك، اكبسها!');
  if (chests) add('chests', `عندك ${chestsText(chests)} بالألبوم بدون فتح. كيف صابر؟`, `في ${chestsText(chests)} بستناك بالألبوم! شو رح يطلعلك؟`);
  if (level > 1 && level <= LEVELS.length) {
    if (toEnder <= 3) add('ender', `كمان ${levelsText(toEnder)} وبتاخد إندر تشست. 3 كروت!`);
    else if (toChest === 1) add('chest', 'مرحلة وحدة وبطلعلك صندوق. وحدة بس!');
    if (LEVELS[level - 1].hard) add('hard', `المرحلة ${level} صعبة. بحكيلك من هسا، ركّز!`, `المرحلة ${level} بتخوّف، بس زمردها ضعف!`);
    else add('next', `المرحلة ${level} بتستناك. بتجيبها بـ3 قلوب؟`);
  }
  if (shulker?.missing <= 3) add('shulker', `ناقصك ${starsText(shulker.missing)} لشولكر. ارجع للمرحلة ${shulker.level}!`);

  const mine = starsOf(progress.stars);
  const rivals = players.filter(({ id }) => id !== player).map(({ id, stars }) => ({ id, gap: stars - mine })).sort((a, b) => a.gap - b.gap);
  const ahead = rivals.find(({ gap }) => gap > 0);
  const near = rivals.filter(({ gap }) => gap <= 0).at(-1);
  if (player && ahead) {
    const gap = starsText(ahead.gap);
    const close = ahead.gap <= 6;
    if (ahead.id === 'ahmad') add('ahead', `أنا سابقك ${byStars(ahead.gap)}! الحقني إذا بتقدر`, ...(close ? [`بيني وبينك ${gap} بس. خايف منك!`] : []));
    else add('ahead', `${nameOfHero(ahead.id)} قدامك ${byStars(ahead.gap)}. معقول تسكتله؟`, ...(close ? [`${gap} بس وبتلحق ${nameOfHero(ahead.id)}!`] : []));
  }
  if (player && near && mine > 0) {
    const other = near.id === 'ahmad' ? null : nameOfHero(near.id);
    if (!near.gap) add('tie', other ? `إنت و${other} متعادلين! قلب واحد وبتسبقه` : 'أنا وإنت متعادلين! مين بسبق؟');
    else add('near', other ? `${other} وراك ${byStars(-near.gap)}. لا تنام!` : `إنت سابقني ${byStars(-near.gap)}. بس بلحقك!`);
  }
  if (player && dragon?.holder === player) add('dragon', 'التنين معك، والكل عينه عليه. زيد قلوبك!');
  return list;
}

const ANYTIME = [
  'مرحلة وحدة بس. هيك قلت لحالي مبارح، ولعبت 20',
  'غلطت؟ عادي. أنا مرة حفرت تحتي ووقعت باللافا',
  'نصيحة: اقرأ السؤال مرتين، والجواب بطلع لحاله',
  'سمعت صوت تسسس؟ لا لا، ولا إشي. العب',
  'اللي بوقف هلا، بكرا بلاقي الكل سابقه',
  'حاسس اليوم رح يطلعلك كرت أسطوري. حاسس بس!',
  'لو بتعرف شو مخبّي بالمراحل الجاي، ما بتقعد ثانية',
  'لا تضرب الإندرمان، ولا تستعجل بالجواب',
  'شد حالك! حتى الواردن بسمع دقات قلبك',
  'أنا واقف على كبسة العب. يلا، اكبسها ورجّني',
  'كل مرحلة بتخلصها، بصير اللي بعدها أحلى',
  '3 قلوب من أول مرة؟ فرجيني إنك قدها',
  'الستيف بنى بيت من التراب، وصار عنده قصر. ابدأ!',
  'بدي أشوفك اليوم بتكسر رقمك',
  'راسك مليان ماينكرافت. طلّع اللي فيه!',
  'إذا علقت، في لمبة. بس إنت مش محتاجها، صح؟',
  'كنت بدي أنام، بس قلت أستناك',
  'البطل مش اللي ما بغلط، البطل اللي بعيدها',
  'جرّب تغلبني اليوم. بوعدك ما بزعل، كثير',
  'الدجاجة بتوقع وبترفرف. وإنت كمان، ما بتوقع!',
].map((text, i) => [`any${i}`, text]);

// جملة ما انحكت قريب. آخر وحدة انحكت أبعدهم بترجع أول
function choose(list, said) {
  const fresh = list.filter(([key]) => !said.includes(key));
  return fresh.length ? pick(fresh) : null;
}

const daysBetween = (from, to) => Math.round((new Date(`${to}T12:00`) - new Date(`${from}T12:00`)) / 864e5);

// hello: سلام وبعده جملة. بدونها جملة بس (لما يكبس عليه)
export function ahmadSays(now, hello) {
  const { player, progress } = now;
  const visit = readVisit(player);
  const said = visit?.said ?? [];
  const date = new Date();
  const today = dayOf(date);
  const news = choose(newsOf(now), said.slice(-5)); // وضعه بتغيّر، فبنقدر نذكّره أسرع
  const any = choose(ANYTIME, said) ?? pick(ANYTIME);
  const [key, text] = news && Math.random() < 0.7 ? news : any;
  saveVisit(player, { day: today, said: [...said, key].slice(-REMEMBER) });
  if (!hello) return [text];
  const away = visit?.day ? daysBetween(visit.day, today) : 0;
  const name = nameOfHero(player) || progress.name || 'بطل';
  return [helloOf({ player, name, hour: date.getHours(), away, first: visit?.day !== today }), text];
}
