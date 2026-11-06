// Tiny always-loaded wrapper: mounts the banner chunk only after the page has
// finished loading (+2.5s) so it never competes with LCP / TBT.
import { lazy, Suspense, useEffect, useState } from 'react';
import { OPEN_EVENT } from '../../lib/consent';

const CookieConsent = lazy(() => import('./CookieConsent'));

export default function ConsentLoader() {
  const [ready, setReady] = useState(false);
  const [openNow, setOpenNow] = useState(false);

  useEffect(() => {
    let timer;
    const start = () => {
      timer = setTimeout(() => setReady(true), 2500);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });

    const onOpen = () => {
      setOpenNow(true);
      setReady(true);
    };
    window.addEventListener(OPEN_EVENT, onOpen);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('load', start);
      window.removeEventListener(OPEN_EVENT, onOpen);
    };
  }, []);

  if (!ready) return null;
  return (
    <Suspense fallback={null}>
      <CookieConsent openOnMount={openNow} />
    </Suspense>
  );
}
