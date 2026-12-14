'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { isPlaceholder, type Bio, type Project, type Scene, type SceneId } from '@/lib/content';

/** Only what the hero needs, so the client bundle doesn't carry the whole bio. */
export type HeroBio = Pick<Bio, 'name' | 'role' | 'scenes' | 'facts' | 'heroSkills' | 'email' | 'linkedin' | 'github' | 'cv' | 'avatar'>;
export type HeroProject = Pick<Project, 'id' | 'title' | 'status' | 'avatarLine' | 'placement'>;
import { createHeroController, nextPillIndex, sceneIndexAt, type From, type HeroState } from '@/lib/hero';
import Avatar, { type AvatarHandle } from './Avatar';
import Icon from './Icon';
import StatusSticker from './StatusSticker';

declare global {
  interface Window {
    showScene?: (id: string) => boolean;
    showProject?: (id: string) => boolean;
  }
}

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Longest a programmatic scroll may mute scroll-driven scene changes, if neither scrollend nor reaching the target ends it first. */
export const SCROLL_MUTE_CAP_MS = 3000;

function SceneCopy({ scene, bio, featured, project, onProject }: {
  scene: Scene;
  bio: HeroBio;
  featured: HeroProject[];
  project: string | null;
  onProject: (id: string) => void;
}) {
  return (
    <>
      <h2 id="scene-title">{scene.title}</h2>
      {scene.id === 'intro' && (
        <svg className="underline-doodle" viewBox="0 0 330 22" aria-hidden="true">
          <path d="M3 14c22-10 40 8 62 0s40-10 62 0 40 9 62 0 40-10 62 0 40 8 62-2" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        </svg>
      )}
      <p className="lede">{scene.body}</p>
      {scene.id === 'intro' && (
        <div className="actions">
          <a className="btn btn--ink" href="#work">See my work</a>
          <a className="btn" href="#contact">Say hi</a>
          <a className="btn" href={bio.cv} download>
            <Icon name="down" />
            Download CV
          </a>
        </div>
      )}
      {scene.id === 'about' && (
        <div className="scene-stickers">
          {bio.facts.map((f, i) => (
            <span key={f.label} className="sticker" style={{ '--tilt': `${[-4, 3, -2][i % 3]}deg` } as React.CSSProperties}>
              <b className={isPlaceholder(f.value) ? 'is-placeholder' : undefined}>{f.value}</b> {f.label}
            </span>
          ))}
        </div>
      )}
      {scene.id === 'projects' && (
        <ul className="mini-projects">
          {featured.map((p) => (
            <li key={p.id}>
              <button type="button" aria-pressed={p.id === project} onClick={() => onProject(p.id)}>
                <span>{p.title}</span>
                <StatusSticker status={p.status} />
              </button>
            </li>
          ))}
        </ul>
      )}
      {scene.id === 'skills' && (
        <ul className="skill-chips" aria-label="Main skills">
          {bio.heroSkills.map((s) => (
            <li key={s} className="tag">{s}</li>
          ))}
        </ul>
      )}
      {scene.id === 'contact' && (
        <div className="contact-links">
          <a className="email" href={`mailto:${bio.email}`}>{bio.email}</a>
          <div className="actions">
            <a className="btn btn--ink" href={bio.linkedin} target="_blank" rel="noopener noreferrer">
              <Icon name="li" />
              LinkedIn<span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a className="btn" href={bio.github} target="_blank" rel="noopener noreferrer">
              <Icon name="gh" />
              GitHub<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      )}
    </>
  );
}

/**
 * Direction A's pinned hero: five scenes that change with scrolling, the pills,
 * the arrow keys, and window.showScene / window.showProject.
 */
