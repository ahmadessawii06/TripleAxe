import { DRAGON } from '../album/album';
import { HEROES } from '../hero/heroes';

// شرح أول مرة. كل خطوة أحمد بحكي فيها text، وبعدها:
//   reply  زر رد اللاعب      level  مرحلة تجربة (oops لما يغلط، done لما يحلها)
//   chest  صندوق بنفتح للتجربة      crate / cards  شو بيبين جنبه
export const TOUR_OWNER = 'tour';

const others = (player) => HEROES.filter(({ id }) => id !== player).map(({ name }) => name).join(' و');

export const tourFor = (player) => [
  { text: 'أهلين! أنا أحمد. هون كل إشي عن ماينكرافت، وكل مرحلة لعبة شكل', reply: 'أهلين أحمد!' },
  { text: 'تعال أعلّمك بـ3 تجارب سريعة. ولا إشي بنحسب عليك', reply: 'يلا نجرّب' },
  {
    level: { kind: 'pics', options: ['m:creeper', 'm:pig', 'm:cat', 'm:wolf'] },
    text: 'مين فيهم بقرّب عليك وبنفجر؟ اكبس عليه',
    oops: 'مش هاد! الغلطة بتنقّصك قلب. جرّب كمان مرة',
    done: (stars) => (stars === 3 ? 'صح من أول مرة! بدون غلط بتاخد 3 قلوب' : 'هاد هو! بدون ولا غلطة بتاخد 3 قلوب'),
    reply: 'الثانية!',
  },
  {
    level: { kind: 'letters', art: ['m:cow'], answer: 'بقرة' },
    text: 'مين هاي؟ ركّب اسمها من الحروف. علقت؟ اكبس اللمبة اللي فوق',
    oops: 'قرّبت! جرّب ترتيب ثاني، أو اكبس اللمبة',
    done: () => 'بطل! المساعدة باللعب بتكلّفك زمرد وقلب، فاستعملها لما تعلق',
    reply: 'فهمت',
  },
  {
    level: { kind: 'craft', art: ['i:diamond_sword'], grid: [null, 'i:diamond', null, null, 'i:diamond', null, null, 'i:stick', null], extra: ['i:coal'] },
    text: 'اصنع السيف: دايموند فوق دايموند، وتحتهم عصا',
    oops: 'مش هيك! حطهم فوق بعض بنفس العمود، والعصا تحت',
    done: () => 'سيف دايموند! هيك صرت جاهز',
    reply: 'شو كمان؟',
  },
  { text: 'كل 3 مراحل بتخلّصها، بطلعلك صندوق خشب. افتح هاد، تجربة!', crate: 'n', chest: 'n7' },
  { text: 'هيك بتطلع الكروت! باللعب بتضل بألبومك، والكرت المكرر بيعلى مستواه وبعطيك زمرد', cards: ['m:creeper', 'm:enderman', 'm:warden'], reply: 'حلو!' },
  { text: 'جبت الـ3 مراحل كلهم بـ3 قلوب؟ بتاخد كمان شولكر، وفيه كرتين', crate: 'g', reply: 'وشو كمان؟' },
  { text: 'وكل 10 مراحل إندر تشست: 3 كروت نادرة وفوق، وقطعة ثلج أكيد', crate: 'e', reply: 'أسطوري!' },
  ...(player ? [{ text: `بتلعب ضد ${others(player)}. اللي معه أكثر قلوب بياخد التنين الجليدي`, cards: [DRAGON], reply: 'التنين إلي!' }] : []),
  { text: 'خلص، صرت بتعرف كل إشي. فرجيني شطارتك!', reply: 'يلا نلعب' },
];
