import { describe, expect, it, vi } from 'vitest';
import { createHeroController, nextPillIndex, sceneIndexAt, type HeroState } from '@/lib/hero';
import { bio, projects } from '@/lib/data';

function setup() {
  const avatar = { present: vi.fn(() => Promise.resolve()), wake: vi.fn(() => Promise.resolve()) };
  const scrollToScene = vi.fn();
  const states: HeroState[] = [];
  const hero = createHeroController({
    scenes: bio.scenes,
    projects,
    avatar,
    scrollToScene,
    onChange: (s) => states.push(s),
  });
  return { hero, avatar, scrollToScene, states };
}

describe('hero controller (window.showScene / window.showProject)', () => {
  it('starts on the Intro scene with its avatarLine', () => {
    const { hero } = setup();
    expect(hero.getState()).toMatchObject({ scene: 'intro', project: null, line: bio.scenes[0].avatarLine });
  });

  it('showScene switches scene, says its line, presents and scrolls the hero', () => {
    const { hero, avatar, scrollToScene } = setup();
    expect(hero.showScene('skills')).toBe(true);
    const skills = bio.scenes.find((s) => s.id === 'skills')!;
    expect(hero.getState()).toMatchObject({ scene: 'skills', line: skills.avatarLine });
    expect(avatar.present).toHaveBeenCalledTimes(1);
    expect(scrollToScene).toHaveBeenCalledWith('skills');
  });

  it('a scroll-driven scene change does not scroll again', () => {
    const { hero, scrollToScene, avatar } = setup();
    hero.showScene('about', { from: 'scroll' });
    expect(hero.getState().scene).toBe('about');
    expect(scrollToScene).not.toHaveBeenCalled();
    expect(avatar.present).toHaveBeenCalledTimes(1);
    hero.showScene('about', { from: 'scroll' });
    expect(avatar.present).toHaveBeenCalledTimes(1);
  });

  it('ignores an unknown scene or project', () => {
    const { hero, states } = setup();
    expect(hero.showScene('nope')).toBe(false);
    expect(hero.showProject('nope')).toBe(false);
    expect(states).toHaveLength(0);
    expect(hero.getState().scene).toBe('intro');
  });

  it('showProject moves to the Projects scene and says the project line', () => {
    const { hero, avatar, scrollToScene } = setup();
    expect(hero.showProject('tmis')).toBe(true);
    const tmis = projects.find((p) => p.id === 'tmis')!;
    expect(hero.getState()).toMatchObject({ scene: 'projects', project: 'tmis', line: tmis.avatarLine });
    expect(scrollToScene).toHaveBeenCalledWith('projects');
    expect(avatar.present).toHaveBeenCalledTimes(1);
  });

  it('showProject scrolls the hero back into view even when already on the Projects scene (F1)', () => {
    const { hero, scrollToScene } = setup();
    hero.showScene('projects', { from: 'scroll' });
    expect(scrollToScene).not.toHaveBeenCalled();
    hero.showProject('tmis', { from: 'click' });
    expect(scrollToScene).toHaveBeenCalledWith('projects');
    expect(hero.getState()).toMatchObject({ scene: 'projects', project: 'tmis' });
  });

  it('showProject works for a More project too, with its own line', () => {
    const { hero } = setup();
    hero.showProject('perivoli');
    const p = projects.find((x) => x.id === 'perivoli')!;
    expect(hero.getState()).toMatchObject({ scene: 'projects', project: 'perivoli', line: p.avatarLine });
  });

  it('bumps a counter on every line so the bubble can pop again', () => {
    const { hero } = setup();
    hero.showProject('akasi');
    const a = hero.getState().said;
    hero.showProject('akasi');
    expect(hero.getState().said).toBeGreaterThan(a);
  });

  it('a new scene clears the active project', () => {
    const { hero } = setup();
    hero.showProject('marketsa');
    hero.showScene('contact');
    expect(hero.getState().project).toBeNull();
  });
});

describe('scroll and keyboard helpers', () => {
  it('maps scroll progress through the pinned hero to a scene index', () => {
    expect(sceneIndexAt(0, 5)).toBe(0);
    expect(sceneIndexAt(0.21, 5)).toBe(1);
    expect(sceneIndexAt(0.5, 5)).toBe(2);
    expect(sceneIndexAt(0.99, 5)).toBe(4);
    expect(sceneIndexAt(1.02, 5)).toBe(4);
    expect(sceneIndexAt(-0.2, 5)).toBeNull();
    expect(sceneIndexAt(1.2, 5)).toBeNull();
  });

  it('arrow keys move between pills and wrap round', () => {
    expect(nextPillIndex(0, 'ArrowRight', 5)).toBe(1);
    expect(nextPillIndex(4, 'ArrowRight', 5)).toBe(0);
    expect(nextPillIndex(0, 'ArrowLeft', 5)).toBe(4);
    expect(nextPillIndex(2, 'Enter', 5)).toBeNull();
  });
});
