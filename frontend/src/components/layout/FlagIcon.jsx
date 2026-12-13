// src/components/layout/FlagIcon.jsx
// Real flags drawn as SVG. Emoji flags do not work on Windows (they show up as letters such as "GB"),
// so the language buttons use these instead.
const QA_POINTS = (() => {
  const pts = ['0,0'];
  for (let k = 0; k <= 18; k++) {
    const y = ((k * 11) / 18).toFixed(3);
    const x = k % 2 === 1 ? 9.6 : 6.6;
    pts.push(`${x},${y}`);
  }
  pts.push('0,11');
  return pts.join(' ');
})();

function Qatar() {
  return (
    <svg viewBox="0 0 28 11" preserveAspectRatio="xMinYMid slice" className="w-full h-full" aria-hidden="true" focusable="false">
      <rect width="28" height="11" fill="#8A1538" />
      <polygon points={QA_POINTS} fill="#fff" />
    </svg>
  );
}

function UnitedKingdom() {
  return (
    <svg viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true" focusable="false">
      <clipPath id="kd-uk-clip"><rect width="60" height="30" /></clipPath>
      <g clipPath="url(#kd-uk-clip)">
        <rect width="60" height="30" fill="#012169" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="2.4" />
        <path d="M30,0 V30 M0,15 H60" stroke="#fff" strokeWidth="10" />
        <path d="M30,0 V30 M0,15 H60" stroke="#C8102E" strokeWidth="6" />
      </g>
    </svg>
  );
}

function Iran() {
  return (
    <svg viewBox="0 0 21 12" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true" focusable="false">
      <rect width="21" height="4" fill="#239F40" />
      <rect y="4" width="21" height="4" fill="#fff" />
      <rect y="8" width="21" height="4" fill="#DA0000" />
      <g fill="none" stroke="#DA0000" strokeWidth="0.55" strokeLinecap="round">
        <path d="M10.5 3.9 C9.2 4.6 9.2 7.4 10.5 8.1 C11.8 7.4 11.8 4.6 10.5 3.9 Z" />
        <path d="M8.9 4.7 C9.7 5.3 9.7 6.7 8.9 7.3 M12.1 4.7 C11.3 5.3 11.3 6.7 12.1 7.3" />
      </g>
    </svg>
  );
}

const FLAGS = { ar: Qatar, en: UnitedKingdom, fa: Iran };

export default function FlagIcon({ code, className = '' }) {
  const Flag = FLAGS[code];
  if (!Flag) return null;
  return (
    <span className={`block overflow-hidden rounded-[5px] ring-1 ring-black/20 shrink-0 ${className}`}>
      <Flag />
    </span>
  );
}