export default function Hero({ bio, projects }: { bio: HeroBio; projects: HeroProject[] }) {
  const scenes = bio.scenes;
  const featured = projects.filter((p) => p.placement === 'featured');
  const [state, setState] = useState<HeroState>({ scene: 'intro', project: null, line: scenes[0].avatarLine, said: 0 });

  const track = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const sweep = useRef<HTMLDivElement>(null);
  const pillsRef = useRef<HTMLDivElement>(null);
  const bubble = useRef<HTMLParagraphElement>(null);
  const avatar = useRef<AvatarHandle>(null);
  // While the page scrolls itself to a scene, the scroll events on the way must not
  // change the scene (that would clear the project "Ask me about it" just picked).
  const muted = useRef<{ target: number; until: number } | null>(null);
  const controller = useRef<ReturnType<typeof createHeroController> | null>(null);
  const painted = useRef<SceneId>('intro');

  const scrollToScene = useCallback(
    (id: SceneId) => {
      const t = track.current;
      if (!t) return;
      const i = scenes.findIndex((s) => s.id === id);
      const span = t.offsetHeight - innerHeight;
      const y = t.offsetTop + (span * (i + 0.5)) / scenes.length;
      const max = document.documentElement.scrollHeight - innerHeight;
      const target = Math.min(max, Math.max(0, y - 1));
      if (Math.abs(scrollY - target) <= 2) return; // already there: no scroll, nothing to mute
      muted.current = { target, until: performance.now() + SCROLL_MUTE_CAP_MS };
      scrollTo({ top: target, behavior: reducedMotion() ? 'auto' : 'smooth' });
    },
    [scenes],
  );

  // One controller for the page's lifetime; it owns the hero state.
  if (!controller.current) {
    controller.current = createHeroController({
      scenes,
      projects,
      avatar: { present: () => avatar.current?.present() ?? Promise.resolve() },
      scrollToScene: (id) => scrollToScene(id),
      onChange: setState,
    });
  }
  const ctl = controller.current;

  const showScene = useCallback((id: string, from: From) => {
    void avatar.current?.wake();
    return ctl.showScene(id, { from });
  }, [ctl]);
  const showProject = useCallback((id: string, from: From) => {
    void avatar.current?.wake();
    return ctl.showProject(id, { from });
  }, [ctl]);

  // The public API, used by "Ask me about it" now and by the chat in Phase 4.
  useEffect(() => {
    window.showScene = (id: string) => showScene(id, 'api');
    window.showProject = (id: string) => showProject(id, 'api');
    const onAsk = (e: MouseEvent) => {
      const btn = (e.target as Element | null)?.closest<HTMLElement>('[data-show-project]');
      if (btn?.dataset.showProject) showProject(btn.dataset.showProject, 'click');
    };
    document.addEventListener('click', onAsk);
    return () => {
      delete window.showScene;
      delete window.showProject;
      document.removeEventListener('click', onAsk);
    };
  }, [showScene, showProject]);

  // Scrolling through the pinned hero drives the scenes.
  useEffect(() => {
    let woke = false;
    let lastScroll = 0;
    let check: ReturnType<typeof setTimeout> | undefined;
    const follow = () => {
      const t = track.current;
      if (!t) return;
      const span = t.offsetHeight - innerHeight;
      const i = sceneIndexAt((scrollY - t.offsetTop) / span, scenes.length);
      if (i !== null) ctl.showScene(scenes[i].id, { from: 'scroll' });
    };
    const onScroll = () => {
      lastScroll = performance.now();
      if (!woke && scrollY > 10) {
        woke = true;
        void avatar.current?.wake();
      }
      const m = muted.current;
      if (m) {
        // Unmute once the programmatic scroll reaches its target (this also covers
        // browsers without scrollend) or the safety cap runs out.
        if (Math.abs(scrollY - m.target) > 2 && performance.now() < m.until) return;
        muted.current = null;
      }
      follow();
    };
    // The scroll ended short of its target: the visitor took over. A scrollend left
    // over from an earlier scroll can arrive just after ours starts, so it only
    // counts if no scroll event follows it.
    const onScrollEnd = () => {
      const m = muted.current;
      if (!m) return;
      const ended = performance.now();
      clearTimeout(check);
      check = setTimeout(() => {
        if (muted.current !== m || lastScroll > ended) return;
        muted.current = null;
        follow();
      }, 150);
    };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('scrollend', onScrollEnd);
    return () => {
      clearTimeout(check);
      removeEventListener('scroll', onScroll);
      removeEventListener('scrollend', onScrollEnd);
    };
  }, [ctl, scenes]);

  // Colour sweep from the active pill when the scene changes.
  useEffect(() => {
    if (painted.current === state.scene) return;
    painted.current = state.scene;
    const scene = scenes.find((s) => s.id === state.scene)!;
    const p = panel.current;
    const sw = sweep.current;
    const origin = pillsRef.current?.querySelector(`[data-scene="${scene.id}"]`);
    if (!p || !sw) return;
    p.style.setProperty('--fg', scene.ink);
    if (reducedMotion() || !origin) {
      p.style.setProperty('--scene', scene.colour);
      return;
    }
    const pr = p.getBoundingClientRect();
    const r = origin.getBoundingClientRect();
    p.style.setProperty('--sx', `${r.left + r.width / 2 - pr.left}px`);
    p.style.setProperty('--sy', `${r.top + r.height / 2 - pr.top}px`);
    sw.style.background = scene.colour;
    sw.classList.remove('go');
    void sw.offsetWidth;
    sw.classList.add('go');
    const t = setTimeout(() => {
      p.style.setProperty('--scene', scene.colour);
      sw.classList.remove('go');
    }, 760);
    return () => clearTimeout(t);
  }, [state.scene, scenes]);

  // Replay the bubble's pop for every new line, including a repeated one.
  useEffect(() => {
    const b = bubble.current;
    if (!b || state.said === 0) return;
    b.classList.remove('pop');
    void b.offsetWidth;
    b.classList.add('pop');
  }, [state.said]);

  const onPillKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const buttons = [...(pillsRef.current?.querySelectorAll<HTMLButtonElement>('.pill') ?? [])];
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    const n = nextPillIndex(i, e.key, buttons.length);
    if (n === null) return;
    e.preventDefault();
    buttons[n].focus();
    showScene(scenes[n].id, 'click');
  };

  const scene = scenes.find((s) => s.id === state.scene)!;

  return (
    <section className="hero-track" id="top" aria-label="Introduction" ref={track}>
      {/* The page's one h1 stays put while the scene titles (h2) change. */}
      <h1 className="sr-only">{`${bio.name}, ${bio.role}`}</h1>
      <div className="hero-sticky">
        <div className="wrap hero-grid">
          <div className="panel" ref={panel} style={{ '--scene': scenes[0].colour, '--fg': scenes[0].ink } as React.CSSProperties}>
            <div className="sweep" aria-hidden="true" ref={sweep} />
            <svg className="panel-deco star" viewBox="0 0 40 40" aria-hidden="true">
              <path d="M20 3l4 12 13 1-10 8 4 13-11-8-11 8 4-13L3 16l13-1z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
            </svg>
            <svg className="panel-deco squiggle" viewBox="0 0 140 50" aria-hidden="true">
              <path d="M4 30c18-24 30 18 46-2s-6-26 10-14 22 30 40 6 20-10 36-4" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            </svg>
            <div className="pills" role="group" aria-label="Scenes" ref={pillsRef} onKeyDown={onPillKey}>
              {scenes.map((s) => (
                <button
                  key={s.id}
                  className="pill"
                  type="button"
                  data-scene={s.id}
                  aria-current={s.id === state.scene}
                  onClick={() => showScene(s.id, 'click')}
                >
                  <span className="swatch" style={{ background: s.colour }} aria-hidden="true" />
                  {s.label}
                </button>
              ))}
            </div>
            <div className="scene-body">
              <div className="scene-copy" aria-live="polite">
                <div className={state.said > 0 ? 'scene-inner animate' : 'scene-inner'} key={scene.id}>
                  <SceneCopy scene={scene} bio={bio} featured={featured} project={state.project} onProject={(id) => showProject(id, 'click')} />
                </div>
              </div>
            </div>
          </div>
          {/* Side column: the avatar now; the chat joins it in Phase 4. */}
          <div className="hero-side">
            <div className="avatar-stage">
              <p className="bubble" role="status" ref={bubble}>
                <span className="text">{state.line}</span>
              </p>
              <Avatar ref={avatar} portrait={bio.avatar} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
