import { bio } from '@/lib/data';

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <p>
          © {new Date().getFullYear()} {bio.name}
          <span className="credit">{bio.footerCredit}</span>
        </p>
        <nav aria-label="Footer">
          <a href="/projects">All projects</a>
          <a href={bio.github} target="_blank" rel="noopener noreferrer">
            GitHub<span className="sr-only"> (opens in a new tab)</span>
          </a>
          <a href={bio.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </nav>
      </div>
    </footer>
  );
}
