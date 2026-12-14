// Server-render checks for pages and sections: what reaches the HTML.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import projectsJson from '@/data/projects.json';
import { parseProjects } from '@/lib/content';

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
