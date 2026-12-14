// Avatar state machine, ported from the mockup's makeAvatar (mockups/_src/app.js)
// with the fixes from mockups/e-combined/_src/build.py.
//
//   sleep → wake → idle; present on a scene or project change, then idle;
//   talk (for the Phase 4 chat) until stopTalk, then idle;
//   60 s with nothing happening → sleep (the sleep clip; at page load, the still).
//
// It knows nothing about the DOM: a player plays clips and reports when one ends.

export type AvatarState = 'sleep' | 'wake' | 'idle' | 'present' | 'talk';

export interface AvatarPlayer {
  /** Show the clip for this state. Resolves when it is on screen (or skipped). */
  play(name: AvatarState, loop: boolean): Promise<void>;
  /** Call cb once when the clip on screen ends. */
  onEnded(cb: () => void): void;
}

export interface Avatar {
  readonly state: AvatarState;
  wake(): Promise<void>;
  present(): Promise<void>;
  talk(): Promise<void>;
  stopTalk(): void;
  destroy(): void;
}

export const IDLE_TIMEOUT_MS = 60_000;

export function createAvatar({
  player,
  idleTimeout = IDLE_TIMEOUT_MS,
  onState,
}: {
  player: AvatarPlayer;
  idleTimeout?: number;
  onState?: (s: AvatarState) => void;
}): Avatar {
  let state: AvatarState = 'sleep';
  let waking: Promise<void> | null = null;
  let quietTimer: ReturnType<typeof setTimeout> | undefined;
  // Bumped on every clip change we start ourselves, so an "ended" from an
  // older clip cannot move the avatar.
  let gen = 0;
  let destroyed = false;

  const set = (next: AvatarState) => {
    state = next;
    onState?.(next);
  };

  const toIdle = () => {
    set('idle');
    void player.play('idle', true);
  };

  function armQuiet() {
    clearTimeout(quietTimer);
    if (destroyed) return;
    quietTimer = setTimeout(() => {
      if (state === 'talk') return armQuiet(); // never fall asleep mid-sentence
      gen++;
      waking = null;
      set('sleep');
      void player.play('sleep', true);
    }, idleTimeout);
  }

  function wake(): Promise<void> {
    armQuiet();
    if (state !== 'sleep') return waking ?? Promise.resolve();
    set('wake');
    const mine = ++gen;
    waking = player
      .play('wake', false)
      .then(
        () =>
          new Promise<void>((resolve) => {
            player.onEnded(() => {
              if (mine === gen && state === 'wake') toIdle();
              waking = null;
              resolve();
            });
          }),
      );
    return waking;
  }

  async function present(): Promise<void> {
    armQuiet();
    await wake();
    if (state === 'talk' || destroyed) return;
    set('present');
    const mine = ++gen;
    await player.play('present', false);
    player.onEnded(() => {
      if (mine === gen && state === 'present') toIdle();
    });
  }

  async function talk(): Promise<void> {
    armQuiet();
    await wake();
    if (destroyed) return;
    gen++;
    set('talk');
    await player.play('talk', true);
  }

  function stopTalk() {
    if (state === 'talk') {
      gen++;
      toIdle();
    }
    armQuiet();
  }

  function destroy() {
    destroyed = true;
    clearTimeout(quietTimer);
  }

  // Asleep at first means the still portrait: no clip loads until something
  // happens (the first wake), so a phone downloads nothing on page load.

  return {
    get state() {
      return state;
    },
    wake,
    present,
    talk,
    stopTalk,
    destroy,
  };
}
