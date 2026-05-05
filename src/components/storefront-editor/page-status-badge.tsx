import type { PageStatus } from '../../lib/canvas/types';

const config: Record<PageStatus, { label: string; bg: string; color: string }> = {
  DRAFT: { label: 'Draft', bg: '#fff3cd', color: '#856404' },
  STAGED: { label: 'Staged', bg: '#cce5ff', color: '#004085' },
  PUBLISHED: { label: 'Published', bg: '#d4edda', color: '#155724' },
};

export default function PageStatusBadge({ status }: { status: PageStatus }) {
  const c = config[status];
  return (
    <span
      style={{
        padding: '2px 10px',
        borderRadius: 12,
        fontSize: 11,
        fontWeight: 600,
        backgroundColor: c.bg,
        color: c.color,
      }}
    >
      {c.label}
    </span>
  );
}
