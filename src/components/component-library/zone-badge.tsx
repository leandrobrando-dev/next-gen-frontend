type Zone = 'GREEN' | 'RED';

const styles: Record<Zone, React.CSSProperties> = {
  GREEN: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '2px 8px',
    borderRadius: 12,
    fontSize: 11,
    fontWeight: 600,
    backgroundColor: '#d4edda',
    color: '#155724',
    border: '1px solid #c3e6cb',
  },
  RED: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '2px 8px',
    borderRadius: 12,
    fontSize: 11,
    fontWeight: 600,
    backgroundColor: '#f8d7da',
    color: '#721c24',
    border: '1px solid #f5c6cb',
  },
};

const labels: Record<Zone, string> = {
  GREEN: '🟢 Green Zone',
  RED: '🔴 Red Zone',
};

export default function ZoneBadge({ zone }: { zone: Zone }) {
  return <span style={styles[zone]}>{labels[zone]}</span>;
}
