export default function StatusBadge({ status }) {
  if (typeof status === 'boolean') {
    return (
      <span className={`badge ${status ? 'badge-active' : 'badge-inactive'}`}>
        {status ? 'Active' : 'Inactive'}
      </span>
    );
  }

  const normalized = String(status || '').toLowerCase();
  let badgeClass = 'badge-info';

  if (normalized === 'pending') badgeClass = 'badge-pending';
  if (normalized === 'accepted') badgeClass = 'badge-accepted';
  if (normalized === 'rejected') badgeClass = 'badge-rejected';

  return <span className={`badge ${badgeClass}`}>{status}</span>;
}

