import { DRAGON } from './album';
import { HEROES } from './heroes';

// شرح أول مرة. كل خطوة أحمد بحكي فيها text، وبعدها:
//   reply  زر رد اللاعب      level  مرحلة تجربة (oops لما يغلط، done لما يحلها)
//   chest  صندوق بنفتح للتجربة      crate / cards  شو بيبين جنبه
export const TOUR_OWNER = 'tour';

const others = (player) => HEROES.filter(({ id }) => id !== player).map(({ name }) => name).join(' و');
