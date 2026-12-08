export default function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state">
      <h3 style={{ margin: '0 0 0.4rem', color: 'var(--navy-900)' }}>{title}</h3>
      {description && (
        <p style={{ margin: '0 auto 1rem', maxWidth: '460px' }}>{description}</p>
      )}
      {action}
    </div>
  );
}

