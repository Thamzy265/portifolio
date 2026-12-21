// Inline stroke icons from the mockup (mockups/_src/app.js). Decorative only.
const PATHS = {
  send: <path d="M5 12h14M13 6l6 6-6 6" />,
  down: <path d="M12 4v12M6 11l6 6 6-6M5 20h14" />,
  out: <path d="M8 16L16 8M9 8h7v7" />,
  chat: <path d="M5 18l-1.5 3L8 19.5A9 9 0 1 0 5 18z" />,
  play: <path d="M8 5l11 7-11 7z" />,
  gh: (
    <path d="M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5a3 3 0 0 0-.9-2.4c3-.3 6-1.5 6-6.6a5 5 0 0 0-1.4-3.6 4.6 4.6 0 0 0-.1-3.6s-1.1-.3-3.6 1.4a12.5 12.5 0 0 0-6.5 0C6 1 4.9 1.3 4.9 1.3a4.6 4.6 0 0 0-.1 3.6A5 5 0 0 0 3.4 8.5c0 5.1 3 6.3 6 6.6a3 3 0 0 0-.9 2.3V21" />
  ),
  li: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 0 0-4 0" />
    </>
  ),
} as const;

export type IconName = keyof typeof PATHS;

export default function Icon({ name }: { name: IconName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  );
}
