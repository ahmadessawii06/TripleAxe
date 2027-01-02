// قوانين التحدي المستحيل. السيرفر بيستعمل نفس الملف
export const ROUNDS = 5;
export const PRIZE_GEMS = 50;
export const CROWN_TIME = 24 * 60 * 60 * 1000;

const clock = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hebron', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
const partsOf = (date) => Object.fromEntries(clock.formatToParts(date).map(({ type, value }) => [type, value]));

// اليوم بتوقيت فلسطين، نفسه لكل اللاعبين
export function dayIn(date = new Date()) {
  const { year, month, day } = partsOf(date);
  return `${year}-${month}-${day}`;
}
export const dayNumber = (day) => Date.parse(day) / 864e5;
export function minutesLeft(date = new Date()) {
  const { hour, minute } = partsOf(date);
  return 24 * 60 - hour * 60 - minute;
}
