import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createAvatar, type AvatarPlayer, type AvatarState } from '@/lib/avatar';

/** A fake player: records clips, resolves play() at once, and lets the test end a clip. */
function fakePlayer() {
  const plays: { name: AvatarState; loop: boolean }[] = [];
  let ended: (() => void)[] = [];
  const player: AvatarPlayer = {
    play: (name, loop) => {
      plays.push({ name, loop });
      return Promise.resolve();
    },
    onEnded: (cb) => {
      ended.push(cb);
    },
  };
  const endClip = () => {
    const cbs = ended;
    ended = [];
    cbs.forEach((cb) => cb());
  };
  return { player, plays, endClip, last: () => plays[plays.length - 1] };
}

const flush = async () => {
  for (let i = 0; i < 5; i++) await Promise.resolve();
};

describe('avatar state machine', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('starts asleep on the still portrait: no clip is loaded until something happens (F3)', () => {
    const f = fakePlayer();
    const a = createAvatar({ player: f.player });
    expect(a.state).toBe('sleep');
    expect(f.plays).toEqual([]);
  });

  it('goes sleep → wake → idle', async () => {
    const f = fakePlayer();
    const states: AvatarState[] = [];
    const a = createAvatar({ player: f.player, onState: (s) => states.push(s) });
    const woke = a.wake();
    expect(a.state).toBe('wake');
    expect(f.last()).toEqual({ name: 'wake', loop: false });
    await flush();
    f.endClip();
    await woke;
    expect(a.state).toBe('idle');
    expect(f.last()).toEqual({ name: 'idle', loop: true });
    expect(states).toEqual(['wake', 'idle']);
  });

  it('presents on a scene change, then returns to idle when the clip ends', async () => {
    const f = fakePlayer();
    const a = createAvatar({ player: f.player });
    const p = a.present();
    await flush();
    f.endClip(); // wake ends
    await p;
    await flush();
    expect(a.state).toBe('present');
    expect(f.last()).toEqual({ name: 'present', loop: false });
    f.endClip(); // present ends
    expect(a.state).toBe('idle');
    expect(f.last()).toEqual({ name: 'idle', loop: true });
  });

  it('a second present before the first ends keeps presenting, and one end returns to idle once', async () => {
    const f = fakePlayer();
    const a = createAvatar({ player: f.player });
    a.present();
    await flush();
    f.endClip();
    await flush();
    a.present();
    await flush();
    expect(a.state).toBe('present');
    const before = f.plays.length;
    f.endClip();
    expect(a.state).toBe('idle');
    expect(f.plays.slice(before).filter((p) => p.name === 'idle')).toHaveLength(1);
  });

  it('a present during wake does not get cut short by the wake clip ending', async () => {
    const f = fakePlayer();
    const a = createAvatar({ player: f.player });
    a.wake();
    const p = a.present(); // still waking
    await flush();
    f.endClip(); // wake ends → idle, then present starts
    await p;
    await flush();
    expect(a.state).toBe('present');
  });

  it('falls asleep after 60 s with nothing happening', async () => {
    const f = fakePlayer();
    const a = createAvatar({ player: f.player });
    a.wake();
    await flush();
    f.endClip();
    await flush();
    expect(a.state).toBe('idle');
    vi.advanceTimersByTime(59_999);
    expect(a.state).toBe('idle');
    vi.advanceTimersByTime(1);
    expect(a.state).toBe('sleep');
    expect(f.last()).toEqual({ name: 'sleep', loop: true });
  });

  it('activity resets the 60 s quiet timer', async () => {
    const f = fakePlayer();
    const a = createAvatar({ player: f.player });
    a.wake();
    await flush();
    f.endClip();
    vi.advanceTimersByTime(50_000);
    a.present();
    await flush();
    f.endClip();
    vi.advanceTimersByTime(50_000);
    expect(a.state).toBe('idle');
    vi.advanceTimersByTime(10_000);
    expect(a.state).toBe('sleep');
  });

  it('wakes again from sleep on the next change', async () => {
    const f = fakePlayer();
    const a = createAvatar({ player: f.player, idleTimeout: 1000 });
    a.wake();
    await flush();
    f.endClip();
    vi.advanceTimersByTime(1000);
    expect(a.state).toBe('sleep');
    a.present();
    expect(a.state).toBe('wake');
  });

  it('talk loops the talk clip and stopTalk returns to idle (for the Phase 4 chat)', async () => {
    const f = fakePlayer();
    const a = createAvatar({ player: f.player });
    const t = a.talk();
    await flush();
    f.endClip();
    await t;
    expect(a.state).toBe('talk');
    expect(f.last()).toEqual({ name: 'talk', loop: true });
    a.stopTalk();
    expect(a.state).toBe('idle');
    expect(f.last()).toEqual({ name: 'idle', loop: true });
  });

  it('a scene change while talking does not interrupt the talk', async () => {
    const f = fakePlayer();
    const a = createAvatar({ player: f.player });
    const t = a.talk();
    await flush();
    f.endClip();
    await t;
    await a.present();
    expect(a.state).toBe('talk');
  });

  it('destroy stops the quiet timer', async () => {
    const f = fakePlayer();
    const a = createAvatar({ player: f.player });
    a.wake();
    await flush();
    f.endClip();
    a.destroy();
    vi.advanceTimersByTime(120_000);
    expect(a.state).toBe('idle');
  });
});
