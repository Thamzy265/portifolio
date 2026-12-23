import type { Screenshot as Shot } from '@/lib/content';

/** Browser-frame screenshot. A missing screenshot shows its [PLACEHOLDER] caption. */
export default function Screenshot({ shot }: { shot: Shot }) {
  return (
    <figure className="shot">
      <div className="shot-bar" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      {'src' in shot ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={shot.src} alt={shot.alt} loading="lazy" decoding="async" width={1280} height={720} />
      ) : (
        <figcaption className="placeholder">{shot.placeholder}</figcaption>
      )}
    </figure>
  );
}
