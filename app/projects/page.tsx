import type { Metadata } from 'next';
import Icon from '@/components/Icon';
import ProjectVideo from '@/components/ProjectVideo';
import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';
import StatusSticker from '@/components/StatusSticker';
import { isPlaceholder, type Project } from '@/lib/content';
import { bio, projects } from '@/lib/data';

const PAGE_PATH = '/projects';

export const metadata: Metadata = {
  title: bio.projectsPage.title,
  description: bio.seo.projectsDescription,
  alternates: { canonical: PAGE_PATH },
  openGraph: {
    title: bio.seo.projectsTitle,
    description: bio.seo.projectsDescription,
    url: PAGE_PATH,
    type: 'article',
    images: [{ url: bio.seo.projectsImage, width: 1280, height: 720, alt: bio.seo.projectsTitle }],
  },
  twitter: {
    card: 'summary_large_image',
    title: bio.seo.projectsTitle,
    description: bio.seo.projectsDescription,
    images: [bio.seo.projectsImage],
  },
};

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

/**
 * #featured and #platform are old /projects links (the MarketSA case study and the
 * Akasi walkthrough). Only the first project with a case study or a product gets
 * the id, so a second one can never duplicate it.
 */
function ProjectCard({ p, ids }: { p: Project; ids: { caseStudy?: string; product?: string } }) {
  return (
    <li className="pj" id={`project-${p.id}`} aria-labelledby={`pj-${p.id}`}>
      <div className="band" aria-hidden="true" />
      <div className="pj-main">
        <div className="pj-top">
          <h3 id={`pj-${p.id}`}>{p.title}</h3>
          <StatusSticker status={p.status} />
          <span className="period">{p.period}</span>
        </div>
        {(p.client || p.where) && <p className="pj-meta">{[p.client, p.where].filter(Boolean).join(' · ')}</p>}
        {p.figure && (
          <p className="pj-fig">
            <b>{p.figure.value}</b>
            <span>{p.figure.caption}</span>
          </p>
        )}
        <p className="one">{p.summary}</p>
        <ul className="wins">
          {p.achievements.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
        {p.caseStudy && (
          <div id={ids.caseStudy}>
            <h4>{`${p.caseStudy.title} (${p.caseStudy.period})`}</h4>
            <dl className="story-grid">
              {p.caseStudy.story.map((b) => (
                <div key={b.label}>
                  <dt>{b.label}</dt>
                  <dd>{b.body}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
        {p.product && (
          <div id={ids.product} style={{ display: 'grid', gap: 14 }}>
            <h4>{p.product.title}</h4>
            <p>{p.product.status}</p>
            <ProjectVideo video={p.product.video} label={p.product.title} />
            <ul className="wins">
              {p.product.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
          </div>
        )}
        {p.story && <p>{p.story}</p>}
        {p.role && (
          <div>
            <h4>My role</h4>
            <p>{p.role}</p>
          </div>
        )}
        <ul className="tags" aria-label="Tech stack">
          {p.tags.map((t) => (
            <li key={t} className="tag">{t}</li>
          ))}
        </ul>
        {p.href && (
          <p>
            <a className="pj-link" href={p.href} {...ext}>
              View project
              <Icon name="out" />
              <span className="sr-only">: {p.title} (opens in a new tab)</span>
            </a>
          </p>
        )}
      </div>
    </li>
  );
}

export default function ProjectsPage() {
  const pp = bio.projectsPage;
  const firstCaseStudy = projects.find((p) => p.caseStudy)?.id;
  const firstProduct = projects.find((p) => p.product)?.id;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: bio.seo.projectsTitle,
    description: bio.seo.projectsDescription,
    author: { '@type': 'Person', name: bio.name, jobTitle: bio.seo.jobTitle, url: bio.github },
    hasPart: projects.map((p) => ({ '@type': 'CreativeWork', name: p.title, about: p.story ?? p.summary, ...(p.href ? { url: p.href } : {}) })),
  };

  return (
    <>
      <SiteHeader home={false} name={bio.name} avatar={bio.avatar} />
      <script
        type="application/ld+json"
        // Built from our own JSON at build time; no visitor input reaches it.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <main id="main">
        <section className="pj-head" id="top" aria-labelledby="projects-title">
          <div className="wrap">
            <h1 id="projects-title">{pp.title}</h1>
            <p className="lede">{pp.lede}</p>
            <div className="more-copy">
              {pp.paragraphs.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
          </div>
        </section>

        <section className="bx" id="client-projects" aria-labelledby="all-h">
          <div className="wrap">
            <div className="bx-head">
              <h2 id="all-h">{pp.allTitle}</h2>
              <p>{pp.allIntro}</p>
            </div>
            <ol className="pj-list">
              {projects.map((p) => (
                <ProjectCard
                  key={p.id}
                  p={p}
                  ids={{ caseStudy: p.id === firstCaseStudy ? 'featured' : undefined, product: p.id === firstProduct ? 'platform' : undefined }}
                />
              ))}
            </ol>
          </div>
        </section>

        <section className="bx" id="showcase" aria-labelledby="showcase-h">
          <div className="wrap">
            <div className="bx-head">
              <h2 id="showcase-h">{bio.showcase.title}</h2>
              <p>{bio.showcase.intro}</p>
            </div>
            <ul className="showcase-points">
              {bio.showcase.points.map((pt) => (
                <li key={pt.label}>
                  <b>{pt.label}</b>
                  {pt.body}
                </li>
              ))}
            </ul>
            <ul className="tags showcase-logos" aria-label="Technologies">
              {bio.showcase.logos.map((l) => (
                <li key={l} className="tag">{l}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="bx" id="industries" aria-labelledby="industries-h">
          <div className="wrap">
            <div className="bx-head">
              <h2 id="industries-h">{bio.industriesSection.title}</h2>
              <p>{bio.industriesSection.intro}</p>
            </div>
            <div className="ind-grid">
              {bio.industries.map((ind) => (
                <article className="ind" key={ind.id} aria-labelledby={`ind-${ind.id}`}>
                  <h3 id={`ind-${ind.id}`}>{ind.name}</h3>
                  <p className="num">
                    <b className={isPlaceholder(ind.headline.value) ? 'is-placeholder' : undefined}>{ind.headline.value}</b>
                    <span>{ind.headline.label}</span>
                  </p>
                  <p>{ind.build}</p>
                  <p className="proof">
                    <b>Proof</b>
                    {ind.proof}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bx" id="capabilities" aria-labelledby="capabilities-h">
          <div className="wrap">
            <div className="bx-head">
              <h2 id="capabilities-h">{bio.capabilitiesSection.title}</h2>
              <p>{bio.capabilitiesSection.intro}</p>
            </div>
            <ul className="cap-grid">
              {bio.capabilities.map((c) => (
                <li key={c.title}>
                  <h3>{c.title}</h3>
                  <p>{c.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="bx" id="experience" aria-labelledby="experience-h">
          <div className="wrap">
            <div className="bx-head">
              <h2 id="experience-h">{bio.experienceSection.title}</h2>
            </div>
            <ol className="exp-list">
              {bio.experience.map((e) => (
                <li key={e.company}>
                  <div>
                    <h3>{e.company}</h3>
                    <p className="role">{e.role}</p>
                    <p className="where">
                      {e.location} · {e.period}
                    </p>
                  </div>
                  <p>{e.summary}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="bx" id="selected-work" aria-labelledby="selected-h">
          <div className="wrap">
            <div className="bx-head">
              <h2 id="selected-h">{bio.selectedWorkSection.title}</h2>
              <p>{bio.selectedWorkSection.intro}</p>
            </div>
            <ol className="exp-list">
              {bio.selectedWork.map((w) => (
                <li key={w.what}>
                  <h3 style={{ fontSize: 'clamp(22px, 2vw, 28px)' }}>{w.what}</h3>
                  <div>
                    <p>{w.detail}</p>
                    <ul className="tags" aria-label="Tech stack" style={{ marginTop: 10 }}>
                      {w.tech.map((t) => (
                        <li key={t} className="tag">{t}</li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="bx code-cv" id="code-and-cv" aria-labelledby="code-h">
          <div className="wrap">
            <div className="bx-head">
              <h2 id="code-h">{pp.codeTitle}</h2>
            </div>
            <div className="links">
              <a className="btn btn--ink" href={bio.github} {...ext}>
                <Icon name="gh" />
                GitHub<span className="sr-only"> (opens in a new tab)</span>
              </a>
              <a className="btn" href={bio.cv} download>
                <Icon name="down" />
                Download CV
              </a>
            </div>
            <p>{pp.closing}</p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
