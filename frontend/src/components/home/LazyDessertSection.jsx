import { lazy, Suspense, useEffect, useRef, useState } from 'react';

const loadSection = () => import('./DessertSection');
const DessertSection = lazy(loadSection);

// Same poster DessertCanvas uses (video is loaded when the section approaches view)
const POSTER = '/images/desserts/dessert-poster.webp?v=3';
const BG = '#1a0d10';
const STAGE_H = 'clamp(480px, 78svh, 760px)';

const isDesktop = () => typeof window !== 'undefined' && window.matchMedia('(min-width: 761px)').matches;
const stageHeight = () => (isDesktop() ? 'clamp(480px, 86svh, 1000px)' : STAGE_H);
// Reserve the hero's height only until the real section replaces it (then the real height rules).
const reserve = () => ({ position: 'relative', minHeight: `calc(${stageHeight()} + 120px)` });

// The poster is requested only once the section is near; before that it is a plain dark block.
function Skeleton({ box, withPoster }) {
  return (
    <div style={box}>
      <div
        aria-hidden="true"
        style={{
          position: 'absolute', insetInline: 0, bottom: 0, height: stageHeight(),
          background: withPoster ? `url(${POSTER}) center / cover no-repeat, ${BG}` : BG,
        }}
      />
    </div>
  );
}

export default function LazyDessertSection() {
  const ref = useRef(null);
  const [show, setShow] = useState(false);
  const [box] = useState(reserve);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    // Load the 3D dessert section only when it enters the viewport. An idle-time
    // prefetch could request a stale chunk and leave React.lazy with a rejected import.
    let io;
    if (typeof IntersectionObserver === 'undefined') setShow(true);
    else {
      io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { setShow(true); io.disconnect(); }
      }, { rootMargin: '0px 0px' });
      io.observe(el);
    }

    return () => io?.disconnect();
  }, []);

  return (
    <div ref={ref}>
      {show ? (
        <Suspense fallback={<Skeleton box={box} withPoster />}>
          <DessertSection />
        </Suspense>
      ) : (
        <Skeleton box={box} withPoster={false} />
      )}
    </div>
  );
}
