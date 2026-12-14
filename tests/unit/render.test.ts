// Server-render checks for pages and sections: what reaches the HTML.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import projectsJson from '@/data/projects.json';
import { parseProjects, type Project } from '@/lib/content';

// Two projects with a case study and two with a product walkthrough, so the
// /projects page has to pick one owner for each of #featured and #platform.
vi.mock('@/lib/data', async (importOriginal) => {
  const real = await importOriginal<typeof import('@/lib/data')>();
  const projects = parseProjects(JSON.parse(JSON.stringify(projectsJson)));
  const withCase = projects.find((p) => p.caseStudy)!;
  const withProduct = projects.find((p) => p.product)!;
  const extra = projects.filter((p) => !p.caseStudy && !p.product).slice(0, 2);
  extra[0].caseStudy = withCase.caseStudy;
  extra[1].product = withProduct.product;
  return { ...real, projects };
});

const count = (html: string, re: RegExp) => (html.match(re) ?? []).length;

describe('/projects page', () => {
  it('gives id="featured" and id="platform" to one element each, the first matching project (F10)', async () => {
    const { default: ProjectsPage } = await import('@/app/projects/page');
    const html = renderToStaticMarkup(createElement(ProjectsPage));
    expect(count(html, /id="featured"/g)).toBe(1);
    expect(count(html, /id="platform"/g)).toBe(1);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    expect(ids.length - new Set(ids).size, 'duplicate ids').toBe(0);
    // The first case study (MarketSA) keeps #featured, so old /projects#featured links still land on it.
    expect(html.indexOf('id="featured"')).toBeGreaterThan(html.indexOf('id="project-marketsa"'));
    expect(html.indexOf('id="featured"')).toBeLessThan(html.indexOf('id="project-akasi"'));
  });
});

describe('Featured row', () => {
  const base = parseProjects(projectsJson).find((p) => p.id === 'tmis')!;
  const render = async (p: Project) => {
    const { Featured } = await import('@/components/HomeSections');
    const { bio } = await import('@/lib/data');
    return renderToStaticMarkup(createElement(Featured, { bio, projects: [p] }));
  };

  it('keeps the first achievement when the figure comes from a later one (F11)', async () => {
    const p: Project = { ...base, achievements: ['Live in every district since 2024', '23,000+ teachers registered'], figure: { value: '23,000+', caption: 'teachers registered' } };
    const html = await render(p);
    expect(html).toContain('Live in every district since 2024');
  });

  it('matches whole numbers only: a figure of 200 is not taken from "1,200" (cleanup)', async () => {
    const p: Project = { ...base, achievements: ['Grew from 1,200 users to a national roll-out', '200 schools added in 2024'], figure: { value: '200', caption: 'schools added in 2024' } };
    const html = await render(p);
    expect(html).toContain('Grew from 1,200 users to a national roll-out');
  });

  it('drops the first achievement when the figure was taken from it', async () => {
    const html = await render(base);
    expect(count(html, new RegExp(base.achievements[0].replace(/[+]/g, '\\+'), 'g'))).toBe(0);
    for (const a of base.achievements.slice(1)) expect(html).toContain(a);
  });

  it('with no figure, the first achievement is the headline and is not repeated in the list', async () => {
    const p: Project = { ...base, figure: null };
    const html = await render(p);
    expect(count(html, new RegExp(base.achievements[0].replace(/[+]/g, '\\+'), 'g'))).toBe(1);
    expect(html).toMatch(/class="hl hl--sentence">23,000\+ teachers registered since January 2024</);
  });
});
