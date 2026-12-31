// npm run players            بفحص الاتصال، وبطلع كود تفعيل لكل لاعب لسا ما عنده رقم سري
// npm run players -- amer    كود جديد لعامر (إذا نسي رقمه). تقدمه ما بتأثر
import { PLAYERS, START, closeDatabase, database } from '../server/db.js';
import { lock, newCode } from '../server/secrets.js';

const NAMES = { ahmad: 'Ahmad', akram: 'Akram', amer: 'Amer' };
const DAYS = 7;
const wanted = process.argv.slice(2);

const HELP = [
  [/bad auth|authentication failed/i, 'The username or password in MONGODB_URI is wrong. Check it in Atlas: Database Access.'],
  [/querySrv|ENOTFOUND|EAI_AGAIN/i, 'Could not find the cluster address. Check the link, or your internet / DNS.'],
  [/Server selection timed out|SSL|TLS|ECONNREFUSED/i, 'The cluster did not answer. In Atlas open Network Access and allow your IP address.'],
  [/Invalid scheme|URI malformed|escaped|percent|connection string/i, 'MONGODB_URI is not written correctly. Copy it again from Atlas: Connect > Drivers.'],
];

try {
  if (wanted.some((id) => !PLAYERS.includes(id))) throw new Error(`Players are: ${PLAYERS.join(', ')}`);
  const db = await database();
  if (!db) throw new Error('MONGODB_URI is missing. Paste your Atlas link in the file .env.local');
  await db.command({ ping: 1 });
  console.log('\nConnected to MongoDB.\n');
  await db.collection('sessions').createIndex({ expires: 1 }, { expireAfterSeconds: 0 });
  const players = db.collection('players');
  for (const id of PLAYERS) {
    // لاعب موجود ما بتغير عليه إشي
    await players.updateOne({ _id: id }, { $setOnInsert: { ...START, epoch: 1, ops: [], old: [], pin: null, code: null, codeExpires: new Date(0), fails: 0, lockedUntil: new Date(0) } }, { upsert: true });
    const { pin } = await players.findOne({ _id: id });
    if (wanted.length ? !wanted.includes(id) : pin) {
      console.log(`${NAMES[id].padEnd(6)}  ${pin ? 'has a PIN' : 'no PIN yet'}`);
      continue;
    }
    const code = newCode();
    await players.updateOne({ _id: id }, { $set: { code: await lock(code), codeExpires: new Date(Date.now() + DAYS * 86400000), fails: 0, lockedUntil: new Date(0) } });
    console.log(`${NAMES[id].padEnd(6)}  code: ${code}`);
  }
  console.log(`\nSend each player only his own code. A code works once, for ${DAYS} days.\n`);
} catch (error) {
  console.error(`\n${HELP.find(([test]) => test.test(error.message))?.[1] ?? error.message}\n`);
  process.exitCode = 1;
} finally {
  await closeDatabase().catch(() => {});
}
