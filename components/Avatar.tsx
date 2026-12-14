'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { createAvatar, type Avatar as AvatarMachine, type AvatarPlayer, type AvatarState } from '@/lib/avatar';

/** What the hero (and the Phase 4 chat) can ask the avatar to do. */
export type AvatarHandle = Pick<AvatarMachine, 'wake' | 'present' | 'talk' | 'stopTalk'>;

const clipSrc = (name: AvatarState) => `/avatar/${name}.mp4`;

/**
 * Two stacked videos crossfade between clips; the still portrait sits under them.
 * Reduced motion: no clip is ever loaded, so only the still shows.
 */
function videoPlayer(vids: [HTMLVideoElement, HTMLVideoElement], reduced: boolean): AvatarPlayer {
  let front = 0;
  let seq = 0; // newest play() wins: a slow, stale clip must not flip the videos
  let failed = false; // the newest clip could not load: the still stands in for it

  return {
    play(name, loop) {
      if (reduced) {
        vids.forEach((v) => v.classList.remove('show'));
        return Promise.resolve();
      }
      const back = vids[1 - front];
      const mine = ++seq;
      return new Promise<void>((resolve) => {
        const go = () => {
          if (mine !== seq) return resolve();
          failed = false;
          back.play().catch(() => {});
          back.classList.add('show');
          vids[front].classList.remove('show');
          front = 1 - front;
          resolve();
        };
        back.loop = loop;
        back.src = clipSrc(name);
        back.addEventListener('canplay', go, { once: true });
        back.addEventListener(
          'error',
          () => {
            // A clip that 404s or aborts falls back to the still, and onEnded
            // below still ends the step, so the state machine keeps moving.
            if (mine === seq) {
              failed = true;
              vids.forEach((v) => v.classList.remove('show'));
            }
            resolve();
          },
          { once: true },
        );
        back.load();
      });
    },
    onEnded(cb) {
      if (reduced || failed) {
        setTimeout(cb, 1600);
        return;
      }
      vids[front].addEventListener('ended', cb, { once: true });
    },
  };
}

const Avatar = forwardRef<AvatarHandle, { portrait: string }>(function Avatar({ portrait }, ref) {
  const root = useRef<HTMLDivElement>(null);
  const v0 = useRef<HTMLVideoElement>(null);
  const v1 = useRef<HTMLVideoElement>(null);
  const machine = useRef<AvatarMachine | null>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || !v0.current || !v1.current) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const m = createAvatar({
      player: videoPlayer([v0.current, v1.current], reduced),
      onState: (s) => {
        el.dataset.state = s;
      },
    });
    machine.current = m;
    return () => {
      m.destroy();
      machine.current = null;
    };
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      wake: () => machine.current?.wake() ?? Promise.resolve(),
      present: () => machine.current?.present() ?? Promise.resolve(),
      talk: () => machine.current?.talk() ?? Promise.resolve(),
      stopTalk: () => machine.current?.stopTalk(),
    }),
    [],
  );

  // Desktop only: the portrait leans a little towards the pointer.
  useEffect(() => {
    const el = root.current;
    const panel = el?.closest('.hero-grid');
    if (!el || !panel) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(pointer: fine)').matches) return;
    const move = (e: Event) => {
      const { clientX, clientY } = e as PointerEvent;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--ry', `${(((clientX - (r.left + r.width / 2)) / innerWidth) * 14).toFixed(2)}deg`);
      el.style.setProperty('--rx', `${((-(clientY - (r.top + r.height / 2)) / innerHeight) * 10).toFixed(2)}deg`);
    };
    const leave = () => {
      el.style.setProperty('--ry', '0deg');
      el.style.setProperty('--rx', '0deg');
    };
    panel.addEventListener('pointermove', move);
    panel.addEventListener('pointerleave', leave);
    return () => {
      panel.removeEventListener('pointermove', move);
      panel.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <div className="avatar" data-state="sleep" ref={root}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="still" src={portrait} alt="William Nasoni, illustrated portrait" width={360} height={450} />
      <video ref={v0} muted playsInline preload="none" poster={portrait} aria-hidden="true" tabIndex={-1} />
      <video ref={v1} muted playsInline preload="none" poster={portrait} aria-hidden="true" tabIndex={-1} />
    </div>
  );
});

export default Avatar;
