export function formatDate(dateValue) {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(dateValue) {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatAgeGroup(ageGroup) {
  if (ageGroup === '8-17') return '8–17 years';
  if (ageGroup === '18+') return '18 years and above';
  return ageGroup || '—';
}

export function formatNominationType(type) {
  if (type === 'self') return 'Self Nomination';
  if (type === 'someone_else') return 'Nominating Someone Else';
  return type || '—';
}

