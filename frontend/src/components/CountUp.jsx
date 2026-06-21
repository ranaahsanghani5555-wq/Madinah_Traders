import { useEffect, useRef, useState } from 'react';

const prefersReduced =
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Animates a number from 0 → value with an ease-out curve on mount/value change.
 * `format` maps the in-flight numeric value to display text (defaults to a
 * locale integer). Respects prefers-reduced-motion (jumps straight to value).
 */
export default function CountUp({ value = 0, duration = 750, format = (v) => Math.round(v).toLocaleString() }) {
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(prefersReduced ? target : 0);
  const raf = useRef();

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(target);
      return undefined;
    }
    let startTs;
    const from = 0;
    const step = (ts) => {
      if (startTs === undefined) startTs = ts;
      const t = Math.min(1, (ts - startTs) / duration);
      const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
      setDisplay(from + (target - from) * eased);
      if (t < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [target, duration]);

  return <>{format(display)}</>;
}
