import { lock, newCode } from './secrets.js';

export const CODE_DAYS = 7;
const OPEN = { fails: 0, lockedUntil: new Date(0) };

// كود تفعيل جديد بدل اللي قبله، وبفك كل الأقفال. الرقم القديم بضل شغال لحد ما يختار رقم جديد
export async function giveCode(db, player) {
  const code = newCode();
  await db.collection('players').updateOne({ _id: player }, {
    $set: { code: await lock(code), codeExpires: new Date(Date.now() + CODE_DAYS * 86400000), ...OPEN, codeFails: 0, codeLockedUntil: new Date(0) },
  });
  await db.collection('devices').updateMany({ player }, { $set: OPEN });
  return code;
}
