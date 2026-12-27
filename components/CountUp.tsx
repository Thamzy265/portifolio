'use client';

import { useEffect, useRef, useState } from 'react';
import { isPlaceholder } from '@/lib/content';

/** "23,000+" → { to: 23000, suffix: "+" }. Anything that isn't a plain count returns null. */
export function parseCount(value: string): { to: number; suffix: string } | null {
  const m = /^([\d,]+)(\+?)$/.exec(value);
  return m ? { to: Number(m[1].replace(/,/g, '')), suffix: m[2] } : null;
}

// Math.max(0, -0) is +0, so a stray negative zero can never print as "-0".
const fmt = (n: number) => Math.max(0, n).toLocaleString('en-GB');

/**
 * Counts a figure up once when it scrolls into view. The server renders the
 * final value, and reduced motion keeps it, so the number is always readable.
 * A `[PLACEHOLDER: …]` is not a count: it renders as plain text.
 */
export default function CountUp({ value, className, as: Tag = 'b' }: { value: string; className?: string; as?: 'b' | 'span' }) {
  const ref = useRef<HTMLElement>(null);
  const [text, setText] = useState(value);

  useEffect(() => {
    const count = parseCount(value);
    const el = ref.current;
    if (!count || !el || !('IntersectionObserver' in window)) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (t: number) => {
          // The first frame's timestamp can be earlier than t0, so clamp progress to 0..1.
          const k = Math.min(1, Math.max(0, (t - t0) / 1100));
          const eased = 1 - Math.pow(1 - k, 3);
          setText(k < 1 ? fmt(Math.round(count.to * eased)) : value);
          if (k < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value]);

  return (
    <Tag ref={ref as React.RefObject<HTMLElement & HTMLSpanElement>} className={[className, isPlaceholder(value) && 'is-placeholder'].filter(Boolean).join(' ') || undefined}>
      {text}
    </Tag>
  );
}
