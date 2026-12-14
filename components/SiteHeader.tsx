'use client';

import { useState } from 'react';

const LINKS = [
  { hash: '#about', label: 'About' },
  { hash: '#work', label: 'Work' },
  { hash: '#skills', label: 'Skills' },
] as const;

/** Sticky header. Off the homepage, the section links point back at it. */
export default function SiteHeader({ home, name, avatar }: { home: boolean; name: string; avatar: string }) {
  const [open, setOpen] = useState(false);
  const to = (hash: string) => (home ? hash : `/${hash}`);
  const close = () => setOpen(false);

  return (
    <header className="site-header">
      <div className="wrap">
        <a className="brand" href={home ? '#top' : '/'}>
          <span className="brand-mark">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={avatar} alt="" width={34} height={34} />
          </span>
          {name}
        </a>
        <button
          className="menu-btn"
          type="button"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
        <nav className={`nav${open ? ' open' : ''}`} id="site-nav" aria-label="Main">
          {LINKS.map((l) => (
            <a key={l.hash} href={to(l.hash)} onClick={close}>
              {l.label}
            </a>
          ))}
          <a href="/projects" onClick={close}>
            Projects
          </a>
          <a className="say-hi" href={to('#contact')} onClick={close}>
            Say hi
          </a>
        </nav>
      </div>
    </header>
  );
}
