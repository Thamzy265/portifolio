'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { createAvatar, type Avatar as AvatarMachine, type AvatarPlayer, type AvatarState } from '@/lib/avatar';

/** What the hero (and the Phase 4 chat) can ask the avatar to do. */
export type AvatarHandle = Pick<AvatarMachine, 'wake' | 'present' | 'talk' | 'stopTalk'>;

const clipSrc = (name: AvatarState) => `/avatar/${name}.mp4`;

/** A clip that is not playing this long after it was asked for counts as failed. */
export const CLIP_TIMEOUT_MS = 8000;

/**
 * Two stacked videos crossfade between clips; the still portrait sits under them.
 * Reduced motion: no clip is ever loaded, so only the still shows.
 * A clip only shows once it is really playing. If it fails to load, play() is
 * refused (autoplay blocked, iPhone Low Power Mode) or it is still not playing
 * after CLIP_TIMEOUT_MS, the still stands in and onEnded falls back to a timer,
 * so the state machine keeps moving.
 */
function videoPlayer(vids: [HTMLVideoElement, HTMLVideoElement], reduced: boolean): AvatarPlayer {
  let front = 0;
  let seq = 0; // newest play() wins: a slow, stale clip must not flip the videos
  let failed = false; // the newest clip could not play: the still stands in for it
  let blocked = false; // the browser refuses to play video: stop loading clips

  return {
    play(name, loop) {
      if (reduced || blocked) {
        vids.forEach((v) => v.classList.remove('show'));
        failed = blocked;
        return Promise.resolve();
      }
      const back = vids[1 - front];
      const mine = ++seq;
      return new Promise<void>((resolve) => {
        let done = false;
        const finish = (ok: boolean) => {
          if (done) return;
          done = true;
          clearTimeout(timer);
          back.removeEventListener('canplay', onCanPlay);
          back.removeEventListener('error', onError);
          if (mine !== seq) return resolve(); // a newer clip took over
          if (ok) {
            failed = false;
            back.classList.add('show');
            vids[front].classList.remove('show');
            front = 1 - front;
          } else {
            failed = true;
            vids.forEach((v) => v.classList.remove('show'));
            back.pause();
          }
          resolve();
        };
        const onCanPlay = () => {
          back.play().then(
            () => finish(true),
            (e: unknown) => {
              if (e instanceof DOMException && e.name === 'NotAllowedError') blocked = true;
              finish(false);
            },
          );
        };
        const onError = () => finish(false);
        const timer = setTimeout(() => {
          finish(false);
          // Stop the stalled download; the next play() sets a new src.
          if (mine === seq) {
            back.removeAttribute('src');
            back.load();
          }
        }, CLIP_TIMEOUT_MS);
        back.loop = loop;
        back.src = clipSrc(name);
        back.addEventListener('canplay', onCanPlay);
        back.addEventListener('error', onError);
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
