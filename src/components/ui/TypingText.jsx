/* Typing Text */
import { useEffect, useState } from "react";

/**
 * Types each phrase, holds it, erases it, moves on. With reduced motion it
 * simply shows the first phrase. Screen readers get the full list once,
 * rather than a character stream.
 */
export default function TypingText({ phrases, typeMs = 50, eraseMs = 30, holdMs = 2000, className }) {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [erasing, setErasing] = useState(false);
  const [still] = useState(() => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    if (still) return undefined;
    const phrase = phrases[index];
    let delay = erasing ? eraseMs : typeMs;
    let next;

    if (!erasing && text === phrase) {
      delay = holdMs;
      next = () => setErasing(true);
    } else if (erasing && text === "") {
      next = () => {
        setErasing(false);
        setIndex((i) => (i + 1) % phrases.length);
      };
    } else {
      next = () => setText(erasing ? phrase.slice(0, text.length - 1) : phrase.slice(0, text.length + 1));
    }

    const t = setTimeout(next, delay);
    return () => clearTimeout(t);
  }, [text, erasing, index, phrases, typeMs, eraseMs, holdMs, still]);

  return (
    <span className={className}>
      <span className="sr-only">{phrases.join(" ")}</span>
      <span aria-hidden="true">
        {still ? phrases[0] : text}
        {!still && <span className="ml-0.5 animate-pulse text-brand">|</span>}
      </span>
    </span>
  );
}
