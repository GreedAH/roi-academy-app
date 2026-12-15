// One badge for course, group and enrollment statuses
const styles = {
  draft: 'bg-surface-2 text-fg-muted',
  waiting: 'bg-surface-2 text-fg-muted',
  applied: 'bg-surface-2 text-fg-muted',
  in_progress: 'bg-brand text-on-brand',
  published: 'bg-success-soft text-success',
  completed: 'bg-success-soft text-success',
  archived: 'bg-surface-2 text-fg-subtle',
  rejected: 'bg-danger-soft text-danger',
  dropped: 'bg-danger-soft text-danger',
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium capitalize ${
        styles[status] ?? styles.draft
      }`}
    >
      {String(status).replace('_', ' ')}
    </span>
  );
}
