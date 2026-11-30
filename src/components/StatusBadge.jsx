const statusConfig = {
  pending: { label: 'Pending', icon: 'bi-hourglass-split', color: 'secondary' },
  shortlisted: { label: 'Shortlisted', icon: 'bi-star-fill', color: 'info' },
  selected: { label: 'Selected', icon: 'bi-check-circle-fill', color: 'success' },
  rejected: { label: 'Rejected', icon: 'bi-x-circle-fill', color: 'danger' },
};

const StatusBadge = ({ status }) => {
  const cfg = statusConfig[status] || statusConfig.pending;
  return (
    <span className={`badge bg-${cfg.color} d-inline-flex align-items-center gap-1`}>
      <i className={`bi ${cfg.icon}`}></i>
      {cfg.label}
    </span>
  );
};

export default StatusBadge;
