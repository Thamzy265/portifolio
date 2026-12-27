// Regression: the first requestAnimationFrame timestamp can be earlier than the performance.now()
// taken in the IntersectionObserver callback, so progress went negative and the figure showed
// "-0" or a negative number. The component is run with a stubbed React and browser, no DOM needed.
import { afterEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ effects: [] as Array<() => void | (() => void)>, texts: [] as string[] }));
vi.mock('react', async (orig) => {
  const real = await orig<typeof import('react')>();
  return {
    ...real,
    useEffect: (fn: () => void | (() => void)) => void h.effects.push(fn),
    useRef: () => ({ current: {} }),
    useState: (v: string) => [v, (t: string) => void h.texts.push(t)],
  };
});

import CountUp from '@/components/CountUp';

afterEach(() => {
  vi.unstubAllGlobals();
  h.effects.length = 0;
  h.texts.length = 0;
});

describe('CountUp', () => {
  it('never shows a negative number or "-0" when the first frame timestamp is earlier than the observer time', () => {
    let io: (entries: Array<{ isIntersecting: boolean }>) => void = () => {};
    let frame: (t: number) => void = () => {};
    class FakeIO {
      constructor(cb: typeof io) { io = cb; }
      observe() {}
      disconnect() {}
    }
    vi.stubGlobal('window', { IntersectionObserver: FakeIO });
    vi.stubGlobal('IntersectionObserver', FakeIO);
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    vi.stubGlobal('performance', { now: () => 5000 });
    vi.stubGlobal('requestAnimationFrame', (cb: (t: number) => void) => { frame = cb; return 1; });
    vi.stubGlobal('cancelAnimationFrame', () => {});

    (CountUp as unknown as (p: { value: string }) => unknown)({ value: '10+' });
    h.effects[0]();
    io([{ isIntersecting: true }]);
    for (const t of [4990, 4999.9, 5000, 5300, 5700, 6200]) frame(t);

    expect(h.texts[0], 'a frame before t0 shows 0').toBe('0');
    for (const t of h.texts) {
      expect(t).not.toMatch(/-/);
      expect(Object.is(Number(t.replace('+', '')), -0)).toBe(false);
    }
    expect(h.texts[h.texts.length - 1]).toBe('10+');
  });
});
