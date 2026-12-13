import type { Status } from '@/lib/content';

export default function StatusSticker({ status }: { status: Status }) {
  return (
    <span className={`sticker status ${status === 'Shipped' ? 'status--shipped' : 'status--building'}`}>
      <span className="dot" aria-hidden="true" />
      {status}
    </span>
  );
}
