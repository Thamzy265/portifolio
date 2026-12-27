// Tester edge cases for lib/avatar.ts: races, timer resets, destroy.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createAvatar, IDLE_TIMEOUT_MS, type AvatarPlayer, type AvatarState } from '@/lib/avatar';

function fakePlayer({ slow = false } = {}) {
  const plays: { name: AvatarState; loop: boolean }[] = [];
  let ended: (() => void)[] = [];
  const pending: (() => void)[] = [];
  const player: AvatarPlayer = {
    play: (name, loop) => {
      plays.push({ name, loop });
      return slow ? new Promise<void>((r) => pending.push(r)) : Promise.resolve();
    },
    onEnded: (cb) => void ended.push(cb),
  };
  return {
    player,
    plays,
    names: () => plays.map((p) => p.name),
    endClip: () => {
      const c = ended;
      ended = [];
      c.forEach((f) => f());
    },
    resolveAll: () => pending.splice(0).forEach((r) => r()),
  };
}
const flush = async () => {
  for (let i = 0; i < 10; i++) await Promise.resolve();
};

describe('avatar edge cases', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('rapid present() calls during wake end in a single present then idle, never stuck in wake', async () => {
    const f = fakePlayer();
    const a = createAvatar({ player: f.player });
    const calls = [a.present(), a.present(), a.present(), a.present()];
    await flush();
    f.endClip(); // wake ends
    await flush();
    expect(['present', 'idle']).toContain(a.state);
    f.endClip();
    await flush();
    f.endClip();
    await Promise.all(calls);
    await flush();
    f.endClip();
    expect(a.state).toBe('idle');
    expect(f.names().filter((n) => n === 'wake')).toHaveLength(1);
  });

  it('a stale "ended" from a replaced present clip cannot cut the newer one short', async () => {
    const f = fakePlayer();
    const a = createAvatar({ player: f.player });
    void a.wake();
    await flush();
    f.endClip();
    await flush();
    expect(a.state).toBe('idle');
    await a.present(); // clip 1 registers onEnded
    await a.present(); // clip 2 supersedes it
    expect(a.state).toBe('present');
    f.endClip(); // both callbacks fire: the first is stale, the second is current
    expect(a.state).toBe('idle');
    expect(f.names().filter((n) => n === 'idle').length).toBeGreaterThanOrEqual(2);
  });

  it('wake() while already awake is a no-op that does not replay the wake clip', async () => {
    const f = fakePlayer();
    const a = createAvatar({ player: f.player });
    void a.wake();
    await flush();
    f.endClip();
    await flush();
    await a.wake();
    await a.wake();
    expect(f.names().filter((n) => n === 'wake')).toHaveLength(1);
  });

  it('talk during wake waits for the wake clip, then talks until stopTalk, then idles', async () => {
    const f = fakePlayer();
    const a = createAvatar({ player: f.player });
    const t = a.talk();
    await flush();
    f.endClip();
    await t;
    expect(a.state).toBe('talk');
    expect(f.plays[f.plays.length - 1]).toEqual({ name: 'talk', loop: true });
    a.stopTalk();
    expect(a.state).toBe('idle');
  });

  it('present() while talking does not interrupt the talk clip', async () => {
    const f = fakePlayer();
    const a = createAvatar({ player: f.player });
    const t = a.talk();
    await flush();
    f.endClip();
    await t;
    await a.present();
    expect(a.state).toBe('talk');
    expect(f.names()).not.toContain('present');
  });

  it('stopTalk() when not talking changes nothing', async () => {
    const f = fakePlayer();
    const a = createAvatar({ player: f.player });
    const before = f.plays.length;
    a.stopTalk();
    expect(a.state).toBe('sleep');
    expect(f.plays.length).toBe(before);
  });

  it('a stale wake "ended" after talk started does not drop the avatar to idle', async () => {
    const f = fakePlayer();
    const a = createAvatar({ player: f.player });
    const t = a.talk();
    await flush();
    f.endClip();
    await t;
    f.endClip(); // nothing pending, must be harmless
    expect(a.state).toBe('talk');
  });

  it('every kind of activity pushes the 60 s sleep timer back', async () => {
    const f = fakePlayer();
    const a = createAvatar({ player: f.player });
    void a.wake();
    await flush();
    f.endClip();
    await flush();
    for (const act of [() => a.wake(), () => a.present(), () => a.talk(), () => a.stopTalk()]) {
      vi.advanceTimersByTime(IDLE_TIMEOUT_MS - 1000);
      void act();
      await flush();
      f.endClip();
      await flush();
      expect(a.state, 'still awake 59 s after the last activity').not.toBe('sleep');
    }
    a.stopTalk();
    vi.advanceTimersByTime(IDLE_TIMEOUT_MS + 1);
    expect(a.state).toBe('sleep');
  });

  it('never falls asleep while talking, even after several timeouts', async () => {
    const f = fakePlayer();
    const a = createAvatar({ player: f.player });
    const t = a.talk();
    await flush();
    f.endClip();
    await t;
    vi.advanceTimersByTime(IDLE_TIMEOUT_MS * 3);
    expect(a.state).toBe('talk');
    a.stopTalk();
    vi.advanceTimersByTime(IDLE_TIMEOUT_MS + 1);
    expect(a.state).toBe('sleep');
  });

  it('after sleeping, a late "ended" from the old wake clip cannot wake it, and it can wake again', async () => {
    const f = fakePlayer();
    const a = createAvatar({ player: f.player, idleTimeout: 1000 });
    void a.wake();
    await flush();
    vi.advanceTimersByTime(1001); // sleeps before the wake clip ended
    expect(a.state).toBe('sleep');
    f.endClip(); // stale
    expect(a.state).toBe('sleep');
    void a.wake();
    await flush();
    expect(a.state).toBe('wake');
    f.endClip();
    await flush();
    expect(a.state).toBe('idle');
  });

  it('destroy() stops the timer and stops present/talk from changing state', async () => {
    const f = fakePlayer();
    const a = createAvatar({ player: f.player, idleTimeout: 1000 });
    void a.wake();
    await flush();
    f.endClip();
    await flush();
    a.destroy();
    vi.advanceTimersByTime(5000);
    expect(a.state).toBe('idle');
    await a.present();
    await a.talk();
    expect(['idle']).toContain(a.state);
  });

  it('a player whose play() is slow does not make wake() resolve early or lose the state', async () => {
    const f = fakePlayer({ slow: true });
    const a = createAvatar({ player: f.player });
    let done = false;
    void a.wake().then(() => (done = true));
    await flush();
    expect(a.state).toBe('wake');
    expect(done).toBe(false);
    f.resolveAll();
    await flush();
    f.endClip();
    await flush();
    expect(done).toBe(true);
    expect(a.state).toBe('idle');
  });
});
