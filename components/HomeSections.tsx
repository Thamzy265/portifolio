import { figureNumbers, hasNumber, type Bio, type Project } from '@/lib/content';
import CountUp from './CountUp';
import Icon from './Icon';
import Screenshot from './Screenshot';
import StatusSticker from './StatusSticker';

const BANDS = ['var(--tang)', 'var(--pink)', 'var(--grass)', 'var(--sky)'];

export function About({ bio }: { bio: Bio }) {
  const a = bio.about;
  return (
    <section className="bx below" id="about" aria-labelledby="about-h">
      <div className="wrap">
        <div className="bx-head">
          <h2 id="about-h">{a.title}</h2>
        </div>
        <div className="spread">
          <figure className="pull">
            <blockquote>{a.quote}</blockquote>
            <figcaption className="who">
              <span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={bio.photo} alt={`Photo of ${bio.name}`} loading="lazy" width={72} height={72} />
              </span>
              {bio.name}
            </figcaption>
          </figure>
          <div className="copy">
            {a.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <div className="facts">
            {bio.facts.map((f) => (
              <p className="stat" key={f.label}>
                <CountUp value={f.value} />
                <span>{f.label}</span>
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Option 2: the number is the headline. No real number → the first achievement is the headline. */
function FeaturedRow({ p, i }: { p: Project; i: number }) {
  // The headline stands in for the first achievement only when it is that
  // achievement: no figure, or a figure whose numbers all come from it.
  const first = p.achievements[0];
  const headlineIsFirst = !p.figure || figureNumbers(p.figure.value).every((n) => hasNumber(first, n));
  const rest = headlineIsFirst ? p.achievements.slice(1) : p.achievements;
  const isCount = p.figure && /^[\d,]+\+?$/.test(p.figure.value);
  return (
    <article className="row2" id={`project-${p.id}`} style={{ '--c': BANDS[i % BANDS.length] } as React.CSSProperties} aria-labelledby={`p-${p.id}`}>
      <div className="band" aria-hidden="true" />
      <div className="row2-main">
        <div className="row2-top">
          <h3 id={`p-${p.id}`}>{p.title}</h3>
          <StatusSticker status={p.status} />
          <span className="period">{p.period}</span>
        </div>
        {p.figure ? (
          <p className="hl">
            {isCount ? <CountUp as="span" className="hl-fig" value={p.figure.value} /> : <span className="hl-fig is-text">{p.figure.value}</span>}{' '}
            <span className="hl-rest">{p.figure.caption}</span>
          </p>
        ) : (
          <p className="hl hl--sentence">{p.achievements[0]}</p>
        )}
        <p className="one">{p.summary}</p>
        {rest.length > 0 && (
          <ul className="wins">
            {rest.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        )}
        <ul className="tags" aria-label="Tech stack">
          {p.tags.map((t) => (
            <li key={t} className="tag">{t}</li>
          ))}
        </ul>
        <div className="foot">
          <button className="btn btn--ink" type="button" data-show-project={p.id} aria-label={`Ask me about it: ${p.title}`}>
            <Icon name="chat" />
            Ask me about it
          </button>
        </div>
      </div>
      <div className="row2-media">
        <Screenshot shot={p.screenshot} />
      </div>
    </article>
  );
}

export function Featured({ bio, projects }: { bio: Bio; projects: Project[] }) {
  return (
    <section className="bx below featured" id="work" aria-labelledby="work-h">
      <div className="wrap">
        <div className="bx-head">
          <h2 id="work-h">{bio.featured.title}</h2>
          <p>{bio.featured.intro}</p>
        </div>
        <div className="rows2">
          {projects.map((p, i) => (
            <FeaturedRow key={p.id} p={p} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function Skills({ bio }: { bio: Bio }) {
  return (
    <section className="bx below" id="skills" aria-labelledby="skills-h">
      <div className="wrap">
        <div className="bx-head">
          <h2 id="skills-h">{bio.skills.title}</h2>
          <p>{bio.skills.intro}</p>
        </div>
        <div className="skill-grid">
          {bio.skills.groups.map((g) => (
            <div className="skill-group" key={g.group}>
              <h3>{g.group}</h3>
              <ul>
                {g.items.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function MoreWork({ bio, projects }: { bio: Bio; projects: Project[] }) {
  return (
    <section className="bx below" id="more" aria-labelledby="more-h">
      <div className="wrap">
        <div className="bx-head">
          <h2 id="more-h">{bio.more.title}</h2>
          <p>{bio.more.intro}</p>
        </div>
        <ul className="index">
          {projects.map((p, i) => (
            <li className="irow" key={p.id}>
              <span className="no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3>
                  <a href={p.href ?? `/projects#project-${p.id}`} {...(p.href ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    {p.title}
                    {p.href && <span className="sr-only">, project page (opens in a new tab)</span>}
                  </a>
                </h3>
                <p className="where">{[p.where, p.period].filter(Boolean).join(', ')}</p>
              </div>
              <div className="detail">
                <p className="line">{p.summary}</p>
                <ul className="tags" aria-label="Tech stack">
                  {p.tags.map((t) => (
                    <li key={t} className="tag">{t}</li>
                  ))}
                </ul>
              </div>
              <span className="go" aria-hidden="true">
                Project page
                <Icon name="out" />
              </span>
            </li>
          ))}
        </ul>
        <a className="btn btn--ink more-all" href="/projects">
          {bio.more.seeAll}
        </a>
      </div>
    </section>
  );
}
