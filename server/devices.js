import { fingerprint, newToken } from './secrets.js';

// الجهاز المعروف: دخل مرة صح على هاللاعب. إله عدّاد غلطات لحاله، فاللي بجرّب من جهاز غريب ما بقفله
// بالقاعدة بس بصمة الكوكي، ونفس الجهاز ممكن يكون معروف عند أكثر من لاعب
const COOKIE = 'tripleaxe-device';
const LIFE = 400 * 24 * 60 * 60; // أطول مدة بتقبلها المتصفحات، وأطول من كوكي الدخول

const keyOf = (token, player) => `${fingerprint(token)}:${player}`;
const alive = () => ({ expires: { $gt: new Date() } });

export function cookieOf(request, name) {
  return request.headers.get('cookie')?.match(new RegExp(`(?:^|; )${name}=([\\w-]+)`))?.[1];
}
export function cookie(request, name, value, age) {
  const secure = process.env.VERCEL || request.url.startsWith('https:') ? '; Secure' : '';
  return ['Set-Cookie', `${name}=${value}; Path=/api; HttpOnly; SameSite=Lax; Max-Age=${age}${secure}`];
}

export async function knownDevice(db, request, player) {
  const token = cookieOf(request, COOKIE);
  return token ? db.collection('devices').findOne({ _id: keyOf(token, player), ...alive() }) : null;
}

// بترجع الكوكي اللي لازم تنبعث. كوكي ما بنعرفها ما بنستعملها، بنعطي وحدة جديدة
export async function rememberDevice(db, request, player) {
  const devices = db.collection('devices');
  const sent = cookieOf(request, COOKIE);
  const token = sent && await devices.findOne({ device: fingerprint(sent), ...alive() }) ? sent : newToken();
  await devices.updateOne(
    { _id: keyOf(token, player) },
    { $set: { player, device: fingerprint(token), expires: new Date(Date.now() + LIFE * 1000), fails: 0, lockedUntil: new Date(0) } },
    { upsert: true },
  );
  return cookie(request, COOKIE, token, LIFE);
}

export const forgetDevices = (db, player) => db.collection('devices').deleteMany({ player });
