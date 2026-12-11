import { memo, useEffect, useState } from 'react';

/**
 * Renders a mascot speech bubble that pops in and reveals its text character-by-character
 * like the mascot is speaking to the visitor.
 */
function MascotSpeechBubble({ visible, text, className = '', jumping = false }) {
  const [charCount, setCharCount] = useState(0);

  useEffect(() => {
    if (!visible) {
      setCharCount(0);
      return undefined;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setCharCount(text.length);
      return undefined;
    }

    setCharCount(0);
    let count = 0;
    const interval = window.setInterval(() => {
      count += 1;
      setCharCount(count);
      if (count >= text.length) {
        window.clearInterval(interval);
      }
    }, 26);

    return () => window.clearInterval(interval);
  }, [visible, text]);

  if (!visible) return null;

  const displayed = text.slice(0, charCount);
  const lines = displayed.split('\n');

  return (
    <div className={`${className} speech-pop${jumping ? ' is-jumping' : ''}`}>
      {lines.map((line, i) => (
        <span key={i}>
          {line}
          {i < lines.length - 1 ? <br /> : null}
        </span>
      ))}
    </div>
  );
}

export default memo(MascotSpeechBubble);
