import type { Status } from '@/lib/content';

/** No status (none confirmed by a source) renders nothing. */
export default function StatusSticker({ status }: { status?: Status }) {
  if (!status) return null;
  return (
    <span className={`sticker status ${status === 'Shipped' ? 'status--shipped' : 'status--building'}`}>
      <span className="dot" aria-hidden="true" />
      {status}
    </span>
  );
}
