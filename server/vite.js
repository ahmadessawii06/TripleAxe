import { loadEnv } from 'vite';

// نفس سيرفر اللعبة، شغال مع npm run dev
export function gameServer() {
  return {
    name: 'game-server',
    apply: 'serve',
    configureServer(vite) {
      // الرابط من .env.local، ولو تغير الملف بنقرأه من جديد. رابط من برا (للفحص) إله الأولوية
      if (process.env.MONGODB_FROM_FILE) delete process.env.MONGODB_URI;
      if (!process.env.MONGODB_URI) {
        process.env.MONGODB_FROM_FILE = '1';
        process.env.MONGODB_URI = loadEnv(vite.config.mode, vite.config.root, 'MONGODB_').MONGODB_URI ?? '';
      }
      vite.middlewares.use('/api/game', async (req, res) => {
        const { game } = await import('./game.js');
        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        const headers = Object.fromEntries(Object.entries(req.headers).filter(([name]) => !name.startsWith(':')));
        const answer = await game(new Request('http://localhost/api/game', { method: req.method, headers, body: chunks.length ? Buffer.concat(chunks) : undefined }));
        res.writeHead(answer.status, { ...Object.fromEntries(answer.headers), 'set-cookie': answer.headers.getSetCookie() });
        res.end(await answer.text());
      });
    },
  };
}
