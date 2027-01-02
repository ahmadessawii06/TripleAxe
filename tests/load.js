import { createServer } from 'vite';

// الاختبارات ما بتطلع عالنت. أي محاولة بتوقّف الاختبار
globalThis.fetch = () => { throw new Error('الاختبارات ما بتتصل بالنت'); };

// بنحمّل ملفات src عن طريق vite، لأن الاستيراد فيها بدون امتداد
// بدون vite.config وبدون ملفات .env: هيك سيرفر اللعبة وقاعدة البيانات ما بيشتغلوا أبداً
const vite = await createServer({
  root: new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'),
  configFile: false,
  envFile: false,
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] },
});

export const load = (file) => vite.ssrLoadModule(`/src/${file}`);
export const close = () => vite.close();
