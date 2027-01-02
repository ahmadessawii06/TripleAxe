import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const slow = promisify(scrypt);

// الأرقام السرية ما بتنحفظ أبداً، بس بصمتها
export async function lock(secret) {
  const salt = randomBytes(16).toString('hex');
  return { salt, hash: (await slow(secret, salt, 32)).toString('hex') };
}
export async function opens(secret, locked) {
  if (!locked) return false;
  return timingSafeEqual(await slow(secret, locked.salt, 32), Buffer.from(locked.hash, 'hex'));
}
export const newToken = () => randomBytes(32).toString('base64url');
export const newRun = () => randomBytes(6).toString('hex');
export const fingerprint = (token) => createHash('sha256').update(token).digest('hex');
export const newCode = () => String(randomInt(1e6)).padStart(6, '0');
