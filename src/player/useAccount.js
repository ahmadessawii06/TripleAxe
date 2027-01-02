import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { ask, hasNews, isDown, pack, settle, syncBody } from './online';
import { loadAccount, saveAccount } from './progress';

// تقدم اللاعب: بنحفظ عالجهاز فوراً، وبعد لحظة عالسيرفر. بدون نت بنكمل لعب وبنبعث لما يرجع
// player = null يعني لعب بدون حساب، والحفظ عالجهاز بس
export function useAccount(player, onSignedOut) {
  const [account, setAccount] = useState(() => loadAccount(player));
  const [failed, setFailed] = useState(0);
  const now = useRef(account);
  const busy = useRef(false);

  useEffect(() => {
    now.current = account;
    saveAccount(player, account);
  }, [player, account]);

  const send = async () => {
    if (!player || busy.current) return;
    busy.current = true;
    // العملية بتنحفظ قبل ما تنبعث، فلو تسكرت اللعبة بالنص ما بتنحسب مرتين
    const packed = pack(now.current);
    if (packed !== now.current) {
      now.current = packed;
      saveAccount(player, packed);
      setAccount((a) => (a.outbox ? a : { ...a, outbox: packed.outbox }));
    }
    const answer = await ask(syncBody(player, packed));
    busy.current = false;
    if (answer.state) {
      setAccount((a) => settle(a, packed.outbox, answer.state, packed.progress.show));
      setFailed(0);
    } else if (answer.error === 'login') onSignedOut();
    else setFailed((n) => n + 1);
  };
  const sync = useEffectEvent(send);

  useEffect(() => {
    sync();
    const wake = () => sync();
    window.addEventListener('online', wake);
    document.addEventListener('visibilitychange', wake);
    return () => {
      window.removeEventListener('online', wake);
      document.removeEventListener('visibilitychange', wake);
    };
  }, []);

  useEffect(() => {
    if (!player || (!failed && !hasNews(account))) return undefined;
    const timer = setTimeout(() => sync(), failed ? 10000 : 700);
    return () => clearTimeout(timer);
  }, [player, account, failed]);

  const setProgress = (change) => setAccount((a) => ({ ...a, progress: change(a.progress) }));

  const take = (state) => setAccount((a) => settle(a, null, state));

  // بترجع false إذا ما في اتصال: المسح لازم يوصل السيرفر، وإلا بيرجع التقدم القديم
  const reset = async () => {
    const answer = await ask({ do: 'reset', player, epoch: now.current.base.epoch });
    if (answer.state) setAccount((a) => settle(a, null, answer.state));
    else if (!isDown(answer.error)) onSignedOut();
    return Boolean(answer.state);
  };

  return { progress: account.progress, epoch: account.base?.epoch, setProgress, reset, send, take, offline: failed > 0 };
}
