// الدنيا برا ليل ولا نهار؟ من شروق وغروب الشمس بفلسطين، فبتتغير مع الصيف والشتا. بالتوقيت العالمي، عشان ما تأثر ساعة التلفون
const DEG = Math.PI / 180;
const [LAT, LON] = [32, 35.2];
const DUSK = 0.3; // بعد الغروب بشوي لسا في ضو (ساعات)

export function isNight(date = new Date()) {
  const day = (date - Date.UTC(date.getUTCFullYear(), 0, 1)) / 86400000;
  const tilt = -23.44 * DEG * Math.cos((2 * Math.PI * (day + 10)) / 365);
  const half = Math.acos(-Math.tan(LAT * DEG) * Math.tan(tilt)) / DEG / 15;
  const fromNoon = (date.getUTCHours() + date.getUTCMinutes() / 60) - (12 - LON / 15);
  return Math.abs(fromNoon) > half + DUSK;
}
