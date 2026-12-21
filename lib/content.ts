// Content model for data/bio.json and data/projects.json.
// The parse functions check every required field and throw a ContentError that
// names the bad path. lib/data.ts runs them when a page is built, so a missing
// field fails `next build` instead of shipping an empty card.

export class ContentError extends Error {
  constructor(message: string) {
    super(`Invalid content: ${message}`);
    this.name = 'ContentError';
  }
}

export const STATUSES = ['Shipped', 'Building now'] as const;
export const PLACEMENTS = ['featured', 'more', 'projects-only'] as const;
export const SCENE_IDS = ['intro', 'about', 'projects', 'skills', 'contact'] as const;

export type Status = (typeof STATUSES)[number];
export type Placement = (typeof PLACEMENTS)[number];
export type SceneId = (typeof SCENE_IDS)[number];

export type Figure = { value: string; caption: string };
export type Screenshot = { src: string; alt: string } | { placeholder: string };
export type StoryBlock = { label: string; body: string };

export type Project = {
  id: string;
  title: string;
  /** Only when a source confirms it; no status renders no sticker. */
  status?: Status;
  period: string;
  summary: string;
  achievements: string[];
  figure: Figure | null;
  tags: string[];
  screenshot: Screenshot;
  avatarLine: string;
  placement: Placement;
  client?: string;
  where?: string;
  href?: string;
  story?: string;
  role?: string;
  caseStudy?: { title: string; period: string; story: StoryBlock[] };
  product?: {
    title: string;
    status: string;
    video: { src: string; poster: string; caption: string; note: string };
    points: string[];
  };
};

export type Scene = {
  id: SceneId;
  label: string;
  colour: string;
  ink: string;
  title: string;
  body: string;
  avatarLine: string;
};

type Titled = { title: string; intro: string };

export type Bio = {
  name: string;
  role: string;
  location: string;
  email: string;
  linkedin: string;
  github: string;
  cv: string;
  photo: string;
  avatar: string;
  footerCredit: string;
  seo: {
    siteUrl: string;
    title: string;
    description: string;
    keywords: string[];
    jobTitle: string;
    projectsTitle: string;
    projectsDescription: string;
    projectsImage: string;
  };
  summary: string;
  about: { title: string; paragraphs: string[]; quote: string; stack: string };
  facts: { value: string; label: string }[];
  scenes: Scene[];
  heroSkills: string[];
  featured: Titled;
  skills: Titled & { groups: { group: string; items: string[] }[]; attributes: string[] };
  more: Titled & { seeAll: string };
  contact: Titled & { where: string };
  projectsPage: {
    title: string;
    lede: string;
    paragraphs: string[];
    allTitle: string;
    allIntro: string;
    codeTitle: string;
    closing: string;
  };
  showcase: Titled & { points: { label: string; body: string }[]; logos: string[] };
  industriesSection: Titled;
  industries: { id: string; name: string; headline: { value: string; label: string }; build: string; proof: string }[];
  capabilitiesSection: Titled;
  capabilities: { title: string; body: string }[];
  experienceSection: { title: string };
  experience: { company: string; role: string; location: string; period: string; summary: string }[];
  selectedWorkSection: Titled;
  selectedWork: { what: string; detail: string; tech: string[] }[];
};

/** The numbers in a figure value: "23,000+" → ["23,000"], "3–5" → ["3–5"]. */
export const figureNumbers = (value: string): string[] => value.match(/\d(?:[\d.,–-]*\d)?/g) ?? [];

/** True when text contains n as a whole number: "200" is in "200 schools" but not in "1,200". */
export const hasNumber = (text: string, n: string): boolean =>
  new RegExp(`(?<!\\d[.,]?)${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![.,]?\\d)`).test(text);

/** An unconfirmed fact, written as `[PLACEHOLDER: …]` until the PM confirms it. */
export const isPlaceholder = (v: string) => /^\[PLACEHOLDER: [^\]]*\]$/.test(v.trim());

/* ── Small checkers. Each takes the value and its path for the error. ── */

type Obj = Record<string, unknown>;

function obj(v: unknown, path: string): Obj {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) throw new ContentError(`${path} must be an object`);
  return v as Obj;
}
function str(o: Obj, key: string, path: string): string {
  const v = o[key];
  if (typeof v !== 'string' || v.trim() === '') throw new ContentError(`${path}.${key} must be a non-empty string`);
  return v;
}
function optStr(o: Obj, key: string, path: string): string | undefined {
  return o[key] === undefined ? undefined : str(o, key, path);
}
function arr(o: Obj, key: string, path: string, { min = 1 } = {}): unknown[] {
  const v = o[key];
  if (!Array.isArray(v) || v.length < min) throw new ContentError(`${path}.${key} must be a list with at least ${min} item(s)`);
  return v;
}
function strs(o: Obj, key: string, path: string): string[] {
  return arr(o, key, path).map((_, i) => str(o[key] as unknown as Obj, String(i), `${path}.${key}`));
}
function oneOf<T extends string>(o: Obj, key: string, allowed: readonly T[], path: string): T {
  const v = str(o, key, path);
  if (!(allowed as readonly string[]).includes(v)) throw new ContentError(`${path}.${key} must be one of ${allowed.join(', ')} (got "${v}")`);
  return v as T;
}
function titled(o: Obj, key: string, path: string): Titled {
  const t = obj(o[key], `${path}.${key}`);
  return { title: str(t, 'title', `${path}.${key}`), intro: str(t, 'intro', `${path}.${key}`) };
}
function list<T>(o: Obj, key: string, path: string, each: (item: Obj, p: string) => T): T[] {
  return arr(o, key, path).map((item, i) => each(obj(item, `${path}.${key}[${i}]`), `${path}.${key}[${i}]`));
}

