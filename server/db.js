import { MongoClient } from 'mongodb';

export const PLAYERS = ['ahmad', 'akram', 'amer'];

async function connect(uri) {
  return new MongoClient(uri, { maxPoolSize: 5, serverSelectionTimeoutMS: 6000 }).connect();
}

// اتصال واحد بينعاد استعماله لكل الطلبات
let opening;
let openedWith;
export function database() {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes('<')) return null;
  if (uri !== openedWith) opening = undefined;
  openedWith = uri;
  opening ??= connect(uri).catch((error) => {
    opening = undefined;
    throw error;
  });
  return opening.then((client) => client.db('tripleaxe'));
}
export async function closeDatabase() {
  await (await opening)?.close();
  opening = undefined;
}

export const START = { level: 1, gems: 60, stars: {}, gift: '' };
