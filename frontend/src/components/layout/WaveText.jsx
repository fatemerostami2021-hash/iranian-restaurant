// src/components/layout/WaveText.jsx
// Brand name whose letters (Latin) or words (Persian/Arabic) gently move up and down.
// Persian/Arabic letters must stay joined, so those are animated word by word.
// Words never break in the middle: every word is kept together on one line.
export default function WaveText({ text, className = '' }) {
  const isLatin = /^[\x00-\x7F]+$/.test(text);
  const words = text.split(' ');
  let n = 0;
  return (
    <span className={className} aria-label={text}>
      {words.map((word, wi) => {
        const parts = isLatin ? Array.from(word) : [word];
        return (
          <span key={`${word}-${wi}`} aria-hidden="true" className="inline-block whitespace-nowrap">
            {parts.map((p, i) => {
              const delay = (n++) * (isLatin ? 0.07 : 0.22);
              return (
                <span key={`${p}-${i}`} className="kd-wave inline-block" style={{ animationDelay: `${delay}s` }}>
                  {p}
                </span>
              );
            })}
            {wi < words.length - 1 ? '\u00A0' : ''}
          </span>
        );
      })}
    </span>
  );
}
