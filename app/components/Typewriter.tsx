'use client';
import { useEffect, useState } from 'react';

/**
 * Types `text` one character every 55ms after 600ms, with a pulsing cursor until done.
 *
 * The whole text is in the server HTML twice over: once for screen readers and crawlers (sr-only,
 * read once rather than letter by letter), and once in <noscript> so it shows without JavaScript
 * (#70). Only the animated copy is hidden from assistive technology. Both timers are cleared on
 * unmount, and a new text starts typing again from empty (#71).
 */
export function Typewriter({ text }: { text: string }) {
  // A new text remounts the typing with fresh state, so it starts again from empty (#71).
  return <Typing key={text} text={text} />;
}

function Typing({ text }: { text: string }) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    const delay = setTimeout(() => {
      let i = 0;
      timer = setInterval(() => {
        i++;
        setDisplayed(text.slice(0, i));
        if (i >= text.length) {
          clearInterval(timer);
          setDone(true);
        }
      }, 55);
    }, 600);
    return () => {
      clearTimeout(delay);
      clearInterval(timer);
    };
  }, [text]);

  return (
    <p
      className="gradient-text text-xl md:text-2xl font-medium tracking-wide"
      style={{ fontFamily: 'var(--font-space-grotesk)' }}
    >
      <span className="sr-only">{text}</span>
      <noscript>{text}</noscript>
      <span aria-hidden="true">
        {displayed}
        {!done && <span className="animate-pulse">|</span>}
      </span>
    </p>
  );
}