/* ── Projects ── */

function parseScreenshot(v: unknown, path: string): Screenshot {
  const o = obj(v, path);
  if ('placeholder' in o) return { placeholder: str(o, 'placeholder', path) };
  return { src: str(o, 'src', path), alt: str(o, 'alt', path) };
}

function parseProject(o: Obj, path: string): Project {
  if (!('figure' in o)) throw new ContentError(`${path}.figure is required (use null when there is no real number)`);
  const figure = o.figure === null ? null : (() => {
    const f = obj(o.figure, `${path}.figure`);
    return { value: str(f, 'value', `${path}.figure`), caption: str(f, 'caption', `${path}.figure`) };
  })();
  const achievements = strs(o, 'achievements', path);
  if (figure) {
    // A figure is a real number from the achievements: it needs a digit, and
    // every number in it must appear in at least one achievement.
    const numbers = figureNumbers(figure.value);
    if (numbers.length === 0) throw new ContentError(`${path}.figure.value must contain a number (got "${figure.value}")`);
    for (const n of numbers) {
      if (!achievements.some((a) => a.includes(n))) {
        throw new ContentError(`${path}.figure.value "${figure.value}": ${n} appears in no achievement`);
      }
    }
  }
  const p: Project = {
    id: str(o, 'id', path),
    title: str(o, 'title', path),
    period: str(o, 'period', path),
    summary: str(o, 'summary', path),
    achievements,
    figure,
    tags: strs(o, 'tags', path),
    screenshot: parseScreenshot(o.screenshot, `${path}.screenshot`),
    avatarLine: str(o, 'avatarLine', path),
    placement: oneOf(o, 'placement', PLACEMENTS, path),
  };
  if (o.status !== undefined) p.status = oneOf(o, 'status', STATUSES, path);
  const client = optStr(o, 'client', path);
  const where = optStr(o, 'where', path);
  const href = optStr(o, 'href', path);
  const story = optStr(o, 'story', path);
  const role = optStr(o, 'role', path);
  if (client) p.client = client;
  if (where) p.where = where;
  if (href) {
    if (!/^https:\/\//.test(href)) throw new ContentError(`${path}.href must start with https://`);
    p.href = href;
  }
  if (story) p.story = story;
  if (role) p.role = role;
  if (o.caseStudy !== undefined) {
    const c = obj(o.caseStudy, `${path}.caseStudy`);
    const cp = `${path}.caseStudy`;
    p.caseStudy = {
      title: str(c, 'title', cp),
      period: str(c, 'period', cp),
      story: list(c, 'story', cp, (b, bp) => ({ label: str(b, 'label', bp), body: str(b, 'body', bp) })),
    };
  }
  if (o.product !== undefined) {
    const pr = obj(o.product, `${path}.product`);
    const pp = `${path}.product`;
    const v = obj(pr.video, `${pp}.video`);
    p.product = {
      title: str(pr, 'title', pp),
      status: str(pr, 'status', pp),
      video: {
        src: str(v, 'src', `${pp}.video`),
        poster: str(v, 'poster', `${pp}.video`),
        caption: str(v, 'caption', `${pp}.video`),
        note: str(v, 'note', `${pp}.video`),
      },
      points: strs(pr, 'points', pp),
    };
  }
  return p;
}

export function parseProjects(input: unknown): Project[] {
  if (!Array.isArray(input) || input.length === 0) throw new ContentError('projects must be a non-empty list');
  const projects = input.map((item, i) => parseProject(obj(item, `projects[${i}]`), `projects[${i}]`));
  const seen = new Set<string>();
  for (const p of projects) {
    if (seen.has(p.id)) throw new ContentError(`duplicate project id "${p.id}"`);
    seen.add(p.id);
  }
  return projects;
}

/* ── Bio ── */

export function parseBio(input: unknown): Bio {
  const o = obj(input, 'bio');
  const b = 'bio';
  const seo = obj(o.seo, `${b}.seo`);
  const about = obj(o.about, `${b}.about`);
  const skills = obj(o.skills, `${b}.skills`);
  const more = obj(o.more, `${b}.more`);
  const contact = obj(o.contact, `${b}.contact`);
  const pp = obj(o.projectsPage, `${b}.projectsPage`);
  const showcase = obj(o.showcase, `${b}.showcase`);
  const exp = obj(o.experienceSection, `${b}.experienceSection`);

  const scenes = list(o, 'scenes', b, (s, sp) => ({
    id: oneOf(s, 'id', SCENE_IDS, sp),
    label: str(s, 'label', sp),
    colour: str(s, 'colour', sp),
    ink: str(s, 'ink', sp),
    title: str(s, 'title', sp),
    body: str(s, 'body', sp),
    avatarLine: str(s, 'avatarLine', sp),
  }));
  const ids = scenes.map((s) => s.id).join(',');
  if (ids !== SCENE_IDS.join(',')) throw new ContentError(`bio.scenes must be ${SCENE_IDS.join(', ')} in that order (got ${ids})`);

  return {
    name: str(o, 'name', b),
    role: str(o, 'role', b),
    location: str(o, 'location', b),
    email: str(o, 'email', b),
    linkedin: str(o, 'linkedin', b),
    github: str(o, 'github', b),
    cv: str(o, 'cv', b),
    photo: str(o, 'photo', b),
    avatar: str(o, 'avatar', b),
    footerCredit: str(o, 'footerCredit', b),
    seo: {
      siteUrl: str(seo, 'siteUrl', `${b}.seo`),
      title: str(seo, 'title', `${b}.seo`),
      description: str(seo, 'description', `${b}.seo`),
      keywords: strs(seo, 'keywords', `${b}.seo`),
      jobTitle: str(seo, 'jobTitle', `${b}.seo`),
      projectsTitle: str(seo, 'projectsTitle', `${b}.seo`),
      projectsDescription: str(seo, 'projectsDescription', `${b}.seo`),
      projectsImage: str(seo, 'projectsImage', `${b}.seo`),
    },
    summary: str(o, 'summary', b),
    about: {
      title: str(about, 'title', `${b}.about`),
      paragraphs: strs(about, 'paragraphs', `${b}.about`),
      quote: str(about, 'quote', `${b}.about`),
      stack: str(about, 'stack', `${b}.about`),
    },
    facts: list(o, 'facts', b, (f, fp) => ({ value: str(f, 'value', fp), label: str(f, 'label', fp) })),
    scenes,
    heroSkills: strs(o, 'heroSkills', b),
    featured: titled(o, 'featured', b),
    skills: {
      ...titled(o, 'skills', b),
      groups: list(skills, 'groups', `${b}.skills`, (g, gp) => ({ group: str(g, 'group', gp), items: strs(g, 'items', gp) })),
      attributes: strs(skills, 'attributes', `${b}.skills`),
    },
    more: { ...titled(o, 'more', b), seeAll: str(more, 'seeAll', `${b}.more`) },
    contact: { ...titled(o, 'contact', b), where: str(contact, 'where', `${b}.contact`) },
    projectsPage: {
      title: str(pp, 'title', `${b}.projectsPage`),
      lede: str(pp, 'lede', `${b}.projectsPage`),
      paragraphs: strs(pp, 'paragraphs', `${b}.projectsPage`),
      allTitle: str(pp, 'allTitle', `${b}.projectsPage`),
      allIntro: str(pp, 'allIntro', `${b}.projectsPage`),
      codeTitle: str(pp, 'codeTitle', `${b}.projectsPage`),
      closing: str(pp, 'closing', `${b}.projectsPage`),
    },
    showcase: {
      ...titled(o, 'showcase', b),
      points: list(showcase, 'points', `${b}.showcase`, (p, ppath) => ({ label: str(p, 'label', ppath), body: str(p, 'body', ppath) })),
      logos: strs(showcase, 'logos', `${b}.showcase`),
    },
    industriesSection: titled(o, 'industriesSection', b),
    industries: list(o, 'industries', b, (i, ip) => {
      const h = obj(i.headline, `${ip}.headline`);
      const headline = { value: str(h, 'value', `${ip}.headline`), label: str(h, 'label', `${ip}.headline`) };
      const proof = str(i, 'proof', ip);
      // A real headline number must be backed by the proof text beside it.
      if (!isPlaceholder(headline.value)) {
        for (const n of figureNumbers(headline.value)) {
          if (!hasNumber(proof, n)) {
            throw new ContentError(`${ip}.headline.value "${headline.value}" (${str(i, 'name', ip)}): ${n} appears nowhere in its proof`);
          }
        }
      }
      return {
        id: str(i, 'id', ip),
        name: str(i, 'name', ip),
        headline,
        build: str(i, 'build', ip),
        proof,
      };
    }),
    capabilitiesSection: titled(o, 'capabilitiesSection', b),
    capabilities: list(o, 'capabilities', b, (c, cp) => ({ title: str(c, 'title', cp), body: str(c, 'body', cp) })),
    experienceSection: { title: str(exp, 'title', `${b}.experienceSection`) },
    experience: list(o, 'experience', b, (e, ep) => ({
      company: str(e, 'company', ep),
      role: str(e, 'role', ep),
      location: str(e, 'location', ep),
      period: str(e, 'period', ep),
      summary: str(e, 'summary', ep),
    })),
    selectedWorkSection: titled(o, 'selectedWorkSection', b),
    selectedWork: list(o, 'selectedWork', b, (w, wp) => ({ what: str(w, 'what', wp), detail: str(w, 'detail', wp), tech: strs(w, 'tech', wp) })),
  };
}
