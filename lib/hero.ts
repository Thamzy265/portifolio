// Hero scene logic, ported from the mockup's initPage (mockups/_src/app.js).
// Pure state: the Hero component renders it and exposes showScene/showProject
// on window. Pills, scrolling, the arrow keys and "Ask me about it" all call it.
import type { Project, Scene, SceneId } from './content';

export type HeroState = {
  scene: SceneId;
  /** Project picked with showProject, or null. */
  project: string | null;
  /** What the speech bubble says. */
  line: string;
  /** Counts lines said, so the bubble can replay its pop for a repeated line. */
  said: number;
};

export type From = 'scroll' | 'click' | 'api';

export function createHeroController({
  scenes,
  projects,
  avatar,
  scrollToScene,
  onChange,
}: {
  scenes: Scene[];
  projects: Pick<Project, 'id' | 'avatarLine'>[];
  avatar: { present(): Promise<void> };
  scrollToScene: (id: SceneId) => void;
  onChange: (s: HeroState) => void;
}) {
  let state: HeroState = { scene: scenes[0].id, project: null, line: scenes[0].avatarLine, said: 0 };
  const emit = (next: Partial<HeroState>) => {
    state = { ...state, ...next };
    onChange(state);
  };

  function showScene(id: string, { from = 'api', silent = false }: { from?: From; silent?: boolean } = {}): boolean {
    const scene = scenes.find((s) => s.id === id);
    if (!scene) return false;
    if (from !== 'scroll') scrollToScene(scene.id);
    if (scene.id === state.scene && from === 'scroll') return true;
    if (silent) {
      emit({ scene: scene.id });
      return true;
    }
    void avatar.present();
    emit({ scene: scene.id, project: null, line: scene.avatarLine, said: state.said + 1 });
    return true;
  }

  function showProject(id: string, { from = 'api' }: { from?: From } = {}): boolean {
    const p = projects.find((x) => x.id === id);
    if (!p) return false;
    // Always bring the hero back into view, even when the scene is already Projects
    // (for example after the header's Work link scrolled the page down).
    if (state.scene !== 'projects') showScene('projects', { from, silent: true });
    else if (from !== 'scroll') scrollToScene('projects');
    void avatar.present();
    emit({ project: p.id, line: p.avatarLine, said: state.said + 1 });
    return true;
  }

  return { showScene, showProject, getState: () => state };
}

/** Scene index for a scroll position through the pinned hero (0..1), or null outside it. */
export function sceneIndexAt(progress: number, count: number): number | null {
  // A track with no scroll span gives NaN or Infinity: there is no scene to pick.
  if (!Number.isFinite(progress) || count < 1) return null;
  if (progress < -0.05 || progress > 1.05) return null;
  return Math.min(count - 1, Math.max(0, Math.floor(progress * count)));
}

/** Pill to move to for a key press, or null for keys the pills don't handle. */
export function nextPillIndex(current: number, key: string, count: number): number | null {
  if (key === 'ArrowRight') return (current + 1) % count;
  if (key === 'ArrowLeft') return (current - 1 + count) % count;
  return null;
}
