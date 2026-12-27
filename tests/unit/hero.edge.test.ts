// Tester edge cases for lib/hero.ts.
import { describe, expect, it, vi } from 'vitest';
import bioJson from '@/data/bio.json';
import projectsJson from '@/data/projects.json';
import { parseBio, parseProjects } from '@/lib/content';
import { createHeroController, nextPillIndex, sceneIndexAt } from '@/lib/hero';

const bio = parseBio(bioJson);
const projects = parseProjects(projectsJson);

function setup() {
  const avatar = { present: vi.fn(() => Promise.resolve()) };
  const scrollToScene = vi.fn();
  const changes: ReturnType<ReturnType<typeof createHeroController>['getState']>[] = [];
  const ctl = createHeroController({ scenes: bio.scenes, projects, avatar, scrollToScene, onChange: (s) => changes.push(s) });
  return { ctl, avatar, scrollToScene, changes };
}

describe('hero controller: unknown and hostile ids', () => {
  it.each(['', 'nope', 'INTRO', 'intro ', '__proto__', 'constructor', 'toString', '<script>', '../projects'])(
    'showScene(%j) returns false and changes nothing',
    (id) => {
      const { ctl, avatar, scrollToScene, changes } = setup();
      expect(ctl.showScene(id)).toBe(false);
      expect(changes).toEqual([]);
      expect(avatar.present).not.toHaveBeenCalled();
      expect(scrollToScene).not.toHaveBeenCalled();
    },
  );

  it.each(['', 'nope', 'MARKETSA', '__proto__', 'hasOwnProperty', '<img onerror=x>'])('showProject(%j) returns false and changes nothing', (id) => {
    const { ctl, avatar, changes } = setup();
    expect(ctl.showProject(id)).toBe(false);
    expect(changes).toEqual([]);
    expect(avatar.present).not.toHaveBeenCalled();
    expect(ctl.getState().scene).toBe('intro');
  });

  it('non-string ids from window.showScene(undefined/null/42) are refused, not thrown', () => {
    const { ctl } = setup();
    for (const v of [undefined, null, 42, {}, []]) {
      expect(() => ctl.showScene(v as unknown as string)).not.toThrow();
      expect(ctl.showScene(v as unknown as string)).toBe(false);
      expect(ctl.showProject(v as unknown as string)).toBe(false);
    }
  });
});

describe('hero controller: sequences', () => {
  it('a non-featured project (projects-only) can still be shown', () => {
    const { ctl } = setup();
    const only = projects.find((p) => p.placement === 'projects-only')!;
    expect(ctl.showProject(only.id)).toBe(true);
    expect(ctl.getState()).toMatchObject({ scene: 'projects', project: only.id, line: only.avatarLine });
  });

  it('showProject then showScene clears the project and says the scene line', () => {
    const { ctl } = setup();
    ctl.showProject('akasi');
    ctl.showScene('about');
    expect(ctl.getState()).toMatchObject({ scene: 'about', project: null, line: bio.scenes[1].avatarLine });
  });

  it('showProject from another scene does not present twice or say the Projects line first', () => {
    const { ctl, avatar, changes } = setup();
    ctl.showProject('tmis');
    expect(avatar.present).toHaveBeenCalledTimes(1);
    expect(changes[changes.length - 1].line).toBe(projects.find((p) => p.id === 'tmis')!.avatarLine);
  });

  it('showProject for a second project while on Projects switches the line and project', () => {
    const { ctl } = setup();
    ctl.showProject('tmis');
    ctl.showProject('akasi');
    expect(ctl.getState()).toMatchObject({ project: 'akasi', scene: 'projects' });
  });

  it('the same scene clicked twice replays the line (said increments) and presents again', () => {
    const { ctl, avatar } = setup();
    ctl.showScene('about', { from: 'click' });
    const said = ctl.getState().said;
    ctl.showScene('about', { from: 'click' });
    expect(ctl.getState().said).toBe(said + 1);
    expect(avatar.present).toHaveBeenCalledTimes(2);
  });

  it('scroll into the scene it is already on does nothing; scroll never scrolls the page', () => {
    const { ctl, avatar, scrollToScene, changes } = setup();
    expect(ctl.showScene('intro', { from: 'scroll' })).toBe(true);
    expect(changes).toEqual([]);
    expect(avatar.present).not.toHaveBeenCalled();
    ctl.showScene('skills', { from: 'scroll' });
    expect(scrollToScene).not.toHaveBeenCalled();
  });

  it('1000 rapid scene changes leave the last one on screen', () => {
    const { ctl } = setup();
    for (let i = 0; i < 1000; i++) ctl.showScene(bio.scenes[i % 5].id);
    expect(ctl.getState().scene).toBe(bio.scenes[999 % 5].id);
  });
});

describe('sceneIndexAt and nextPillIndex edges', () => {
  it('maps the exact boundaries and clamps', () => {
    expect(sceneIndexAt(0, 5)).toBe(0);
    expect(sceneIndexAt(0.2, 5)).toBe(1);
    expect(sceneIndexAt(0.999, 5)).toBe(4);
    expect(sceneIndexAt(1, 5)).toBe(4);
    expect(sceneIndexAt(-0.04, 5)).toBe(0);
    expect(sceneIndexAt(1.04, 5)).toBe(4);
    expect(sceneIndexAt(-0.06, 5)).toBeNull();
    expect(sceneIndexAt(1.06, 5)).toBeNull();
  });

  it('does not return NaN-driven indexes when the track has no scroll span', () => {
    expect(sceneIndexAt(NaN, 5)).toBeNull();
    expect(sceneIndexAt(Infinity, 5)).toBeNull();
  });

  it('wraps at both ends and ignores other keys', () => {
    expect(nextPillIndex(4, 'ArrowRight', 5)).toBe(0);
    expect(nextPillIndex(0, 'ArrowLeft', 5)).toBe(4);
    for (const k of ['ArrowUp', 'ArrowDown', 'Tab', 'Enter', ' ', 'a']) expect(nextPillIndex(2, k, 5)).toBeNull();
  });
});
