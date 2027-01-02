import { useLayoutEffect } from 'react';

// أرض الخلفية بتمشي مع مكان رجلين اللاعب، مهما كان طول اللي تحته
export function useGround(page, stage) {
  useLayoutEffect(() => {
    const fit = () => page.current.style.setProperty('--ground', `${stage.current.getBoundingClientRect().bottom - page.current.getBoundingClientRect().top}px`);
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(stage.current);
    watch.observe(page.current);
    return () => watch.disconnect();
  }, [page, stage]);
}
